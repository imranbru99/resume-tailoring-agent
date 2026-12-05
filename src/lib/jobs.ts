import { writeAudit } from "@/lib/audit";
import { JOB_TYPE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { splitPhrases, tailorLine } from "@/lib/overlap";
import { tailorEnabled } from "@/lib/settings";

export class TailorError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export async function recordTailor(draftId: string, actorId: string | null) {
  if (!(await tailorEnabled())) {
    throw new TailorError("tailor-off", "Tailoring is turned off. tailorEnabled is false.");
  }
  const draft = await prisma.tailoredDraft.findUnique({
    where: { id: draftId },
    include: { jobPost: true, user: true },
  });
  if (!draft) throw new TailorError("missing", "Draft was not found.");

  const bullets = await prisma.bullet.findMany({
    where: { userId: draft.userId, active: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  const line = tailorLine({
    postTitle: draft.jobPost.title,
    postingCompany: draft.jobPost.company,
    phrases: splitPhrases(draft.jobPost.phrases),
    bullets: bullets.map((bullet) => ({
      id: bullet.id,
      employer: bullet.employer,
      roleTitle: bullet.roleTitle,
      text: bullet.text,
      sortOrder: bullet.sortOrder,
    })),
  });

  await prisma.tailoredDraft.update({
    where: { id: draft.id },
    data: {
      status: "ready",
      orderedBody: line.body,
      score: line.score,
      foundCount: line.foundCount,
      phraseCount: line.phraseCount,
      matchedPhrases: line.found.join("\n"),
      missedPhrases: line.missed.join("\n"),
    },
  });

  if (draft.user.notifyOnDraft) {
    await prisma.notification.create({
      data: {
        userId: draft.userId,
        draftId: draft.id,
        title: `Overlap ${line.score}%`,
        body: line.sentence,
      },
    });
  }
  await writeAudit(actorId, "line.tailor", "TailoredDraft", draft.id, line.sentence);
  return { summary: line.sentence, draftId: draft.id };
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== JOB_TYPE) {
    throw new Error(`No handler is registered for job type ${type}.`);
  }
  let parsed: { draftId?: string };
  try {
    parsed = JSON.parse(payload) as { draftId?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.draftId) throw new Error("TAILOR_DRAFT payload needs draftId.");
  return recordTailor(parsed.draftId, actorId);
}

async function finishJob(jobId: string, type: string, payload: string, actorId: string | null) {
  try {
    const result = await runJob(type, payload, actorId);
    await prisma.job.update({
      where: { id: jobId },
      data: { status: "completed", result: result.summary.slice(0, 4000), lastError: "", draftId: result.draftId },
    });
    return { ok: true as const, summary: result.summary };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Job failed";
    await prisma.job.update({
      where: { id: jobId },
      data: { status: "failed", lastError: message.slice(0, 1000) },
    });
    const draftId = readDraftId(payload);
    if (draftId) {
      await prisma.tailoredDraft.updateMany({
        where: { id: draftId, status: "queued" },
        data: { status: "failed" },
      });
    }
    return { ok: false as const, summary: message };
  }
}

function readDraftId(payload: string) {
  try {
    const parsed = JSON.parse(payload) as { draftId?: string };
    return parsed.draftId ?? null;
  } catch {
    return null;
  }
}

export async function processJobById(jobId: string) {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job || job.status !== "pending") return { ok: false as const, summary: "Job was not pending." };
  const locked = await prisma.job.updateMany({
    where: { id: job.id, status: "pending" },
    data: { status: "processing", attempts: { increment: 1 } },
  });
  if (locked.count === 0) return { ok: false as const, summary: "Job was already taken." };
  return finishJob(job.id, job.type, job.payload, job.createdById);
}

export async function enqueueTailor(input: { draftId: string; createdById: string; runNow?: boolean }) {
  if (!(await tailorEnabled())) {
    throw new TailorError("tailor-off", "Tailoring is turned off. tailorEnabled is false.");
  }
  const draft = await prisma.tailoredDraft.findUnique({ where: { id: input.draftId } });
  if (!draft) throw new TailorError("missing", "Draft was not found.");
  const job = await prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload: JSON.stringify({ draftId: input.draftId }),
      status: "pending",
      runAt: new Date(),
      draftId: input.draftId,
      createdById: input.createdById,
    },
  });
  if (input.runNow) return processJobById(job.id);
  return { ok: true as const, summary: "Queued." };
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    const outcome = await finishJob(job.id, job.type, job.payload, job.createdById);
    if (outcome.ok) summary.completed += 1;
    else summary.failed += 1;
  }

  return summary;
}

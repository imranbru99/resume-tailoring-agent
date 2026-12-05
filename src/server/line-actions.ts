"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { enqueueTailor, TailorError } from "@/lib/jobs";
import { can, requireUser } from "@/server/session";
import { tailorEnabled } from "@/lib/settings";
import type { SessionUser } from "@/lib/types";
import {
  checkedYes,
  parseBounded,
  parsePhraseInput,
  parseSort,
  textValue,
} from "@/lib/validators";

function bulletBack(id: string, scope: string) {
  if (scope === "admin") return id ? `/admin/bullets/${id}` : "/admin/bullets/new";
  return id ? `/bullets/${id}` : "/bullets/new";
}

function postBack(id: string, scope: string) {
  if (scope === "admin") return id ? `/admin/posts/${id}` : "/admin/posts/new";
  return id ? `/posts/${id}` : "/posts/new";
}

function assertOwnWrite(actor: SessionUser, ownerId: string) {
  if (actor.id === ownerId && can(actor, "line.write.own")) return;
  if (can(actor, "line.write.all")) return;
  redirect("/forbidden");
}

export async function saveBulletAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const scope = textValue(formData.get("scope")) === "admin" ? "admin" : "desk";
  const employer = textValue(formData.get("employer"));
  const roleTitle = textValue(formData.get("roleTitle"));
  const text = textValue(formData.get("text"));
  const sortOrder = parseSort(textValue(formData.get("sortOrder")) || "0");
  const active = checkedYes(formData, "active");
  const back = bulletBack(id, scope);

  if (!parseBounded(employer, 2, 80)) redirect(`${back}?error=employer`);
  if (!parseBounded(roleTitle, 2, 80)) redirect(`${back}?error=role-title`);
  if (!parseBounded(text, 12, 500)) redirect(`${back}?error=bullet`);
  if (sortOrder === null) redirect(`${back}?error=sort-order`);

  if (id) {
    const existing = await prisma.bullet.findUnique({ where: { id } });
    if (!existing) redirect(`${scope === "admin" ? "/admin/bullets" : "/bullets"}?error=missing`);
    assertOwnWrite(actor, existing.userId);
    await prisma.bullet.update({
      where: { id },
      data: { employer, roleTitle, text, sortOrder, active },
    });
    await writeAudit(actor.id, "bullet.update", "Bullet", id, `${employer} — ${roleTitle}`);
    redirect(`${back}?notice=bullet-saved`);
  }

  const requested = textValue(formData.get("userId"));
  const ownerId = scope === "admin" && can(actor, "line.write.all") && requested ? requested : actor.id;
  assertOwnWrite(actor, ownerId);
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner || !owner.active) redirect(`${back}?error=owner`);
  const created = await prisma.bullet.create({
    data: { userId: ownerId, employer, roleTitle, text, sortOrder, active },
  });
  await writeAudit(actor.id, "bullet.create", "Bullet", created.id, `${employer} — ${roleTitle}`);
  redirect(`${scope === "admin" ? `/admin/bullets/${created.id}` : `/bullets/${created.id}`}?notice=created`);
}

export async function deleteBulletAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const scope = textValue(formData.get("scope")) === "admin" ? "admin" : "desk";
  if (!checkedYes(formData, "confirm")) redirect(`${bulletBack(id, scope)}?error=confirm`);
  const existing = await prisma.bullet.findUnique({ where: { id } });
  if (!existing) redirect(`${scope === "admin" ? "/admin/bullets" : "/bullets"}?error=missing`);
  assertOwnWrite(actor, existing.userId);
  await prisma.bullet.delete({ where: { id } });
  await writeAudit(actor.id, "bullet.delete", "Bullet", id, `${existing.employer} removed. Draft snapshots are unchanged.`);
  redirect(`${scope === "admin" ? "/admin/bullets" : "/bullets"}?notice=deleted`);
}

export async function savePostAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const scope = textValue(formData.get("scope")) === "admin" ? "admin" : "desk";
  const title = textValue(formData.get("title"));
  const company = textValue(formData.get("company"));
  const phraseRaw = String(formData.get("phrases") || "");
  const note = textValue(formData.get("note"));
  const active = checkedYes(formData, "active");
  const back = postBack(id, scope);

  if (!parseBounded(title, 2, 140)) redirect(`${back}?error=title`);
  if (!parseBounded(company, 2, 120)) redirect(`${back}?error=company`);
  if (note.length > 1000) redirect(`${back}?error=note`);
  const parsed = parsePhraseInput(phraseRaw);
  if ("error" in parsed) redirect(`${back}?error=${parsed.error}`);

  const phrases = parsed.phrases.join("\n");
  if (id) {
    const existing = await prisma.jobPost.findUnique({ where: { id } });
    if (!existing) redirect(`${scope === "admin" ? "/admin/posts" : "/posts"}?error=missing`);
    assertOwnWrite(actor, existing.userId);
    await prisma.jobPost.update({
      where: { id },
      data: { title, company, phrases, note, active },
    });
    await writeAudit(actor.id, "post.update", "JobPost", id, `${title} (${parsed.phrases.length} phrases)`);
    redirect(`${back}?notice=post-saved`);
  }

  const requested = textValue(formData.get("userId"));
  const ownerId = scope === "admin" && can(actor, "line.write.all") && requested ? requested : actor.id;
  assertOwnWrite(actor, ownerId);
  const owner = await prisma.user.findUnique({ where: { id: ownerId } });
  if (!owner || !owner.active) redirect(`${back}?error=owner`);
  const created = await prisma.jobPost.create({
    data: { userId: ownerId, title, company, phrases, note, active },
  });
  await writeAudit(actor.id, "post.create", "JobPost", created.id, `${title} (${parsed.phrases.length} phrases)`);
  redirect(`${scope === "admin" ? `/admin/posts/${created.id}` : `/posts/${created.id}`}?notice=created`);
}

export async function deletePostAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const scope = textValue(formData.get("scope")) === "admin" ? "admin" : "desk";
  if (!checkedYes(formData, "confirm")) redirect(`${postBack(id, scope)}?error=confirm`);
  const existing = await prisma.jobPost.findUnique({ where: { id }, include: { _count: { select: { drafts: true } } } });
  if (!existing) redirect(`${scope === "admin" ? "/admin/posts" : "/posts"}?error=missing`);
  assertOwnWrite(actor, existing.userId);
  if (existing._count.drafts > 0) redirect(`${postBack(id, scope)}?error=post-in-use`);
  await prisma.jobPost.delete({ where: { id } });
  await writeAudit(actor.id, "post.delete", "JobPost", id, existing.title);
  redirect(`${scope === "admin" ? "/admin/posts" : "/posts"}?notice=deleted`);
}

export async function tailorAction(formData: FormData) {
  const actor = await requireUser();
  const scope = textValue(formData.get("scope")) === "admin" ? "admin" : "desk";
  const postId = textValue(formData.get("jobPostId"));
  const back = scope === "admin" ? "/admin/drafts" : "/tailor";
  const post = await prisma.jobPost.findUnique({ where: { id: postId } });
  if (!post || !post.active) redirect(`${back}?error=no-post`);
  assertOwnWrite(actor, post.userId);
  if (!(await tailorEnabled())) redirect(`${back}?error=tailor-off`);

  const draft = await prisma.tailoredDraft.create({
    data: {
      userId: post.userId,
      jobPostId: post.id,
      orderedBody: "Waiting for TAILOR_DRAFT.",
      status: "queued",
      score: 0,
      foundCount: 0,
      phraseCount: 0,
    },
  });

  const base = scope === "admin" ? "/admin/drafts" : "/drafts";
  let outcome: { ok: boolean };
  try {
    outcome = await enqueueTailor({ draftId: draft.id, createdById: actor.id, runNow: true });
  } catch (error) {
    const code = error instanceof TailorError && error.code === "tailor-off" ? "tailor-off" : "tailor-failed";
    redirect(`${base}/${draft.id}?error=${code}`);
  }
  if (!outcome.ok) redirect(`${base}/${draft.id}?error=tailor-failed`);
  redirect(`${base}/${draft.id}?notice=tailored`);
}

export async function requeueDraftAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const scope = textValue(formData.get("scope")) === "admin" ? "admin" : "desk";
  const base = scope === "admin" ? "/admin/drafts" : "/drafts";
  const draft = await prisma.tailoredDraft.findUnique({ where: { id } });
  if (!draft) redirect(`${base}?error=missing`);
  assertOwnWrite(actor, draft.userId);
  if (!(await tailorEnabled())) redirect(`${base}/${id}?error=tailor-off`);
  await prisma.tailoredDraft.update({ where: { id }, data: { status: "queued" } });
  let outcome: { ok: boolean };
  try {
    outcome = await enqueueTailor({ draftId: id, createdById: actor.id, runNow: true });
  } catch (error) {
    const code = error instanceof TailorError && error.code === "tailor-off" ? "tailor-off" : "tailor-failed";
    redirect(`${base}/${id}?error=${code}`);
  }
  if (!outcome.ok) redirect(`${base}/${id}?error=tailor-failed`);
  redirect(`${base}/${id}?notice=requeued`);
}

import bcrypt from "bcryptjs";
import { JOB_TYPE } from "../src/lib/constants";
import { prisma } from "../src/lib/db";
import { numberedEmployers, tailorLine } from "../src/lib/overlap";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { SAMPLE_BULLETS, SAMPLE_EXPECTATION, SAMPLE_PHRASES, SAMPLE_POST } from "../src/lib/sample";

async function wipe() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.tailoredDraft.deleteMany();
  await prisma.bullet.deleteMany();
  await prisma.jobPost.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
}

async function main() {
  await wipe();

  const permissionId = new Map<string, string>();
  for (const permission of PERMISSIONS) {
    const row = await prisma.permission.create({ data: permission });
    permissionId.set(permission.key, row.id);
  }

  const adminRole = await prisma.role.create({
    data: { name: "ADMIN", description: "Full register, including role edits and user deletion." },
  });
  const staffRole = await prisma.role.create({
    data: { name: "STAFF", description: "Keeps the desk. Cannot edit roles or delete users." },
  });
  const userRole = await prisma.role.create({
    data: { name: "USER", description: "Stores their own bullets, posts, and tailored drafts." },
  });

  async function grant(roleId: string, keys: readonly string[]) {
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId, permissionId: permissionId.get(key) as string })),
    });
  }
  await grant(adminRole.id, PERMISSIONS.map((item) => item.key));
  await grant(
    staffRole.id,
    PERMISSIONS.map((item) => item.key).filter((key) => !STAFF_EXCLUDED.includes(key)),
  );
  await grant(userRole.id, USER_PERMISSIONS);

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      name: "Idris Pell",
      email: "admin@fitline.test",
      passwordHash: adminHash,
      roleId: adminRole.id,
      phone: "+1 555 014 1901",
      address: "9 Brass Court, Northwharf",
      headline: "Keeps the Fit Line register and the tailorEnabled flag.",
    },
  });
  await prisma.user.create({
    data: {
      name: "June Calder",
      email: "staff@fitline.test",
      passwordHash: staffHash,
      roleId: staffRole.id,
      phone: "+1 555 014 1908",
      address: "2 Rule Street, Northwharf",
      headline: "Reviews lines. Leaves role edits and user deletion to an admin.",
    },
  });
  const sable = await prisma.user.create({
    data: {
      name: "Sable Quinn",
      email: "user@fitline.test",
      passwordHash: userHash,
      roleId: userRole.id,
      phone: "+1 555 014 1914",
      address: "14 Quoin Lane, Northwharf",
      headline: "Operations writer. Bullets from Brass Anchor Press, Kiln & Co. Ceramics, and Eastline Transit.",
      notifyOnDraft: true,
    },
  });

  const stored = [];
  for (const bullet of SAMPLE_BULLETS) {
    const row = await prisma.bullet.create({
      data: {
        userId: sable.id,
        employer: bullet.employer,
        roleTitle: bullet.roleTitle,
        text: bullet.text,
        sortOrder: bullet.sortOrder,
        active: true,
      },
    });
    stored.push({
      id: row.id,
      employer: row.employer,
      roleTitle: row.roleTitle,
      text: row.text,
      sortOrder: row.sortOrder,
    });
  }

  const post = await prisma.jobPost.create({
    data: {
      userId: sable.id,
      title: SAMPLE_POST.title,
      company: SAMPLE_POST.company,
      phrases: SAMPLE_PHRASES.join("\n"),
      note: SAMPLE_POST.note,
      active: true,
    },
  });

  const line = tailorLine({
    postTitle: post.title,
    postingCompany: post.company,
    bullets: stored,
    phrases: SAMPLE_PHRASES,
  });
  if (line.score !== SAMPLE_EXPECTATION.score) {
    throw new Error(`Seed overlap was ${line.score}, expected ${SAMPLE_EXPECTATION.score}.`);
  }
  const employers = numberedEmployers(line.body);
  if (employers.some((employer) => !SAMPLE_EXPECTATION.employers.includes(employer))) {
    throw new Error("Seed draft invented an employer.");
  }
  if (employers.includes(post.company)) {
    throw new Error("Seed draft treated the posting company as an employer.");
  }

  const draft = await prisma.tailoredDraft.create({
    data: {
      userId: sable.id,
      jobPostId: post.id,
      orderedBody: line.body,
      score: line.score,
      foundCount: line.foundCount,
      phraseCount: line.phraseCount,
      matchedPhrases: line.found.join("\n"),
      missedPhrases: line.missed.join("\n"),
      status: "ready",
    },
  });

  await prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload: JSON.stringify({ draftId: draft.id }),
      status: "completed",
      attempts: 1,
      result: line.sentence,
      draftId: draft.id,
      createdById: sable.id,
    },
  });
  await prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload: JSON.stringify({ draftId: draft.id }),
      status: "pending",
      runAt: new Date(),
      draftId: draft.id,
      createdById: admin.id,
    },
  });

  await prisma.notification.create({
    data: {
      userId: sable.id,
      draftId: draft.id,
      title: `Overlap ${line.score}%`,
      body: line.sentence,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.line",
      entity: "TailoredDraft",
      entityId: draft.id,
      detail: line.sentence,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Fit Line" },
      { key: "supportEmail", value: "desk@fitline.test" },
      { key: "deskName", value: "Quoin desk" },
      { key: "tailorEnabled", value: "true" },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      { name: "Navy mark", path: "/media/navy-mark.svg", mime: "image/svg+xml", note: "Masthead mark. A brass rule on navy." },
      { name: "Brass rule", path: "/media/brass-rule.svg", mime: "image/svg+xml", note: "The horizontal rule used as a divider." },
      { name: "Quoin", path: "/media/quoin.svg", mime: "image/svg+xml", note: "A small brass block, the desk emblem." },
    ],
  });

  await prisma.blogPost.create({
    data: {
      slug: "overlap-is-a-fraction",
      title: "Overlap is a fraction, then a percent",
      excerpt: "Four required phrases found in six is not a vibe. It is 4 divided by 6, times 100, rounded to 67.",
      authorName: "Idris Pell",
      published: true,
      content: `Fit Line counts required phrases. If the posting lists six and four of them appear inside the stored bullets, the fraction is 4/6. Multiply by 100 and you get 66.666… The desk rounds to the nearest whole number, so the stored score is 67.

The screen, the notice, the TAILOR_DRAFT result, and the CSV all use that same rounding. You can still read the fraction beside the percent. The percent is not a separate opinion.

A phrase counts once. If two bullets both say style guide, style guide is still one found phrase. A phrase that never appears, such as reader letters in the Quarterly sample, stays missing. The score drops. The draft does not write the missing line.`,
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "employers-you-already-named",
      title: "Fit Line will not invent an employer",
      excerpt: "The tailored draft reorders bullets. Every numbered employer is copied from a bullet you stored.",
      authorName: "June Calder",
      published: true,
      content: `A job post has a company. That company published the opening. It is printed once, labeled as the posting company, and then left alone.

The numbered lines come from bullets. Brass Anchor Press stays Brass Anchor Press. Kiln & Co. Ceramics stays Kiln & Co. Ceramics. Eastline Transit stays Eastline Transit. If a required phrase is missing, the bullet that lacks it moves below the matches. A new employer is not created to hold a phrase you never earned.

Deleting a bullet later does not rewrite a draft already stored. The ordered body is a snapshot. Run TAILOR_DRAFT again if you want the order to follow the bullets as they are now.`,
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "phrases-from-the-posting",
      title: "Pull required phrases from the posting",
      excerpt: "One phrase per line, in the words the posting used. The match is a case-insensitive substring.",
      authorName: "Sable Quinn",
      published: true,
      content: `Open the posting and copy the requirements you actually have to meet. Put each one on its own line. production schedule is a phrase. A private synonym you prefer is a different phrase, and it will not match unless the bullet also contains it.

The search ignores letter case. It does not stem words. print run matches print run. It does not match printing. A very short phrase can sit inside a longer word, so keep phrases long enough to mean the thing you intend.

The note on the post is for you. It is not searched. Inactive bullets are left out of the count. The journal on this site is also left out. Only active bullets are the haystack.`,
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "when-the-flag-is-off",
      title: "What happens when tailorEnabled is off",
      excerpt: "An unpublished note for the register. The public journal does not list it.",
      authorName: "Idris Pell",
      published: false,
      content: `Turn tailorEnabled off when you want the desk to stop writing drafts. People can still read bullets, posts, and drafts that already exist. A new TAILOR_DRAFT job fails with a clear error. Turn the flag on again from settings when you want the queue to move.

This note stays unpublished so the public journal only shows the three pieces about the fraction, the employers, and the phrase list.`,
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Priya Raman",
        role: "Production editor",
        quote: "I had six lines from three employers. The posting asked for reader letters. Fit Line left that phrase missing instead of writing a letter I never sent.",
        published: true,
        sortOrder: 1,
      },
      {
        name: "Owen Blake",
        role: "Studio coordinator",
        quote: "Matching lines moved above the kiln notes. Kiln & Co. stayed Kiln & Co. Nothing new was inserted to chase a phrase.",
        published: true,
        sortOrder: 2,
      },
      {
        name: "Helen Cho",
        role: "Service writer",
        quote: "I can see which phrases the posting used and which of my lines already contain them. The percent is the fraction, rounded.",
        published: true,
        sortOrder: 3,
      },
      {
        name: "Unpublished reader",
        role: "Held for review",
        quote: "This quote stays off the public page until an editor publishes it from the content register.",
        published: false,
        sortOrder: 9,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Proof",
        price: "0",
        period: "month",
        description: "Enough to see the fraction on one posting.",
        features: "Store bullets\nOne job post\nLive overlap\nOne tailored draft",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Desk",
        price: "18",
        period: "month",
        description: "The working desk for a person who keeps more than one opening.",
        features: "Unlimited bullets and posts\nDraft history\nCSV of your drafts\nNotices in the app",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Studio",
        price: "42",
        period: "month",
        description: "A staff seat beside the writer. Role edits and deletion stay with an admin.",
        features: "Staff review of a writer’s line\nAudit log\nRegister CSV\nRole changes remain admin-only",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Helen Cho",
      email: "helen@eastline.example",
      subject: "Missing phrase stayed missing",
      message: "I wanted to confirm the desk will not draft a bullet when a phrase is absent. The Quarterly sample leaves reader letters and accessibility notes unmatched. That is the behavior I want.",
    },
  });

  console.log(`Seeded Fit Line. Sable Quinn overlap ${line.score}% (${line.foundCount}/${line.phraseCount}). Pending TAILOR_DRAFT is queued.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

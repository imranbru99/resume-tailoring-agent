"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { PERMISSIONS } from "@/lib/permissions";
import { can, requirePermission } from "@/server/session";
import {
  checkedYes,
  parseBounded,
  parseSort,
  slugify,
  staffWouldReceiveBlocked,
  textValue,
  validateAddress,
  validateAppRole,
  validateEmail,
  validateHeadline,
  validateMediaPath,
  validatePassword,
  validatePersonName,
  validatePhone,
  validateSlug,
} from "@/lib/validators";

function uniqueConflict(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "P2002";
}

async function activeAdminCount(exceptId?: string) {
  return prisma.user.count({
    where: {
      active: true,
      role: { name: "ADMIN" },
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
  });
}

export async function saveUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const headline = textValue(formData.get("headline"));
  const roleName = textValue(formData.get("role"));
  const active = checkedYes(formData, "active");
  const notifyOnDraft = checkedYes(formData, "notifyOnDraft");
  const password = String(formData.get("password") || "");
  const back = id ? `/admin/users/${id}` : "/admin/users/new";

  if (validatePersonName(name)) redirect(`${back}?error=name`);
  if (validateEmail(email)) redirect(`${back}?error=email`);
  if (validatePhone(phone)) redirect(`${back}?error=phone`);
  if (validateAddress(address)) redirect(`${back}?error=address`);
  if (validateHeadline(headline)) redirect(`${back}?error=headline`);
  if (!validateAppRole(roleName)) redirect(`${back}?error=user-role`);
  if (actor.role !== "ADMIN" && roleName === "ADMIN") redirect(`${back}?error=user-role`);

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) redirect(`${back}?error=user-role`);

  if (!id) {
    if (validatePassword(password)) redirect(`${back}?error=password`);
    try {
      const created = await prisma.user.create({
        data: {
          name,
          email,
          phone,
          address,
          headline,
          active,
          notifyOnDraft,
          roleId: role.id,
          passwordHash: await bcrypt.hash(password, 10),
        },
      });
      await writeAudit(actor.id, "user.create", "User", created.id, `${email} as ${roleName}`);
      redirect(`/admin/users/${created.id}?notice=user-saved`);
    } catch (error) {
      if (uniqueConflict(error)) redirect(`${back}?error=taken`);
      throw error;
    }
  }

  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users?error=user-missing");
  if (actor.role !== "ADMIN" && existing.role.name === "ADMIN") redirect(`${back}?error=user-admin`);
  if (actor.id === existing.id && (!active || roleName !== existing.role.name)) redirect(`${back}?error=user-self`);

  const demotesAdmin = existing.role.name === "ADMIN" && (roleName !== "ADMIN" || !active);
  if (demotesAdmin && (await activeAdminCount(existing.id)) === 0) redirect(`${back}?error=user-last-admin`);
  if (password && validatePassword(password)) redirect(`${back}?error=password`);

  try {
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        address,
        headline,
        active,
        notifyOnDraft,
        roleId: role.id,
        ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      },
    });
  } catch (error) {
    if (uniqueConflict(error)) redirect(`${back}?error=taken`);
    throw error;
  }
  await writeAudit(actor.id, "user.update", "User", id, `${email} as ${roleName}, active=${active}`);
  redirect(`${back}?notice=user-saved`);
}

export async function deleteUserAction(formData: FormData) {
  const actor = await requirePermission("users.read");
  if (actor.role !== "ADMIN" || !can(actor, "users.delete")) redirect("/forbidden");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect(`/admin/users/${id}?error=confirm`);
  if (id === actor.id) redirect(`/admin/users/${id}?error=user-self`);
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!existing) redirect("/admin/users?error=user-missing");
  if (existing.role.name === "ADMIN" && existing.active && (await activeAdminCount(existing.id)) === 0) {
    redirect(`/admin/users/${id}?error=user-last-admin`);
  }
  await prisma.user.delete({ where: { id } });
  await writeAudit(actor.id, "user.delete", "User", id, `${existing.email} deleted.`);
  redirect("/admin/users?notice=deleted");
}

export async function saveRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  if (actor.role !== "ADMIN") redirect("/forbidden");
  const id = textValue(formData.get("id"));
  const description = textValue(formData.get("description"));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles?error=role-missing");
  if (!parseBounded(description, 8, 400)) redirect(`/admin/roles/${id}?error=fields`);

  const selected = formData.getAll("permission").filter((value): value is string => typeof value === "string");
  const known = new Set(PERMISSIONS.map((item) => item.key));
  const keys = role.name === "ADMIN" ? PERMISSIONS.map((item) => item.key) : selected.filter((key) => known.has(key as (typeof PERMISSIONS)[number]["key"]));
  if (staffWouldReceiveBlocked(role.name, keys)) redirect(`/admin/roles/${id}?error=staff-guard`);

  const permissionRows = await prisma.permission.findMany({ where: { key: { in: [...keys] } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: id } });
  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: id, permissionId: permission.id })),
  });
  await prisma.role.update({ where: { id }, data: { description } });
  await writeAudit(actor.id, "role.update", "Role", id, `${role.name}: ${keys.length} permissions.`);
  redirect(`/admin/roles/${id}?notice=role-saved`);
}

export async function saveSettingsAction(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = textValue(formData.get("companyName"));
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const deskName = textValue(formData.get("deskName"));
  const enabled = checkedYes(formData, "tailorEnabled") ? "true" : "false";
  if (!parseBounded(companyName, 2, 80)) redirect("/admin/settings?error=setting");
  if (validateEmail(supportEmail)) redirect("/admin/settings?error=email");
  if (!parseBounded(deskName, 2, 80)) redirect("/admin/settings?error=setting");

  for (const [key, value] of [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["deskName", deskName],
    ["tailorEnabled", enabled],
  ] as const) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.save", "Setting", null, `tailorEnabled=${enabled}`);
  redirect("/admin/settings?notice=settings-saved");
}

export async function processJobsAction() {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "jobs.process",
    "Job",
    null,
    `Processed ${summary.processed}: ${summary.completed} completed, ${summary.failed} failed.`,
  );
  redirect(`/admin/jobs?notice=jobs-ran&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`);
}

export async function savePostActionAdmin(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  const title = textValue(formData.get("title"));
  const slugInput = textValue(formData.get("slug"));
  const excerpt = textValue(formData.get("excerpt"));
  const content = textValue(formData.get("content"));
  const authorName = textValue(formData.get("authorName"));
  const published = checkedYes(formData, "published");
  const slug = slugify(slugInput || title);
  const back = id ? `/admin/journal/${id}` : "/admin/journal/new";
  if (!parseBounded(title, 2, 140)) redirect(`${back}?error=title`);
  if (validateSlug(slug)) redirect(`${back}?error=slug`);
  if (!parseBounded(excerpt, 20, 280)) redirect(`${back}?error=excerpt`);
  if (!parseBounded(content, 40, 12000)) redirect(`${back}?error=content`);
  if (validatePersonName(authorName)) redirect(`${back}?error=name`);

  try {
    if (!id) {
      const created = await prisma.blogPost.create({
        data: { title, slug, excerpt, content, authorName, published, publishedAt: new Date() },
      });
      await writeAudit(actor.id, "journal.create", "BlogPost", created.id, title);
      redirect(`/admin/journal/${created.id}?notice=created`);
    }
    await prisma.blogPost.update({
      where: { id },
      data: { title, slug, excerpt, content, authorName, published },
    });
  } catch (error) {
    if (uniqueConflict(error)) redirect(`${back}?error=slug-taken`);
    throw error;
  }
  await writeAudit(actor.id, "journal.update", "BlogPost", id, title);
  redirect(`${back}?notice=saved`);
}

export async function deletePostJournalAction(formData: FormData) {
  const actor = await requirePermission("blog.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect(`/admin/journal/${id}?error=confirm`);
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) redirect("/admin/journal?error=missing");
  await prisma.blogPost.delete({ where: { id } });
  await writeAudit(actor.id, "journal.delete", "BlogPost", id, existing.title);
  redirect("/admin/journal?notice=deleted");
}

export async function saveTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const role = textValue(formData.get("role"));
  const quote = textValue(formData.get("quote"));
  const sortOrder = parseSort(textValue(formData.get("sortOrder")) || "0");
  const published = checkedYes(formData, "published");
  if (validatePersonName(name)) redirect("/admin/content?error=name");
  if (!parseBounded(role, 2, 80)) redirect("/admin/content?error=fields");
  if (!parseBounded(quote, 20, 400)) redirect("/admin/content?error=quote");
  if (sortOrder === null) redirect("/admin/content?error=sort-order");
  if (id) {
    await prisma.testimonial.update({ where: { id }, data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.update", "Testimonial", id, name);
  } else {
    const created = await prisma.testimonial.create({ data: { name, role, quote, sortOrder, published } });
    await writeAudit(actor.id, "testimonial.create", "Testimonial", created.id, name);
  }
  redirect("/admin/content?notice=saved");
}

export async function deleteTestimonialAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect("/admin/content?error=confirm");
  await prisma.testimonial.delete({ where: { id } });
  await writeAudit(actor.id, "testimonial.delete", "Testimonial", id, "Removed.");
  redirect("/admin/content?notice=deleted");
}

export async function savePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  const name = textValue(formData.get("name"));
  const price = textValue(formData.get("price"));
  const period = textValue(formData.get("period"));
  const description = textValue(formData.get("description"));
  const features = textValue(formData.get("features"));
  const sortOrder = parseSort(textValue(formData.get("sortOrder")) || "0");
  const highlighted = checkedYes(formData, "highlighted");
  if (!parseBounded(name, 2, 40)) redirect("/admin/content?error=name");
  if (!/^\d{1,6}$/.test(price)) redirect("/admin/content?error=price");
  if (!parseBounded(period, 2, 40)) redirect("/admin/content?error=fields");
  if (!parseBounded(description, 10, 280)) redirect("/admin/content?error=fields");
  if (!parseBounded(features, 3, 1000)) redirect("/admin/content?error=features");
  if (sortOrder === null) redirect("/admin/content?error=sort-order");
  const data = { name, price, period, description, features, sortOrder, highlighted };
  if (id) {
    await prisma.pricingPlan.update({ where: { id }, data });
    await writeAudit(actor.id, "plan.update", "PricingPlan", id, name);
  } else {
    const created = await prisma.pricingPlan.create({ data });
    await writeAudit(actor.id, "plan.create", "PricingPlan", created.id, name);
  }
  redirect("/admin/content?notice=saved");
}

export async function deletePlanAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect("/admin/content?error=confirm");
  await prisma.pricingPlan.delete({ where: { id } });
  await writeAudit(actor.id, "plan.delete", "PricingPlan", id, "Removed.");
  redirect("/admin/content?notice=deleted");
}

export async function saveMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const name = textValue(formData.get("name"));
  const path = textValue(formData.get("path"));
  const mime = textValue(formData.get("mime"));
  const note = textValue(formData.get("note"));
  if (!parseBounded(name, 2, 80)) redirect("/admin/media?error=media");
  if (!validateMediaPath(path)) redirect("/admin/media?error=path");
  if (!parseBounded(mime, 3, 80)) redirect("/admin/media?error=media");
  if (note.length > 200) redirect("/admin/media?error=note");
  const created = await prisma.mediaAsset.create({ data: { name, path, mime, note } });
  await writeAudit(actor.id, "media.create", "MediaAsset", created.id, path);
  redirect("/admin/media?notice=created");
}

export async function deleteMediaAction(formData: FormData) {
  const actor = await requirePermission("content.write");
  const id = textValue(formData.get("id"));
  if (!checkedYes(formData, "confirm")) redirect("/admin/media?error=confirm");
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit(actor.id, "media.delete", "MediaAsset", id, "Removed from the register.");
  redirect("/admin/media?notice=deleted");
}

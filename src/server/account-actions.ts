"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import {
  parseBounded,
  textValue,
  validateAddress,
  validateEmail,
  validateHeadline,
  validatePassword,
  validatePersonName,
  validatePhone,
} from "@/lib/validators";

export async function saveProfileAction(formData: FormData) {
  const user = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const headline = textValue(formData.get("headline"));
  const notifyOnDraft = formData.getAll("notifyOnDraft").includes("yes");
  if (validatePersonName(name)) redirect("/profile?error=name");
  if (validatePhone(phone)) redirect("/profile?error=phone");
  if (validateAddress(address)) redirect("/profile?error=address");
  if (validateHeadline(headline)) redirect("/profile?error=headline");

  await prisma.user.update({
    where: { id: user.id },
    data: { name, phone, address, headline, notifyOnDraft },
  });
  await writeAudit(user.id, "profile.save", "User", user.id, "Profile updated.");
  redirect("/profile?notice=profile-saved");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row) redirect("/account?error=missing");
  const matches = await bcrypt.compare(current, row.passwordHash);
  if (!matches) redirect("/account?error=password-current");
  if (validatePassword(password)) redirect("/account?error=password");
  if (password !== confirm) redirect("/account?error=password-match");
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(password, 10) },
  });
  await writeAudit(user.id, "profile.password", "User", user.id, "Password changed.");
  redirect("/account?notice=password-changed");
}

export async function markNoticesAction() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  await writeAudit(user.id, "notices.read", "Notification", null, "Marked own notices read.");
  redirect("/notifications?notice=notifications-read");
}

export async function saveOwnEmailAction(formData: FormData) {
  const user = await requireUser();
  const email = textValue(formData.get("email")).toLowerCase();
  const current = String(formData.get("current") || "");
  if (validateEmail(email)) redirect("/account?error=email");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) redirect("/account?error=password-current");
  if (email === row.email) redirect("/account?notice=saved");
  const taken = await prisma.user.findUnique({ where: { email } });
  if (taken) redirect("/account?error=taken");
  if (!parseBounded(email, 3, 120)) redirect("/account?error=email");
  await prisma.user.update({ where: { id: user.id }, data: { email } });
  await writeAudit(user.id, "profile.email", "User", user.id, `Email changed to ${email}. Sign in again to refresh the session cookie.`);
  redirect("/account?notice=saved");
}

import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function tailorEnabled() {
  return (await getSetting("tailorEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail, deskName] = await Promise.all([
    getSetting("companyName", "Fit Line"),
    getSetting("supportEmail", "desk@fitline.test"),
    getSetting("deskName", "Quoin desk"),
  ]);
  return { companyName, supportEmail, deskName };
}

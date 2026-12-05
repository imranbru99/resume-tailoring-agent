import { APP_ROLES } from "@/lib/constants";
import { STAFF_EXCLUDED } from "@/lib/permissions";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MEDIA_PATH = /^\/media\/[A-Za-z0-9._-]+$/;

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function firstQuery(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function checkedYes(formData: FormData, name: string) {
  return formData.getAll(name).includes("yes");
}

export function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("\n") || value.includes("\r")) {
    return "/desk";
  }
  if (value === "/login" || value === "/register") return "/desk";
  return value.slice(0, 200);
}

export function landingPath(role: string, nextPath: string) {
  const fallback = role === "ADMIN" || role === "STAFF" ? "/admin" : "/desk";
  if (!nextPath || nextPath === "/desk" || nextPath === "/admin") return fallback;
  if (nextPath.startsWith("/") && !nextPath.startsWith("//") && !nextPath.includes("\\")) return nextPath.slice(0, 200);
  return fallback;
}

export function validateEmail(email: string) {
  if (!EMAIL.test(email) || email.length > 120) return "email" as const;
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "password" as const;
  return null;
}

export function validatePersonName(name: string) {
  if (name.length < 2 || name.length > 80) return "name" as const;
  return null;
}

export function validatePhone(phone: string) {
  if (!phone) return null;
  if (phone.length < 7 || phone.length > 30 || !/^[0-9+().\-\s]+$/.test(phone)) return "phone" as const;
  return null;
}

export function validateAddress(address: string) {
  if (address.length > 160) return "address" as const;
  return null;
}

export function validateHeadline(headline: string) {
  if (headline.length > 180) return "headline" as const;
  return null;
}

export function parseBounded(raw: string, min: number, max: number) {
  if (raw.length < min || raw.length > max) return null;
  return raw;
}

export function validateSlug(slug: string) {
  if (!SLUG.test(slug) || slug.length > 80) return "slug" as const;
  return null;
}

export function validateMediaPath(value: string) {
  return MEDIA_PATH.test(value);
}

export function validateAppRole(value: string) {
  return isOneOf(value, APP_ROLES);
}

export function parseSort(raw: string) {
  if (!/^\d{1,3}$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 999) return null;
  return value;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parsePhraseInput(raw: string): { phrases: string[] } | { error: "phrases" | "phrase-line" } {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/\s+/g, " "))
    .filter(Boolean);
  if (lines.length === 0 || lines.length > 40) return { error: "phrases" };
  const seen = new Set<string>();
  const phrases: string[] = [];
  for (const line of lines) {
    if (line.length < 2 || line.length > 80) return { error: "phrase-line" };
    const key = line.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    phrases.push(line);
  }
  if (phrases.length === 0) return { error: "phrases" };
  return { phrases };
}

export function staffWouldReceiveBlocked(roleName: string, keys: string[]) {
  if (roleName !== "STAFF") return false;
  return keys.some((key) => (STAFF_EXCLUDED as readonly string[]).includes(key));
}

export function returnPath(value: string, fallback: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("?") || value.includes("\\")) return fallback;
  const allowed = ["/admin", "/bullets", "/posts", "/drafts", "/tailor", "/overlap", "/desk", "/account", "/profile"];
  if (!allowed.some((prefix) => value === prefix || value.startsWith(`${prefix}/`))) return fallback;
  return value.slice(0, 200);
}

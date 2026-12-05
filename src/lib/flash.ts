export const ERRORS: Record<string, string> = {
  credentials: "Email or password does not match.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The password and confirmation do not match.",
  "password-current": "The current password does not match.",
  name: "Enter a name between 2 and 80 characters.",
  taken: "That email or slug is already used.",
  inactive: "This account is inactive. Ask an admin to restore it.",
  fields: "Check the form and try again.",
  phone: "Phone may include digits, spaces, and + ( ) . - and must be 7 to 30 characters.",
  address: "Address must be 160 characters or fewer.",
  headline: "The headline must be 180 characters or fewer.",
  forbidden: "Your role cannot do that.",
  "tailor-off": "Tailoring is turned off. tailorEnabled is false, so new drafts and TAILOR_DRAFT jobs are refused.",
  missing: "That record was not found.",
  employer: "Name the employer you worked for, between 2 and 80 characters. Fit Line will not invent one.",
  "role-title": "Enter the title you held, between 2 and 80 characters.",
  bullet: "Enter the bullet you already wrote, between 12 and 500 characters.",
  "sort-order": "Order must be a whole number from 0 to 999.",
  title: "Enter a title between 2 and 140 characters.",
  company: "Name the company that posted the job, between 2 and 120 characters. This is not a resume employer.",
  phrases: "Enter between 1 and 40 required phrases, one per line.",
  "phrase-line": "Each required phrase must be 2 to 80 characters.",
  note: "The note must be 1,000 characters or fewer.",
  subject: "Enter a subject between 3 and 120 characters.",
  message: "Enter a message between 10 and 4,000 characters.",
  confirm: "Confirm before continuing.",
  "user-missing": "That user was not found.",
  "user-self": "You cannot delete, deactivate, or change the role on your own account.",
  "user-last-admin": "Fit Line must keep at least one active admin.",
  "user-admin": "Staff cannot change an admin account.",
  "user-role": "Choose a role you are allowed to assign.",
  "role-missing": "That role was not found.",
  "staff-guard": "Staff cannot hold users.delete or roles.write.",
  setting: "Check the setting values.",
  slug: "Use a slug of lowercase letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  excerpt: "Enter a short excerpt between 20 and 280 characters.",
  content: "Enter the article body between 40 and 12,000 characters.",
  quote: "Enter a testimonial quote between 20 and 400 characters.",
  price: "Enter a price such as 0, 18, or 42.",
  features: "Add at least one feature, one per line.",
  media: "Enter a media name and a mime type.",
  path: "Path must look like /media/navy-mark.svg.",
  owner: "Choose an active person.",
  "post-in-use": "This post still has tailored drafts. Deactivate it instead of deleting it.",
  "tailor-failed": "TAILOR_DRAFT failed. The draft stays so you can read the error on the job row.",
  "no-post": "Choose an active job post before tailoring.",
};

export const NOTICES: Record<string, string> = {
  created: "Saved.",
  saved: "Changes saved.",
  deleted: "Deleted.",
  registered: "Account created. You are signed in.",
  "profile-saved": "Profile saved.",
  "password-changed": "Password changed.",
  "contact-sent": "Message received. The desk can read it in the app. No email is sent.",
  "notifications-read": "Notices marked read.",
  tailored: "TAILOR_DRAFT finished. Matching bullets are first. No employer was added.",
  requeued: "TAILOR_DRAFT ran again from the bullets stored now.",
  "settings-saved": "Desk settings saved.",
  "role-saved": "Role permissions saved.",
  "user-saved": "User account saved.",
  "jobs-ran": "Due jobs finished.",
  "bullet-saved": "Bullet saved. The employer is the one you typed.",
  "post-saved": "Job post saved. Required phrases stay one per line.",
};

export function flashError(code: string | undefined) {
  if (!code) return null;
  return ERRORS[code] ?? null;
}

export function flashNotice(code: string | undefined) {
  if (!code) return null;
  return NOTICES[code] ?? null;
}

export function jobSummary(processed: string | undefined, completed: string | undefined, failed: string | undefined) {
  if (processed === undefined) return null;
  const values = [processed, completed ?? "0", failed ?? "0"].map((item) => Number(item));
  if (values.some((item) => !Number.isInteger(item) || item < 0 || item > 1000)) return null;
  const [ran, done, bad] = values;
  return `Processed ${ran} due job${ran === 1 ? "" : "s"}: ${done} completed, ${bad} failed.`;
}

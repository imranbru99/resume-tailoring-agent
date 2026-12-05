export const PERMISSIONS = [
  {
    key: "line.read.own",
    name: "Read own line",
    description: "View the signed-in person's bullets, posts, overlap, and drafts.",
  },
  {
    key: "line.write.own",
    name: "Edit own line",
    description: "Add bullets and posts, and queue a tailored draft from stored lines.",
  },
  {
    key: "line.read.all",
    name: "Read every line",
    description: "View bullets, posts, and drafts for every person.",
  },
  {
    key: "line.write.all",
    name: "Edit every line",
    description: "Edit bullets, posts, and drafts for every person.",
  },
  {
    key: "users.read",
    name: "Read users",
    description: "View the user directory.",
  },
  {
    key: "users.write",
    name: "Edit users",
    description: "Create and update user accounts. Does not include deletion.",
  },
  {
    key: "users.delete",
    name: "Delete users",
    description: "Remove user accounts. Admins only. Staff cannot receive this permission.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only. Staff cannot receive this permission.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the TAILOR_DRAFT queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due jobs and enqueue TAILOR_DRAFT work.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change desk settings and the tailorEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit journal",
    description: "Publish and edit journal notes. These are separate from resume bullets.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing plans, testimonials, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.line",
    name: "Export the line register",
    description: "Download every tailored draft as CSV.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["line.read.own", "line.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}

import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { Field } from "@/components/ui";
import { APP_ROLES } from "@/lib/constants";
import { deleteUserAction, saveUserAction } from "@/server/admin-actions";

export function UserForm({
  actorRole,
  user,
}: {
  actorRole: string;
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    headline: string;
    notifyOnDraft: boolean;
    active: boolean;
    roleName: string;
  };
}) {
  const roles = actorRole === "ADMIN" ? APP_ROLES : APP_ROLES.filter((role) => role !== "ADMIN");
  return (
    <form action={saveUserAction} className="grid max-w-2xl gap-4">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <Field label="Name">
        <input className={inputClass} name="name" required minLength={2} maxLength={80} defaultValue={user?.name ?? ""} />
      </Field>
      <Field label="Email">
        <input className={inputClass} name="email" type="email" required defaultValue={user?.email ?? ""} />
      </Field>
      <Field label="Phone">
        <input className={inputClass} name="phone" defaultValue={user?.phone ?? ""} />
      </Field>
      <Field label="Address">
        <input className={inputClass} name="address" maxLength={160} defaultValue={user?.address ?? ""} />
      </Field>
      <Field label="Headline">
        <input className={inputClass} name="headline" maxLength={180} defaultValue={user?.headline ?? ""} />
      </Field>
      <Field label="Role" hint={actorRole === "STAFF" ? "Staff can assign user or staff. Staff cannot assign admin." : "Admin can assign any role."}>
        <select className={inputClass} name="role" defaultValue={user?.roleName ?? "USER"}>
          {roles.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </Field>
      <Field label={user ? "New password" : "Password"} hint={user ? "Leave blank to keep the current password." : "8 to 72 characters."}>
        <input className={inputClass} name="password" type="password" autoComplete="new-password" required={!user} minLength={user ? undefined : 8} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="yes" defaultChecked={user?.active ?? true} />
        Active
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="notifyOnDraft" value="yes" defaultChecked={user?.notifyOnDraft ?? true} />
        Notice when a draft is tailored
      </label>
      <SubmitButton label={user ? "Save user" : "Create user"} />
    </form>
  );
}

export function DeleteUserForm({ id }: { id: string }) {
  return (
    <form action={deleteUserAction} className="mt-8 grid max-w-2xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm">Only an admin can delete a user. Staff do not have users.delete. This removes their bullets, posts, and drafts.</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" value="yes" />
        Delete this user
      </label>
      <SubmitButton label="Delete user" pendingLabel="Deleting…" variant="danger" />
    </form>
  );
}

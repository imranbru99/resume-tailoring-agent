import { SubmitButton } from "@/components/submit-button";
import { PERMISSIONS, STAFF_EXCLUDED } from "@/lib/permissions";
import { saveRoleAction } from "@/server/admin-actions";

export function RoleForm({
  role,
  granted,
}: {
  role: { id: string; name: string; description: string };
  granted: string[];
}) {
  const lockedAdmin = role.name === "ADMIN";
  return (
    <form action={saveRoleAction} className="grid max-w-3xl gap-4">
      <input type="hidden" name="id" value={role.id} />
      <label className="grid gap-1 text-sm">
        <span className="font-semibold">Description</span>
        <textarea className="min-h-24 w-full border border-line bg-paper px-3 py-2" name="description" defaultValue={role.description} required />
      </label>
      <fieldset className="grid gap-3">
        <legend className="text-sm font-semibold">Permissions</legend>
        {lockedAdmin ? (
          <p className="text-sm text-muted">The admin role keeps every permission, including users.delete and roles.write. Saving writes the full set.</p>
        ) : null}
        {role.name === "STAFF" ? (
          <p className="text-sm text-muted">Staff cannot hold users.delete or roles.write. The save rejects those two keys on this role.</p>
        ) : null}
        {PERMISSIONS.map((permission) => {
          const blocked = role.name === "STAFF" && (STAFF_EXCLUDED as readonly string[]).includes(permission.key);
          const checked = lockedAdmin || granted.includes(permission.key);
          return (
            <label key={permission.key} className="grid gap-1 border border-line bg-elev px-3 py-2 text-sm">
              <span className="flex items-center gap-2 font-semibold">
                <input type="checkbox" name="permission" value={permission.key} defaultChecked={checked && !blocked} disabled={lockedAdmin || blocked} />
                {permission.name}
              </span>
              <span className="text-muted">{permission.description}</span>
            </label>
          );
        })}
      </fieldset>
      <SubmitButton label="Save role" />
    </form>
  );
}

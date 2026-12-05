import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { Field } from "@/components/ui";
import { deleteBulletAction, saveBulletAction } from "@/server/line-actions";

type BulletValues = {
  id: string;
  userId: string;
  employer: string;
  roleTitle: string;
  text: string;
  sortOrder: number;
  active: boolean;
};

export function BulletForm({
  scope,
  bullet,
  users,
  defaultSort = 1,
}: {
  scope: "desk" | "admin";
  bullet?: BulletValues;
  users?: { id: string; name: string; email: string }[];
  defaultSort?: number;
}) {
  return (
    <form action={saveBulletAction} className="grid max-w-2xl gap-4">
      <input type="hidden" name="scope" value={scope} />
      {bullet ? <input type="hidden" name="id" value={bullet.id} /> : null}
      {scope === "admin" && !bullet && users ? (
        <Field label="Person" hint="The bullet is stored on this account. The employer still has to be one they worked for.">
          <select className={inputClass} name="userId" defaultValue={users[0]?.id} required>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <Field label="Employer" hint="The place this person already worked. Fit Line will not fill this in.">
        <input className={inputClass} name="employer" required minLength={2} maxLength={80} defaultValue={bullet?.employer ?? ""} />
      </Field>
      <Field label="Title held">
        <input className={inputClass} name="roleTitle" required minLength={2} maxLength={80} defaultValue={bullet?.roleTitle ?? ""} />
      </Field>
      <Field label="Bullet" hint="The line as written. 12 to 500 characters. Do not add a job you did not do.">
        <textarea className={inputClass} name="text" required minLength={12} maxLength={500} rows={5} defaultValue={bullet?.text ?? ""} />
      </Field>
      <Field label="Order" hint="Lower numbers stay earlier inside a matching group and inside the rest.">
        <input className={inputClass} name="sortOrder" required inputMode="numeric" defaultValue={bullet?.sortOrder ?? defaultSort} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="yes" defaultChecked={bullet?.active ?? true} />
        Active. Inactive bullets stay on file and are left out of the next draft.
      </label>
      <SubmitButton label={bullet ? "Save bullet" : "Add bullet"} />
    </form>
  );
}

export function DeleteBulletForm({ id, scope }: { id: string; scope: "desk" | "admin" }) {
  return (
    <form action={deleteBulletAction} className="mt-8 grid max-w-2xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="scope" value={scope} />
      <p className="text-sm">Deleting a bullet does not rewrite drafts already stored. A later TAILOR_DRAFT uses the bullets that remain.</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" value="yes" />
        Delete this bullet
      </label>
      <SubmitButton label="Delete bullet" pendingLabel="Deleting…" variant="danger" />
    </form>
  );
}

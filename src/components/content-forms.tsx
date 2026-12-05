import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { Field } from "@/components/ui";
import {
  deleteMediaAction,
  deletePlanAction,
  deletePostJournalAction,
  deleteTestimonialAction,
  saveMediaAction,
  savePlanAction,
  savePostActionAdmin,
  saveSettingsAction,
  saveTestimonialAction,
} from "@/server/admin-actions";

export function SettingsForm({
  companyName,
  supportEmail,
  deskName,
  tailorEnabled,
}: {
  companyName: string;
  supportEmail: string;
  deskName: string;
  tailorEnabled: boolean;
}) {
  return (
    <form action={saveSettingsAction} className="grid max-w-2xl gap-4">
      <Field label="Company name">
        <input className={inputClass} name="companyName" required defaultValue={companyName} />
      </Field>
      <Field label="Support email">
        <input className={inputClass} name="supportEmail" type="email" required defaultValue={supportEmail} />
      </Field>
      <Field label="Desk name">
        <input className={inputClass} name="deskName" required defaultValue={deskName} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="tailorEnabled" value="yes" defaultChecked={tailorEnabled} />
        tailorEnabled. When off, new drafts and TAILOR_DRAFT jobs are refused.
      </label>
      <SubmitButton label="Save settings" />
    </form>
  );
}

export function JournalForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  return (
    <form action={savePostActionAdmin} className="grid max-w-3xl gap-4">
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <Field label="Title">
        <input className={inputClass} name="title" required defaultValue={post?.title ?? ""} />
      </Field>
      <Field label="Slug" hint="Leave blank on create to build it from the title.">
        <input className={inputClass} name="slug" defaultValue={post?.slug ?? ""} />
      </Field>
      <Field label="Excerpt">
        <textarea className={inputClass} name="excerpt" required rows={3} defaultValue={post?.excerpt ?? ""} />
      </Field>
      <Field label="Body" hint="Separate paragraphs with a blank line.">
        <textarea className={inputClass} name="content" required rows={12} defaultValue={post?.content ?? ""} />
      </Field>
      <Field label="Author name">
        <input className={inputClass} name="authorName" required defaultValue={post?.authorName ?? ""} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" value="yes" defaultChecked={post?.published ?? false} />
        Published on the public journal
      </label>
      <SubmitButton label={post ? "Save note" : "Create note"} />
    </form>
  );
}

export function DeleteJournalForm({ id }: { id: string }) {
  return (
    <form action={deletePostJournalAction} className="mt-8 grid max-w-2xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" value="yes" />
        Delete this journal note
      </label>
      <SubmitButton label="Delete note" variant="danger" />
    </form>
  );
}

export function TestimonialForm() {
  return (
    <form action={saveTestimonialAction} className="grid gap-3">
      <Field label="Name">
        <input className={inputClass} name="name" required />
      </Field>
      <Field label="Role">
        <input className={inputClass} name="role" required />
      </Field>
      <Field label="Quote">
        <textarea className={inputClass} name="quote" required rows={4} />
      </Field>
      <Field label="Order">
        <input className={inputClass} name="sortOrder" defaultValue="0" />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" value="yes" defaultChecked />
        Published
      </label>
      <SubmitButton label="Add testimonial" />
    </form>
  );
}

export function DeleteRowForm({ id, action, label }: { id: string; action: "testimonial" | "plan" | "media"; label: string }) {
  const server = action === "testimonial" ? deleteTestimonialAction : action === "plan" ? deletePlanAction : deleteMediaAction;
  return (
    <form action={server} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" name="confirm" value="yes" />
        Confirm
      </label>
      <SubmitButton label={label} variant="danger" pendingLabel="Removing…" />
    </form>
  );
}

export function PlanForm() {
  return (
    <form action={savePlanAction} className="grid gap-3">
      <Field label="Name">
        <input className={inputClass} name="name" required />
      </Field>
      <Field label="Price" hint="Whole number, such as 0, 18, or 42. No checkout is attached.">
        <input className={inputClass} name="price" required defaultValue="0" />
      </Field>
      <Field label="Period">
        <input className={inputClass} name="period" required defaultValue="month" />
      </Field>
      <Field label="Description">
        <textarea className={inputClass} name="description" required rows={3} />
      </Field>
      <Field label="Features" hint="One per line.">
        <textarea className={inputClass} name="features" required rows={4} />
      </Field>
      <Field label="Order">
        <input className={inputClass} name="sortOrder" defaultValue="0" />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="highlighted" value="yes" />
        Highlight on the pricing page
      </label>
      <SubmitButton label="Add plan" />
    </form>
  );
}

export function MediaForm() {
  return (
    <form action={saveMediaAction} className="grid max-w-2xl gap-3">
      <Field label="Name">
        <input className={inputClass} name="name" required />
      </Field>
      <Field label="Path" hint="A path already in public/media, such as /media/navy-mark.svg. This form does not upload a file.">
        <input className={inputClass} name="path" required placeholder="/media/navy-mark.svg" />
      </Field>
      <Field label="Mime">
        <input className={inputClass} name="mime" required defaultValue="image/svg+xml" />
      </Field>
      <Field label="Note">
        <input className={inputClass} name="note" />
      </Field>
      <SubmitButton label="Add to register" />
    </form>
  );
}

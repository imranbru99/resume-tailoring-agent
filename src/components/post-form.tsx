import { SubmitButton } from "@/components/submit-button";
import { inputClass } from "@/components/styles";
import { Field } from "@/components/ui";
import { deletePostAction, savePostAction, tailorAction } from "@/server/line-actions";

type PostValues = {
  id: string;
  title: string;
  company: string;
  phrases: string;
  note: string;
  active: boolean;
};

export function PostForm({
  scope,
  post,
  users,
}: {
  scope: "desk" | "admin";
  post?: PostValues;
  users?: { id: string; name: string; email: string }[];
}) {
  return (
    <form action={savePostAction} className="grid max-w-2xl gap-4">
      <input type="hidden" name="scope" value={scope} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      {scope === "admin" && !post && users ? (
        <Field label="Person">
          <select className={inputClass} name="userId" defaultValue={users[0]?.id} required>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </Field>
      ) : null}
      <Field label="Post title">
        <input className={inputClass} name="title" required minLength={2} maxLength={140} defaultValue={post?.title ?? ""} />
      </Field>
      <Field label="Posting company" hint="Who published the opening. This name is labeled on the draft and is not added as an employer.">
        <input className={inputClass} name="company" required minLength={2} maxLength={120} defaultValue={post?.company ?? ""} />
      </Field>
      <Field label="Required phrases" hint="One phrase per line. Overlap is how many of these lines appear inside the bullets.">
        <textarea className={inputClass} name="phrases" required rows={8} defaultValue={post?.phrases ?? ""} />
      </Field>
      <Field label="Note" hint="Optional context. It is not searched for phrases.">
        <textarea className={inputClass} name="note" rows={3} maxLength={1000} defaultValue={post?.note ?? ""} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="yes" defaultChecked={post?.active ?? true} />
        Active. Inactive posts stay on file and cannot be tailored.
      </label>
      <SubmitButton label={post ? "Save post" : "Add post"} />
    </form>
  );
}

export function DeletePostForm({ id, scope }: { id: string; scope: "desk" | "admin" }) {
  return (
    <form action={deletePostAction} className="mt-8 grid max-w-2xl gap-3 border border-line p-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="scope" value={scope} />
      <p className="text-sm">A post with tailored drafts cannot be deleted. Deactivate it instead.</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" value="yes" />
        Delete this post
      </label>
      <SubmitButton label="Delete post" pendingLabel="Deleting…" variant="danger" />
    </form>
  );
}

export function TailorForm({
  scope,
  posts,
}: {
  scope: "desk" | "admin";
  posts: { id: string; title: string; company: string; owner: string }[];
}) {
  return (
    <form action={tailorAction} className="grid max-w-2xl gap-4">
      <input type="hidden" name="scope" value={scope} />
      <Field label="Job post" hint="TAILOR_DRAFT reads this post’s phrases and the owner’s active bullets, then stores the ordered body and the score.">
        <select className={inputClass} name="jobPostId" required defaultValue={posts[0]?.id}>
          {posts.map((post) => (
            <option key={post.id} value={post.id}>
              {post.title} · {post.company}
              {scope === "admin" ? ` · ${post.owner}` : ""}
            </option>
          ))}
        </select>
      </Field>
      <SubmitButton label="Run TAILOR_DRAFT" pendingLabel="Tailoring…" variant="brass" />
    </form>
  );
}

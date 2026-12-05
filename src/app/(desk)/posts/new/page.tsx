import { PostForm } from "@/components/post-form";
import { PageIntro } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function NewPostPage() {
  return (
    <div>
      <PageIntro kicker="New post" title="Store the opening" lede="Title, posting company, and required phrases. One phrase per line." />
      <PostForm scope="desk" />
    </div>
  );
}

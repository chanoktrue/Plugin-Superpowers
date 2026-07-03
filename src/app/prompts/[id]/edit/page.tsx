import Link from "next/link";
import { notFound } from "next/navigation";
import { PromptForm } from "@/components/prompt-form";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { deletePromptAction, updatePromptAction } from "../../actions";
import { listCategories } from "@/lib/repositories/category-repository";
import { listTags } from "@/lib/repositories/tag-repository";
import { getPromptById } from "@/lib/repositories/prompt-repository";

export default async function EditPromptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const id = Number(resolvedParams.id);

  if (!Number.isFinite(id)) {
    notFound();
  }

  const prompt = await getPromptById(id);
  if (!prompt) {
    notFound();
  }

  const [categories, tags] = await Promise.all([listCategories(), listTags()]);

  return (
    <main>
      <div className="shell">
        <section className="hero">
          <div className="topbar">
            <div>
              <h1>Edit prompt</h1>
              <p>แก้ไข prompt เดิมและ sync categories/tags ใหม่ได้ทันที</p>
            </div>
            <Link className="button-secondary" href="/prompts">
              Back
            </Link>
          </div>
        </section>

        <PromptForm
          action={updatePromptAction.bind(null, prompt.id)}
          submitLabel="Save changes"
          cancelHref="/prompts"
          initialValues={{
            title: prompt.title,
            content: prompt.content,
            description: prompt.description,
            example: prompt.example,
            favorite: prompt.favorite,
            categories: prompt.categories,
            tags: prompt.tags,
          }}
          categorySuggestions={categories.map((category) => category.name)}
          tagSuggestions={tags}
        />

        <section className="panel" style={{ padding: 18 }}>
          <div className="topbar">
            <div>
              <h2 style={{ margin: 0 }}>Danger zone</h2>
              <p className="muted">ลบ prompt นี้ถ้าไม่ต้องการใช้งานอีก</p>
            </div>
            <ConfirmDeleteDialog action={deletePromptAction.bind(null, prompt.id)} label="Delete prompt" />
          </div>
        </section>
      </div>
    </main>
  );
}

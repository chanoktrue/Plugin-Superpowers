import Link from "next/link";
import { PromptForm } from "@/components/prompt-form";
import { createPromptAction } from "../actions";
import { listCategories } from "@/lib/repositories/category-repository";
import { listTags } from "@/lib/repositories/tag-repository";

export default async function NewPromptPage() {
  const [categories, tags] = await Promise.all([listCategories(), listTags()]);

  return (
    <main>
      <div className="shell">
        <section className="hero">
          <div className="topbar">
            <div>
              <h1>New prompt</h1>
              <p>สร้าง prompt ใหม่พร้อม description, tags, example, favorite และหลายหมวดหมู่</p>
            </div>
            <Link className="button-secondary" href="/prompts">
              Back
            </Link>
          </div>
        </section>

        <PromptForm
          action={createPromptAction}
          submitLabel="Create prompt"
          cancelHref="/prompts"
          initialValues={{
            title: "",
            content: "",
            description: "",
            example: "",
            favorite: false,
            categories: [],
            tags: [],
          }}
          categorySuggestions={categories.map((category) => category.name)}
          tagSuggestions={tags}
        />
      </div>
    </main>
  );
}

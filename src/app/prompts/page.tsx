import Link from "next/link";
import {
  listCategories,
} from "@/lib/repositories/category-repository";
import { listPrompts, type PromptFilters } from "@/lib/repositories/prompt-repository";
import { PromptList } from "@/components/prompt-list";
import { PromptSearchBar } from "@/components/prompt-search-bar";

type SearchParamsValue = Promise<Record<string, string | string[] | undefined>>;

function firstValue(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function parseFavorite(value: string | undefined): boolean | undefined {
  if (!value) {
    return undefined;
  }

  return value === "1" || value === "true" || value === "on";
}

export default async function PromptsPage({
  searchParams,
}: {
  searchParams?: SearchParamsValue;
}) {
  const params = (await searchParams) ?? {};
  const filters: PromptFilters = {
    q: firstValue(params.q),
    category: firstValue(params.category),
    favorite: parseFavorite(firstValue(params.favorite)),
  };

  const [prompts, categories] = await Promise.all([
    listPrompts(filters),
    listCategories(),
  ]);

  return (
    <main>
      <div className="shell">
        <section className="hero">
          <div className="topbar">
            <div>
              <h1>AI Prompt Server</h1>
              <p>จัดการ prompt แบบ local/admin พร้อมหมวดหมู่หลายค่า, tags, favorite และการค้นหา server-side</p>
            </div>
            <Link className="button" href="/prompts/new">
              New prompt
            </Link>
          </div>
        </section>

        <PromptSearchBar
          categories={categories}
          search={{
            q: filters.q,
            category: filters.category,
            favorite: filters.favorite,
          }}
        />

        <PromptList prompts={prompts} />
      </div>
    </main>
  );
}

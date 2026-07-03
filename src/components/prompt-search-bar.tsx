import type { CategoryRow } from "@/lib/repositories/category-repository";

type SearchValue = {
  q?: string;
  category?: string;
  favorite?: boolean;
};

type PromptSearchBarProps = {
  categories: CategoryRow[];
  search: SearchValue;
};

export function PromptSearchBar({ categories, search }: PromptSearchBarProps) {
  return (
    <form className="toolbar" method="get" action="/prompts">
      <div className="grid-2">
        <div className="field">
          <label htmlFor="q">Search</label>
          <input id="q" name="q" defaultValue={search.q ?? ""} placeholder="title, content, description, tags, categories" />
        </div>

        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue={search.category ?? ""}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="topbar">
        <label className="pill" style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
          <input type="checkbox" name="favorite" value="1" defaultChecked={Boolean(search.favorite)} />
          Favorite only
        </label>

        <div className="pill-row">
          <button className="button" type="submit">
            Search
          </button>
          <a className="button-secondary" href="/prompts">
            Clear
          </a>
        </div>
      </div>
    </form>
  );
}

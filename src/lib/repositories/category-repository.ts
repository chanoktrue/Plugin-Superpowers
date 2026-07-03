import type { PromptDb } from "../db";
import { getDb } from "../db";
import { normalizeList, slugify } from "../utils";

export type CategoryRow = {
  id: number;
  name: string;
  slug: string;
  created_at: string;
};

export async function listCategories(): Promise<CategoryRow[]> {
  const db = await getDb();
  const rows = (await db.all(
    "SELECT id, name, slug, created_at FROM categories ORDER BY lower(name), name",
  )) as CategoryRow[];

  return rows;
}

export async function getCategoryNamesForPrompt(
  promptId: number,
  db?: PromptDb,
): Promise<string[]> {
  const database = db ?? (await getDb());
  const rows = (await database.all(
    `
    SELECT c.name
    FROM categories c
    INNER JOIN prompt_categories pc ON pc.category_id = c.id
    WHERE pc.prompt_id = ?
    ORDER BY lower(c.name), c.name
    `,
    [promptId],
  )) as Array<{ name: string }>;

  return rows.map((row) => row.name);
}

export async function ensureCategories(db: PromptDb, names: string[]): Promise<CategoryRow[]> {
  const result: CategoryRow[] = [];

  for (const name of normalizeList(names)) {
    const slug = slugify(name);
    await db.run(
      `
      INSERT INTO categories (name, slug)
      VALUES (?, ?)
      ON CONFLICT(slug) DO UPDATE SET name = excluded.name
      `,
      [name, slug],
    );

    const row = await db.get<CategoryRow>(
      "SELECT id, name, slug, created_at FROM categories WHERE slug = ?",
      [slug],
    );

    if (row) {
      result.push(row);
    }
  }

  return result;
}

export async function replacePromptCategories(
  db: PromptDb,
  promptId: number,
  names: string[],
): Promise<void> {
  await db.run("DELETE FROM prompt_categories WHERE prompt_id = ?", [promptId]);

  const categories = await ensureCategories(db, names);
  for (const category of categories) {
    await db.run(
      "INSERT OR IGNORE INTO prompt_categories (prompt_id, category_id) VALUES (?, ?)",
      [promptId, category.id],
    );
  }
}

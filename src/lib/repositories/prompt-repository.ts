import type { PromptDb } from "../db";
import { getDb, withTransaction } from "../db";
import { getCategoryNamesForPrompt, replacePromptCategories } from "./category-repository";
import { getTagsForPrompt, replacePromptTags } from "./tag-repository";
import { normalizeList, normalizeText } from "../utils";

export type PromptRow = {
  id: number;
  title: string;
  content: string;
  description: string | null;
  example: string | null;
  favorite: number;
  created_at: string;
  updated_at: string;
};

export type PromptItem = {
  id: number;
  title: string;
  content: string;
  description: string;
  example: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
  categories: string[];
  tags: string[];
};

export type PromptFilters = {
  q?: string;
  category?: string;
  favorite?: boolean;
};

export type PromptPayload = {
  title: string;
  content: string;
  description: string;
  example: string;
  favorite: boolean;
  categories: string[];
  tags: string[];
};

function mapRowToItem(row: PromptRow): PromptItem {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    description: row.description ?? "",
    example: row.example ?? "",
    favorite: row.favorite === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    categories: [],
    tags: [],
  };
}

async function hydratePrompt(db: PromptDb, row: PromptRow): Promise<PromptItem> {
  const item = mapRowToItem(row);
  const [categories, tags] = await Promise.all([
    getCategoryNamesForPrompt(row.id, db),
    getTagsForPrompt(row.id, db),
  ]);

  return {
    ...item,
    categories,
    tags,
  };
}

function buildSearchClause(): string {
  return `
    (
      lower(p.title) LIKE lower(:search) OR
      lower(COALESCE(p.content, '')) LIKE lower(:search) OR
      lower(COALESCE(p.description, '')) LIKE lower(:search) OR
      lower(COALESCE(p.example, '')) LIKE lower(:search) OR
      EXISTS (
        SELECT 1
        FROM prompt_tags pt
        WHERE pt.prompt_id = p.id AND lower(pt.name) LIKE lower(:search)
      ) OR
      EXISTS (
        SELECT 1
        FROM prompt_categories pc
        INNER JOIN categories c ON c.id = pc.category_id
        WHERE pc.prompt_id = p.id AND lower(c.name) LIKE lower(:search)
      )
    )
  `;
}

export async function listPrompts(filters: PromptFilters = {}): Promise<PromptItem[]> {
  const db = await getDb();
  const whereParts: string[] = ["1 = 1"];
  const params: Record<string, string | number> = {};

  if (filters.q) {
    params.search = `%${normalizeText(filters.q)}%`;
    whereParts.push(buildSearchClause());
  }

  if (typeof filters.favorite === "boolean") {
    params.favorite = filters.favorite ? 1 : 0;
    whereParts.push("p.favorite = :favorite");
  }

  if (filters.category) {
    params.category = normalizeText(filters.category);
    whereParts.push(`
      EXISTS (
        SELECT 1
        FROM prompt_categories pc
        INNER JOIN categories c ON c.id = pc.category_id
        WHERE pc.prompt_id = p.id AND c.slug = :category
      )
    `);
  }

  const rows = (await db.all(
    `
    SELECT p.id, p.title, p.content, p.description, p.example, p.favorite, p.created_at, p.updated_at
    FROM prompts p
    WHERE ${whereParts.join(" AND ")}
    ORDER BY p.favorite DESC, p.updated_at DESC, p.id DESC
    `,
    params,
  )) as PromptRow[];

  return Promise.all(rows.map((row) => hydratePrompt(db, row)));
}

export async function getPromptById(id: number, db?: PromptDb): Promise<PromptItem | null> {
  const database = db ?? (await getDb());
  const row = await database.get<PromptRow>(
    `
    SELECT id, title, content, description, example, favorite, created_at, updated_at
    FROM prompts
    WHERE id = ?
    `,
    [id],
  );

  if (!row) {
    return null;
  }

  return hydratePrompt(database, row);
}

export async function createPrompt(payload: PromptPayload): Promise<PromptItem> {
  return withTransaction(async (db) => {
    const result = await db.run(
      `
      INSERT INTO prompts (title, content, description, example, favorite)
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        payload.title,
        payload.content,
        payload.description || null,
        payload.example || null,
        payload.favorite ? 1 : 0,
      ],
    );

    const promptId = Number(result.lastID);
    await replacePromptCategories(db, promptId, payload.categories);
    await replacePromptTags(db, promptId, payload.tags);

    const item = await getPromptById(promptId, db);
    if (!item) {
      throw new Error("ไม่สามารถสร้าง prompt ได้");
    }

    return item;
  });
}

export async function updatePrompt(id: number, payload: PromptPayload): Promise<PromptItem | null> {
  return withTransaction(async (db) => {
    const result = await db.run(
      `
      UPDATE prompts
      SET title = ?, content = ?, description = ?, example = ?, favorite = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
      `,
      [
        payload.title,
        payload.content,
        payload.description || null,
        payload.example || null,
        payload.favorite ? 1 : 0,
        id,
      ],
    );

    if (!result.changes) {
      return null;
    }

    await replacePromptCategories(db, id, payload.categories);
    await replacePromptTags(db, id, payload.tags);

    return getPromptById(id, db);
  });
}

export async function setPromptFavorite(id: number, favorite: boolean): Promise<void> {
  const db = await getDb();
  await db.run(
    `
    UPDATE prompts
    SET favorite = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
    `,
    [favorite ? 1 : 0, id],
  );
}

export async function deletePrompt(id: number): Promise<void> {
  const db = await getDb();
  await db.run("DELETE FROM prompts WHERE id = ?", [id]);
}

export async function listPromptCategories(): Promise<string[]> {
  const db = await getDb();
  const rows = (await db.all(
    `
    SELECT DISTINCT c.name
    FROM categories c
    INNER JOIN prompt_categories pc ON pc.category_id = c.id
    ORDER BY lower(c.name), c.name
    `,
  )) as Array<{ name: string }>;

  return rows.map((row) => row.name);
}

export function normalizePromptPayload(payload: PromptPayload): PromptPayload {
  return {
    title: normalizeText(payload.title),
    content: normalizeText(payload.content),
    description: normalizeText(payload.description),
    example: normalizeText(payload.example),
    favorite: payload.favorite,
    categories: normalizeList(payload.categories),
    tags: normalizeList(payload.tags),
  };
}

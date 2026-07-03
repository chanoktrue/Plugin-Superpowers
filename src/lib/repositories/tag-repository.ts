import type { PromptDb } from "../db";
import { getDb } from "../db";
import { normalizeList } from "../utils";

export async function listTags(): Promise<string[]> {
  const db = await getDb();
  const rows = (await db.all(
    `
    SELECT name
    FROM prompt_tags
    GROUP BY lower(name), name
    ORDER BY lower(name), name
    `,
  )) as Array<{ name: string }>;

  return rows.map((row) => row.name);
}

export async function getTagsForPrompt(promptId: number, db?: PromptDb): Promise<string[]> {
  const database = db ?? (await getDb());
  const rows = (await database.all(
    `
    SELECT name
    FROM prompt_tags
    WHERE prompt_id = ?
    ORDER BY lower(name), name
    `,
    [promptId],
  )) as Array<{ name: string }>;

  return rows.map((row) => row.name);
}

export async function replacePromptTags(db: PromptDb, promptId: number, tags: string[]): Promise<void> {
  await db.run("DELETE FROM prompt_tags WHERE prompt_id = ?", [promptId]);

  for (const tag of normalizeList(tags)) {
    await db.run("INSERT INTO prompt_tags (prompt_id, name) VALUES (?, ?)", [promptId, tag]);
  }
}

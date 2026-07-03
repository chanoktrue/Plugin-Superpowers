"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createPrompt,
  deletePrompt,
  normalizePromptPayload,
  setPromptFavorite,
  updatePrompt,
  type PromptPayload,
} from "@/lib/repositories/prompt-repository";
import { parseJsonStringArray, normalizeText } from "@/lib/utils";
import {
  parsePromptFormErrors,
  promptDraftSchema,
  type PromptFormState,
} from "@/lib/validation";

function readPromptPayload(formData: FormData): PromptPayload {
  return {
    title: normalizeText(formData.get("title")),
    content: normalizeText(formData.get("content")),
    description: normalizeText(formData.get("description")),
    example: normalizeText(formData.get("example")),
    favorite: formData.get("favorite") === "on",
    categories: parseJsonStringArray(formData.get("categories")),
    tags: parseJsonStringArray(formData.get("tags")),
  };
}

export async function createPromptAction(
  _state: PromptFormState,
  formData: FormData,
): Promise<PromptFormState> {
  const parsed = promptDraftSchema.safeParse(readPromptPayload(formData));
  if (!parsed.success) {
    return { errors: parsePromptFormErrors(parsed.error) };
  }

  const payload = normalizePromptPayload(parsed.data);
  await createPrompt(payload);
  revalidatePath("/prompts");
  redirect("/prompts");
}

export async function updatePromptAction(
  promptId: number,
  _state: PromptFormState,
  formData: FormData,
): Promise<PromptFormState> {
  const parsed = promptDraftSchema.safeParse(readPromptPayload(formData));
  if (!parsed.success) {
    return { errors: parsePromptFormErrors(parsed.error) };
  }

  const payload = normalizePromptPayload(parsed.data);
  const updated = await updatePrompt(promptId, payload);
  if (!updated) {
    return { errors: { form: "ไม่พบ prompt ที่ต้องการแก้ไข" } };
  }

  revalidatePath("/prompts");
  redirect("/prompts");
}

export async function deletePromptAction(promptId: number): Promise<void> {
  await deletePrompt(promptId);
  revalidatePath("/prompts");
  redirect("/prompts");
}

export async function toggleFavoriteAction(promptId: number, nextFavorite: boolean): Promise<void> {
  await setPromptFavorite(promptId, nextFavorite);
  revalidatePath("/prompts");
}

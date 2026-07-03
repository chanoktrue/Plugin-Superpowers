import { z } from "zod";

export const promptDraftSchema = z.object({
  title: z.string().trim().min(1, "กรุณากรอกชื่อ prompt"),
  content: z.string().trim().min(1, "กรุณากรอกเนื้อหา prompt"),
  description: z.string().trim().max(4000).default(""),
  example: z.string().trim().max(4000).default(""),
  favorite: z.boolean(),
  categories: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
});

export type PromptDraft = z.infer<typeof promptDraftSchema>;

export type PromptFormErrors = Partial<
  Record<"title" | "content" | "description" | "example" | "categories" | "tags" | "form", string>
>;

export type PromptFormState = {
  errors?: PromptFormErrors;
  message?: string;
};

export function parsePromptFormErrors(error: z.ZodError): PromptFormErrors {
  const fieldErrors = error.flatten().fieldErrors;
  const errors: PromptFormErrors = {};

  for (const rawKey of Object.keys(fieldErrors)) {
    const key = rawKey as keyof PromptFormErrors;
    const message = fieldErrors[key as keyof typeof fieldErrors]?.[0];
    if (message) {
      errors[key] = message;
    }
  }

  return errors;
}

"use client";

import { useActionState } from "react";
import { CategoryMultiSelect } from "./category-multi-select";
import { TagInput } from "./tag-input";
import type { PromptFormState } from "@/lib/validation";

type PromptFormValues = {
  title: string;
  content: string;
  description: string;
  example: string;
  favorite: boolean;
  categories: string[];
  tags: string[];
};

type PromptFormProps = {
  action: (state: PromptFormState, formData: FormData) => Promise<PromptFormState>;
  submitLabel: string;
  initialValues: PromptFormValues;
  categorySuggestions: string[];
  tagSuggestions: string[];
  cancelHref: string;
};

const initialState: PromptFormState = { errors: {} };

export function PromptForm({
  action,
  submitLabel,
  initialValues,
  categorySuggestions,
  tagSuggestions,
  cancelHref,
}: PromptFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form className="form" action={formAction}>
      {state.errors?.form ? <div className="error">{state.errors.form}</div> : null}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" defaultValue={initialValues.title} />
        {state.errors?.title ? <div className="error">{state.errors.title}</div> : null}
      </div>

      <div className="field">
        <label htmlFor="content">Content</label>
        <textarea id="content" name="content" defaultValue={initialValues.content} />
        {state.errors?.content ? <div className="error">{state.errors.content}</div> : null}
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" defaultValue={initialValues.description} />
        </div>

        <div className="field">
          <label htmlFor="example">Example</label>
          <textarea id="example" name="example" defaultValue={initialValues.example} />
        </div>
      </div>

      <div className="field">
        <label className="pill" style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
          <input type="checkbox" name="favorite" defaultChecked={initialValues.favorite} />
          Favorite
        </label>
      </div>

      <CategoryMultiSelect
        initialValues={initialValues.categories}
        suggestions={categorySuggestions}
      />

      <TagInput initialValues={initialValues.tags} suggestions={tagSuggestions} />

      <div className="topbar">
        <a className="button-secondary" href={cancelHref}>
          Cancel
        </a>
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

# AI Prompt Server Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local/admin AI prompt manager with Next.js and SQLite that supports prompt CRUD, multi-category assignment, tags, favorites, and server-side search/filter.

**Architecture:** Use Next.js App Router with server actions for mutations and server-rendered list/edit pages. Persist data in a single SQLite file with a small normalized schema for prompts, categories, prompt-category links, and tags.

**Tech Stack:** Next.js 15, React 19, TypeScript, SQLite 3, better-sqlite3, Zod, npm.

---

### Task 1: Scaffold the Next.js app in the repo root

**Files:**
- Create: `Plugin-Superpowers/package.json`
- Create: `Plugin-Superpowers/tsconfig.json`
- Create: `Plugin-Superpowers/next.config.ts`
- Create: `Plugin-Superpowers/src/app/layout.tsx`
- Create: `Plugin-Superpowers/src/app/page.tsx`
- Create: `Plugin-Superpowers/src/app/globals.css`
- Create: `Plugin-Superpowers/.gitignore`
- Create: `Plugin-Superpowers/.env.example`

- [ ] **Step 1: Create the app scaffold**

```bash
npx create-next-app@latest . --ts --app --src-dir --eslint --use-npm --import-alias "@/*" --yes
```

- [ ] **Step 2: Add base app files**

```tsx
export default function HomePage() {
  return <main>AI Prompt Server</main>;
}
```

- [ ] **Step 3: Verify the scaffold builds**

Run:

```bash
npm run lint
npm run build
```

Expected: lint and build complete without errors.

- [ ] **Step 4: Commit the scaffold**

```bash
git add .
git commit -m "chore: scaffold nextjs app"
```

### Task 2: Add SQLite schema, connection, and repository helpers

**Files:**
- Create: `Plugin-Superpowers/src/lib/db.ts`
- Create: `Plugin-Superpowers/src/lib/schema.ts`
- Create: `Plugin-Superpowers/src/lib/repositories/prompt-repository.ts`
- Create: `Plugin-Superpowers/src/lib/repositories/category-repository.ts`
- Create: `Plugin-Superpowers/src/lib/repositories/tag-repository.ts`
- Create: `Plugin-Superpowers/data/.gitkeep`

- [ ] **Step 1: Define the schema and connection**

```ts
export type PromptRecord = {
  id: number;
  title: string;
  content: string;
  description: string | null;
  example: string | null;
  favorite: number;
  created_at: string;
  updated_at: string;
};
```

- [ ] **Step 2: Implement SQL helpers for prompts, categories, tags, and joins**

```ts
export function listPrompts(params: {
  q?: string;
  category?: string;
  favorite?: boolean;
}) {
  return [];
}
```

- [ ] **Step 3: Add a database init script**

```ts
export function initDatabase() {
  return true;
}
```

- [ ] **Step 4: Run a smoke check against the DB module**

Run:

```bash
npm run lint
```

Expected: no type or lint errors in the new lib files.

- [ ] **Step 5: Commit the database layer**

```bash
git add src/lib data
git commit -m "feat: add sqlite schema and repositories"
```

### Task 3: Build the prompt list page with search and filters

**Files:**
- Create: `Plugin-Superpowers/src/app/prompts/page.tsx`
- Create: `Plugin-Superpowers/src/app/prompts/loading.tsx`
- Create: `Plugin-Superpowers/src/components/prompt-list.tsx`
- Create: `Plugin-Superpowers/src/components/prompt-search-bar.tsx`
- Create: `Plugin-Superpowers/src/components/favorite-toggle.tsx`

- [ ] **Step 1: Write the list page test expectations in code**

```tsx
export default async function PromptsPage() {
  return <main />;
}
```

- [ ] **Step 2: Implement server-side search and filter rendering**

```tsx
// Render q, favorite, and category filters from searchParams.
```

- [ ] **Step 3: Render prompt cards/table with category and tag badges**

```tsx
// Each prompt shows title, favorite state, categories, tags, and updated time.
```

- [ ] **Step 4: Verify page rendering**

Run:

```bash
npm run lint
npm run build
```

Expected: page compiles and renders from server data.

- [ ] **Step 5: Commit the list page**

```bash
git add src/app/prompts src/components
git commit -m "feat: add prompt list and search"
```

### Task 4: Build create and edit forms with server actions

**Files:**
- Create: `Plugin-Superpowers/src/app/prompts/new/page.tsx`
- Create: `Plugin-Superpowers/src/app/prompts/[id]/edit/page.tsx`
- Create: `Plugin-Superpowers/src/app/prompts/actions.ts`
- Create: `Plugin-Superpowers/src/components/prompt-form.tsx`
- Create: `Plugin-Superpowers/src/components/category-multi-select.tsx`
- Create: `Plugin-Superpowers/src/components/tag-input.tsx`
- Create: `Plugin-Superpowers/src/components/confirm-delete-dialog.tsx`

- [ ] **Step 1: Define the form data contract**

```ts
export type PromptFormData = {
  title: string;
  content: string;
  description?: string;
  example?: string;
  favorite: boolean;
  categories: string[];
  tags: string[];
};
```

- [ ] **Step 2: Implement create/update/delete server actions**

```ts
export async function createPromptAction(formData: FormData) {}
export async function updatePromptAction(id: number, formData: FormData) {}
export async function deletePromptAction(id: number) {}
```

- [ ] **Step 3: Wire the forms to the actions and add validation messages**

```tsx
// Title and content are required; categories/tags/example/description are optional.
```

- [ ] **Step 4: Verify CRUD routes**

Run:

```bash
npm run lint
npm run build
```

Expected: all prompt routes compile and form submission paths are valid.

- [ ] **Step 5: Commit the CRUD forms**

```bash
git add src/app/prompts src/components
git commit -m "feat: add prompt create and edit forms"
```

### Task 5: Add validation, empty states, and final production checks

**Files:**
- Modify: `Plugin-Superpowers/src/lib/**/*.ts`
- Modify: `Plugin-Superpowers/src/app/**/*.tsx`
- Create: `Plugin-Superpowers/README.md`

- [ ] **Step 1: Add Zod validation for every mutation**

```ts
const promptSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
});
```

- [ ] **Step 2: Add empty state and error state UI**

```tsx
// Show a clear empty state when no prompts match the current filter.
```

- [ ] **Step 3: Document local run steps and rollback notes**

```md
npm install
npm run dev
```

- [ ] **Step 4: Run final verification**

Run:

```bash
npm run lint
npm run build
```

Expected: project is ready for local/admin use.

- [ ] **Step 5: Commit the final pass**

```bash
git add .
git commit -m "feat: ship ai prompt server"
```

## Coverage Check
- Prompt CRUD: Task 2, Task 4
- Multi-category support: Task 2, Task 4
- Tags: Task 2, Task 4
- Favorite: Task 2, Task 3, Task 4
- Search/filter: Task 2, Task 3, Task 5
- Local/admin assumptions: Task 1, Task 5


import Link from "next/link";
import type { PromptItem } from "@/lib/repositories/prompt-repository";
import { FavoriteToggle } from "./favorite-toggle";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { deletePromptAction } from "@/app/prompts/actions";
import { formatPromptDateTime, previewText } from "@/lib/utils";

type PromptListProps = {
  prompts: PromptItem[];
};

export function PromptList({ prompts }: PromptListProps) {
  if (!prompts.length) {
    return (
      <div className="empty-state">
        <h2>No prompts yet</h2>
        <p className="muted">สร้าง prompt แรกเพื่อเริ่มจัดเก็บและค้นหาได้ทันที</p>
        <Link className="button" href="/prompts/new">
          Create prompt
        </Link>
      </div>
    );
  }

  return (
    <div className="list">
      {prompts.map((prompt) => (
        <article key={prompt.id} className="prompt-row">
          <div className="prompt-header">
            <div>
              <h3 className="prompt-title">{prompt.title}</h3>
              <p className="muted">{previewText(prompt.content)}</p>
            </div>

            <FavoriteToggle promptId={prompt.id} favorite={prompt.favorite} />
          </div>

          {prompt.description ? <p>{prompt.description}</p> : null}

          <div className="meta">
            {prompt.categories.map((category) => (
              <span key={category} className="badge">
                {category}
              </span>
            ))}
            {prompt.tags.map((tag) => (
              <span key={tag} className="badge">
                #{tag}
              </span>
            ))}
          </div>

          <div className="topbar" style={{ marginTop: 16 }}>
            <span className="muted">Updated {formatPromptDateTime(prompt.updatedAt)}</span>
            <div className="pill-row">
              <Link className="button-secondary" href={`/prompts/${prompt.id}/edit`}>
                Edit
              </Link>
              <ConfirmDeleteDialog action={deletePromptAction.bind(null, prompt.id)} label="Delete" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

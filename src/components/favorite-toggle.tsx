import { toggleFavoriteAction } from "@/app/prompts/actions";

type FavoriteToggleProps = {
  promptId: number;
  favorite: boolean;
};

export function FavoriteToggle({ promptId, favorite }: FavoriteToggleProps) {
  return (
    <form action={toggleFavoriteAction.bind(null, promptId, !favorite)}>
      <button type="submit" className={favorite ? "pill active" : "pill"}>
        {favorite ? "★ Favorite" : "☆ Favorite"}
      </button>
    </form>
  );
}

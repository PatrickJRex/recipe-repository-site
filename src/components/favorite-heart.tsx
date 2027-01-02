"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";
import {
  getFavoriteSlugs,
  getServerFavoriteSlugs,
  subscribeFavorites,
  toggleFavorite,
} from "@/lib/favorites";

export function useFavoriteSlugs() {
  return useSyncExternalStore(
    subscribeFavorites,
    getFavoriteSlugs,
    getServerFavoriteSlugs,
  );
}

export function RecipeFavoriteButton({ slug }: { slug: string }) {
  const favorite = useFavoriteSlugs().includes(slug);

  return (
    <button
      type="button"
      className="text-white print:hidden"
      aria-pressed={favorite}
      onClick={() => toggleFavorite(slug)}
    >
      <Icon
        icon={favorite ? "fa-solid fa-heart" : "fa-regular fa-heart"}
        className="size-6"
      />
      <span className="sr-only">
        {favorite ? "Remove from favorites" : "Add to favorites"}
      </span>
    </button>
  );
}

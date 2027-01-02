import type { RecipePhoto } from "@/lib/recipe-schema";
import { PIXABAY_HOME } from "@/lib/pixabay";

export function PhotoCredit({ photo }: { photo: RecipePhoto }) {
  if (!photo.photographer || !photo.photographerUrl) return null;

  return (
    <p className="text-sm text-muted-foreground">
      Photo by{" "}
      <a
        href={photo.photographerUrl}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4"
      >
        {photo.photographer}
      </a>{" "}
      on{" "}
      <a
        href={photo.photoUrl || PIXABAY_HOME}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4"
      >
        Pixabay
      </a>
    </p>
  );
}

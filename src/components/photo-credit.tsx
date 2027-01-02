import type { RecipePhoto } from "@/lib/recipe-schema";
import { unsplashReferral, UNSPLASH_HOME } from "@/lib/unsplash";

export function PhotoCredit({ photo }: { photo: RecipePhoto }) {
  return (
    <p className="text-sm text-muted-foreground">
      Photo by{" "}
      <a
        href={unsplashReferral(photo.photographerUrl)}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4"
      >
        {photo.photographer}
      </a>{" "}
      on{" "}
      <a
        href={unsplashReferral(UNSPLASH_HOME)}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4"
      >
        Unsplash
      </a>
    </p>
  );
}

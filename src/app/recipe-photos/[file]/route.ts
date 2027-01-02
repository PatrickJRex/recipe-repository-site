import { readStoredPhoto } from "@/lib/recipe-photos-store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const photo = await readStoredPhoto(file);
  if (!photo) return new Response("Not found", { status: 404 });

  return new Response(photo.bytes, {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

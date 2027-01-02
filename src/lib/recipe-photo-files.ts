export const RECIPE_PHOTO_PREFIX = "/recipe-photos/";
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

const PHOTO_NAME =
  /^(?:pixabay-[0-9]+|upload-[a-z0-9]+)\.(?:jpg|jpeg|png|webp)$/;

export function isStoredPhotoName(value: string) {
  return PHOTO_NAME.test(value);
}

export function isStoredPhotoUrl(value: string) {
  return (
    value.startsWith(RECIPE_PHOTO_PREFIX) &&
    isStoredPhotoName(value.slice(RECIPE_PHOTO_PREFIX.length))
  );
}

export function storedPhotoUrl(fileName: string) {
  return `${RECIPE_PHOTO_PREFIX}${fileName}`;
}

export function photoContentType(bytes: Uint8Array) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: "jpg", type: "image/jpeg" } as const;
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { ext: "png", type: "image/png" } as const;
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: "webp", type: "image/webp" } as const;
  }
  return null;
}

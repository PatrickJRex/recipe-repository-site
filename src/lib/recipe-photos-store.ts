import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { GitHubError, readRepoFile, writeRepoFile } from "@/lib/github";
import {
  isStoredPhotoName,
  MAX_PHOTO_BYTES,
  photoContentType,
} from "@/lib/recipe-photo-files";

const PHOTO_DIR = path.join(process.cwd(), "content", "photos");

export class PhotoStoreError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function saveUploadedPhoto(bytes: Buffer) {
  return savePhotoBytes(`upload-${randomBytes(8).toString("hex")}`, bytes);
}

export async function savePhotoBytes(baseName: string, bytes: Buffer) {
  if (bytes.length === 0) {
    throw new PhotoStoreError(400, "That photo file is empty.");
  }
  if (bytes.length > MAX_PHOTO_BYTES) {
    throw new PhotoStoreError(400, "That photo is larger than 8 MB.");
  }

  const kind = photoContentType(bytes);
  if (!kind) {
    throw new PhotoStoreError(400, "Use a JPEG, PNG, or WebP photo.");
  }

  const fileName = `${baseName}.${kind.ext}`;
  if (!isStoredPhotoName(fileName)) {
    throw new PhotoStoreError(400, "That photo can’t be saved.");
  }

  const local = await writeLocalPhoto(fileName, bytes);
  const github = await writeGitHubPhoto(fileName, bytes);
  if (!local && !github) {
    throw new PhotoStoreError(502, "The photo couldn’t be saved.");
  }
  return fileName;
}

export async function readStoredPhoto(fileName: string) {
  if (!isStoredPhotoName(fileName)) return null;

  const local = await readLocalPhoto(fileName);
  if (local) return local;

  const token = process.env.GITHUB_TOKEN;
  if (!token) return null;

  try {
    const file = await readRepoFile(token, `content/photos/${fileName}`);
    if (!file) return null;
    const kind = photoContentType(file.bytes);
    return kind ? { bytes: file.bytes, type: kind.type } : null;
  } catch (error) {
    if (error instanceof GitHubError) return null;
    throw error;
  }
}

async function writeLocalPhoto(fileName: string, bytes: Buffer) {
  try {
    await mkdir(PHOTO_DIR, { recursive: true });
    await writeFile(path.join(PHOTO_DIR, fileName), bytes);
    return true;
  } catch {
    return false;
  }
}

async function readLocalPhoto(fileName: string) {
  try {
    const bytes = await readFile(path.join(PHOTO_DIR, fileName));
    const kind = photoContentType(bytes);
    return kind ? { bytes, type: kind.type } : null;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function writeGitHubPhoto(fileName: string, bytes: Buffer) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return false;

  const repoPath = `content/photos/${fileName}`;
  try {
    const existing = await readRepoFile(token, repoPath);
    await writeRepoFile(token, {
      path: repoPath,
      bytes,
      sha: existing?.sha,
      message: `Add photo ${fileName}`,
    });
    return true;
  } catch {
    return false;
  }
}

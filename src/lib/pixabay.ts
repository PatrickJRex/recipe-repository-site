export const PIXABAY_HOME = "https://pixabay.com/";

export function pixabayUserUrl(user: string, userId: number) {
  return `https://pixabay.com/users/${encodeURIComponent(user)}-${userId}/`;
}

export function isPixabayImageUrl(value: string) {
  return isHttpsHost(value, ["cdn.pixabay.com", "pixabay.com"]);
}

export function isPixabayPageUrl(value: string) {
  return isHttpsHost(value, ["pixabay.com", "www.pixabay.com"]);
}

function isHttpsHost(value: string, hosts: string[]) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && hosts.includes(url.hostname);
  } catch {
    return false;
  }
}

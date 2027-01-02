export const UNSPLASH_APP = "rex-recipes";
export const UNSPLASH_HOME = "https://unsplash.com/";

export function unsplashReferral(url: string) {
  const next = new URL(url);
  next.searchParams.set("utm_source", UNSPLASH_APP);
  next.searchParams.set("utm_medium", "referral");
  return next.toString();
}

export function isUnsplashImageUrl(value: string) {
  return isHttpsHost(value, ["images.unsplash.com", "plus.unsplash.com"]);
}

export function isUnsplashPageUrl(value: string) {
  return isHttpsHost(value, ["unsplash.com"]);
}

export function isUnsplashDownloadLocation(value: string) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "api.unsplash.com" &&
      /^\/photos\/[^/]+\/download$/.test(url.pathname)
    );
  } catch {
    return false;
  }
}

function isHttpsHost(value: string, hosts: string[]) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && hosts.includes(url.hostname);
  } catch {
    return false;
  }
}

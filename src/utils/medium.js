const handle = "@netttttgg69";
export const mediumProfile = `https://medium.com/${handle}`;
export const mediumFeed = `https://medium.com/feed/${handle}`;
export const feedLifetime = 60 * 60 * 1000;

function httpsUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port) return url;
  } catch {
    // An invalid link should only affect its own item.
  }
  return null;
}

export function articleUrl(value) {
  const url = httpsUrl(value);
  if (!url || !/^(?:[\w-]+\.)?medium\.com$/.test(url.hostname) || url.pathname === "/") return null;
  // Medium adds RSS attribution and tracking parameters to each story URL.
  return url.origin + url.pathname;
}

export function coverUrl(value) {
  const url = httpsUrl(value);
  if (!url || !/^(?:cdn-images-\d+|miro|cdn)\.medium\.com$/.test(url.hostname)) return null;
  return url.href;
}

/**
 * Convert common public file-sharing links into image URLs suitable for <img>.
 * The linked file must be publicly accessible ("Anyone with the link").
 */
export function imageSourceFromLink(value: string | null | undefined): string {
  const raw = (value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();

    if (host === "drive.google.com" || host === "docs.google.com") {
      const pathMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
      const id = pathMatch?.[1] || url.searchParams.get("id");
      if (id) return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1600`;
    }

    if (host === "dropbox.com" || host.endsWith(".dropbox.com")) {
      url.searchParams.delete("dl");
      url.searchParams.set("raw", "1");
      return url.toString();
    }

    // Keep direct image URLs and other image-CDN URLs unchanged.
    return raw;
  } catch {
    return raw;
  }
}

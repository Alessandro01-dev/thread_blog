import { createHash } from "node:crypto";

export const CLOUDINARY_FOLDER = "Thread Blog";

export function getCloudinaryPublicId(
  url: string,
  cloudName = process.env.CLOUDINARY_CLOUD_NAME,
): string | null {
  if (!cloudName) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.hostname !== "res.cloudinary.com") return null;

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments[0] !== cloudName) return null;
  if (segments[1] !== "image" || segments[2] !== "upload") return null;

  let decoded: string[];
  try {
    decoded = segments.slice(3).map(decodeURIComponent);
  } catch {
    return null;
  }

  const folderIndex = decoded.indexOf(CLOUDINARY_FOLDER);
  if (folderIndex === -1 || folderIndex === decoded.length - 1) return null;

  const path = decoded.slice(folderIndex).join("/");
  const publicId = path.replace(/\.[^./]+$/, "");
  return publicId.includes("..") ? null : publicId;
}

export async function deleteCloudinaryImage(url: string): Promise<void> {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return;

    const publicId = getCloudinaryPublicId(url, cloudName);
    if (!publicId) return;

    const params = {
      invalidate: "true",
      public_id: publicId,
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const toSign = Object.entries(params)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, value]) => `${key}=${value}`)
      .join("&");
    const signature = createHash("sha1")
      .update(toSign + apiSecret)
      .digest("hex");

    const body = new URLSearchParams({
      ...params,
      api_key: apiKey,
      signature,
    });
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
      { method: "POST", body },
    );
    if (!res.ok) console.error("Cloudinary delete failed:", res.status);
  } catch (error) {
    console.error("Cloudinary delete failed:", error);
  }
}

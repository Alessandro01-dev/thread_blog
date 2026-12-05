export const MAX_COVER_SIZE = 5 * 1024 * 1024;

type SignResponse = {
  cloudName: string;
  apiKey: string;
  signature: string;
  allowed_formats: string;
  folder: string;
  timestamp: number;
  transformation: string;
};

export async function uploadCover(file: File): Promise<string> {
  if (file.size > MAX_COVER_SIZE) {
    throw new Error("The image is too large (max 5 MB)");
  }

  const signResponse = await fetch("/api/uploads/sign", { method: "POST" });
  if (!signResponse.ok) throw new Error("Unable to authorize the upload");
  const sign = (await signResponse.json()) as SignResponse;

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sign.apiKey);
  form.append("timestamp", String(sign.timestamp));
  form.append("signature", sign.signature);
  form.append("folder", sign.folder);
  form.append("allowed_formats", sign.allowed_formats);
  form.append("transformation", sign.transformation);

  const upload = await fetch(
    `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`,
    { method: "POST", body: form },
  );
  if (!upload.ok) throw new Error("Image upload failed");

  const data = (await upload.json()) as { secure_url: string };
  return data.secure_url;
}

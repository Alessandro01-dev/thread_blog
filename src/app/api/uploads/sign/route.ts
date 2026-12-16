import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { CLOUDINARY_FOLDER as FOLDER } from "@/lib/cloudinary";

const ALLOWED_FORMATS = "jpg,jpeg,png,webp";
const TRANSFORMATION = "c_limit,w_2000,h_2000";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { message: "Upload is not configured" },
      { status: 500 },
    );
  }

  const params = {
    allowed_formats: ALLOWED_FORMATS,
    folder: FOLDER,
    timestamp: Math.floor(Date.now() / 1000),
    transformation: TRANSFORMATION,
  };

  const toSign = Object.entries(params)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  const signature = createHash("sha1")
    .update(toSign + apiSecret)
    .digest("hex");

  return NextResponse.json({ cloudName, apiKey, signature, ...params });
}

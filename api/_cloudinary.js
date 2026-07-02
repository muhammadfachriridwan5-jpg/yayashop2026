import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

export function isConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

export function isOwner(request) {
  const header = request.headers.authorization || "";
  if (!header.startsWith("Basic ")) return false;
  try {
    const [email, password] = Buffer.from(header.slice(6), "base64").toString().split(":");
    return Boolean(
      process.env.OWNER_EMAIL &&
      process.env.OWNER_PASSWORD &&
      email === process.env.OWNER_EMAIL &&
      password === process.env.OWNER_PASSWORD
    );
  } catch {
    return false;
  }
}

export function encodeProduct(product) {
  return Buffer.from(JSON.stringify(product), "utf8").toString("base64url");
}

export function decodeProduct(value) {
  return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
}

export { cloudinary };

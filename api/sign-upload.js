import { cloudinary, encodeProduct, isConfigured, isOwner } from "./_cloudinary.js";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Metode tidak didukung." });
  }
  if (!isConfigured()) return response.status(503).json({ error: "Cloudinary belum dikonfigurasi." });
  if (!isOwner(request)) return response.status(401).json({ error: "Akses owner ditolak." });

  const product = request.body?.product;
  if (!product) return response.status(400).json({ error: "Data produk belum lengkap." });

  const timestamp = Math.round(Date.now() / 1000);
  const folder = "yaya-shop/products";
  const context = `product_data=${encodeProduct(product)}`;
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder, context },
    process.env.CLOUDINARY_API_SECRET
  );

  return response.status(200).json({
    timestamp,
    folder,
    context,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME
  });
}

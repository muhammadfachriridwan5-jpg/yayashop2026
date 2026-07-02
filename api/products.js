import { cloudinary, decodeProduct, encodeProduct, isConfigured, isOwner } from "./_cloudinary.js";

function unauthorized(response) {
  return response.status(401).json({ error: "Email atau password owner tidak sesuai." });
}

export default async function handler(request, response) {
  if (!isConfigured()) {
    return response.status(503).json({ error: "Cloudinary belum dikonfigurasi." });
  }

  if (request.method === "GET") {
    try {
      const result = await cloudinary.api.resources({
        type: "upload",
        resource_type: "image",
        prefix: "yaya-shop/products/",
        context: true,
        max_results: 100
      });
      const products = result.resources.flatMap((asset) => {
        try {
          const data = decodeProduct(asset.context?.custom?.product_data || "");
          return [{
            ...data,
            id: asset.public_id,
            public_id: asset.public_id,
            image: asset.secure_url
          }];
        } catch {
          return [];
        }
      });
      return response.status(200).json({ products });
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }

  if (!isOwner(request)) return unauthorized(response);

  if (request.method === "POST") {
    if (request.body?.action === "login") {
      return response.status(200).json({ ok: true });
    }
    try {
      const { public_id, product } = request.body || {};
      if (!public_id || !product) return response.status(400).json({ error: "Data produk belum lengkap." });
      await cloudinary.uploader.explicit(public_id, {
        type: "upload",
        resource_type: "image",
        context: { product_data: encodeProduct(product) }
      });
      return response.status(200).json({ ok: true });
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }

  if (request.method === "DELETE") {
    try {
      const publicId = request.body?.public_id;
      if (!publicId) return response.status(400).json({ error: "Produk tidak ditemukan." });
      await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
      return response.status(200).json({ ok: true });
    } catch (error) {
      return response.status(500).json({ error: error.message });
    }
  }

  response.setHeader("Allow", "GET, POST, DELETE");
  return response.status(405).json({ error: "Metode tidak didukung." });
}

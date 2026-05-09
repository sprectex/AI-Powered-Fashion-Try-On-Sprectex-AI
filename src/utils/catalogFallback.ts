import rawDb from "../data/db.json";
import type { ChatCatalogProduct } from "./fashionChatbotReply";

type DbProduct = (typeof rawDb.products)[number];

/** Bundled catalog so the stylist works when json-server (port 3000) is not running. */
export function getStaticCatalogProducts(): ChatCatalogProduct[] {
  return rawDb.products.map((p: DbProduct) => {
    const colorNotes =
      "color_variants" in p && Array.isArray(p.color_variants)
        ? p.color_variants.map((c) => c.color).join(" ")
        : "";
    const bits = [p.description, colorNotes].filter(Boolean);
    return {
      id: p.id,
      title: p.title,
      price: p.price,
      category: p.category,
      image: typeof p.image === "string" ? p.image : undefined,
      description: bits.length ? bits.join(" ") : p.description,
    };
  });
}

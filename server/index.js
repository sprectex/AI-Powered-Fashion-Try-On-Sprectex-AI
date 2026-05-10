/**
 * Lamsah API — PostgreSQL backend (replaces json-server + db.json at runtime).
 * Set DATABASE_URL in .env or .env.local (repo root). See .env.example
 */
import dotenv from "dotenv";
dotenv.config();
dotenv.config({ path: ".env.local", override: true });

import express from "express";
import cors from "cors";
import pg from "pg";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
const __dirname = dirname(fileURLToPath(import.meta.url));

function shortId(prefix = "LM") {
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

const PORT = Number(process.env.PORT) || 3000;
const conn = process.env.DATABASE_URL;
if (!conn) {
  console.error(
    "Missing DATABASE_URL. In the project root (C:\\Lamsah-Mirror), create .env or .env.local with:\n" +
      "  DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/lamsah\n" +
      "Then run npm run dev again."
  );
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: conn,
  ssl:
    process.env.PGSSL === "true" || /neon\.tech|supabase\.co|render\.com/i.test(conn)
      ? { rejectUnauthorized: false }
      : undefined,
});

function rowToProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    price: row.price,
    image: row.image,
    images: row.images ?? [],
    color_variants: row.color_variants ?? [],
    category: row.category,
    description: row.description ?? "",
    stock: row.stock,
    is_active: row.is_active,
  };
}

async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      price TEXT NOT NULL,
      image TEXT NOT NULL,
      images JSONB NOT NULL DEFAULT '[]'::jsonb,
      color_variants JSONB NOT NULL DEFAULT '[]'::jsonb,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      stock INTEGER,
      is_active BOOLEAN NOT NULL DEFAULT true
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      body JSONB NOT NULL
    );
  `);
}

async function seedIfEmpty() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS c FROM products");
  if (rows[0].c > 0) return;

  const dbPath = join(__dirname, "../src/data/db.json");
  let snapshot;
  try {
    snapshot = JSON.parse(readFileSync(dbPath, "utf8"));
  } catch (e) {
    console.warn("Could not read src/data/db.json for seed:", e.message);
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const p of snapshot.products ?? []) {
      await client.query(
        `INSERT INTO products (
          id, title, price, image, images, color_variants, category, description, stock, is_active
        ) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10)
        ON CONFLICT (id) DO NOTHING`,
        [
          String(p.id),
          p.title,
          String(p.price),
          p.image,
          JSON.stringify(Array.isArray(p.images) ? p.images : []),
          JSON.stringify(Array.isArray(p.color_variants) ? p.color_variants : []),
          p.category,
          p.description ?? "",
          typeof p.stock === "number" ? p.stock : null,
          p.is_active !== false,
        ]
      );
    }
    for (const o of snapshot.orders ?? []) {
      const oid = String(o.id ?? shortId("ord"));
      await client.query(
        `INSERT INTO orders (id, body) VALUES ($1, $2::jsonb) ON CONFLICT (id) DO NOTHING`,
        [oid, JSON.stringify({ ...o, id: oid })]
      );
    }
    await client.query("COMMIT");
    console.log(
      `Seeded ${snapshot.products?.length ?? 0} products and ${snapshot.orders?.length ?? 0} orders from db.json`
    );
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

async function nextProductId() {
  const { rows } = await pool.query("SELECT id FROM products");
  const nums = rows.map((r) => parseInt(String(r.id), 10)).filter((n) => Number.isFinite(n));
  return String(nums.length ? Math.max(...nums) + 1 : 1);
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "2mb" }));

app.get("/products", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, price, image, images, color_variants, category, description, stock, is_active FROM products ORDER BY id"
    );
    res.json(rows.map(rowToProduct));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to list products" });
  }
});

app.get("/products/:id", async (req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, title, price, image, images, color_variants, category, description, stock, is_active FROM products WHERE id = $1",
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rowToProduct(rows[0]));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to load product" });
  }
});

app.post("/products", async (req, res) => {
  try {
    const body = req.body ?? {};
    const id = body.id != null ? String(body.id) : await nextProductId();
    await pool.query(
      `INSERT INTO products (
        id, title, price, image, images, color_variants, category, description, stock, is_active
      ) VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10)`,
      [
        id,
        body.title,
        String(body.price),
        body.image,
        JSON.stringify(Array.isArray(body.images) ? body.images : []),
        JSON.stringify(Array.isArray(body.color_variants) ? body.color_variants : []),
        body.category,
        body.description ?? "",
        typeof body.stock === "number" ? body.stock : null,
        body.is_active !== false,
      ]
    );
    const { rows } = await pool.query(
      "SELECT id, title, price, image, images, color_variants, category, description, stock, is_active FROM products WHERE id = $1",
      [id]
    );
    res.status(201).json(rowToProduct(rows[0]));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to create product" });
  }
});

app.put("/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const body = req.body ?? {};
    await pool.query(
      `UPDATE products SET
        title = $2, price = $3, image = $4, images = $5::jsonb, color_variants = $6::jsonb,
        category = $7, description = $8, stock = $9, is_active = $10
      WHERE id = $1`,
      [
        id,
        body.title,
        String(body.price),
        body.image,
        JSON.stringify(Array.isArray(body.images) ? body.images : []),
        JSON.stringify(Array.isArray(body.color_variants) ? body.color_variants : []),
        body.category,
        body.description ?? "",
        typeof body.stock === "number" ? body.stock : null,
        body.is_active !== false,
      ]
    );
    const { rows } = await pool.query(
      "SELECT id, title, price, image, images, color_variants, category, description, stock, is_active FROM products WHERE id = $1",
      [id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rowToProduct(rows[0]));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update product" });
  }
});

app.patch("/products/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const patch = req.body ?? {};
    const allowed = [
      "stock",
      "is_active",
      "price",
      "title",
      "image",
      "category",
      "description",
      "images",
      "color_variants",
    ];
    const sets = [];
    const vals = [];
    let i = 1;
    for (const k of allowed) {
      if (!(k in patch)) continue;
      const v = patch[k];
      if (k === "images" || k === "color_variants") {
        sets.push(`${k} = $${i}::jsonb`);
        vals.push(JSON.stringify(Array.isArray(v) ? v : []));
      } else if (k === "is_active") {
        sets.push(`is_active = $${i}`);
        vals.push(Boolean(v));
      } else if (k === "stock") {
        sets.push(`stock = $${i}`);
        vals.push(v === null || v === undefined ? null : Number(v));
      } else {
        sets.push(`${k} = $${i}`);
        vals.push(v);
      }
      i++;
    }
    if (!sets.length) return res.status(400).json({ error: "No valid fields" });
    vals.push(id);
    await pool.query(`UPDATE products SET ${sets.join(", ")} WHERE id = $${i}`, vals);
    const { rows } = await pool.query(
      "SELECT id, title, price, image, images, color_variants, category, description, stock, is_active FROM products WHERE id = $1",
      [id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rowToProduct(rows[0]));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to patch product" });
  }
});

app.delete("/products/:id", async (req, res) => {
  try {
    const r = await pool.query("DELETE FROM products WHERE id = $1 RETURNING id", [req.params.id]);
    if (!r.rowCount) return res.status(404).json({ error: "Not found" });
    res.status(204).send();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

function orderEmail(o) {
  const u = o.userEmail ?? o.data?.emailAddress ?? o.customerDetails?.emailAddress ?? "";
  return String(u).toLowerCase().trim();
}

app.get("/orders", async (req, res) => {
  try {
    const emailFilter = req.query.email ? String(req.query.email).toLowerCase().trim() : null;
    const { rows } = await pool.query("SELECT id, body FROM orders");
    let list = rows.map((r) => {
      const b = typeof r.body === "string" ? JSON.parse(r.body) : r.body;
      return { ...b, id: r.id };
    });
    if (emailFilter) {
      list = list.filter((o) => orderEmail(o) === emailFilter);
    }
    list.sort((a, b) => {
      const da = new Date(a.orderDate || a.order_date || 0).getTime();
      const db = new Date(b.orderDate || b.order_date || 0).getTime();
      return db - da;
    });
    res.json(list);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to list orders" });
  }
});

app.patch("/orders/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const { rows } = await pool.query("SELECT body FROM orders WHERE id = $1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    const prev = typeof rows[0].body === "string" ? JSON.parse(rows[0].body) : rows[0].body;
    const next = { ...prev, ...req.body, id };
    await pool.query("UPDATE orders SET body = $2::jsonb WHERE id = $1", [id, JSON.stringify(next)]);
    res.json(next);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update order" });
  }
});

app.post("/orders", async (req, res) => {
  try {
    const body = req.body ?? {};
    const id = body.id != null ? String(body.id) : shortId();
    const doc = { ...body, id };
    await pool.query("INSERT INTO orders (id, body) VALUES ($1, $2::jsonb)", [id, JSON.stringify(doc)]);
    res.status(201).json(doc);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to create order" });
  }
});

async function main() {
  await initSchema();
  await seedIfEmpty();
  app.listen(PORT, () => {
    console.log(`Lamsah API listening on http://localhost:${PORT} (PostgreSQL)`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

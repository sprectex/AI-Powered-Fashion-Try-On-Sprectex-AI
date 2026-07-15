/**
 * Lamsah Mirror smoke test — API + frontend HTTP checks.
 * Requires: npm run dev (Vite :5173 + API :3000)
 *
 * Usage: npm run test:smoke
 */
const API = process.env.SMOKE_API_URL || "http://localhost:3000";
const WEB = process.env.SMOKE_WEB_URL || "http://localhost:5173";

const results = [];

function ok(name, detail = "") {
  results.push({ name, pass: true, detail });
  console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
}
function fail(name, detail = "") {
  results.push({ name, pass: false, detail });
  console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function get(url) {
  const r = await fetch(url);
  const text = await r.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* html or plain */
  }
  return { status: r.status, headers: r.headers, text, json };
}

async function main() {
  console.log("=== Lamsah Mirror smoke test ===");
  console.log(`Web: ${WEB}`);
  console.log(`API: ${API}\n`);

  const pages = [
    "/",
    "/shop",
    "/cart",
    "/checkout",
    "/order-history",
    "/admin",
    "/virtual-studio",
    "/search",
  ];
  for (const p of pages) {
    try {
      const r = await get(WEB + p);
      if (
        r.status === 200 &&
        (r.text.includes("<!DOCTYPE") ||
          r.text.includes("<html") ||
          r.text.includes("root"))
      ) {
        ok(`Frontend ${p}`, `HTTP ${r.status}`);
      } else {
        fail(`Frontend ${p}`, `HTTP ${r.status}, bodyLen=${r.text.length}`);
      }
    } catch (e) {
      fail(`Frontend ${p}`, e.message);
    }
  }

  let products = [];
  try {
    const r = await get(API + "/products");
    if (r.status === 200 && Array.isArray(r.json) && r.json.length > 0) {
      products = r.json;
      ok("GET /products", `${r.json.length} products`);
    } else {
      fail("GET /products", `status=${r.status} isArray=${Array.isArray(r.json)}`);
    }
  } catch (e) {
    fail("GET /products", e.message);
  }

  if (products[0]?.id) {
    try {
      const r = await get(API + `/products/${encodeURIComponent(products[0].id)}`);
      if (r.status === 200 && r.json?.id) {
        ok("GET /products/:id", `id=${r.json.id} title=${r.json.title}`);
      } else {
        fail("GET /products/:id", `status=${r.status}`);
      }
    } catch (e) {
      fail("GET /products/:id", e.message);
    }
  }

  let orderCountBefore = 0;
  try {
    const r = await get(API + "/orders");
    if (r.status === 200 && Array.isArray(r.json)) {
      orderCountBefore = r.json.length;
      ok("GET /orders", `${r.json.length} orders`);
    } else {
      fail("GET /orders", `status=${r.status}`);
    }
  } catch (e) {
    fail("GET /orders", e.message);
  }

  try {
    const r = await get(API + "/orders?email=zainab@gmail.com");
    if (r.status === 200 && Array.isArray(r.json)) {
      ok("GET /orders?email=", `${r.json.length} match(es) for zainab@gmail.com`);
    } else {
      fail("GET /orders?email=", `status=${r.status}`);
    }
  } catch (e) {
    fail("GET /orders?email=", e.message);
  }

  const testId = `LM-TEST-${Date.now().toString(36).toUpperCase()}`;
  const testOrder = {
    id: testId,
    userEmail: "fyp-smoke-test@lamsah.local",
    orderDate: new Date().toISOString(),
    products: [
      {
        id: "1",
        title: "Smoke Test Item",
        price: "1",
        quantity: 1,
        image: "Elegance.png",
      },
    ],
    total: 11,
    paymentMethod: "cod",
    customerDetails: {
      firstName: "Smoke",
      lastName: "Test",
      emailAddress: "fyp-smoke-test@lamsah.local",
      address: "Test Lane",
      city: "Lahore",
    },
    status: "pending",
  };

  try {
    const r = await fetch(API + "/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(testOrder),
    });
    const json = await r.json();
    if (r.status === 201 && json.id === testId) {
      ok("POST /orders", `created ${testId}`);
    } else {
      fail(
        "POST /orders",
        `status=${r.status} body=${JSON.stringify(json).slice(0, 200)}`
      );
    }
  } catch (e) {
    fail("POST /orders", e.message);
  }

  try {
    const r = await get(API + "/orders?email=fyp-smoke-test@lamsah.local");
    const found = Array.isArray(r.json) && r.json.some((o) => o.id === testId);
    if (found) ok("Order readable after create", testId);
    else fail("Order readable after create", "not found in filtered list");
  } catch (e) {
    fail("Order readable after create", e.message);
  }

  try {
    const r = await fetch(API + `/orders/${encodeURIComponent(testId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "confirmed" }),
    });
    const json = await r.json();
    if (r.status === 200 && json.status === "confirmed") {
      ok("PATCH /orders/:id", "status → confirmed");
    } else {
      fail("PATCH /orders/:id", `status=${r.status}`);
    }
  } catch (e) {
    fail("PATCH /orders/:id", e.message);
  }

  try {
    const r = await get(API + "/orders");
    if (r.status === 200 && r.json.length >= orderCountBefore + 1) {
      ok("Order persisted in DB", `count ${orderCountBefore} → ${r.json.length}`);
    } else {
      fail(
        "Order persisted in DB",
        `before=${orderCountBefore} after=${r.json?.length}`
      );
    }
  } catch (e) {
    fail("Order persisted in DB", e.message);
  }

  try {
    const r = await fetch(API + "/products", {
      headers: { Origin: WEB },
    });
    const acao = r.headers.get("access-control-allow-origin");
    if (r.status === 200 && acao) ok("CORS for frontend origin", acao);
    else fail("CORS for frontend origin", `acao=${acao} status=${r.status}`);
  } catch (e) {
    fail("CORS for frontend origin", e.message);
  }

  try {
    const r = await get(API + "/products/__no_such_product__");
    if (r.status === 404) ok("GET missing product → 404");
    else fail("GET missing product → 404", `got ${r.status}`);
  } catch (e) {
    fail("GET missing product → 404", e.message);
  }

  const passed = results.filter((x) => x.pass).length;
  const failed = results.filter((x) => !x.pass).length;
  console.log(
    `\n=== Summary: ${passed} passed, ${failed} failed (${results.length} checks) ===`
  );
  if (failed) {
    console.log("Failed:");
    for (const x of results.filter((r) => !r.pass)) {
      console.log(`  - ${x.name}: ${x.detail}`);
    }
  }
  console.log(
    `\nNote: left test order ${testId} in DB (email fyp-smoke-test@lamsah.local).`
  );
  process.exit(failed ? 1 : 0);
}

main();

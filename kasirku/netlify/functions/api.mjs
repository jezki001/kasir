import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

export const config = { path: "/api/*" };

const J = (o, s = 200) =>
  new Response(JSON.stringify(o), {
    status: s,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const safeEq = (a, b) => {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && timingSafeEqual(A, B);
};

export default async (req) => {
  const p = new URL(req.url).pathname.replace(/^\/api\/?/, "").split("/");
  const m = req.method;
  const db = getStore({ name: "kasirku", consistency: "strong" });
  const imgs = getStore({ name: "kasirku-img", consistency: "strong" });
  const load = async () =>
    (await db.get("data", { type: "json" })) || { items: [], categories: [], nextId: 1 };
  const put = (d) => db.setJSON("data", d);

  // Admin: ubah lewat Environment variables di Netlify (ADMIN_USER, ADMIN_PASS)
  const U = Netlify.env.get("ADMIN_USER") || "barang";
  const P = Netlify.env.get("ADMIN_PASS") || "1234";
  const isAdmin = () => {
    const h = req.headers.get("x-auth") || "";
    try { return safeEq(Buffer.from(h, "base64").toString("utf8"), U + ":" + P); } catch { return false; }
  };
  const needAdmin = async () => {
    await new Promise((r) => setTimeout(r, 800)); // memperlambat tebak-tebakan sandi
    return J({ ok: false, need: "admin", msg: "Khusus admin" }, 401);
  };

  // ---- Baca: terbuka untuk semua ----
  if (m === "GET" && p[0] === "data") return J(await load());
  if (m === "GET" && p[0] === "img") {
    const r = await imgs.getWithMetadata(p[1], { type: "arrayBuffer" });
    if (!r) return new Response("", { status: 404 });
    return new Response(r.data, {
      headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" },
    });
  }

  // ---- Cek login admin ----
  if (m === "POST" && p[0] === "login") return isAdmin() ? J({ ok: true }) : needAdmin();

  // ---- Data awal (hanya jalan kalau data masih kosong) ----
  if (m === "POST" && p[0] === "seed") {
    const d = await load();
    if (d.items.length || d.categories.length) return J({ ok: true });
    const b = await req.json();
    await put({ items: b.items || [], categories: b.categories || [], nextId: b.nextId || 1 });
    return J({ ok: true });
  }

  // ---- Kasir: bayar (opsional PIN kasir jika KASIR_PIN diisi) ----
  if (m === "POST" && p[0] === "checkout") {
    const pin = Netlify.env.get("KASIR_PIN");
    if (pin && !isAdmin() && req.headers.get("x-pin") !== pin) return J({ ok: false, need: "pin", msg: "PIN salah" }, 401);
    const b = await req.json();
    const cart = (b.cart || []).map((c) => ({ id: c.id, qty: Math.floor(+c.qty) }));
    if (!cart.length || cart.some((c) => !(c.qty > 0))) return J({ ok: false, msg: "Keranjang tidak valid" }, 400);
    const d = await load();
    for (const c of cart) {
      const it = d.items.find((x) => x.id == c.id);
      if (!it) return J({ ok: false, msg: "Ada barang yang sudah dihapus" }, 409);
      if (it.stock < c.qty) return J({ ok: false, msg: `Stok ${it.name} tinggal ${it.stock}` }, 409);
    }
    for (const c of cart) d.items.find((x) => x.id == c.id).stock -= c.qty;
    await put(d);
    return J({ ok: true });
  }

  // ---- Semua yang di bawah ini KHUSUS ADMIN ----
  if (!isAdmin()) return needAdmin();

  if (m === "POST" && p[0] === "img") {
    const buf = await req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > 2_000_000) return J({ ok: false, msg: "Foto terlalu besar" }, 400);
    const key = crypto.randomUUID();
    await imgs.set(key, buf);
    return J({ ok: true, url: "/api/img/" + key });
  }

  if (m === "POST" && p[0] === "item") {
    const b = await req.json();
    const d = await load();
    const name = String(b.name || "").trim().slice(0, 100);
    const cat = String(b.cat || "").trim();
    if (!name || !cat) return J({ ok: false, msg: "Nama & kategori wajib" }, 400);
    const barcode = String(b.barcode || "").trim().slice(0, 40);
    if (barcode && d.items.some((x) => x.barcode === barcode && x.id != b.id))
      return J({ ok: false, msg: "Barcode sudah dipakai barang lain" }, 409);
    const o = {
      name, cat, barcode,
      price: Math.max(0, Math.floor(+b.price || 0)),
      stock: Math.max(0, Math.floor(+b.stock || 0)),
      img: String(b.img || ""),
    };
    if (b.id) {
      const it = d.items.find((x) => x.id == b.id);
      if (!it) return J({ ok: false, msg: "Barang tidak ditemukan" }, 404);
      if ((it.img || "") !== o.img && (it.img || "").startsWith("/api/img/")) await imgs.delete(it.img.slice(9));
      Object.assign(it, o);
    } else {
      d.items.push({ id: d.nextId++, ...o });
    }
    await put(d);
    return J({ ok: true });
  }

  if (m === "DELETE" && p[0] === "item") {
    const d = await load();
    const it = d.items.find((x) => x.id == p[1]);
    if (!it) return J({ ok: false, msg: "Barang tidak ditemukan" }, 404);
    if ((it.img || "").startsWith("/api/img/")) await imgs.delete(it.img.slice(9));
    d.items = d.items.filter((x) => x.id != p[1]);
    await put(d);
    return J({ ok: true });
  }

  if (m === "POST" && p[0] === "cat") {
    const b = await req.json();
    const d = await load();
    const name = String(b.name || "").trim().slice(0, 40);
    if (!name) return J({ ok: false, msg: "Nama wajib" }, 400);
    if (d.categories.some((c) => c.name.toLowerCase() === name.toLowerCase()))
      return J({ ok: false, msg: "Kategori sudah ada" }, 400);
    d.categories.push({ name, icon: String(b.icon || "fa-tag"), color: String(b.color || "#64748b") });
    await put(d);
    return J({ ok: true });
  }

  if (m === "DELETE" && p[0] === "cat") {
    const name = decodeURIComponent(p[1] || "");
    const d = await load();
    if (!d.categories.some((c) => c.name === "Lainnya"))
      d.categories.push({ name: "Lainnya", icon: "fa-box", color: "#64748b" });
    d.items.forEach((i) => { if (i.cat === name) i.cat = "Lainnya"; });
    d.categories = d.categories.filter((c) => c.name !== name);
    await put(d);
    return J({ ok: true });
  }

  return J({ ok: false, msg: "Tidak dikenal" }, 404);
};

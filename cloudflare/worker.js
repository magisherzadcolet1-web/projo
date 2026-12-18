// projo en Cloudflare Workers: la misma API que servidor.js, pero en internet.
// Cada clase vive en su propio Durable Object (con su base SQLite), y la web sale de ../web.
// Publicar:  cd cloudflare && npx wrangler deploy
//
// Diferencias con el servidor local:
//  - Las clases se borran solas a los 30 días (con diapositivas y frases).
//  - Cada diapositiva puede pesar como mucho 1,9 MB (el panel del profe manda JPG de 1600 px, que pesan bastante menos).
import { DurableObject } from "cloudflare:workers";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I para no confundirse
const MAX_SLIDE = 1900 * 1024;
const MAX_LINES = 20000; // así una clase nunca pasa de ~40 MB de texto en memoria
const MAX_BYTES = 150 * 1024 * 1024; // como mucho 150 MB de diapositivas por clase
const IDLE = 10 * 60e3; // si el panel del profe lleva 10 min sin dar señales, la clase ya no sale «en directo»
const MAX_SLIDES = 2000;
const LIFETIME = 30 * 24 * 3600e3; // 30 días
const enc = new TextEncoder();

function json(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
function fail(status, message) { return Object.assign(new Error(message), { status }); }
function clean(s, max) { return String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max); }
async function hash(s) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function randomHex(n) { return [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join(""); }
function randomToken() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  let c = "";
  for (let i = 0; i < 6; i++) c += ALPHABET[b[i] % ALPHABET.length];
  return c;
}
async function readBody(req, limit) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > limit) throw fail(413, "too big");
  const buf = await req.arrayBuffer();
  if (buf.byteLength > limit) throw fail(413, "too big");
  return buf;
}
async function readJson(req) {
  const buf = await readBody(req, 64 * 1024);
  try { return JSON.parse(new TextDecoder().decode(buf) || "{}"); } catch (e) { throw fail(400, "bad json"); }
}
function splitPath(url) {
  let p;
  try { p = decodeURIComponent(new URL(url).pathname); } catch (e) { p = "/"; }
  return p.split("/").filter(Boolean);
}

// ---------- Puerta de entrada ----------
export default {
  async fetch(req, env) {
    const parts = splitPath(req.url);
    try {
      if (parts[0] === "api") return await api(req, env, parts);

      // Página de la clase para los alumnos: /c/CODIGO
      if (parts[0] === "c" && parts.length === 2 && /^[A-Za-z0-9]{6}$/.test(parts[1])) {
        const page = await env.ASSETS.fetch(new Request(new URL("/clase", req.url)));
        const res = new Response(page.body, page);
        res.headers.set("Cache-Control", "no-store");
        return res;
      }

      // Imágenes de las diapositivas: /diapositivas/CODIGO/n-xxxx.jpg
      if (parts[0] === "diapositivas" && parts.length === 3 && /^[A-Z0-9]{6}$/.test(parts[1])) {
        return await clase(env, parts[1]).fetch(req);
      }

      return notFound(req, env);
    } catch (e) {
      if (!e.status) console.error(e);
      return json(e.status || 500, { error: e.status ? e.message : "error del servidor" });
    }
  },
};

function clase(env, code) { return env.CLASE.get(env.CLASE.idFromName(code)); }

async function notFound(req, env) {
  const page = await env.ASSETS.fetch(new Request(new URL("/404", req.url)));
  return new Response(page.body, { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

async function api(req, env, parts) {
  // En internet no hay «red de la clase»: los móviles entran por la misma dirección que el profe.
  if (parts[1] === "info" && req.method === "GET") return json(200, { lan: [], port: 0 });
  if (parts[1] !== "clases") return json(404, { error: "no existe" });

  // Crear una clase
  if (parts.length === 2 && req.method === "POST") {
    const ip = req.headers.get("cf-connecting-ip") || "?";
    const limite = env.LIMITE.get(env.LIMITE.idFromName(ip));
    if (!(await limite.permitir())) return json(429, { error: "demasiadas clases seguidas" });
    const body = await readJson(req);
    const nombre = clean(body.nombre, 80) || "Clase sin nombre";
    const token = randomToken();
    const tokenHash = await hash(token);
    for (let i = 0; i < 8; i++) {
      const code = newCode();
      if (await clase(env, code).crear(code, nombre, tokenHash)) return json(201, { code, token, nombre });
    }
    return json(503, { error: "no se ha podido crear la clase" });
  }

  const code = String(parts[2] || "").toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) return json(400, { error: "código no válido" });
  return clase(env, code).fetch(req);
}

// ---------- Una clase ----------
export class Clase extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.listeners = new Set(); // flujos de los móviles conectados
    this.interim = "";
    this.lastProfe = 0;
    this.c = null;
    this.list = null; // lista de diapositivas en memoria, para no leer la tabla en cada consulta
    ctx.blockConcurrencyWhile(async () => { this.c = (await ctx.storage.get("c")) || null; });
  }

  sql(q, ...args) { return this.ctx.storage.sql.exec(q, ...args); }
  save() { return this.ctx.storage.put("c", this.c); }

  async crear(code, nombre, tokenHash) {
    if (this.c) return false; // ese código ya está cogido
    this.sql("CREATE TABLE IF NOT EXISTS lines (id INTEGER PRIMARY KEY, t INTEGER, text TEXT, slide INTEGER)");
    this.sql("CREATE TABLE IF NOT EXISTS slides (n INTEGER PRIMARY KEY, t INTEGER, file TEXT, type TEXT, data BLOB)");
    this.c = { code, nombre, tokenHash, creada: Date.now(), live: false, seq: 0, nextSlide: 0, nslides: 0, nlines: 0 };
    await this.save();
    await this.ctx.storage.setAlarm(this.c.creada + LIFETIME);
    return true;
  }

  // A los 30 días la clase se borra entera.
  async alarm() { await this.borrarTodo(); }

  async borrarTodo() {
    this.broadcast("cerrada", {});
    for (const l of this.listeners) try { l.writer.close(); } catch (e) {}
    this.listeners.clear();
    clearInterval(this.pinger); this.pinger = null;
    this.c = null;
    this.list = null;
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  slideList() {
    if (!this.list) this.list = this.sql("SELECT n, t, file FROM slides ORDER BY n").toArray();
    return this.list;
  }
  slides() { return this.slideList().map(slideOut); }
  lines() { return this.sql("SELECT id, t, text, slide FROM lines ORDER BY id").toArray(); }
  publicInfo() {
    const c = this.c;
    return { code: c.code, nombre: c.nombre, live: this.isLive(), creada: c.creada, diapositivas: c.nslides, frases: c.nlines };
  }
  isLive() { return !!this.c.live && Date.now() - this.lastProfe < IDLE; }
  snapshot() { return { ...this.publicInfo(), slides: this.slides(), lines: this.lines(), interim: this.interim || "" }; }

  // ---------- En directo (Server-Sent Events) ----------
  send(l, msg) {
    // Si un móvil deja de leer, no acumulamos datos para él: cortamos y su navegador se reconecta solo.
    if (l.writer.desiredSize !== null && l.writer.desiredSize < -200) { this.drop(l); return; }
    l.writer.write(enc.encode(msg)).catch(() => this.drop(l));
  }
  drop(l) {
    if (!this.listeners.delete(l)) return;
    try { l.writer.abort(); } catch (e) {}
    if (!this.listeners.size) { clearInterval(this.pinger); this.pinger = null; }
    this.broadcast("gente", { viewers: this.listeners.size });
  }
  broadcast(event, data) {
    const msg = "event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n";
    for (const l of this.listeners) this.send(l, msg);
  }
  stream(req) {
    const { readable, writable } = new TransformStream();
    const l = { writer: writable.getWriter() };
    this.listeners.add(l);
    this.send(l, "retry: 2000\n");
    this.send(l, "event: estado\ndata: " + JSON.stringify(this.snapshot()) + "\n\n");
    this.broadcast("gente", { viewers: this.listeners.size });
    if (req.signal) req.signal.addEventListener("abort", () => this.drop(l));
    if (!this.pinger) this.pinger = setInterval(() => { for (const x of this.listeners) this.send(x, ": ping\n\n"); }, 20000);
    return new Response(readable, {
      headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
    });
  }

  async authorized(req) {
    const h = req.headers.get("authorization") || "";
    const tok = h.startsWith("Bearer ") ? h.slice(7) : "";
    if (!tok) return false;
    const a = enc.encode(await hash(tok)), b = enc.encode(this.c.tokenHash);
    return a.length === b.length && crypto.subtle.timingSafeEqual(a, b);
  }

  async fetch(req) {
    try { return await this.handle(req); } catch (e) {
      if (!e.status) console.error(e);
      return json(e.status || 500, { error: e.status ? e.message : "error del servidor" });
    }
  }

  async handle(req) {
    const parts = splitPath(req.url);
    const c = this.c;

    // Imagen de una diapositiva
    if (parts[0] === "diapositivas") {
      const file = parts[1] + "/" + parts[2];
      const n = parseInt(parts[2], 10); // los nombres son «n-xxxx.jpg»: se busca por n, que es la clave
      const row = c && n > 0 && this.sql("SELECT type, data FROM slides WHERE n = ? AND file = ?", n, file).toArray()[0];
      if (!row) return new Response("No existe", { status: 404 });
      return new Response(row.data, { headers: { "Content-Type": row.type, "Cache-Control": "private, no-store" } });
    }

    if (!c) return json(404, { error: "no existe" });
    const action = parts[3] || "";
    const code = c.code;

    if (!action && req.method === "GET") return json(200, this.publicInfo());
    if (action === "estado" && req.method === "GET") return json(200, this.snapshot());
    if (action === "eventos" && req.method === "GET") return this.stream(req);

    // A partir de aquí, solo el profe (con su llave)
    if (!(await this.authorized(req))) return json(401, { error: "sin permiso" });
    this.lastProfe = Date.now();

    if (action === "comprobar" && req.method === "GET") return json(200, { ...this.publicInfo(), viewers: this.listeners.size, slides: this.slides() });

    if (action === "directo" && req.method === "POST") {
      const body = await readJson(req);
      c.live = !!body.live;
      if (!c.live) this.interim = "";
      await this.save();
      this.broadcast("directo", { live: c.live });
      return json(200, { live: c.live });
    }

    if (action === "nombre" && req.method === "POST") {
      const body = await readJson(req);
      c.nombre = clean(body.nombre, 80) || c.nombre;
      await this.save();
      this.broadcast("nombre", { nombre: c.nombre });
      return json(200, { nombre: c.nombre });
    }

    if (action === "diapositiva" && req.method === "POST") {
      const ctype = String(req.headers.get("content-type") || "");
      const ext = ctype.includes("png") ? ".png" : ctype.includes("webp") ? ".webp" : ctype.includes("jpeg") ? ".jpg" : "";
      if (!ext) return json(415, { error: "tiene que ser una imagen" });
      if (c.nslides >= MAX_SLIDES || (c.bytes || 0) >= MAX_BYTES) return json(409, { error: "demasiadas diapositivas" });
      const buf = await readBody(req, MAX_SLIDE);
      if (buf.byteLength < 100) return json(400, { error: "imagen vacía" });
      if (!this.c) return json(410, { error: "clase borrada" });
      const n = c.nextSlide = (c.nextSlide || 0) + 1; // nunca se repite, aunque se borren diapositivas
      const file = code + "/" + n + "-" + randomHex(4) + ext;
      const t = Date.now();
      const type = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
      const list = this.slideList(); // cargarla antes de insertar, para no contar la nueva dos veces
      this.sql("INSERT INTO slides (n, t, file, type, data) VALUES (?, ?, ?, ?, ?)", n, t, file, type, buf);
      c.nslides++;
      c.bytes = (c.bytes || 0) + buf.byteLength;
      list.push({ n, t, file });
      await this.save();
      const s = slideOut({ n, t, file });
      this.broadcast("diapositiva", s);
      return json(201, s);
    }

    if (action === "diapositiva" && req.method === "DELETE") {
      const n = Number(parts[4]);
      if (!this.sql("SELECT n FROM slides WHERE n = ?", n).toArray().length) return json(404, { error: "no existe" });
      const size = this.sql("SELECT length(data) AS b FROM slides WHERE n = ?", n).one().b || 0;
      this.sql("DELETE FROM slides WHERE n = ?", n);
      c.bytes = Math.max(0, (c.bytes || 0) - size);
      this.list = this.slideList().filter((x) => x.n !== n);
      c.nslides = Math.max(0, c.nslides - 1);
      await this.save();
      this.broadcast("borrada", { n });
      return json(200, { ok: true });
    }

    if (action === "texto" && req.method === "POST") {
      const body = await readJson(req);
      const text = clean(body.text, 2000);
      if (body.final) {
        this.interim = "";
        if (!text) return json(200, { ok: true });
        const list = this.slideList(), last = list.length ? list[list.length - 1].n : 0;
        const line = { id: ++c.seq, t: Date.now(), text, slide: last };
        this.sql("INSERT INTO lines (id, t, text, slide) VALUES (?, ?, ?, ?)", line.id, line.t, line.text, line.slide);
        c.nlines++;
        if (c.nlines > MAX_LINES) {
          this.sql("DELETE FROM lines WHERE id <= ?", line.id - MAX_LINES);
          c.nlines = MAX_LINES;
        }
        await this.save();
        this.broadcast("frase", line);
        return json(201, line);
      }
      if (!c.live) return json(200, { ok: true }); // sin directo no se enseña lo que se está diciendo
      this.interim = text;
      this.broadcast("borrador", { text });
      return json(200, { ok: true });
    }

    if (action === "borrar" && req.method === "POST") {
      await this.borrarTodo();
      return json(200, { ok: true });
    }

    return json(404, { error: "no existe" });
  }
}

function slideOut(s) { return { n: s.n, t: s.t, url: "/diapositivas/" + s.file }; }

// ---------- Freno: como mucho 10 clases nuevas por hora desde la misma dirección ----------
export class Limite extends DurableObject {
  async permitir() {
    const now = Date.now();
    const list = ((await this.ctx.storage.get("t")) || []).filter((t) => now - t < 3600e3);
    if (list.length >= 10) { await this.ctx.storage.put("t", list); return false; }
    list.push(now);
    await this.ctx.storage.put("t", list);
    await this.ctx.storage.setAlarm(now + 3600e3);
    return true;
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}

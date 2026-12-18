// Servidor de projo: sirve la web y lleva las clases en directo.
// Arrancar: node servidor.js   (sin dependencias; Node 18 o más nuevo)
//
// Cómo funciona:
//  - El profe crea una clase (POST /api/clases) y recibe un código de 6 caracteres
//    y una llave secreta que solo guarda su navegador.
//  - Con esa llave sube diapositivas (imágenes de su pantalla) y frases de lo que dice.
//  - Los alumnos abren /c/CODIGO y reciben todo al momento por /api/clases/CODIGO/eventos.
//  - Todo se guarda en la carpeta datos/ para que la clase se pueda repasar después.
const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");

const root = path.join(__dirname, "web");
const dataDir = process.env.PROJO_DATOS || path.join(__dirname, "datos");
const slidesDir = path.join(dataDir, "diapositivas");
const dbFile = path.join(dataDir, "clases.json");
const port = Number(process.env.PORT) || 4317;
const host = process.env.HOST || "0.0.0.0";

const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp",
  ".json": "application/json; charset=utf-8", ".ico": "image/x-icon",
};
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I para no confundirse
const MAX_SLIDE = 6 * 1024 * 1024;
const MAX_LINES = 80000; // un curso entero de clases con el mismo código
const MAX_SLIDES = 2000;

fs.mkdirSync(slidesDir, { recursive: true });

// ---------- Datos ----------
let db = { clases: {} };
try {
  db = JSON.parse(fs.readFileSync(dbFile, "utf8"));
} catch (e) {
  // Si el archivo no existe, empezamos de cero. Si existe pero no se puede leer, paramos:
  // así nunca se sobrescriben las clases guardadas con una base vacía.
  if (e.code !== "ENOENT") {
    console.error("No se puede leer " + dbFile + ": " + e.message + "\nArréglalo o muévelo antes de arrancar projo.");
    process.exit(1);
  }
}
if (!db.clases) db.clases = {};
for (const c of Object.values(db.clases)) {
  c.live = false; // al reiniciar, ninguna clase está en directo
  c.interim = "";
  if (!c.nextSlide) c.nextSlide = c.slides.reduce((m, x) => Math.max(m, x.n), 0);
}

// Guardado: una sola escritura a la vez; si hay cambios mientras se escribe, se vuelve a guardar al acabar.
let saveTimer = null, writing = false, dirty = false, waiters = [];
function flush() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (writing) return;
  if (!dirty) { const w = waiters; waiters = []; w.forEach((r) => r(null)); return; }
  writing = true;
  dirty = false;
  const done = waiters; waiters = [];
  const data = JSON.stringify(db, (k, v) => (k === "interim" ? undefined : v));
  const tmp = dbFile + ".tmp";
  fs.writeFile(tmp, data, (err) => {
    const finish = (e) => {
      if (e) { console.error("No se pudo guardar:", e.message); dirty = true; }
      writing = false;
      done.forEach((r) => r(e || null));
      if (dirty || waiters.length) saveTimer = setTimeout(flush, e ? 1000 : 0);
    };
    if (err) return finish(err);
    fs.rename(tmp, dbFile, finish);
  });
}
function save() { dirty = true; if (!saveTimer && !writing) saveTimer = setTimeout(flush, 400); }
// Para lo importante (crear o borrar una clase): espera a que esté en disco y avisa si no se ha podido.
function saveNow() {
  return new Promise((ok, fail) => {
    dirty = true;
    waiters.push((e) => (e ? fail(Object.assign(new Error("no se ha podido guardar en el disco"), { status: 507 })) : ok()));
    flush();
  });
}

function newCode() {
  for (;;) {
    let c = "";
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) c += ALPHABET[bytes[i] % ALPHABET.length];
    if (!db.clases[c]) return c;
  }
}
const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");

function publicInfo(c) {
  return {
    code: c.code, nombre: c.nombre, live: !!c.live, creada: c.creada,
    diapositivas: c.slides.length, frases: c.lines.length,
  };
}
function snapshot(c) {
  return {
    ...publicInfo(c),
    slides: c.slides.map(slideOut),
    lines: c.lines,
    interim: c.interim || "",
  };
}
function slideOut(s) { return { n: s.n, t: s.t, url: "/diapositivas/" + s.file }; }

// ---------- En directo (Server-Sent Events) ----------
const listeners = new Map(); // code -> Set(res)
function broadcast(code, event, data) {
  const set = listeners.get(code);
  if (!set) return;
  const msg = "event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n";
  for (const res of set) send(res, msg);
}
// Si un móvil deja de leer, no acumulamos datos para él: cortamos y su navegador se reconecta solo.
function send(res, msg) {
  if (res.writableLength > 512 * 1024) { res.destroy(); return; }
  res.write(msg);
}
function viewers(code) { const s = listeners.get(code); return s ? s.size : 0; }
setInterval(() => {
  for (const [code, set] of listeners) for (const res of set) send(res, ": ping\n\n");
}, 20000);

// ---------- Utilidades HTTP ----------
function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (d) => {
      size += d.length;
      if (size > limit) { reject(Object.assign(new Error("too big"), { status: 413 })); req.destroy(); return; }
      chunks.push(d);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
async function readJson(req) {
  const buf = await readBody(req, 64 * 1024);
  try { return JSON.parse(buf.toString("utf8") || "{}"); } catch (e) { throw Object.assign(new Error("bad json"), { status: 400 }); }
}
function authorized(req, c) {
  const h = req.headers.authorization || "";
  const tok = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!tok) return false;
  const a = Buffer.from(hash(tok)), b = Buffer.from(c.tokenHash);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function clean(s, max) { return String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max); }

// Direcciones de este ordenador en la red. Primero las de la wifi o el cable de casa/escuela
// (192.168…, 10…, 172.16–31…); al final las de VPN como Tailscale (100.64–127…), que los móviles no suelen ver.
function lanUrls() {
  const rank = (ip, name) => {
    if (/tailscale|zerotier|vpn|virtual|vethernet|wsl|docker|hyper-v/i.test(name)) return 3;
    if (/^192\.168\./.test(ip) || /^10\./.test(ip) || /^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return 0;
    if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip)) return 2;
    return 1;
  };
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === "IPv4" && !a.internal && !a.address.startsWith("169.254.")) out.push({ url: "http://" + a.address + ":" + port, r: rank(a.address, name) });
    }
  }
  out.sort((a, b) => a.r - b.r);
  // Si hay una red normal, las de VPN ni se ofrecen: solo confunden.
  const normal = out.filter((x) => x.r < 2);
  return (normal.length ? normal : out).map((x) => x.url);
}

function sendFile(res, file, status, extra) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return sendFile(res, path.join(root, "404.html"), 404);
    res.writeHead(status, Object.assign({
      "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": st.size,
    }, extra || {}));
    if (res.req && res.req.method === "HEAD") return res.end();
    const stream = fs.createReadStream(file);
    stream.on("error", () => { if (!res.headersSent) { res.writeHead(404); res.end(); } else res.destroy(); });
    stream.pipe(res);
  });
}

// Freno sencillo: como mucho 30 clases nuevas por hora desde la misma dirección.
const created = new Map();
function allowCreate(ip) {
  const now = Date.now(), list = (created.get(ip) || []).filter((t) => now - t < 3600e3);
  if (list.length >= 30) { created.set(ip, list); return false; }
  list.push(now);
  created.set(ip, list);
  return true;
}

// ---------- API ----------
async function api(req, res, parts) {
  // parts: ["api", "clases", CODE?, accion?]
  if (parts[1] === "info" && req.method === "GET") return json(res, 200, { lan: lanUrls(), port });

  if (parts[1] !== "clases") return json(res, 404, { error: "no existe" });

  // Crear una clase
  if (parts.length === 2 && req.method === "POST") {
    if (!allowCreate(req.socket.remoteAddress || "")) return json(res, 429, { error: "demasiadas clases seguidas" });
    const body = await readJson(req);
    const nombre = clean(body.nombre, 80) || "Clase sin nombre";
    const code = newCode();
    const token = crypto.randomBytes(24).toString("base64url");
    db.clases[code] = { code, nombre, tokenHash: hash(token), creada: Date.now(), live: false, slides: [], lines: [], seq: 0, nextSlide: 0 };
    try { await saveNow(); } catch (e) { delete db.clases[code]; throw e; }
    return json(res, 201, { code, token, nombre });
  }

  const code = String(parts[2] || "").toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) return json(res, 400, { error: "código no válido" });
  const c = db.clases[code];
  if (!c) return json(res, 404, { error: "no existe" });
  const action = parts[3] || "";

  if (!action && req.method === "GET") return json(res, 200, publicInfo(c));
  if (action === "estado" && req.method === "GET") return json(res, 200, snapshot(c));

  if (action === "eventos" && req.method === "GET") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.write("retry: 2000\n");
    res.write("event: estado\ndata: " + JSON.stringify(snapshot(c)) + "\n\n");
    if (!listeners.has(code)) listeners.set(code, new Set());
    listeners.get(code).add(res);
    broadcast(code, "gente", { viewers: viewers(code) });
    req.on("close", () => {
      const set = listeners.get(code);
      if (set) { set.delete(res); if (!set.size) listeners.delete(code); }
      broadcast(code, "gente", { viewers: viewers(code) });
    });
    return;
  }

  // A partir de aquí, solo el profe (con su llave)
  if (!authorized(req, c)) return json(res, 401, { error: "sin permiso" });

  if (action === "comprobar" && req.method === "GET") return json(res, 200, { ...publicInfo(c), viewers: viewers(code), slides: c.slides.map(slideOut) });

  if (action === "directo" && req.method === "POST") {
    const body = await readJson(req);
    c.live = !!body.live;
    if (!c.live) c.interim = "";
    save();
    broadcast(code, "directo", { live: c.live });
    return json(res, 200, { live: c.live });
  }

  if (action === "nombre" && req.method === "POST") {
    const body = await readJson(req);
    c.nombre = clean(body.nombre, 80) || c.nombre;
    save();
    broadcast(code, "nombre", { nombre: c.nombre });
    return json(res, 200, { nombre: c.nombre });
  }

  if (action === "diapositiva" && req.method === "POST") {
    const ctype = String(req.headers["content-type"] || "");
    const ext = ctype.includes("png") ? ".png" : ctype.includes("webp") ? ".webp" : ctype.includes("jpeg") ? ".jpg" : "";
    if (!ext) return json(res, 415, { error: "tiene que ser una imagen" });
    if (c.slides.length >= MAX_SLIDES) return json(res, 409, { error: "demasiadas diapositivas" });
    const buf = await readBody(req, MAX_SLIDE);
    if (buf.length < 100) return json(res, 400, { error: "imagen vacía" });
    const n = c.nextSlide = (c.nextSlide || 0) + 1; // nunca se repite, aunque se borren diapositivas
    const file = code + "/" + n + "-" + crypto.randomBytes(4).toString("hex") + ext;
    fs.mkdirSync(path.join(slidesDir, code), { recursive: true });
    await fs.promises.writeFile(path.join(slidesDir, file), buf);
    const s = { n, t: Date.now(), file };
    if (!db.clases[code]) return json(res, 410, { error: "clase borrada" });
    c.slides.push(s);
    c.slides.sort((a, b) => a.n - b.n);
    save();
    broadcast(code, "diapositiva", slideOut(s));
    return json(res, 201, slideOut(s));
  }

  if (action === "diapositiva" && req.method === "DELETE") {
    const n = Number(parts[4]);
    const i = c.slides.findIndex((s) => s.n === n);
    if (i < 0) return json(res, 404, { error: "no existe" });
    const [s] = c.slides.splice(i, 1);
    fs.unlink(path.join(slidesDir, s.file), (e) => e && e.code !== "ENOENT" && console.error("No se pudo borrar " + s.file + ":", e.message));
    save();
    broadcast(code, "borrada", { n });
    return json(res, 200, { ok: true });
  }

  if (action === "texto" && req.method === "POST") {
    const body = await readJson(req);
    const text = clean(body.text, 2000);
    if (body.final) {
      c.interim = "";
      if (!text) return json(res, 200, { ok: true });
      const line = { id: ++c.seq, t: Date.now(), text, slide: c.slides.length ? c.slides[c.slides.length - 1].n : 0 };
      c.lines.push(line);
      if (c.lines.length > MAX_LINES) c.lines.splice(0, c.lines.length - MAX_LINES);
      save();
      broadcast(code, "frase", line);
      return json(res, 201, line);
    }
    if (!c.live) return json(res, 200, { ok: true }); // sin directo no se enseña lo que se está diciendo
    c.interim = text;
    broadcast(code, "borrador", { text });
    return json(res, 200, { ok: true });
  }

  if (action === "borrar" && req.method === "POST") {
    // Borrar la clase entera (diapositivas incluidas)
    broadcast(code, "cerrada", {});
    const set = listeners.get(code);
    if (set) for (const r of set) r.end();
    listeners.delete(code);
    delete db.clases[code];
    fs.rm(path.join(slidesDir, code), { recursive: true, force: true }, () => {});
    await saveNow();
    return json(res, 200, { ok: true });
  }

  return json(res, 404, { error: "no existe" });
}

// ---------- Servidor ----------
http.createServer(async (req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split("?")[0]); } catch (e) { p = "/"; }
  const parts = p.split("/").filter(Boolean);
  try {
    if (parts[0] === "api") return await api(req, res, parts);

    // Página de la clase para los alumnos: /c/CODIGO
    if (parts[0] === "c" && parts.length === 2 && /^[A-Za-z0-9]{6}$/.test(parts[1])) {
      return sendFile(res, path.join(root, "clase.html"), 200, { "Cache-Control": "no-store" });
    }

    // Imágenes de las diapositivas
    if (parts[0] === "diapositivas" && parts.length === 3) {
      const file = path.join(slidesDir, path.normalize(parts[1] + "/" + parts[2]));
      if (!file.startsWith(slidesDir + path.sep)) return sendFile(res, path.join(root, "404.html"), 404);
      return sendFile(res, file, 200, { "Cache-Control": "private, no-store" }); // si el profe borra una, que no quede en ninguna caché
    }

    if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "método no permitido" });
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(root, path.normalize(p));
    if (!file.startsWith(root)) return sendFile(res, path.join(root, "404.html"), 404);
    if (!path.extname(file) && fs.existsSync(file + ".html")) return sendFile(res, file + ".html", 200);
    return sendFile(res, file, 200, { "Cache-Control": "no-cache" });
  } catch (e) {
    if (!res.headersSent) json(res, e.status || 500, { error: e.status ? e.message : "error del servidor" });
    if (!e.status) console.error(e);
  }
}).listen(port, host, () => {
  console.log("projo en http://localhost:" + port);
  for (const u of lanUrls()) console.log("  en la red de la clase: " + u);
});

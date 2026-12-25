// Sirve el árbol para "curl dominio" (sin instalar nada) y la versión web a los navegadores.
// Genera los cuadros una vez: node servidor.mjs --grabar     Después: node servidor.mjs
import http from 'node:http';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = new URL('.', import.meta.url).pathname, FPS = 15, SECS = 40, MAX = 40, PER_IP = 3;
const SIZES = { '/': [80, 24], '/m': [120, 35], '/g': [180, 50] };   // chico, mediano, grande
const file = p => `${dir}cuadros/${SIZES[p].join('x')}`;

if (process.argv[2] == '--grabar') {
  fs.mkdirSync(dir + 'cuadros', { recursive: true });
  for (const p in SIZES) {
    const [c, r] = SIZES[p];
    // Mismo código del árbol, cambiando la terminal por un archivo.
    let src = fs.readFileSync(dir + 'arbolito.mjs', 'utf8');
    const a = src.indexOf('/* ---------- teclado'); if (a < 0) throw Error('no encuentro la marca del teclado');
    src = src.slice(0, a).replace(/^if \(!out\.isTTY\).*$/m, '') + `
      out.columns = ${c}; out.rows = ${r - 1}; resize();
      const { writeFileSync } = await import('node:fs'), bufs = [], fines = []; let pos = 0;
      for (let i = 0; i < ${FPS * SECS}; i++) { const b = Buffer.from(render(i / ${FPS}) + '\\x1b[${r};1H'); bufs.push(b); fines.push(pos += b.length); }
      writeFileSync(${JSON.stringify(file(p))}, Buffer.concat(bufs)); writeFileSync(${JSON.stringify(file(p) + '.json')}, JSON.stringify(fines));`;
    execFileSync(process.execPath, ['--input-type=module', '-'], { input: src, stdio: ['pipe', 'inherit', 'inherit'] });
    console.log(file(p), (fs.statSync(file(p)).size / 1e6).toFixed(1), 'MB');
  }
  process.exit();
}

const clips = {};
for (const p in SIZES) clips[p] = { fd: fs.openSync(file(p)), ends: JSON.parse(fs.readFileSync(file(p) + '.json')) };
const web = fs.readFileSync(dir + 'index.html'), ips = new Map(); let live = 0;

http.createServer((req, res) => {
  const path = req.url.split('?')[0];
  const say = (code, text) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(text + '\n'); };
  if (req.method != 'GET' && req.method != 'HEAD') return say(405, 'Solo GET.');
  if (!Object.hasOwn(clips, path)) return say(404, 'Prueba /, /m (120x35) o /g (180x50).');
  if (!/curl|wget|httpie/i.test(req.headers['user-agent'] || '')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', Vary: 'User-Agent' }); return res.end(req.method == 'HEAD' ? '' : web);
  }
  if (req.method == 'HEAD') return say(200, '');
  if (!res.socket) return req.socket.destroy();   // petición encolada en la misma conexión: no ocupa cupo
  // El proxy debe sobrescribir X-Real-IP siempre (nginx: proxy_set_header X-Real-IP $remote_addr).
  const ip = req.headers['x-real-ip'] || req.socket.remoteAddress, mine = ips.get(ip) || 0;
  if (live >= MAX || mine >= PER_IP) return say(503, 'Hay mucha gente viendo el arbolito. Prueba en un minuto.');
  live++; ips.set(ip, mine + 1);
  let timer, over = false;
  res.on('error', () => {});
  res.on('close', () => { over = true; clearTimeout(timer); live--; const n = ips.get(ip) - 1; n ? ips.set(ip, n) : ips.delete(ip); });
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  // Sin pantalla alterna ni cursor oculto: con Ctrl+C la terminal queda bien.
  res.write('\x1b[0m\x1b[2J\x1b[H');
  const { fd, ends } = clips[path], hard = setTimeout(() => req.socket.destroy(), SECS * 3000); res.on('close', () => clearTimeout(hard));
  let i = 0, next = performance.now();
  const step = () => {
    if (over) return;
    if (i == ends.length) return res.end(`\x1b[0m\x1b[${SIZES[path][1]};1H\x1b[K¡Feliz Navidad!  Más grande: agrega /m o /g\n`);
    const a = i ? ends[i - 1] : 0, b = Buffer.allocUnsafe(ends[i] - a); fs.readSync(fd, b, 0, b.length, a); i++;
    next = Math.max(next + 1000 / FPS, performance.now() - 200);
    const go = () => { timer = setTimeout(step, Math.max(0, next - performance.now())); };
    res.write(b) ? go() : res.once('drain', go);
  };
  step();
}).listen(+process.env.PORT || 3850, '127.0.0.1');

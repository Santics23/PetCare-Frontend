// Servidor estático mínimo para probar la app en local, con las mismas cabeceras de vercel.json.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const puerto = Number(process.env.PUERTO || 4173);
const tipos = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };
const cabeceras = Object.fromEntries(JSON.parse(readFileSync(join(raiz, 'vercel.json'), 'utf8')).headers[0].headers.map(h => [h.key, h.value]));

createServer(async (pedido, respuesta) => {
  const ruta = normalize(new URL(pedido.url, 'http://x').pathname);
  const archivo = join(raiz, ruta === sep ? 'index.html' : ruta);
  const publico = archivo === join(raiz, 'index.html') || ['css', 'js'].some(c => archivo.startsWith(join(raiz, c) + sep));
  try {
    if (!publico) throw new Error('fuera del sitio');
    const contenido = await readFile(archivo);
    respuesta.writeHead(200, { ...cabeceras, 'Content-Type': tipos[extname(archivo)] || 'application/octet-stream' });
    respuesta.end(contenido);
  } catch {
    respuesta.writeHead(404).end('No encontrado');
  }
}).listen(puerto, () => console.log(`PetCare en http://localhost:${puerto}`));

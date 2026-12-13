// Monta la aplicación completa sobre el HTML real de index.html.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { waitFor } from '@testing-library/dom';
import { iniciar } from '../../js/app.js';
import { db } from '../../js/store.js';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
const cuerpo = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>')).replace(/<script[\s\S]*?<\/script>|<noscript>[\s\S]*?<\/noscript>/g, '');

export function montar(ruta = '#/', sesion = null) {
  document.body.innerHTML = cuerpo;
  db.sesion = sesion;
  history.replaceState(null, '', ruta);
  return iniciar();
}

export async function irA(ruta, titulo) {
  location.hash = ruta;
  await waitFor(() => {
    if (document.querySelector('h1')?.textContent !== titulo) throw new Error(`Aún no se muestra ${titulo}`);
  });
}

// Convierte el HTML de una pieza en elementos que se pueden consultar.
export function pintarPieza(htmlPieza) {
  document.body.innerHTML = htmlPieza;
  return document.body;
}

// Formato de texto, precios y fechas.
import { fechaDe } from './store.js';

export const e = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const pesos = n => '$' + Number(n).toLocaleString('es-CO');
export const f = (s, op) => new Intl.DateTimeFormat('es-CO', op).format(fechaDe(s)).replace(/[.,]/g, '');
export const corta = s => f(s, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/ de /g, ' ');
export const nombreCorto = u => e(u.nombre.split(' ')[0]);

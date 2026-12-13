// Piezas de interfaz reutilizables. Cada una devuelve HTML.
import { usuario, servicio, mascota, estadoDe, cupos, fechaDe, CATEGORIAS } from './store.js';
import { icono } from './icons.js';
import { e, pesos, f, corta } from './utilidades.js';

export const placaEstado = est => {
  const [ic, txt] = { pendiente: ['wait', 'Pendiente'], confirmada: ['check', 'Confirmada'], rechazada: ['x', 'Rechazada'], cancelada: ['ban', 'Cancelada'], completada: ['done', 'Completada'] }[est];
  return `<span class="estado ${est}">${icono(ic, 16)}${txt}</span>`;
};
export const cajaFecha = s => `<span class="fecha" aria-hidden="true"><b>${fechaDe(s).getDate()}</b>${f(s, { month: 'short' })}</span>`;
export const placas = () => `<div class="placas">${Object.entries(CATEGORIAS).map(([k, v]) => `<a href="#/servicios/${k}"><span class="disco">${icono(k)}</span>${v}</a>`).join('')}</div>`;
export const chip = (nombre, valor, texto, activo, ic = '') => `<label class="chip"><input type="radio" name="${nombre}" value="${e(valor)}" ${activo ? 'checked' : ''}><span>${ic ? icono(ic, 18) : ''}${texto}</span></label>`;
export const campo = (etq, nombre, valor = '', extra = 'type="text" required') => `<label class="campo"><span>${etq}</span><input name="${nombre}" value="${e(valor)}" ${extra}></label>`;
export const volver = (ruta, txt) => `<a href="${ruta}">Volver ${txt}</a>`;
export const errorCaja = '<p class="error" role="alert"></p>';

export const noEncontrado = () => '<h1 tabindex="-1">No encontramos esa página</h1><p><a href="#/">Ir al inicio</a></p>';

export function tarjeta(s) {
  const p = usuario(s.proveedor), c = cupos(s, 1)[0];
  return `<article class="panel"><div class="fila"><div class="crece"><h3><a href="#/servicio/${s.id}">${e(s.nombre)}</a></h3><p>${e(p.nombre)}</p>
    <div class="meta"><span>${icono('pin', 16)}${e(p.zona || 'Sin zona')}</span><span>${icono('clock', 16)}${e(p.horario || 'Horario por definir')}</span><span>${icono('case', 16)}${p.experiencia ? p.experiencia + ' años de experiencia' : 'Proveedor nuevo'}</span></div>
    <p class="cupo">${c ? `Próximo cupo: ${corta(c.fecha)}, ${c.horas[0]}` : 'Sin cupos disponibles'}</p></div>
    <div class="precio"><div><b>${pesos(s.precio)}</b><br><span class="ayuda">por ${s.unidad}</span></div><a class="btn pri" href="#/reservar/${s.id}">Reservar servicio</a></div></div></article>`;
}
export function filaRecibida(s) {
  const est = estadoDe(s), m = mascota(s.mascota);
  return `<div class="fila">${cajaFecha(s.fecha)}<div class="crece"><b>${e(servicio(s.servicio).nombre)}</b><p class="ayuda">${e(usuario(s.dueno).nombre)}. ${e(m.nombre)}, ${e(m.especie.toLowerCase())}. ${corta(s.fecha)}, ${s.hora}${s.noches > 1 ? `, ${s.noches} noches` : ''}${s.notas ? `. “${e(s.notas)}”` : ''}</p></div>${placaEstado(est)}
    ${est === 'pendiente' ? `<div class="chips"><button class="btn peligro" data-accion="rechazar" data-id="${s.id}">Rechazar</button><button class="btn pri" data-accion="aceptar" data-id="${s.id}">Aceptar</button></div>` : ''}</div>`;
}

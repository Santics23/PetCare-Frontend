// Pantallas del proveedor.
import { db, usuario, servicio, mascota, estadoDe, sumar, CATEGORIAS, ZONAS } from '../store.js';
import { e, pesos, f, corta, nombreCorto } from '../utilidades.js';
import { placaEstado, chip, campo, volver, errorCaja, noEncontrado, filaRecibida } from '../componentes.js';
import { contarPorEstado } from '../logica.js';

/* ---------- Proveedor ---------- */
const recibidas = u => db.solicitudes.filter(s => servicio(s.servicio).proveedor === u.id);
const porFecha = (a, b) => a.fecha.localeCompare(b.fecha);
export function pPanel(u) {
  const r = recibidas(u), pend = r.filter(s => estadoDe(s) === 'pendiente').sort(porFecha);
  const agenda = r.filter(s => estadoDe(s) === 'confirmada').sort(porFecha);
  const semana = agenda.filter(s => s.fecha <= sumar(7));
  return `<h1 tabindex="-1">Hola, ${nombreCorto(u)}</h1>
    <div class="cifras">${[[pend.length, 'Pendientes'], [semana.length, 'Citas esta semana'], [db.servicios.filter(s => s.proveedor === u.id && s.activo).length, 'Servicios activos']].map(([n, t]) => `<div class="panel"><b>${n}</b>${t}</div>`).join('')}</div>
    <div class="columnas"><section class="panel"><h2>Por responder</h2>${pend.length ? filaRecibida(pend[0]) : '<p>Estás al día.</p>'}<a href="#/p/solicitudes">Ver todas las solicitudes</a></section>
    <section class="panel lista"><h2>Agenda</h2>${agenda.map(s => `<p><b>${corta(s.fecha)}, ${s.hora}</b><br>${e(servicio(s.servicio).nombre)} con ${e(mascota(s.mascota).nombre)}</p>`).join('') || '<p>Sin citas confirmadas.</p>'}</section></div>
    <p><a href="#/p/perfil">Editar mi perfil público</a></p>`;
}
export function pSolicitudes(u) {
  const orden = { pendiente: 0, confirmada: 1 };
  const r = recibidas(u).sort((a, b) => (orden[estadoDe(a)] ?? 2) - (orden[estadoDe(b)] ?? 2) || porFecha(a, b));
  const n = r.filter(s => estadoDe(s) === 'pendiente').length;
  return `<div><h1 tabindex="-1">Solicitudes</h1><p class="ayuda">Tienes ${n} ${n === 1 ? 'solicitud pendiente' : 'solicitudes pendientes'} de respuesta.</p></div>
    <div class="panel lista">${r.map(filaRecibida).join('') || '<p>Aún no has recibido solicitudes.</p>'}</div>`;
}
export function pServicios(u) {
  const l = db.servicios.filter(s => s.proveedor === u.id);
  return `<div class="titulo"><div><h1 tabindex="-1">Mis servicios</h1><p class="ayuda">Solo los servicios activos aparecen en la búsqueda.</p></div><a class="btn pri" href="#/p/servicios/nuevo">Publicar servicio</a></div>
    <div class="panel lista">${l.map(s => `<div class="fila"><div class="crece"><b>${e(s.nombre)}</b><p class="ayuda">${CATEGORIAS[s.cat]}. ${pesos(s.precio)} por ${s.unidad}</p></div><button class="btn ${s.activo ? 'pri' : 'sec'}" data-accion="activar" data-id="${s.id}" aria-pressed="${s.activo}">${s.activo ? 'Activo' : 'Inactivo'}</button><a class="btn sec" href="#/p/servicios/${s.id}">Editar</a></div>`).join('') || '<p>Todavía no has publicado servicios.</p>'}</div>`;
}
export function pServicioForm(u, id) {
  const s = id === 'nuevo' ? { cat: 'paseo' } : servicio(id);
  if (!s || (s.id && s.proveedor !== u.id)) return noEncontrado();
  return `${volver('#/p/servicios', 'a Mis servicios')}<h1 tabindex="-1">${s.id ? 'Editar servicio' : 'Publicar servicio'}</h1>
    <form class="panel" data-form="servicio" data-id="${s.id || ''}" novalidate>${errorCaja}${campo('Nombre del servicio', 'nombre', s.nombre)}
    <fieldset><legend>Categoría</legend><div class="chips">${Object.entries(CATEGORIAS).map(([k, v]) => chip('cat', k, v, s.cat === k)).join('')}</div></fieldset>
    ${campo('Tarifa en pesos', 'precio', s.precio, 'type="number" required min="1000" step="500"')}${campo('Descripción', 'descripcion', s.descripcion)}
    <button class="btn pri bloque">${s.id ? 'Guardar cambios' : 'Publicar servicio'}</button></form>`;
}
export function pPerfil(u) {
  return `<h1 tabindex="-1">Mi perfil de proveedor</h1><form class="panel" data-form="perfil" novalidate>${errorCaja}
    ${campo('Nombre o negocio', 'nombre', u.nombre)}${campo('Teléfono de contacto', 'telefono', u.telefono, 'type="tel" required')}
    <fieldset><legend>Zona</legend><div class="chips">${ZONAS.map(z => chip('zona', z, z, u.zona === z)).join('')}</div></fieldset>
    ${campo('Horario de atención', 'horario', u.horario)}${campo('Años de experiencia', 'experiencia', u.experiencia, 'type="number" min="0" max="60"')}
    <button class="btn pri bloque">Guardar perfil</button></form>`;
}
export function pReportes(u) {
  const r = recibidas(u).filter(s => s.fecha >= sumar(-30));
  const est = contarPorEstado(r, estadoDe);
  const max = Math.max(1, ...est.map(x => x[1]));
  return `<div><h1 tabindex="-1">Reportes</h1><p class="ayuda">Resumen de tus solicitudes de los últimos 30 días y las próximas.</p></div>
    <div class="columnas"><section class="panel"><h2>Solicitudes por estado</h2>${est.map(([t, n]) => `<div><div class="titulo"><span>${t}</span><b>${n}</b></div><div class="medidor" style="width:${n / max * 100}%"></div></div>`).join('')}</section>
    <section class="panel"><h2>Por servicio</h2>${db.servicios.filter(s => s.proveedor === u.id).map(s => `<p>${e(s.nombre)}: ${r.filter(x => x.servicio === s.id).length}</p>`).join('') || '<p>Sin servicios.</p>'}</section></div>
    <section class="panel lista"><h2>Historial reciente</h2>${r.filter(s => s.fecha < sumar(0)).sort((a, b) => porFecha(b, a)).map(s => `<div class="fila"><b>${f(s.fecha, { day: 'numeric', month: 'short' })}</b><span class="crece">${e(usuario(s.dueno).nombre)}, ${e(servicio(s.servicio).nombre)}</span>${placaEstado(estadoDe(s))}</div>`).join('') || '<p>Sin historial todavía.</p>'}</section>`;
}

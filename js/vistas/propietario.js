// Pantallas del propietario.
import { db, usuario, servicio, mascota, estadoDe, cupos, CATEGORIAS, ZONAS } from '../store.js';
import { icono } from '../icons.js';
import { e, pesos, corta, nombreCorto } from '../utilidades.js';
import { placaEstado, cajaFecha, placas, chip, campo, volver, errorCaja, noEncontrado, tarjeta } from '../componentes.js';
import { ui } from '../estado.js';
import { filtrarServicios } from '../logica.js';

/* ---------- Propietario ---------- */
export function panel(u) {
  const mias = db.solicitudes.filter(s => s.dueno === u.id);
  const prox = mias.filter(s => estadoDe(s) === 'confirmada').sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
  const nov = mias.filter(s => ['confirmada', 'rechazada'].includes(estadoDe(s))).slice(-3).reverse();
  const pets = db.mascotas.filter(m => m.dueno === u.id);
  return `<h1 tabindex="-1">Hola, ${nombreCorto(u)}</h1><h2>Tu próxima cita</h2>
  ${prox ? `<div class="proxima fila">${cajaFecha(prox.fecha)}<div class="crece"><b>${e(servicio(prox.servicio).nombre)} para ${e(mascota(prox.mascota).nombre)}</b><br>${e(usuario(servicio(prox.servicio).proveedor).nombre)}, ${corta(prox.fecha)}, ${prox.hora}</div>${placaEstado('confirmada')}</div>`
    : '<div class="proxima">Aún no tienes citas confirmadas. Elige una categoría para reservar.</div>'}
  <div class="columnas"><section class="panel"><h2>Novedades</h2>${nov.length ? nov.map(s => `<p><b>${e(usuario(servicio(s.servicio).proveedor).nombre)}</b> ${estadoDe(s) === 'confirmada' ? 'confirmó' : 'rechazó'} tu solicitud de ${e(servicio(s.servicio).nombre)} (${corta(s.fecha)}).</p>`).join('') : '<p>Sin novedades por ahora.</p>'}<a class="btn sec" href="#/solicitudes">Ver mis solicitudes</a></section>
  <section class="panel"><h2>Mis mascotas</h2>${pets.length ? pets.map(m => `<div class="fila">${icono(m.especie === 'Gato' ? 'cat' : m.especie === 'Perro' ? 'dog' : 'paw')}<span>${e(m.nombre)}${m.edad ? `, ${e(m.edad)} años` : ''}</span></div>`).join('') : '<p>Todavía no has agregado mascotas.</p>'}<a class="btn sec" href="#/mascotas">Ver mis mascotas</a></section></div>
  <h2>¿Qué necesitas hoy?</h2>${placas()}`;
}
export function servicios(u, cat) {
  const res = filtrarServicios(db.servicios, { categoria: cat, ...ui.filtro }, s => usuario(s.proveedor).zona);
  return `<div><h1 tabindex="-1">${CATEGORIAS[cat] || 'Servicios'}</h1><p class="ayuda">Servicios activos en Sogamoso</p></div>
  <nav class="chips" aria-label="Categorías">${[['', 'Todos'], ...Object.entries(CATEGORIAS)].map(([k, v]) => `<a class="chip" href="#/servicios${k ? '/' + k : ''}" aria-current="${(cat || '') === k}">${k ? icono(k, 18) : ''}${v}</a>`).join('')}</nav>
  <div class="panel" data-filtros>
    <fieldset><legend>¿En qué zona?</legend><div class="chips">${chip('zona', '', 'Todas', !ui.filtro.zona)}${ZONAS.map(z => chip('zona', z, z, ui.filtro.zona === z)).join('')}</div></fieldset>
    <fieldset><legend>¿Hasta cuánto quieres pagar?</legend><div class="chips">${[['', 'Todos'], ['bajo', 'Hasta $30.000'], ['medio', '$30.000 a $60.000'], ['alto', 'Más de $60.000']].map(([k, v]) => chip('precio', k, v, ui.filtro.precio === k)).join('')}</div></fieldset></div>
  <p role="status"><b>${res.length} ${res.length === 1 ? 'servicio encontrado' : 'servicios encontrados'}</b></p>
  ${res.length ? res.map(s => tarjeta(s)).join('') : '<div class="panel"><p>No hay servicios con esos filtros. Prueba otra zona o precio.</p><button class="btn sec" data-accion="limpiar">Quitar filtros</button></div>'}`;
}
export function detalle(u, id) {
  const s = servicio(id); if (!s || !s.activo) return noEncontrado();
  const p = usuario(s.proveedor);
  return `${volver('#/servicios/' + s.cat, 'a ' + CATEGORIAS[s.cat])}<div class="columnas"><div style="display:grid;gap:24px">
    <section class="panel"><p class="ayuda">${CATEGORIAS[s.cat]}</p><h1 tabindex="-1">${e(s.nombre)}</h1><p>${e(s.descripcion)}</p></section>
    <section class="panel"><h2>Sobre ${e(p.nombre)}</h2><p>Experiencia: ${p.experiencia ? p.experiencia + ' años' : 'proveedor nuevo'}</p><p>Zona: ${e(p.zona || 'sin definir')}, Sogamoso</p><p>Horario: ${e(p.horario || 'por definir')}</p><p>Contacto: ${e(p.telefono || 'sin registrar')}</p></section></div>
    <aside class="panel"><h2>${pesos(s.precio)} por ${s.unidad}</h2><h3>Próximos cupos</h3>${cupos(s, 3).map(c => `<p class="ayuda">${corta(c.fecha)}: ${c.horas.join(', ')}</p>`).join('') || '<p>Sin cupos.</p>'}
    <a class="btn pri bloque" href="#/reservar/${s.id}">Reservar servicio</a><p class="ayuda">No pagas nada ahora. El proveedor confirma tu solicitud.</p></aside></div>`;
}
export function reservar(u, id) {
  const s = servicio(id); if (!s || !s.activo) return noEncontrado();
  const pets = db.mascotas.filter(m => m.dueno === u.id), libres = cupos(s);
  const cab = `${volver('#/servicio/' + s.id, 'al servicio')}<h1 tabindex="-1">Reservar servicio</h1><p class="ayuda">${e(s.nombre)} con ${e(usuario(s.proveedor).nombre)}, ${pesos(s.precio)} por ${s.unidad}</p>`;
  if (!pets.length) return `${cab}<div class="panel"><p>Primero agrega tu mascota. Solo tendrás que hacerlo una vez.</p><a class="btn pri" href="#/mascotas/nueva/${s.id}">Agregar mascota</a></div>`;
  return `${cab}<form class="panel" data-form="reserva" data-id="${s.id}" novalidate>${errorCaja}
    <fieldset><legend>¿Para qué mascota?</legend><div class="chips">${pets.map((m, i) => chip('mascota', m.id, e(m.nombre), i === 0, m.especie === 'Gato' ? 'cat' : 'dog')).join('')}</div></fieldset>
    <fieldset><legend>¿Qué día?</legend><div class="chips">${libres.map(c => chip('fecha', c.fecha, corta(c.fecha), false)).join('')}</div></fieldset>
    <fieldset><legend>¿A qué hora?</legend><div class="chips" id="horas"><p class="ayuda">Elige primero un día.</p></div></fieldset>
    ${s.unidad === 'noche' ? `<fieldset><legend>¿Cuántas noches?</legend><div class="chips">${[1, 2, 3].map(n => chip('noches', n, n, n === 1)).join('')}</div></fieldset>` : ''}
    <label class="campo"><span>Notas para el proveedor (opcional)</span><textarea name="notas" maxlength="200" placeholder="Ejemplo: se pone nerviosa con el secador"></textarea></label>
    <p aria-live="polite"><b id="total">Total estimado: ${pesos(s.precio)}</b></p>
    <button class="btn pri bloque">Enviar solicitud</button></form>`;
}
export function enviada(u, id) {
  const sol = db.solicitudes.find(s => s.id === id && s.dueno === u.id); if (!sol) return noEncontrado();
  const s = servicio(sol.servicio);
  return `<div class="panel centrado"><span class="disco chico">${icono('done')}</span><h1 tabindex="-1">Solicitud enviada</h1>${placaEstado('pendiente')}
    <p>Le avisamos a ${e(usuario(s.proveedor).nombre)}. Verás aquí mismo cuando confirme o rechace tu solicitud de ${e(s.nombre)} para ${e(mascota(sol.mascota).nombre)}, el ${corta(sol.fecha)} a las ${sol.hora}.</p>
    <a class="btn pri" href="#/solicitudes">Ver mis solicitudes</a></div>`;
}
export function solicitudes(u) {
  const grupos = { '': () => true, pendiente: x => x === 'pendiente', confirmada: x => x === 'confirmada', final: x => ['rechazada', 'cancelada', 'completada'].includes(x) };
  const lista = db.solicitudes.filter(s => s.dueno === u.id && grupos[ui.estadoFiltro](estadoDe(s))).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return `<div><h1 tabindex="-1">Mis solicitudes</h1><p class="ayuda">Revisa el estado de cada reserva que has solicitado.</p></div>
    <div class="panel" data-filtros><fieldset><legend>Mostrar</legend><div class="chips">${[['', 'Todas'], ['pendiente', 'Pendientes'], ['confirmada', 'Confirmadas'], ['final', 'Finalizadas']].map(([k, v]) => chip('estado', k, v, ui.estadoFiltro === k)).join('')}</div></fieldset></div>
    <div class="panel lista">${lista.length ? lista.map(s => `<div class="fila">${cajaFecha(s.fecha)}<div class="crece"><b>${e(servicio(s.servicio).nombre)}</b><p class="ayuda">${e(usuario(servicio(s.servicio).proveedor).nombre)}. Para ${e(mascota(s.mascota).nombre)}, ${corta(s.fecha)}, ${s.hora}</p></div>${placaEstado(estadoDe(s))}${['pendiente', 'confirmada'].includes(estadoDe(s)) ? `<button class="btn sec" data-accion="cancelar" data-id="${s.id}">Cancelar solicitud</button>` : ''}</div>`).join('') : '<p>No hay solicitudes en esta vista. <a href="#/servicios">Buscar servicios</a></p>'}</div>`;
}
export function mascotas(u) {
  const pets = db.mascotas.filter(m => m.dueno === u.id);
  return `<div class="titulo"><div><h1 tabindex="-1">Mis mascotas</h1><p class="ayuda">Sus datos se usan automáticamente al reservar.</p></div><a class="btn pri" href="#/mascotas/nueva">Agregar mascota</a></div>
    <div class="rejilla">${pets.map(m => `<article class="panel centrado"><span class="disco chico">${icono(m.especie === 'Gato' ? 'cat' : m.especie === 'Perro' ? 'dog' : 'paw')}</span><h3>${e(m.nombre)}</h3><p>${[m.especie, m.raza, m.edad && m.edad + ' años'].filter(Boolean).map(e).join(', ')}</p><p class="ayuda">${e(m.notas || 'Sin observaciones.')}</p><a class="btn sec" href="#/mascotas/editar/${m.id}">Editar</a></article>`).join('') || '<p>Todavía no has agregado mascotas.</p>'}</div>`;
}
export function formMascota(u, modo, id) {
  const m = modo === 'editar' ? mascota(id) : { especie: 'Perro' };
  if (!m || (modo === 'editar' && m.dueno !== u.id)) return noEncontrado();
  return `${volver('#/mascotas', 'a Mis mascotas')}<h1 tabindex="-1">${modo === 'editar' ? 'Editar mascota' : 'Agregar mascota'}</h1>
    <form class="panel" data-form="mascota" data-id="${m.id || ''}" data-volver="${modo === 'nueva' && id ? e(id) : ''}" novalidate>${errorCaja}${campo('Nombre', 'nombre', m.nombre)}
    <fieldset><legend>Especie</legend><div class="chips">${['Perro', 'Gato', 'Otra'].map(x => chip('especie', x, x, m.especie === x)).join('')}</div></fieldset>
    ${campo('Raza (opcional)', 'raza', m.raza, 'type="text"')}${campo('Edad en años (opcional)', 'edad', m.edad, 'type="number" min="0" max="40"')}
    ${campo('Observaciones (opcional)', 'notas', m.notas, 'type="text" maxlength="200" placeholder="Alergias, temperamento, cuidados especiales"')}
    <button class="btn pri bloque">Guardar mascota</button></form>`;
}


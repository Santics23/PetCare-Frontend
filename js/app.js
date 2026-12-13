// Enrutador y pantallas. Cada vista devuelve HTML; los eventos se delegan al final.
const $ = s => document.querySelector(s);
const e = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pesos = n => '$' + Number(n).toLocaleString('es-CO');
const f = (s, op) => new Intl.DateTimeFormat('es-CO', op).format(fechaDe(s)).replace(/[.,]/g, '');
const corta = s => f(s, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/ de /g, ' ');
const nombreCorto = u => e(u.nombre.split(' ')[0]);
let aviso = '';
let filtro = { zona: '', precio: '' };
let estadoFiltro = '';

const ir = (ruta, msg = '') => { aviso = msg; if (location.hash === ruta) pintar(); else location.hash = ruta; };
const placaEstado = est => {
  const [ic, txt] = { pendiente: ['wait', 'Pendiente'], confirmada: ['check', 'Confirmada'], rechazada: ['x', 'Rechazada'], cancelada: ['ban', 'Cancelada'], completada: ['done', 'Completada'] }[est];
  return `<span class="estado ${est}">${icono(ic, 16)}${txt}</span>`;
};
const cajaFecha = s => `<span class="fecha" aria-hidden="true"><b>${fechaDe(s).getDate()}</b>${f(s, { month: 'short' })}</span>`;
const placas = () => `<div class="placas">${Object.entries(CATEGORIAS).map(([k, v]) => `<a href="#/servicios/${k}"><span class="disco">${icono(k)}</span>${v}</a>`).join('')}</div>`;
const chip = (nombre, valor, texto, activo, ic = '') => `<label class="chip"><input type="radio" name="${nombre}" value="${e(valor)}" ${activo ? 'checked' : ''}><span>${ic ? icono(ic, 18) : ''}${texto}</span></label>`;
const campo = (etq, nombre, valor = '', extra = 'type="text" required') => `<label class="campo"><span>${etq}</span><input name="${nombre}" value="${e(valor)}" ${extra}></label>`;
const volver = (ruta, txt) => `<a href="${ruta}">Volver ${txt}</a>`;
const errorCaja = '<p class="error" role="alert"></p>';

const MENU = {
  propietario: [['#/panel', 'Inicio', 'home'], ['#/servicios', 'Servicios', 'search'], ['#/solicitudes', 'Mis solicitudes', 'list', 'Solicitudes'], ['#/mascotas', 'Mis mascotas', 'paw', 'Mascotas']],
  proveedor: [['#/p/panel', 'Panel', 'grid'], ['#/p/solicitudes', 'Solicitudes', 'list'], ['#/p/servicios', 'Mis servicios', 'brief', 'Servicios'], ['#/p/reportes', 'Reportes', 'chart']],
};

/* ---------- Vistas públicas ---------- */
function inicio() {
  return `<div class="hero"><h1>Todo lo que tu mascota necesita en un solo lugar</h1>
    <p>Encuentra veterinaria, peluquería, paseo y cuidado temporal. Compara precios y horarios, y solicita tu reserva sin llamar a nadie.</p>
    <div class="chips"><a class="btn sol" href="#/crear-cuenta">Crear cuenta gratis</a><a class="btn sec" href="#/crear-cuenta/proveedor">Ofrezco servicios</a></div></div>
    <div class="seccion"><h2>Servicios para tu mascota</h2>${placas()}</div>`;
}
function ingresar() {
  return `<form class="panel" data-form="ingresar" novalidate><h1 tabindex="-1">Iniciar sesión</h1>${errorCaja}
    ${campo('Correo electrónico', 'email', '', 'type="email" required autocomplete="email"')}
    ${campo('Contraseña', 'clave', '', 'type="password" required autocomplete="current-password"')}
    <button class="btn pri bloque">Iniciar sesión</button>
    <p>¿Aún no tienes cuenta? <a href="#/crear-cuenta">Crear cuenta</a></p>
    <p class="ayuda">Para probar sin registrarte:</p>
    <button type="button" class="btn sec bloque" data-accion="demo" data-id="camila">Entrar como propietaria de prueba</button>
    <button type="button" class="btn sec bloque" data-accion="demo" data-id="jorge">Entrar como proveedor de prueba</button></form>`;
}
function crearCuenta(rol) {
  return `<form class="panel" data-form="registro" novalidate><h1 tabindex="-1">Crear cuenta</h1>
    <p class="ayuda">Solo necesitamos estos datos. Podrás completar el resto después.</p>${errorCaja}
    <fieldset><legend>¿Cómo usarás PetCare?</legend><div class="chips">${chip('rol', 'propietario', 'Tengo una mascota', rol !== 'proveedor')}${chip('rol', 'proveedor', 'Ofrezco servicios', rol === 'proveedor')}</div></fieldset>
    ${campo('Nombre completo', 'nombre', '', 'type="text" required autocomplete="name"')}
    ${campo('Correo electrónico', 'email', '', 'type="email" required autocomplete="email"')}
    ${campo('Contraseña (mínimo 8 caracteres)', 'clave', '', 'type="password" required minlength="8" autocomplete="new-password"')}
    <label class="check"><input type="checkbox" name="datos" required> Autorizo el tratamiento de mis datos personales conforme a la Ley 1581 de 2012.</label>
    <button class="btn pri bloque">Crear cuenta</button></form>`;
}

/* ---------- Propietario ---------- */
function panel(u) {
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
function servicios(u, cat) {
  const rangos = { '': () => true, bajo: p => p <= 30000, medio: p => p > 30000 && p <= 60000, alto: p => p > 60000 };
  const res = db.servicios.filter(s => s.activo && (!cat || s.cat === cat) && (!filtro.zona || usuario(s.proveedor).zona === filtro.zona) && rangos[filtro.precio](s.precio));
  return `<div><h1 tabindex="-1">${CATEGORIAS[cat] || 'Servicios'}</h1><p class="ayuda">Servicios activos en Sogamoso</p></div>
  <nav class="chips" aria-label="Categorías">${[['', 'Todos'], ...Object.entries(CATEGORIAS)].map(([k, v]) => `<a class="chip" href="#/servicios${k ? '/' + k : ''}" aria-current="${(cat || '') === k}">${k ? icono(k, 18) : ''}${v}</a>`).join('')}</nav>
  <div class="panel" data-filtros>
    <fieldset><legend>¿En qué zona?</legend><div class="chips">${chip('zona', '', 'Todas', !filtro.zona)}${ZONAS.map(z => chip('zona', z, z, filtro.zona === z)).join('')}</div></fieldset>
    <fieldset><legend>¿Hasta cuánto quieres pagar?</legend><div class="chips">${[['', 'Todos'], ['bajo', 'Hasta $30.000'], ['medio', '$30.000 a $60.000'], ['alto', 'Más de $60.000']].map(([k, v]) => chip('precio', k, v, filtro.precio === k)).join('')}</div></fieldset></div>
  <p role="status"><b>${res.length} ${res.length === 1 ? 'servicio encontrado' : 'servicios encontrados'}</b></p>
  ${res.length ? res.map(s => tarjeta(s)).join('') : '<div class="panel"><p>No hay servicios con esos filtros. Prueba otra zona o precio.</p><button class="btn sec" data-accion="limpiar">Quitar filtros</button></div>'}`;
}
function tarjeta(s) {
  const p = usuario(s.proveedor), c = cupos(s, 1)[0];
  return `<article class="panel"><div class="fila"><div class="crece"><h3><a href="#/servicio/${s.id}">${e(s.nombre)}</a></h3><p>${e(p.nombre)}</p>
    <div class="meta"><span>${icono('pin', 16)}${e(p.zona || 'Sin zona')}</span><span>${icono('clock', 16)}${e(p.horario || 'Horario por definir')}</span><span>${icono('case', 16)}${p.experiencia ? p.experiencia + ' años de experiencia' : 'Proveedor nuevo'}</span></div>
    <p class="cupo">${c ? `Próximo cupo: ${corta(c.fecha)}, ${c.horas[0]}` : 'Sin cupos disponibles'}</p></div>
    <div class="precio"><div><b>${pesos(s.precio)}</b><br><span class="ayuda">por ${s.unidad}</span></div><a class="btn pri" href="#/reservar/${s.id}">Reservar servicio</a></div></div></article>`;
}
function detalle(u, id) {
  const s = servicio(id); if (!s || !s.activo) return noEncontrado();
  const p = usuario(s.proveedor);
  return `${volver('#/servicios/' + s.cat, 'a ' + CATEGORIAS[s.cat])}<div class="columnas"><div style="display:grid;gap:24px">
    <section class="panel"><p class="ayuda">${CATEGORIAS[s.cat]}</p><h1 tabindex="-1">${e(s.nombre)}</h1><p>${e(s.descripcion)}</p></section>
    <section class="panel"><h2>Sobre ${e(p.nombre)}</h2><p>Experiencia: ${p.experiencia ? p.experiencia + ' años' : 'proveedor nuevo'}</p><p>Zona: ${e(p.zona || 'sin definir')}, Sogamoso</p><p>Horario: ${e(p.horario || 'por definir')}</p><p>Contacto: ${e(p.telefono || 'sin registrar')}</p></section></div>
    <aside class="panel"><h2>${pesos(s.precio)} por ${s.unidad}</h2><h3>Próximos cupos</h3>${cupos(s, 3).map(c => `<p class="ayuda">${corta(c.fecha)}: ${c.horas.join(', ')}</p>`).join('') || '<p>Sin cupos.</p>'}
    <a class="btn pri bloque" href="#/reservar/${s.id}">Reservar servicio</a><p class="ayuda">No pagas nada ahora. El proveedor confirma tu solicitud.</p></aside></div>`;
}
function reservar(u, id) {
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
function enviada(u, id) {
  const sol = db.solicitudes.find(s => s.id === id && s.dueno === u.id); if (!sol) return noEncontrado();
  const s = servicio(sol.servicio);
  return `<div class="panel centrado"><span class="disco chico">${icono('done')}</span><h1 tabindex="-1">Solicitud enviada</h1>${placaEstado('pendiente')}
    <p>Le avisamos a ${e(usuario(s.proveedor).nombre)}. Verás aquí mismo cuando confirme o rechace tu solicitud de ${e(s.nombre)} para ${e(mascota(sol.mascota).nombre)}, el ${corta(sol.fecha)} a las ${sol.hora}.</p>
    <a class="btn pri" href="#/solicitudes">Ver mis solicitudes</a></div>`;
}
function solicitudes(u) {
  const grupos = { '': () => true, pendiente: x => x === 'pendiente', confirmada: x => x === 'confirmada', final: x => ['rechazada', 'cancelada', 'completada'].includes(x) };
  const lista = db.solicitudes.filter(s => s.dueno === u.id && grupos[estadoFiltro](estadoDe(s))).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return `<div><h1 tabindex="-1">Mis solicitudes</h1><p class="ayuda">Revisa el estado de cada reserva que has solicitado.</p></div>
    <div class="panel" data-filtros><fieldset><legend>Mostrar</legend><div class="chips">${[['', 'Todas'], ['pendiente', 'Pendientes'], ['confirmada', 'Confirmadas'], ['final', 'Finalizadas']].map(([k, v]) => chip('estado', k, v, estadoFiltro === k)).join('')}</div></fieldset></div>
    <div class="panel lista">${lista.length ? lista.map(s => `<div class="fila">${cajaFecha(s.fecha)}<div class="crece"><b>${e(servicio(s.servicio).nombre)}</b><p class="ayuda">${e(usuario(servicio(s.servicio).proveedor).nombre)}. Para ${e(mascota(s.mascota).nombre)}, ${corta(s.fecha)}, ${s.hora}</p></div>${placaEstado(estadoDe(s))}${['pendiente', 'confirmada'].includes(estadoDe(s)) ? `<button class="btn sec" data-accion="cancelar" data-id="${s.id}">Cancelar solicitud</button>` : ''}</div>`).join('') : '<p>No hay solicitudes en esta vista. <a href="#/servicios">Buscar servicios</a></p>'}</div>`;
}
function mascotas(u) {
  const pets = db.mascotas.filter(m => m.dueno === u.id);
  return `<div class="titulo"><div><h1 tabindex="-1">Mis mascotas</h1><p class="ayuda">Sus datos se usan automáticamente al reservar.</p></div><a class="btn pri" href="#/mascotas/nueva">Agregar mascota</a></div>
    <div class="rejilla">${pets.map(m => `<article class="panel centrado"><span class="disco chico">${icono(m.especie === 'Gato' ? 'cat' : m.especie === 'Perro' ? 'dog' : 'paw')}</span><h3>${e(m.nombre)}</h3><p>${[m.especie, m.raza, m.edad && m.edad + ' años'].filter(Boolean).map(e).join(', ')}</p><p class="ayuda">${e(m.notas || 'Sin observaciones.')}</p><a class="btn sec" href="#/mascotas/editar/${m.id}">Editar</a></article>`).join('') || '<p>Todavía no has agregado mascotas.</p>'}</div>`;
}
function formMascota(u, modo, id) {
  const m = modo === 'editar' ? mascota(id) : { especie: 'Perro' };
  if (!m || (modo === 'editar' && m.dueno !== u.id)) return noEncontrado();
  return `${volver('#/mascotas', 'a Mis mascotas')}<h1 tabindex="-1">${modo === 'editar' ? 'Editar mascota' : 'Agregar mascota'}</h1>
    <form class="panel" data-form="mascota" data-id="${m.id || ''}" data-volver="${modo === 'nueva' && id ? e(id) : ''}" novalidate>${errorCaja}${campo('Nombre', 'nombre', m.nombre)}
    <fieldset><legend>Especie</legend><div class="chips">${['Perro', 'Gato', 'Otra'].map(x => chip('especie', x, x, m.especie === x)).join('')}</div></fieldset>
    ${campo('Raza (opcional)', 'raza', m.raza, 'type="text"')}${campo('Edad en años (opcional)', 'edad', m.edad, 'type="number" min="0" max="40"')}
    ${campo('Observaciones (opcional)', 'notas', m.notas, 'type="text" maxlength="200" placeholder="Alergias, temperamento, cuidados especiales"')}
    <button class="btn pri bloque">Guardar mascota</button></form>`;
}

/* ---------- Proveedor ---------- */
const recibidas = u => db.solicitudes.filter(s => servicio(s.servicio).proveedor === u.id);
function filaRecibida(s) {
  const est = estadoDe(s), m = mascota(s.mascota);
  return `<div class="fila">${cajaFecha(s.fecha)}<div class="crece"><b>${e(servicio(s.servicio).nombre)}</b><p class="ayuda">${e(usuario(s.dueno).nombre)}. ${e(m.nombre)}, ${e(m.especie.toLowerCase())}. ${corta(s.fecha)}, ${s.hora}${s.noches > 1 ? `, ${s.noches} noches` : ''}${s.notas ? `. “${e(s.notas)}”` : ''}</p></div>${placaEstado(est)}
    ${est === 'pendiente' ? `<div class="chips"><button class="btn peligro" data-accion="rechazar" data-id="${s.id}">Rechazar</button><button class="btn pri" data-accion="aceptar" data-id="${s.id}">Aceptar</button></div>` : ''}</div>`;
}
const porFecha = (a, b) => a.fecha.localeCompare(b.fecha);
function pPanel(u) {
  const r = recibidas(u), pend = r.filter(s => estadoDe(s) === 'pendiente').sort(porFecha);
  const agenda = r.filter(s => estadoDe(s) === 'confirmada').sort(porFecha);
  const semana = agenda.filter(s => s.fecha <= sumar(7));
  return `<h1 tabindex="-1">Hola, ${nombreCorto(u)}</h1>
    <div class="cifras">${[[pend.length, 'Pendientes'], [semana.length, 'Citas esta semana'], [db.servicios.filter(s => s.proveedor === u.id && s.activo).length, 'Servicios activos']].map(([n, t]) => `<div class="panel"><b>${n}</b>${t}</div>`).join('')}</div>
    <div class="columnas"><section class="panel"><h2>Por responder</h2>${pend.length ? filaRecibida(pend[0]) : '<p>Estás al día.</p>'}<a href="#/p/solicitudes">Ver todas las solicitudes</a></section>
    <section class="panel lista"><h2>Agenda</h2>${agenda.map(s => `<p><b>${corta(s.fecha)}, ${s.hora}</b><br>${e(servicio(s.servicio).nombre)} con ${e(mascota(s.mascota).nombre)}</p>`).join('') || '<p>Sin citas confirmadas.</p>'}</section></div>
    <p><a href="#/p/perfil">Editar mi perfil público</a></p>`;
}
function pSolicitudes(u) {
  const orden = { pendiente: 0, confirmada: 1 };
  const r = recibidas(u).sort((a, b) => (orden[estadoDe(a)] ?? 2) - (orden[estadoDe(b)] ?? 2) || porFecha(a, b));
  const n = r.filter(s => estadoDe(s) === 'pendiente').length;
  return `<div><h1 tabindex="-1">Solicitudes</h1><p class="ayuda">Tienes ${n} ${n === 1 ? 'solicitud pendiente' : 'solicitudes pendientes'} de respuesta.</p></div>
    <div class="panel lista">${r.map(filaRecibida).join('') || '<p>Aún no has recibido solicitudes.</p>'}</div>`;
}
function pServicios(u) {
  const l = db.servicios.filter(s => s.proveedor === u.id);
  return `<div class="titulo"><div><h1 tabindex="-1">Mis servicios</h1><p class="ayuda">Solo los servicios activos aparecen en la búsqueda.</p></div><a class="btn pri" href="#/p/servicios/nuevo">Publicar servicio</a></div>
    <div class="panel lista">${l.map(s => `<div class="fila"><div class="crece"><b>${e(s.nombre)}</b><p class="ayuda">${CATEGORIAS[s.cat]}. ${pesos(s.precio)} por ${s.unidad}</p></div><button class="btn ${s.activo ? 'pri' : 'sec'}" data-accion="activar" data-id="${s.id}" aria-pressed="${s.activo}">${s.activo ? 'Activo' : 'Inactivo'}</button><a class="btn sec" href="#/p/servicios/${s.id}">Editar</a></div>`).join('') || '<p>Todavía no has publicado servicios.</p>'}</div>`;
}
function pServicioForm(u, id) {
  const s = id === 'nuevo' ? { cat: 'paseo' } : servicio(id);
  if (!s || (s.id && s.proveedor !== u.id)) return noEncontrado();
  return `${volver('#/p/servicios', 'a Mis servicios')}<h1 tabindex="-1">${s.id ? 'Editar servicio' : 'Publicar servicio'}</h1>
    <form class="panel" data-form="servicio" data-id="${s.id || ''}" novalidate>${errorCaja}${campo('Nombre del servicio', 'nombre', s.nombre)}
    <fieldset><legend>Categoría</legend><div class="chips">${Object.entries(CATEGORIAS).map(([k, v]) => chip('cat', k, v, s.cat === k)).join('')}</div></fieldset>
    ${campo('Tarifa en pesos', 'precio', s.precio, 'type="number" required min="1000" step="500"')}${campo('Descripción', 'descripcion', s.descripcion)}
    <button class="btn pri bloque">${s.id ? 'Guardar cambios' : 'Publicar servicio'}</button></form>`;
}
function pPerfil(u) {
  return `<h1 tabindex="-1">Mi perfil de proveedor</h1><form class="panel" data-form="perfil" novalidate>${errorCaja}
    ${campo('Nombre o negocio', 'nombre', u.nombre)}${campo('Teléfono de contacto', 'telefono', u.telefono, 'type="tel" required')}
    <fieldset><legend>Zona</legend><div class="chips">${ZONAS.map(z => chip('zona', z, z, u.zona === z)).join('')}</div></fieldset>
    ${campo('Horario de atención', 'horario', u.horario)}${campo('Años de experiencia', 'experiencia', u.experiencia, 'type="number" min="0" max="60"')}
    <button class="btn pri bloque">Guardar perfil</button></form>`;
}
function pReportes(u) {
  const r = recibidas(u).filter(s => s.fecha >= sumar(-30));
  const est = [['Confirmadas y completadas', ['confirmada', 'completada']], ['Pendientes', ['pendiente']], ['Rechazadas', ['rechazada']], ['Canceladas', ['cancelada']]].map(([t, k]) => [t, r.filter(s => k.includes(estadoDe(s))).length]);
  const max = Math.max(1, ...est.map(x => x[1]));
  return `<div><h1 tabindex="-1">Reportes</h1><p class="ayuda">Resumen de tus solicitudes de los últimos 30 días y las próximas.</p></div>
    <div class="columnas"><section class="panel"><h2>Solicitudes por estado</h2>${est.map(([t, n]) => `<div><div class="titulo"><span>${t}</span><b>${n}</b></div><div class="medidor" style="width:${n / max * 100}%"></div></div>`).join('')}</section>
    <section class="panel"><h2>Por servicio</h2>${db.servicios.filter(s => s.proveedor === u.id).map(s => `<p>${e(s.nombre)}: ${r.filter(x => x.servicio === s.id).length}</p>`).join('') || '<p>Sin servicios.</p>'}</section></div>
    <section class="panel lista"><h2>Historial reciente</h2>${r.filter(s => s.fecha < sumar(0)).sort((a, b) => porFecha(b, a)).map(s => `<div class="fila"><b>${f(s.fecha, { day: 'numeric', month: 'short' })}</b><span class="crece">${e(usuario(s.dueno).nombre)}, ${e(servicio(s.servicio).nombre)}</span>${placaEstado(estadoDe(s))}</div>`).join('') || '<p>Sin historial todavía.</p>'}</section>`;
}
const noEncontrado = () => '<h1 tabindex="-1">No encontramos esa página</h1><p><a href="#/">Ir al inicio</a></p>';

/* ---------- Enrutador ---------- */
let rutaAnterior = null;
function pintar() {
  const partes = location.hash.replace(/^#\/?/, '').split('/');
  if (partes[0] === 'contenido') return; // enlace "saltar al contenido"
  const u = yo(), [a = '', b, c] = partes;
  let html, clase = '';
  const publicas = { '': inicio, ingresar, 'crear-cuenta': () => crearCuenta(b) };
  const inicioDe = x => x.rol === 'proveedor' ? '#/p/panel' : '#/panel';
  if (a in publicas) {
    if (u) return void location.replace(inicioDe(u));
    html = publicas[a](); clase = a ? 'angosto' : 'ancho';
  } else if (!u) {
    sessionStorage.setItem('destino', location.hash);
    return void location.replace('#/ingresar');
  } else if ((a === 'p') !== (u.rol === 'proveedor')) {
    return void location.replace(inicioDe(u));
  } else if (a === 'p') {
    const v = { panel: pPanel, solicitudes: pSolicitudes, servicios: c ? () => pServicioForm(u, c) : pServicios, perfil: pPerfil, reportes: pReportes }[b];
    html = v ? v(u) : noEncontrado();
    if (b === 'perfil' || c) clase = 'angosto';
  } else {
    const v = { panel: () => panel(u), servicios: () => servicios(u, b), servicio: () => detalle(u, b), reservar: () => reservar(u, b), enviada: () => enviada(u, b), solicitudes: () => solicitudes(u), mascotas: () => b ? formMascota(u, b, c) : mascotas(u) }[a];
    html = v ? v() : noEncontrado();
    if (['reservar', 'enviada'].includes(a) || (a === 'mascotas' && b)) clase = 'angosto';
  }
  const main = $('#contenido');
  main.className = clase;
  main.innerHTML = (aviso ? `<p class="aviso" role="status">${e(aviso)}</p>` : '') + html;
  aviso = '';
  cabecera(u);
  const titulo = main.querySelector('h1');
  document.title = titulo && a ? `${titulo.textContent} · PetCare` : 'PetCare';
  if (location.hash !== rutaAnterior) {
    scrollTo(0, 0);
    if (rutaAnterior !== null) (titulo?.tabIndex === -1 ? titulo : main).focus({ preventScroll: true });
    rutaAnterior = location.hash;
  }
}
function cabecera(u) {
  const actual = href => location.hash === href || location.hash.startsWith(href + '/') || (href === '#/servicios' && /^#\/(servicio|reservar|enviada)\//.test(location.hash)) ? 'aria-current="page"' : '';
  const enlaces = u ? MENU[u.rol] : [];
  const pend = u ? db.solicitudes.filter(s => u.rol === 'proveedor' ? servicio(s.servicio).proveedor === u.id && estadoDe(s) === 'pendiente' : s.dueno === u.id && estadoDe(s) === 'confirmada').length : 0;
  $('#cabecera').innerHTML = `<div class="barra-sup"><a class="marca" href="#/"><span>${icono('paw')}</span>PetCare</a><nav class="menu" aria-label="Principal">${u
    ? enlaces.map(([h, t]) => `<a class="enlace" href="${h}" ${actual(h)}>${t}</a>`).join('') +
      `<a class="campana" href="${u.rol === 'proveedor' ? '#/p/solicitudes' : '#/solicitudes'}" aria-label="Avisos: ${pend}">${icono('bell')}${pend ? `<b>${pend}</b>` : ''}</a>
       <a href="${u.rol === 'proveedor' ? '#/p/perfil' : '#/panel'}">${icono('user')}<span class="nombre">${nombreCorto(u)}</span></a><a href="#/" data-accion="salir">Salir</a>`
    : '<a href="#/ingresar">Iniciar sesión</a><a class="btn pri" href="#/crear-cuenta">Crear cuenta</a>'}</nav></div>`;
  $('#barra').innerHTML = enlaces.map(([h, t, i, corto]) => `<a href="${h}" ${actual(h)}>${icono(i)}${corto || t}</a>`).join('');
  document.body.classList.toggle('con-sesion', !!u);
}

/* ---------- Eventos ---------- */
function entrar(id) {
  db.sesion = id; guardar();
  const u = yo(), destino = sessionStorage.getItem('destino');
  sessionStorage.removeItem('destino');
  const valido = destino && destino.startsWith('#/p/') === (u.rol === 'proveedor');
  ir(valido ? destino : u.rol === 'proveedor' ? '#/p/panel' : '#/panel');
}
function confirmar(titulo, texto, accion) {
  const d = $('#dialogo');
  $('#dlg-titulo').textContent = titulo; $('#dlg-texto').textContent = texto; $('#dlg-si').textContent = titulo;
  d.returnValue = '';
  d.onclose = () => { if (d.returnValue === 'si') accion(); };
  d.showModal();
}
function cambiarEstado(id, estado, msg) {
  db.solicitudes.find(s => s.id === id).estado = estado; guardar(); aviso = msg; pintar();
}

document.addEventListener('click', ev => {
  if (ev.target.closest('.salto')) { ev.preventDefault(); $('#contenido').focus(); return; }
  const b = ev.target.closest('[data-accion]'); if (!b) return;
  const { accion, id } = b.dataset;
  if (accion === 'demo') entrar(id);
  if (accion === 'salir') { db.sesion = null; guardar(); filtro = { zona: '', precio: '' }; estadoFiltro = ''; }
  if (accion === 'limpiar') { filtro = { zona: '', precio: '' }; pintar(); }
  if (accion === 'cancelar') confirmar('Cancelar solicitud', 'El proveedor dejará de ver esta reserva como activa. Esta acción no se puede deshacer.', () => cambiarEstado(id, 'cancelada', 'Solicitud cancelada.'));
  if (accion === 'rechazar') confirmar('Rechazar solicitud', 'Le avisaremos al propietario que no puedes atenderlo.', () => cambiarEstado(id, 'rechazada', 'Solicitud rechazada. Le avisamos al propietario.'));
  if (accion === 'aceptar') cambiarEstado(id, 'confirmada', 'Solicitud aceptada. Quedó en tu agenda y el propietario ya la ve como confirmada.');
  if (accion === 'activar') { const s = servicio(id); s.activo = !s.activo; guardar(); pintar(); document.querySelector(`[data-accion="activar"][data-id="${id}"]`)?.focus(); }
});

document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.closest('[data-filtros]')) {
    if (t.name === 'estado') estadoFiltro = t.value; else filtro[t.name] = t.value;
    pintar();
    document.querySelector(`input[name="${t.name}"][value="${t.value}"]`)?.focus();
    return;
  }
  const err = t.closest('form')?.querySelector('.error'); if (err) err.textContent = '';
  const form = t.closest('[data-form="reserva"]'); if (!form) return;
  const s = servicio(form.dataset.id);
  if (t.name === 'fecha') {
    const libres = cupos(s).find(c => c.fecha === t.value);
    $('#horas').innerHTML = libres.horas.map(h => chip('hora', h, h, false)).join('');
  }
  if (t.name === 'noches') $('#total').textContent = `Total estimado: ${pesos(s.precio * Number(t.value))}`;
});

const MENSAJES = { nombre: 'Escribe el nombre.', email: 'Escribe un correo válido, por ejemplo nombre@correo.com.', clave: 'La contraseña debe tener mínimo 8 caracteres.', datos: 'Debes autorizar el tratamiento de datos para continuar.', precio: 'Escribe una tarifa de al menos $1.000.', telefono: 'Escribe un teléfono de contacto.', horario: 'Escribe tu horario de atención.', descripcion: 'Agrega una descripción corta.', edad: 'La edad debe estar entre 0 y 40.', experiencia: 'Revisa los años de experiencia.' };

document.addEventListener('submit', async ev => {
  const form = ev.target.closest('[data-form]'); if (!form) return;
  ev.preventDefault();
  const d = Object.fromEntries(new FormData(form)), tipo = form.dataset.form, u = yo();
  const fallo = msg => { const c = form.querySelector('.error'); c.textContent = msg; c.scrollIntoView({ block: 'nearest' }); };
  for (const el of form.elements) {
    if (el.type === 'text' || el.type === 'tel') el.value = el.value.trim();
    if (el.name && !el.checkValidity()) { el.focus(); return fallo(MENSAJES[el.name] || 'Revisa este campo.'); }
  }
  for (const k in d) if (typeof d[k] === 'string' && k !== 'clave') d[k] = d[k].trim();

  if (tipo === 'ingresar') {
    const x = db.usuarios.find(v => v.email === d.email.toLowerCase());
    const ok = x && (x.demo ? d.clave === CLAVE_DEMO : x.hash === await resumen(x.id + d.clave));
    if (!ok) return fallo('Correo o contraseña incorrectos.');
    entrar(x.id);
  }
  if (tipo === 'registro') {
    const email = d.email.toLowerCase();
    if (db.usuarios.some(v => v.email === email)) return fallo('Ese correo ya tiene una cuenta. Inicia sesión o usa otro correo.');
    const id = nuevoId('u');
    db.usuarios.push({ id, rol: d.rol, nombre: d.nombre, email, hash: await resumen(id + d.clave), ...(d.rol === 'proveedor' && { dias: [1, 2, 3, 4, 5, 6] }) });
    aviso = ''; entrar(id);
  }
  if (tipo === 'reserva') {
    const s = servicio(form.dataset.id);
    if (!d.fecha) return fallo('Elige el día de la cita.');
    if (!d.hora) return fallo('Elige la hora de la cita.');
    if (ocupado(s.id, d.fecha, d.hora)) return fallo('Ese cupo ya se ocupó. Elige otra hora.');
    const id = nuevoId('s');
    db.solicitudes.push({ id, servicio: s.id, dueno: u.id, mascota: d.mascota, fecha: d.fecha, hora: d.hora, noches: Number(d.noches || 1), notas: d.notas, estado: 'pendiente' });
    guardar(); ir('#/enviada/' + id);
  }
  if (tipo === 'mascota') {
    if (!d.nombre) return fallo(MENSAJES.nombre);
    const m = mascota(form.dataset.id);
    if (m) Object.assign(m, d); else db.mascotas.push({ id: nuevoId('m'), dueno: u.id, ...d });
    guardar(); ir(form.dataset.volver ? '#/reservar/' + form.dataset.volver : '#/mascotas', `${d.nombre} quedó guardada en tus mascotas.`);
  }
  if (tipo === 'servicio') {
    const s = servicio(form.dataset.id), datos = { ...d, precio: Number(d.precio) };
    if (s) Object.assign(s, datos);
    else db.servicios.push({ id: nuevoId('v'), proveedor: u.id, activo: true, horas: ['9:00', '11:00', '14:00'], unidad: { vet: 'consulta', pelu: 'servicio', paseo: 'paseo', cuidado: 'noche' }[d.cat], ...datos });
    guardar(); ir('#/p/servicios', s ? 'Cambios guardados.' : 'Servicio publicado. Ya aparece en la búsqueda.');
  }
  if (tipo === 'perfil') {
    Object.assign(u, d, { experiencia: Number(d.experiencia || 0) });
    guardar(); aviso = 'Perfil guardado. Los propietarios ya ven estos datos.'; pintar(); scrollTo(0, 0);
  }
});

addEventListener('hashchange', pintar);
pintar();

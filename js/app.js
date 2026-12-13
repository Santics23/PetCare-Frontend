// Enrutador y eventos. Las pantallas están en vistas/ y las piezas en componentes.js.
import { db, guardar, yo, servicio, mascota, estadoDe, cupos, autenticar, registrar, crearSolicitud, nuevoId } from './store.js';
import { icono } from './icons.js';
import { e, pesos, nombreCorto } from './utilidades.js';
import { chip, noEncontrado } from './componentes.js';
import { ui, limpiarFiltros } from './estado.js';
import { inicio, ingresar, crearCuenta } from './vistas/publicas.js';
import { panel, servicios, detalle, reservar, enviada, solicitudes, mascotas, formMascota } from './vistas/propietario.js';
import { pPanel, pSolicitudes, pServicios, pServicioForm, pPerfil, pReportes } from './vistas/proveedor.js';

const $ = s => document.querySelector(s);
const ir = (ruta, msg = '') => { ui.aviso = msg; if (location.hash === ruta) pintar(); else location.hash = ruta; };

const MENU = {
  propietario: [['#/panel', 'Inicio', 'home'], ['#/servicios', 'Servicios', 'search'], ['#/solicitudes', 'Mis solicitudes', 'list', 'Solicitudes'], ['#/mascotas', 'Mis mascotas', 'paw', 'Mascotas']],
  proveedor: [['#/p/panel', 'Panel', 'grid'], ['#/p/solicitudes', 'Solicitudes', 'list'], ['#/p/servicios', 'Mis servicios', 'brief', 'Servicios'], ['#/p/reportes', 'Reportes', 'chart']],
};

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
  main.innerHTML = (ui.aviso ? `<p class="aviso" role="status">${e(ui.aviso)}</p>` : '') + html;
  ui.aviso = '';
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
  db.solicitudes.find(s => s.id === id).estado = estado; guardar(); ui.aviso = msg; pintar();
}

function alHacerClic(ev) {
  if (ev.target.closest('.salto')) { ev.preventDefault(); $('#contenido').focus(); return; }
  const b = ev.target.closest('[data-accion]'); if (!b) return;
  const { accion, id } = b.dataset;
  if (accion === 'demo') entrar(id);
  if (accion === 'salir') { db.sesion = null; guardar(); limpiarFiltros(); ui.estadoFiltro = ''; }
  if (accion === 'limpiar') { limpiarFiltros(); pintar(); }
  if (accion === 'cancelar') confirmar('Cancelar solicitud', 'El proveedor dejará de ver esta reserva como activa. Esta acción no se puede deshacer.', () => cambiarEstado(id, 'cancelada', 'Solicitud cancelada.'));
  if (accion === 'rechazar') confirmar('Rechazar solicitud', 'Le avisaremos al propietario que no puedes atenderlo.', () => cambiarEstado(id, 'rechazada', 'Solicitud rechazada. Le avisamos al propietario.'));
  if (accion === 'aceptar') cambiarEstado(id, 'confirmada', 'Solicitud aceptada. Quedó en tu agenda y el propietario ya la ve como confirmada.');
  if (accion === 'activar') { const s = servicio(id); s.activo = !s.activo; guardar(); pintar(); document.querySelector(`[data-accion="activar"][data-id="${id}"]`)?.focus(); }
}

function alCambiar(ev) {
  const t = ev.target;
  if (t.closest('[data-filtros]')) {
    if (t.name === 'estado') ui.estadoFiltro = t.value; else ui.filtro[t.name] = t.value;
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
}

const MENSAJES = { nombre: 'Escribe el nombre.', email: 'Escribe un correo válido, por ejemplo nombre@correo.com.', clave: 'La contraseña debe tener mínimo 8 caracteres.', datos: 'Debes autorizar el tratamiento de datos para continuar.', precio: 'Escribe una tarifa de al menos $1.000.', telefono: 'Escribe un teléfono de contacto.', horario: 'Escribe tu horario de atención.', descripcion: 'Agrega una descripción corta.', edad: 'La edad debe estar entre 0 y 40.', experiencia: 'Revisa los años de experiencia.' };

async function alEnviar(ev) {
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
    const x = await autenticar(d.email, d.clave);
    if (!x) return fallo('Correo o contraseña incorrectos.');
    entrar(x.id);
  }
  if (tipo === 'registro') {
    const nuevo = await registrar(d);
    if (!nuevo) return fallo('Ese correo ya tiene una cuenta. Inicia sesión o usa otro correo.');
    ui.aviso = ''; entrar(nuevo.id);
  }
  if (tipo === 'reserva') {
    const { solicitud, error } = crearSolicitud(form.dataset.id, u.id, d);
    if (error) return fallo(error);
    ir('#/enviada/' + solicitud.id);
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
    guardar(); ui.aviso = 'Perfil guardado. Los propietarios ya ven estos datos.'; pintar(); scrollTo(0, 0);
  }
}

// Conecta los eventos y dibuja la pantalla actual. Devuelve una función para desconectarlos.
export function iniciar() {
  const control = new AbortController();
  const opciones = { signal: control.signal };
  document.addEventListener('click', alHacerClic, opciones);
  document.addEventListener('change', alCambiar, opciones);
  document.addEventListener('submit', alEnviar, opciones);
  addEventListener('hashchange', pintar, opciones);
  rutaAnterior = null;
  pintar();
  return () => control.abort();
}

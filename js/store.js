// Capa de datos: todo se guarda en localStorage (no hay servidor en este MVP).
export const CLAVE = 'petcare-v1';
export const CLAVE_DEMO = 'petcare123';
export const CATEGORIAS = { vet: 'Veterinaria', pelu: 'Peluquería', paseo: 'Paseo', cuidado: 'Cuidado temporal' };
export const ZONAS = ['Centro', 'Norte', 'Sur', 'Occidente'];

export const hoy = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fechaDe = s => new Date(s + 'T12:00:00');
export const sumar = n => { const d = hoy(); d.setDate(d.getDate() + n); return iso(d); };

export function semilla() {
  const LS = [1, 2, 3, 4, 5, 6], LV = [1, 2, 3, 4, 5], TODOS = [0, 1, 2, 3, 4, 5, 6];
  const prov = (id, nombre, zona, horario, dias, experiencia) => ({ id, rol: 'proveedor', nombre, zona, horario, dias, experiencia, telefono: '300 000 0000' });
  const usuarios = [
    { id: 'camila', rol: 'propietario', nombre: 'Camila Rojas', email: 'camila@correo.com', demo: true },
    { ...prov('jorge', 'Jorge Ramírez', 'Norte', 'Lun a sáb, 7:00 a 17:00', LS, 5), email: 'jorge@correo.com', demo: true },
    { id: 'andres', rol: 'propietario', nombre: 'Andrés Pérez' },
    { id: 'marta', rol: 'propietario', nombre: 'Marta Díaz' },
    prov('patas', 'Patas Limpias', 'Centro', 'Lun a sáb, 8:00 a 17:00', LS, 6),
    prov('peluditos', 'Peluditos en Casa', 'Norte', 'Mar a sáb, 9:00 a 16:00', [2, 3, 4, 5, 6], 3),
    prov('spa', 'Spa Colitas', 'Sur', 'Lun a vie, 8:00 a 16:00', LV, 4),
    prov('huellitas', 'Clínica Vet Huellitas', 'Centro', 'Lun a sáb, 8:00 a 18:00', LS, 12),
    prov('vetnorte', 'VetNorte', 'Norte', 'Lun a vie, 9:00 a 17:00', LV, 8),
    prov('laura', 'Dra. Laura Mesa', 'Occidente', 'Lun a sáb, 9:00 a 15:00', LS, 10),
    prov('caminantes', 'Caminantes', 'Centro', 'Lun a vie, 8:00 a 12:00', LV, 2),
    prov('gatos', 'Gatos en Casa', 'Sur', 'Todos los días, 8:00 a 18:00', TODOS, 4),
  ];
  const srv = (id, proveedor, cat, nombre, precio, unidad, horas, descripcion) => ({ id, proveedor, cat, nombre, precio, unidad, horas, descripcion, activo: true });
  const h = ['9:00', '11:00', '14:00', '16:00'];
  const servicios = [
    srv('bano-corte', 'patas', 'pelu', 'Baño y corte para perro', 35000, 'servicio', h, 'Baño, secado, corte según la raza, limpieza de oídos y corte de uñas.'),
    srv('estetica', 'peluditos', 'pelu', 'Estética canina a domicilio', 55000, 'servicio', h.slice(0, 3), 'Baño y arreglo en tu casa, con los implementos incluidos.'),
    srv('deslanado', 'spa', 'pelu', 'Baño y deslanado', 28000, 'servicio', h.slice(0, 3), 'Retiro de pelo muerto para mascotas de pelaje abundante.'),
    srv('consulta', 'huellitas', 'vet', 'Consulta general', 60000, 'consulta', h, 'Revisión general y recomendaciones de cuidado.'),
    srv('vacunacion', 'vetnorte', 'vet', 'Vacunación y control', 45000, 'visita', h, 'Aplicación de vacunas y control de peso.'),
    srv('domicilio', 'laura', 'vet', 'Consulta a domicilio', 80000, 'consulta', h.slice(0, 3), 'Consulta veterinaria sin salir de casa.'),
    srv('paseo-1h', 'jorge', 'paseo', 'Paseo de 1 hora', 20000, 'paseo', ['7:00', '9:00', '14:00', '15:00'], 'Paseo individual con correa y agua.'),
    srv('paseo-grupal', 'caminantes', 'paseo', 'Paseo grupal', 15000, 'paseo', ['8:00', '9:00', '11:00'], 'Paseo en grupo pequeño para perros sociables.'),
    srv('cuidado-casa', 'jorge', 'cuidado', 'Cuidado en casa del cuidador', 70000, 'noche', ['9:00', '15:00'], 'Tu mascota se queda en un hogar con atención permanente.'),
    srv('visitas-gatos', 'gatos', 'cuidado', 'Visitas para gatos', 45000, 'visita', ['9:00', '11:00', '16:00'], 'Visitas a domicilio: comida, arenero y juego.'),
  ];
  const mas = (id, dueno, nombre, especie, raza, edad, notas = '') => ({ id, dueno, nombre, especie, raza, edad, notas });
  const mascotas = [
    mas('luna', 'camila', 'Luna', 'Perro', 'Criolla', 2, 'Se pone nerviosa con el secador.'),
    mas('mishi', 'camila', 'Mishi', 'Gato', 'Siamés', 4),
    mas('nala', 'andres', 'Nala', 'Gato', 'Criollo', 3),
    mas('rocky', 'marta', 'Rocky', 'Perro', 'Criollo', 11),
  ];
  let n = 0;
  const sol = (servicio, dueno, mascota, dias, hora, estado) => ({ id: 's' + (++n), servicio, dueno, mascota, fecha: sumar(dias), hora, noches: 1, notas: '', estado });
  const solicitudes = [
    sol('consulta', 'camila', 'luna', 2, '9:00', 'confirmada'),
    sol('paseo-1h', 'camila', 'luna', 3, '14:00', 'pendiente'),
    sol('visitas-gatos', 'camila', 'mishi', -5, '11:00', 'rechazada'),
    sol('deslanado', 'camila', 'luna', -12, '11:00', 'confirmada'),
    sol('paseo-grupal', 'camila', 'luna', -20, '9:00', 'cancelada'),
    sol('cuidado-casa', 'andres', 'nala', 5, '9:00', 'pendiente'),
    sol('paseo-1h', 'marta', 'rocky', 4, '9:00', 'pendiente'),
    sol('paseo-1h', 'marta', 'rocky', -8, '9:00', 'confirmada'),
    sol('cuidado-casa', 'andres', 'nala', -15, '9:00', 'confirmada'),
    sol('paseo-1h', 'marta', 'rocky', -18, '7:00', 'rechazada'),
    sol('paseo-1h', 'marta', 'rocky', 1, '7:00', 'confirmada'),
    sol('paseo-1h', 'marta', 'rocky', 6, '15:00', 'confirmada'),
  ];
  return { usuarios, servicios, mascotas, solicitudes, sesion: null };
}

export let db;
try { db = JSON.parse(localStorage.getItem(CLAVE)); } catch { db = null; }
if (!db || !db.usuarios) db = semilla();
export const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch { /* modo privado: queda en memoria */ } };
export const reiniciar = () => { db = semilla(); guardar(); };
guardar();

export const nuevoId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const yo = () => db.usuarios.find(u => u.id === db.sesion) || null;
export const usuario = id => db.usuarios.find(u => u.id === id);
export const servicio = id => db.servicios.find(s => s.id === id);
export const mascota = id => db.mascotas.find(m => m.id === id);

// Una cita confirmada cuya fecha ya pasó se muestra como completada.
export const estadoDe = s => s.estado === 'confirmada' && s.fecha < iso(hoy()) ? 'completada'
  : s.estado === 'pendiente' && s.fecha < iso(hoy()) ? 'cancelada' : s.estado;

// Cupos: horas del servicio en los días que atiende el proveedor, sin las ya solicitadas.
export const ocupado = (idServicio, fecha, hora) => db.solicitudes.some(s => s.servicio === idServicio && s.fecha === fecha && s.hora === hora && ['pendiente', 'confirmada'].includes(s.estado));
export function cupos(srv, cuantos = 4) {
  const dias = usuario(srv.proveedor).dias || [1, 2, 3, 4, 5, 6];
  const lista = [];
  for (let i = 1; i <= 45 && lista.length < cuantos; i++) {
    const fecha = sumar(i);
    if (!dias.includes(fechaDe(fecha).getDay())) continue;
    const horas = srv.horas.filter(hora => !ocupado(srv.id, fecha, hora));
    if (horas.length) lista.push({ fecha, horas });
  }
  return lista;
}

export async function resumen(texto) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

/* ---------- Operaciones ---------- */
export async function autenticar(email, clave) {
  const x = db.usuarios.find(v => v.email === email.toLowerCase());
  const ok = x && (x.demo ? clave === CLAVE_DEMO : x.hash === await resumen(x.id + clave));
  return ok ? x : null;
}
// Devuelve el usuario creado, o null si el correo ya tiene cuenta.
export async function registrar({ rol, nombre, email, clave }) {
  const correo = email.toLowerCase();
  if (db.usuarios.some(v => v.email === correo)) return null;
  const id = nuevoId('u');
  const u = { id, rol, nombre, email: correo, hash: await resumen(id + clave), ...(rol === 'proveedor' && { dias: [1, 2, 3, 4, 5, 6] }) };
  db.usuarios.push(u);
  guardar();
  return u;
}
export function crearSolicitud(idServicio, idDueno, d) {
  if (!d.fecha) return { error: 'Elige el día de la cita.' };
  if (!d.hora) return { error: 'Elige la hora de la cita.' };
  if (ocupado(idServicio, d.fecha, d.hora)) return { error: 'Ese cupo ya se ocupó. Elige otra hora.' };
  const solicitud = { id: nuevoId('s'), servicio: idServicio, dueno: idDueno, mascota: d.mascota, fecha: d.fecha, hora: d.hora, noches: Number(d.noches || 1), notas: d.notas || '', estado: 'pendiente' };
  db.solicitudes.push(solicitud);
  guardar();
  return { solicitud };
}

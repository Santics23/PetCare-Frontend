// Reglas sin interfaz: filtros de búsqueda y conteos de reportes.
export const RANGOS = { '': () => true, bajo: p => p <= 30000, medio: p => p > 30000 && p <= 60000, alto: p => p > 60000 };

export function filtrarServicios(servicios, { categoria = '', zona = '', precio = '' }, zonaDe) {
  return servicios.filter(s => s.activo && (!categoria || s.cat === categoria) && (!zona || zonaDe(s) === zona) && RANGOS[precio](s.precio));
}

export function contarPorEstado(solicitudes, estadoDe) {
  return [['Confirmadas y completadas', ['confirmada', 'completada']], ['Pendientes', ['pendiente']], ['Rechazadas', ['rechazada']], ['Canceladas', ['cancelada']]]
    .map(([titulo, estados]) => [titulo, solicitudes.filter(s => estados.includes(estadoDe(s))).length]);
}

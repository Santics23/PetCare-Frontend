// Estado de la interfaz que no se guarda: aviso pendiente y filtros activos.
export const ui = { aviso: '', filtro: { zona: '', precio: '' }, estadoFiltro: '' };
export function limpiarFiltros() {
  ui.filtro = { zona: '', precio: '' };
}

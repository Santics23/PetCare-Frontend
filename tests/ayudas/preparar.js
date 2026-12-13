// Deja cada prueba en el mismo punto de partida: fecha fija y datos de ejemplo recién creados.
import { beforeEach, afterEach, vi } from 'vitest';
import { reiniciar } from '../../js/store.js';
import { ui, limpiarFiltros } from '../../js/estado.js';

// Martes 15 de diciembre de 2026 (así el sábado 19 está entre los próximos cupos).
export const HOY = new Date('2026-12-15T10:00:00-05:00');

// jsdom no implementa estas funciones del navegador.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};
HTMLDialogElement.prototype.showModal = function () { this.open = true; };
HTMLDialogElement.prototype.close = function (valor) {
  if (valor !== undefined) this.returnValue = valor;
  this.open = false;
  this.dispatchEvent(new Event('close'));
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(HOY);
  localStorage.clear();
  sessionStorage.clear();
  reiniciar();
  ui.aviso = '';
  ui.estadoFiltro = '';
  limpiarFiltros();
});

afterEach(() => {
  vi.useRealTimers();
});

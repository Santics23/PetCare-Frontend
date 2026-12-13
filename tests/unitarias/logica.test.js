import { describe, it, expect } from 'vitest';
import { filtrarServicios, contarPorEstado, RANGOS } from '../../js/logica.js';
import { db, usuario, estadoDe } from '../../js/store.js';

const zonaDe = s => usuario(s.proveedor).zona;
const nombres = filtro => filtrarServicios(db.servicios, filtro, zonaDe).map(s => s.nombre);

describe('filtrarServicios', () => {
  it('sin filtros devuelve todos los servicios activos', () => {
    expect(nombres({})).toHaveLength(10);
  });
  it('combina categoría y zona (tarea T1)', () => {
    expect(nombres({ categoria: 'pelu', zona: 'Centro' })).toEqual(['Baño y corte para perro']);
  });
  it('no muestra servicios inactivos', () => {
    db.servicios.find(s => s.id === 'bano-corte').activo = false;
    expect(nombres({ categoria: 'pelu', zona: 'Centro' })).toEqual([]);
  });
  it.each([
    ['bajo', 30000, true], ['bajo', 30001, false],
    ['medio', 30000, false], ['medio', 60000, true],
    ['alto', 60000, false], ['alto', 60001, true],
  ])('rango %s con %i: %s', (rango, precio, esperado) => {
    expect(RANGOS[rango](precio)).toBe(esperado);
  });
});

describe('contarPorEstado', () => {
  it('agrupa confirmadas con completadas', () => {
    const lista = ['confirmada', 'completada', 'pendiente', 'rechazada', 'cancelada', 'cancelada'].map(estado => ({ estado }));
    expect(contarPorEstado(lista, s => s.estado).map(([, n]) => n)).toEqual([2, 1, 1, 2]);
  });
  it('suma todas las solicitudes de ejemplo', () => {
    const total = contarPorEstado(db.solicitudes, estadoDe).reduce((a, [, n]) => a + n, 0);
    expect(total).toBe(db.solicitudes.length);
  });
});

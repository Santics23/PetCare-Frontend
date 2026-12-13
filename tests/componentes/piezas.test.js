import { describe, it, expect } from 'vitest';
import { within } from '@testing-library/dom';
import { placaEstado, placas, chip, campo, tarjeta, filaRecibida } from '../../js/componentes.js';
import { db, servicio } from '../../js/store.js';
import { pintarPieza } from '../ayudas/app.js';

describe('placaEstado', () => {
  it.each(['Pendiente', 'Confirmada', 'Rechazada', 'Cancelada', 'Completada'])('%s se muestra con texto e icono', texto => {
    const dom = pintarPieza(placaEstado(texto.toLowerCase()));
    expect(within(dom).getByText(texto)).toBeTruthy();
    expect(dom.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
  });
});

describe('campos y opciones', () => {
  it('el campo queda asociado a su etiqueta', () => {
    const dom = pintarPieza(campo('Nombre', 'nombre', 'Luna'));
    expect(within(dom).getByLabelText('Nombre').value).toBe('Luna');
  });
  it('la opción es un radio marcado según su estado', () => {
    const dom = pintarPieza(chip('zona', 'Centro', 'Centro', true));
    expect(within(dom).getByRole('radio', { name: 'Centro' }).checked).toBe(true);
  });
  it('hay un enlace por cada categoría', () => {
    const enlaces = within(pintarPieza(placas())).getAllByRole('link');
    expect(enlaces.map(a => a.getAttribute('href'))).toEqual(['#/servicios/vet', '#/servicios/pelu', '#/servicios/paseo', '#/servicios/cuidado']);
  });
});

describe('tarjeta de servicio', () => {
  it('muestra proveedor, precio, próximo cupo y botón de reserva', () => {
    const t = within(pintarPieza(tarjeta(servicio('bano-corte'))));
    expect(t.getByRole('heading', { name: 'Baño y corte para perro' })).toBeTruthy();
    expect(t.getByText('Patas Limpias')).toBeTruthy();
    expect(t.getByText('$35.000')).toBeTruthy();
    expect(t.getByText(/Próximo cupo: mié 16 dic/)).toBeTruthy();
    expect(t.getByRole('link', { name: 'Reservar servicio' }).getAttribute('href')).toBe('#/reservar/bano-corte');
  });
  it('avisa cuando no hay cupos', () => {
    const s = { ...servicio('bano-corte'), horas: [] };
    expect(within(pintarPieza(tarjeta(s))).getByText('Sin cupos disponibles')).toBeTruthy();
  });
});

describe('solicitud recibida', () => {
  it('pendiente: permite aceptar o rechazar', () => {
    const s = db.solicitudes.find(x => x.estado === 'pendiente');
    const t = within(pintarPieza(filaRecibida(s)));
    expect(t.getByRole('button', { name: 'Aceptar' })).toBeTruthy();
    expect(t.getByRole('button', { name: 'Rechazar' })).toBeTruthy();
  });
  it('confirmada: no muestra acciones', () => {
    const s = { ...db.solicitudes[0], estado: 'confirmada' };
    expect(within(pintarPieza(filaRecibida(s))).queryByRole('button')).toBeNull();
  });
  it('las notas del propietario no se interpretan como HTML', () => {
    const s = { ...db.solicitudes[0], notas: '<img src=x onerror=alert(1)>' };
    const dom = pintarPieza(filaRecibida(s));
    expect(dom.querySelector('img')).toBeNull();
    expect(dom.textContent).toContain('<img');
  });
});

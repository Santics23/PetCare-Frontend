import { describe, it, expect, afterEach } from 'vitest';
import { screen, waitFor } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { db } from '../../js/store.js';
import { montar, irA } from '../ayudas/app.js';

let desmontar;
afterEach(() => desmontar?.());
const usuario = () => userEvent.setup({ delay: null });

describe('pantallas del propietario', () => {
  it('el panel muestra primero la próxima cita', () => {
    desmontar = montar('#/panel', 'camila');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Hola, Camila');
    expect(document.querySelector('.proxima').textContent).toMatch(/Consulta general para Luna/);
  });
  it('el detalle corresponde al servicio elegido', () => {
    desmontar = montar('#/servicio/consulta', 'camila');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Consulta general');
    expect(screen.getByRole('heading', { name: 'Sobre Clínica Vet Huellitas' })).toBeTruthy();
  });
  it('envía una reserva completa y muestra la confirmación', async () => {
    desmontar = montar('#/reservar/cuidado-casa', 'camila');
    const u = usuario();
    await u.click(screen.getByRole('radio', { name: /sáb 19 dic/ }));
    await u.click(screen.getByRole('radio', { name: '9:00' }));
    await u.click(screen.getByRole('radio', { name: '2' }));
    expect(document.querySelector('#total').textContent).toBe('Total estimado: $140.000');
    await u.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Solicitud enviada' })).toBeTruthy());
    expect(db.solicitudes.at(-1)).toMatchObject({ noches: 2, estado: 'pendiente' });
  });
  it('agrega una mascota', async () => {
    desmontar = montar('#/mascotas', 'camila');
    const u = usuario();
    await irA('#/mascotas/nueva', 'Agregar mascota');
    await u.type(screen.getByLabelText('Nombre'), 'Toby');
    await u.click(screen.getByRole('button', { name: 'Guardar mascota' }));
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Toby' })).toBeTruthy());
  });
});

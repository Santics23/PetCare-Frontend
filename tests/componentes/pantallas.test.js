import { describe, it, expect, afterEach } from 'vitest';
import { screen, within, waitFor } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { db } from '../../js/store.js';
import { montar, irA } from '../ayudas/app.js';

let desmontar;
afterEach(() => desmontar?.());
const usuario = () => userEvent.setup({ delay: null });
const principal = () => within(document.querySelector('main'));

describe('inicio de sesión', () => {
  it('muestra un error con datos incorrectos', async () => {
    desmontar = montar('#/ingresar');
    const u = usuario();
    await u.type(screen.getByLabelText('Correo electrónico'), 'camila@correo.com');
    await u.type(screen.getByLabelText('Contraseña'), 'incorrecta');
    await u.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Correo o contraseña incorrectos.'));
  });
});

describe('registro', () => {
  it('exige autorizar el tratamiento de datos', async () => {
    desmontar = montar('#/crear-cuenta');
    const u = usuario();
    await u.type(screen.getByLabelText('Nombre completo'), 'Ana Ruiz');
    await u.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.com');
    await u.type(screen.getByLabelText(/Contraseña/), 'secreta123');
    await u.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByRole('alert').textContent).toMatch(/autorizar/);
  });
});

describe('búsqueda', () => {
  it('actualiza la lista y el contador al filtrar por zona', async () => {
    desmontar = montar('#/servicios/pelu', 'camila');
    expect(screen.getByRole('status').textContent).toBe('3 servicios encontrados');
    await usuario().click(screen.getByRole('radio', { name: 'Centro' }));
    expect(screen.getByRole('status').textContent).toBe('1 servicio encontrado');
    expect(principal().getAllByRole('article')).toHaveLength(1);
  });
  it('ofrece quitar los filtros cuando no hay resultados', async () => {
    desmontar = montar('#/servicios/pelu', 'camila');
    const u = usuario();
    await u.click(screen.getByRole('radio', { name: 'Occidente' }));
    await u.click(screen.getByRole('button', { name: 'Quitar filtros' }));
    expect(principal().getAllByRole('article')).toHaveLength(3);
  });
});

describe('reserva', () => {
  it('pide el día y muestra las horas al elegirlo', async () => {
    desmontar = montar('#/reservar/bano-corte', 'camila');
    const u = usuario();
    await u.click(screen.getByRole('button', { name: 'Enviar solicitud' }));
    expect(screen.getByRole('alert').textContent).toBe('Elige el día de la cita.');
    await u.click(screen.getByRole('radio', { name: /sáb 19 dic/ }));
    expect(screen.getByRole('radio', { name: '9:00' })).toBeTruthy();
  });
  it('pide agregar una mascota si no hay ninguna', () => {
    db.mascotas = db.mascotas.filter(m => m.dueno !== 'camila');
    desmontar = montar('#/reservar/bano-corte', 'camila');
    expect(screen.getByRole('link', { name: 'Agregar mascota' })).toBeTruthy();
  });
});

describe('cancelar solicitud', () => {
  it('no cambia nada si se vuelve atrás y cancela si se confirma', async () => {
    desmontar = montar('#/solicitudes', 'camila');
    const u = usuario();
    const canceladas = () => db.solicitudes.filter(s => s.estado === 'cancelada').length;
    const antes = canceladas();
    await u.click(screen.getAllByRole('button', { name: 'Cancelar solicitud' })[0]);
    document.querySelector('#dialogo').close('no');
    expect(canceladas()).toBe(antes);
    await u.click(screen.getAllByRole('button', { name: 'Cancelar solicitud' })[0]);
    document.querySelector('#dialogo').close('si');
    expect(canceladas()).toBe(antes + 1);
  });
});

describe('protección por rol', () => {
  it('lleva a iniciar sesión a quien no tiene sesión', async () => {
    desmontar = montar('#/solicitudes');
    await waitFor(() => expect(location.hash).toBe('#/ingresar'));
  });
  it('devuelve al proveedor a su panel', async () => {
    desmontar = montar('#/mascotas', 'jorge');
    await waitFor(() => expect(location.hash).toBe('#/p/panel'));
  });
});

describe('pantallas del proveedor', () => {
  it('publica un servicio y activa o desactiva', async () => {
    desmontar = montar('#/p/panel', 'jorge');
    const u = usuario();
    await irA('#/p/servicios/nuevo', 'Publicar servicio');
    await u.type(screen.getByLabelText('Nombre del servicio'), 'Paseo corto');
    await u.type(screen.getByLabelText('Tarifa en pesos'), '12000');
    await u.type(screen.getByLabelText('Descripción'), 'Paseo de 30 minutos');
    await u.click(screen.getByRole('button', { name: 'Publicar servicio' }));
    await waitFor(() => expect(screen.getByText('Paseo corto')).toBeTruthy());
    const activos = screen.getAllByRole('button', { name: 'Activo' });
    await u.click(activos.at(-1));
    expect(db.servicios.at(-1)).toMatchObject({ nombre: 'Paseo corto', activo: false });
  });
  it('muestra los reportes', async () => {
    desmontar = montar('#/p/reportes', 'jorge');
    expect(screen.getByRole('heading', { name: 'Solicitudes por estado' })).toBeTruthy();
  });
});

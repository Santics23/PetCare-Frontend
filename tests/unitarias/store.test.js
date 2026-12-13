import { describe, it, expect, vi } from 'vitest';
import { db, guardar, estadoDe, ocupado, cupos, servicio, sumar, autenticar, registrar, crearSolicitud, CLAVE_DEMO } from '../../js/store.js';

describe('estado de una solicitud', () => {
  it.each([
    ['confirmada', -1, 'completada'],
    ['pendiente', -1, 'cancelada'],
    ['confirmada', 0, 'confirmada'],
    ['pendiente', 3, 'pendiente'],
    ['rechazada', -5, 'rechazada'],
  ])('%s con fecha a %i días se muestra como %s', (estado, dias, esperado) => {
    expect(estadoDe({ estado, fecha: sumar(dias) })).toBe(esperado);
  });
});

describe('cupos', () => {
  it('ofrece los próximos 4 días en que atiende el proveedor', () => {
    expect(cupos(servicio('bano-corte')).map(c => c.fecha)).toEqual(['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19']);
  });
  it('quita la hora ya solicitada', () => {
    crearSolicitud('bano-corte', 'camila', { mascota: 'luna', fecha: '2026-12-16', hora: '9:00' });
    expect(ocupado('bano-corte', '2026-12-16', '9:00')).toBe(true);
    expect(cupos(servicio('bano-corte'))[0].horas).not.toContain('9:00');
  });
  it('libera la hora si la solicitud se cancela', () => {
    const { solicitud } = crearSolicitud('bano-corte', 'camila', { mascota: 'luna', fecha: '2026-12-16', hora: '9:00' });
    solicitud.estado = 'cancelada';
    expect(ocupado('bano-corte', '2026-12-16', '9:00')).toBe(false);
  });
});

describe('crearSolicitud', () => {
  const datos = { mascota: 'luna', fecha: '2026-12-19', hora: '11:00', notas: 'Con cuidado' };
  it('queda pendiente y con una noche por defecto', () => {
    const { solicitud } = crearSolicitud('bano-corte', 'camila', datos);
    expect(solicitud).toMatchObject({ estado: 'pendiente', noches: 1, dueno: 'camila', notas: 'Con cuidado' });
    expect(db.solicitudes).toContain(solicitud);
  });
  it.each([
    [{ ...datos, fecha: undefined }, 'Elige el día de la cita.'],
    [{ ...datos, hora: undefined }, 'Elige la hora de la cita.'],
  ])('rechaza datos incompletos', (d, mensaje) => {
    expect(crearSolicitud('bano-corte', 'camila', d)).toEqual({ error: mensaje });
  });
  it('no permite reservar dos veces el mismo cupo', () => {
    crearSolicitud('bano-corte', 'camila', datos);
    expect(crearSolicitud('bano-corte', 'andres', datos).error).toMatch(/ya se ocupó/);
  });
});

describe('cuentas', () => {
  const nueva = { rol: 'propietario', nombre: 'Ana Ruiz', email: 'Ana@Correo.com', clave: 'secreta123' };
  it('permite entrar con la cuenta de prueba', async () => {
    expect((await autenticar('CAMILA@correo.com', CLAVE_DEMO)).id).toBe('camila');
    expect(await autenticar('camila@correo.com', 'otra')).toBeNull();
  });
  it('registra sin guardar la contraseña en texto plano', async () => {
    const u = await registrar(nueva);
    expect(u.email).toBe('ana@correo.com');
    expect(u.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(localStorage.getItem('petcare-v1')).not.toContain('secreta123');
    expect((await autenticar('ana@correo.com', 'secreta123')).id).toBe(u.id);
  });
  it('no permite repetir el correo', async () => {
    await registrar(nueva);
    expect(await registrar({ ...nueva, email: 'ana@correo.com' })).toBeNull();
  });
  it('asigna días de atención a un proveedor nuevo', async () => {
    const u = await registrar({ ...nueva, rol: 'proveedor' });
    expect(u.dias).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('persistencia', () => {
  it('conserva los datos al volver a cargar el módulo', async () => {
    db.mascotas[0].nombre = 'Lunita';
    guardar();
    vi.resetModules();
    const recargado = await import('../../js/store.js');
    expect(recargado.db.mascotas[0].nombre).toBe('Lunita');
  });
  it('vuelve a los datos de ejemplo si lo guardado está dañado', async () => {
    localStorage.setItem('petcare-v1', '{esto no es JSON');
    vi.resetModules();
    const recargado = await import('../../js/store.js');
    expect(recargado.db.usuarios.length).toBeGreaterThan(0);
  });
});

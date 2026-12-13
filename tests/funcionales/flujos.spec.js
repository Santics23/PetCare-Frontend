// Flujos completos en un navegador real. T1 a T6 son las tareas de las pruebas de usabilidad.
import { test, expect } from '@playwright/test';

let errores;
test.beforeEach(async ({ page }) => {
  errores = [];
  page.on('pageerror', e => errores.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && /Content Security Policy/.test(m.text()) && !/jsdelivr/.test(m.text())) errores.push(m.text()); });
  // Sin fuentes externas: las pruebas no dependen de tener internet.
  await page.route('**/cdn.jsdelivr.net/**', r => r.abort());
  await page.clock.setFixedTime(new Date('2026-12-15T10:00:00-05:00'));
  await page.goto('/');
});
test.afterEach(() => expect(errores).toEqual([]));

async function entrar(page, quien) {
  await page.goto('/#/ingresar');
  await page.getByRole('button', { name: `Entrar como ${quien} de prueba` }).click();
  await expect(page.getByRole('heading', { level: 1, name: /^Hola/ })).toBeVisible();
}
async function reservar(page, servicio, notas = '') {
  await page.goto(`/#/reservar/${servicio}`);
  await page.getByRole('radio', { name: /sáb.? 19/ }).check();
  await page.locator('#horas input').first().check();
  if (notas) await page.getByLabel(/Notas/).fill(notas);
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByRole('heading', { name: 'Solicitud enviada' })).toBeVisible();
}

test('T1: encontrar peluquería para perro en la zona Centro', async ({ page }) => {
  await entrar(page, 'propietaria');
  await page.goto('/#/servicios/pelu');
  await page.locator('label.chip', { hasText: 'Centro' }).click();
  await expect(page.getByRole('article')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Baño y corte para perro' })).toBeVisible();
});

test('T2: reservar para Luna el sábado', async ({ page }) => {
  await entrar(page, 'propietaria');
  await reservar(page, 'bano-corte');
});

test('T3: consultar el estado de la solicitud de paseo', async ({ page }) => {
  await entrar(page, 'propietaria');
  await page.goto('/#/solicitudes');
  const paseo = page.locator('.lista .fila', { hasText: 'Paseo de 1 hora' });
  await expect(paseo.getByText('Pendiente')).toBeVisible();
});

test('T4: agregar una mascota y conservarla al recargar', async ({ page }) => {
  await entrar(page, 'propietaria');
  await page.goto('/#/mascotas/nueva');
  await page.getByLabel('Nombre').fill('Toby');
  await page.getByRole('button', { name: 'Guardar mascota' }).click();
  await expect(page.getByRole('heading', { name: 'Toby' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Toby' })).toBeVisible();
});

test('T5: el proveedor acepta y el propietario ve el cambio', async ({ page }) => {
  await entrar(page, 'propietaria');
  await reservar(page, 'paseo-1h', 'Reserva de la prueba');
  await page.getByRole('link', { name: 'Salir' }).click();
  await entrar(page, 'proveedor');
  await page.goto('/#/p/solicitudes');
  const fila = page.locator('.lista .fila', { hasText: 'Reserva de la prueba' });
  await fila.getByRole('button', { name: 'Aceptar' }).click();
  await expect(fila.getByText('Confirmada')).toBeVisible();
  await page.getByRole('link', { name: 'Salir' }).click();
  await entrar(page, 'propietaria');
  await page.goto('/#/solicitudes');
  await expect(page.locator('.lista .fila', { hasText: 'sáb' }).filter({ hasText: 'Paseo de 1 hora' }).getByText('Confirmada')).toBeVisible();
});

test('T6: el proveedor publica un servicio y aparece en la búsqueda', async ({ page }) => {
  await entrar(page, 'proveedor');
  await page.goto('/#/p/servicios/nuevo');
  await page.getByLabel('Nombre del servicio').fill('Paseo de 30 minutos');
  await page.getByLabel('Tarifa en pesos').fill('12000');
  await page.getByLabel('Descripción').fill('Paseo corto por el barrio.');
  await page.getByRole('button', { name: 'Publicar servicio' }).click();
  await expect(page.getByText('Servicio publicado.')).toBeVisible();
  await page.getByRole('link', { name: 'Salir' }).click();
  await entrar(page, 'propietaria');
  await page.goto('/#/servicios/paseo');
  await expect(page.getByRole('heading', { name: 'Paseo de 30 minutos' })).toBeVisible();
});

test('registro de una cuenta nueva y aviso de correo repetido', async ({ page }) => {
  const registrar = async () => {
    await page.goto('/#/crear-cuenta');
    await page.getByLabel('Nombre completo').fill('Ana Ruiz');
    await page.getByLabel('Correo electrónico').fill('ana@correo.com');
    await page.getByLabel(/Contraseña/).fill('secreta123');
    await page.getByLabel(/Autorizo/).check();
    await page.getByRole('button', { name: 'Crear cuenta' }).click();
  };
  await registrar();
  await expect(page.getByRole('heading', { name: 'Hola, Ana' })).toBeVisible();
  await page.getByRole('link', { name: 'Salir' }).click();
  await registrar();
  await expect(page.getByRole('alert')).toContainText('ya tiene una cuenta');
});

test('cancelar una solicitud pide confirmación', async ({ page }) => {
  await entrar(page, 'propietaria');
  await page.goto('/#/solicitudes');
  const botones = page.getByRole('button', { name: 'Cancelar solicitud' });
  const antes = await botones.count();
  await botones.first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar solicitud' }).click();
  await expect(botones).toHaveCount(antes - 1);
});

test('no hay desplazamiento horizontal', async ({ page }) => {
  await entrar(page, 'propietaria');
  for (const ruta of ['#/panel', '#/servicios', '#/solicitudes', '#/reservar/bano-corte']) {
    await page.goto('/' + ruta);
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sobra, ruta).toBeLessThanOrEqual(0);
  }
});

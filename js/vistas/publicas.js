// Pantallas sin sesión.
import { placas, chip, campo, errorCaja } from '../componentes.js';

/* ---------- Vistas públicas ---------- */
export function inicio() {
  return `<div class="hero"><h1>Todo lo que tu mascota necesita en un solo lugar</h1>
    <p>Encuentra veterinaria, peluquería, paseo y cuidado temporal. Compara precios y horarios, y solicita tu reserva sin llamar a nadie.</p>
    <div class="chips"><a class="btn sol" href="#/crear-cuenta">Crear cuenta gratis</a><a class="btn sec" href="#/crear-cuenta/proveedor">Ofrezco servicios</a></div></div>
    <div class="seccion"><h2>Servicios para tu mascota</h2>${placas()}</div>`;
}
export function ingresar() {
  return `<form class="panel" data-form="ingresar" novalidate><h1 tabindex="-1">Iniciar sesión</h1>${errorCaja}
    ${campo('Correo electrónico', 'email', '', 'type="email" required autocomplete="email"')}
    ${campo('Contraseña', 'clave', '', 'type="password" required autocomplete="current-password"')}
    <button class="btn pri bloque">Iniciar sesión</button>
    <p>¿Aún no tienes cuenta? <a href="#/crear-cuenta">Crear cuenta</a></p>
    <p class="ayuda">Para probar sin registrarte:</p>
    <button type="button" class="btn sec bloque" data-accion="demo" data-id="camila">Entrar como propietaria de prueba</button>
    <button type="button" class="btn sec bloque" data-accion="demo" data-id="jorge">Entrar como proveedor de prueba</button></form>`;
}
export function crearCuenta(rol) {
  return `<form class="panel" data-form="registro" novalidate><h1 tabindex="-1">Crear cuenta</h1>
    <p class="ayuda">Solo necesitamos estos datos. Podrás completar el resto después.</p>${errorCaja}
    <fieldset><legend>¿Cómo usarás PetCare?</legend><div class="chips">${chip('rol', 'propietario', 'Tengo una mascota', rol !== 'proveedor')}${chip('rol', 'proveedor', 'Ofrezco servicios', rol === 'proveedor')}</div></fieldset>
    ${campo('Nombre completo', 'nombre', '', 'type="text" required autocomplete="name"')}
    ${campo('Correo electrónico', 'email', '', 'type="email" required autocomplete="email"')}
    ${campo('Contraseña (mínimo 8 caracteres)', 'clave', '', 'type="password" required minlength="8" autocomplete="new-password"')}
    <label class="check"><input type="checkbox" name="datos" required> Autorizo el tratamiento de mis datos personales conforme a la Ley 1581 de 2012.</label>
    <button class="btn pri bloque">Crear cuenta</button></form>`;
}


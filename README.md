# PetCare (frontend del MVP)

Proyecto de Análisis y Diseño de Sistemas, Corporación Universitaria Iberoamericana.
Equipo: Cristian Arismendy, Diego Rojas y Jairo Castillo.

HTML, CSS y JavaScript (módulos ES), sin paso de compilación. La app no usa dependencias; solo las pruebas. Los datos de ejemplo se guardan en `localStorage`.

## Ejecutar
    npm start

Abrir http://localhost:4173. La app necesita un servidor: no funciona abriendo `index.html` con doble clic.

## Pruebas
Requiere Node.js 22.22.2 o superior (o 24.15+). La primera vez:

    npm install
    npx playwright install chromium

| Comando | Qué ejecuta |
|---|---|
| `npm run test:unitarias` | Lógica: datos, reglas de reserva, filtros, cuentas y utilidades |
| `npm run test:componentes` | Piezas de la interfaz y pantallas en un DOM simulado (Testing Library) |
| `npm run test:funcionales` | Flujos completos en Chromium, en escritorio y celular (Playwright) |
| `npm test` | Unitarias y de componentes |
| `npm run test:todo` | Las tres |
| `npm run test:cobertura` | Unitarias y de componentes con informe de cobertura |

Las pruebas usan una fecha fija (15 de diciembre de 2026) para que no dependan del día en que se ejecuten. Las funcionales automatizan las tareas T1 a T6, pero no reemplazan las pruebas de usabilidad con personas.

## Cuentas de prueba (contraseña `petcare123`)
- Propietaria: camila@correo.com
- Proveedor: jorge@correo.com

## Límites
No hay servidor: la autenticación es simulada y los datos no se comparten entre equipos.

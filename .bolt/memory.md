# Project memory

## Product intent & audience

- Aplicación web Node.js (starter con base de datos local SQLite) con login de usuarios, dashboard de administración, gestión de "niveles" de operadores y matriz, más un historial de auditoría.
- Audiencia: operadores/supervisores que inician sesión con un RE (número de empleado de supervisor, p. ej. `1001`). Sin contraseñas visibles en los flujos observados.

## Brand personality & voice

- Herramienta interna de operaciones; tono funcional y directo en la UI y en la comunicación con el usuario (español).

## Visual design & UX direction

- Frontend cliente separado del servidor (dependencias propias, build compilable con errores en consola como señal de fallo).
- Pantallas observadas: login, dashboard con matriz, edición/guardado de niveles por operador, historial de auditoría.

## Decisions, constraints & rationale

- La base de datos local puede corromperse ("database disk image is malformed"); se reconstruye ejecutando el script de seed. Archivo dañado se preserva como backup (p. ej. `database.sqlite.corrupt`).
- Endpoints del servidor y llamadas del cliente deben mantenerse sincronizados: ya hubo un mismatch en la ruta de guardado de niveles que fallaba silenciosamente; corregido apuntando el cliente a la ruta correcta.
- `npm run dev` requiere dependencias del cliente instaladas antes de compilar.
- Autenticación por RE de supervisor; no almacenar credenciales ni tokens en memoria ni en el código.

## Open questions & assumptions

- No está claro si el login requiere contraseña además del RE (no se observó en la sesión).
- No se verificó si existen más endpoints sin correspondencia cliente/servidor además del de niveles.
- Comportamiento esperado ante corrupción futura de la base (¿backup automático o solo manual?).
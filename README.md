# Me Falta 1

Web app para completar partidos de fútbol de último momento con jugadores de 15 a 30 años de la zona.
El organizador publica cuántos le faltan, los jugadores se postulan y el organizador acepta a los que quiere
viendo su porcentaje de asistencia.

```
me-falta-uno/
├── backend/    API REST con Node.js + Express + PostgreSQL
└── frontend/   Interfaz con React + Vite
```

## Cómo correrlo

Necesitás **Node.js 20.6 o más nuevo** (`node -v` para ver tu versión).

### 1. Base de datos en la nube (Neon, gratis)

1. Creá una cuenta en [neon.tech](https://neon.tech) y un proyecto nuevo (región São Paulo).
2. En el panel, tocá **Connect** y copiá la **Connection string** (empieza con `postgresql://`).

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # en Windows: copy .env.example .env
```

Abrí `.env` y pegá tu connection string en `DATABASE_URL`. Después:

```bash
npm run db:crear     # crea las tablas y carga las zonas
npm run db:ejemplo   # opcional: carga usuarios y partidos de prueba
npm run db:ejemplo-grande   # opcional: lo mismo pero con muchos más datos (31 usuarios, 32 partidos)
npm run dev          # API en http://localhost:3000
```

Usuarios de prueba (contraseña `futbol123`): `tomas@mail.com` (organizador) y `julian@mail.com` (jugador).

### 3. Frontend (en otra terminal)

```bash
cd frontend
npm install
npm run dev          # abrí http://localhost:5173
```

Vite le pasa al backend todo lo que empieza con `/api` (está en `vite.config.js`).

## Base de datos

| Tabla | Qué guarda |
| --- | --- |
| `zonas` | Lista cerrada de barrios: Vicente López, Olivos, Núñez, Belgrano |
| `usuarios` | Nombre, email, contraseña (hasheada), fecha de nacimiento, WhatsApp, zona, posición, nivel |
| `sesiones` | Un token por cada vez que alguien ingresa |
| `partidos` | Cancha, dirección, zona, fecha y hora, formato, categoría de edad, nivel, valor, cupos |
| `postulaciones` | Jugador + partido, comentario, estado (pendiente / aceptada / rechazada) y si vino |

Está normalizada: la zona se guarda una sola vez en `zonas` y el resto guarda su `id`.
Lo que se puede calcular no se guarda: cuántos faltan, el estado del partido y el porcentaje de asistencia.
El esquema completo está en `backend/src/db/schema.sql`.

## API

Todas las rutas empiezan con `/api`. Las marcadas con 🔒 necesitan el encabezado `Authorization: Bearer <token>`.

| Método | Ruta | Qué hace | Respuestas |
| --- | --- | --- | --- |
| GET | `/zonas` | Lista de zonas | 200 |
| POST | `/auth/registro` | Crea la cuenta y devuelve el token | 201, 400, 409 |
| POST | `/auth/login` | Ingresa y devuelve el token | 200, 400, 401 |
| POST | `/auth/logout` 🔒 | Cierra la sesión | 204, 401 |
| GET | `/auth/yo` 🔒 | Mis datos y mi % de asistencia | 200, 401 |
| GET | `/partidos?zona=1&fecha=2026-12-10` 🔒 | Partidos activos filtrados | 200, 400, 401 |
| GET | `/partidos/:id` 🔒 | Detalle y si me puedo postular | 200, 401, 404 |
| POST | `/partidos` 🔒 | Publicar un faltante | 201, 400, 401 |
| POST | `/partidos/:id/postulaciones` 🔒 | Postularme con comentario | 201, 400, 401, 403, 404, 409 |
| GET | `/partidos/:id/postulaciones` 🔒 | Postulantes (solo el organizador) | 200, 401, 403, 404 |
| PATCH | `/postulaciones/:id` 🔒 | Aceptar o rechazar | 200, 400, 401, 403, 404, 409 |
| PATCH | `/postulaciones/:id/asistencia` 🔒 | Marcar si vino | 200, 400, 401, 403, 404, 409 |
| GET | `/mis-partidos` 🔒 | Lo que organizo y a lo que me postulé | 200, 401 |

Qué significa cada código: **400** datos inválidos (con el detalle por campo), **401** no ingresaste,
**403** no tenés permiso, **404** no existe, **409** choca con el estado actual (ya te postulaste, está completo, ya empezó).
Cualquier error inesperado responde **500** sin mostrar detalles internos.

## Reglas de negocio (dónde están en el código)

| Regla | Archivo |
| --- | --- |
| Solo personas de 15 a 30 años pueden registrarse | `backend/src/rutas/auth.js` |
| Solo te podés postular si tu edad entra en la categoría del partido | `backend/src/partidos.js` → `motivoParaNoPostularse` |
| No te podés postular a tu propio partido ni dos veces al mismo | `backend/src/partidos.js` |
| Al aceptar se ocupa un cupo; sin cupos el partido queda Completo y los pendientes pasan a rechazados | `backend/src/rutas/postulaciones.js` |
| El WhatsApp se ve recién cuando el organizador acepta | `backend/src/rutas/partidos.js` y `misPartidos.js` |
| Si llega la hora y no se completó, el partido deja de mostrarse | `backend/src/rutas/partidos.js` (`p.fecha_hora > ahora`) |
| La asistencia se marca solo después del partido y solo a aceptados | `backend/src/rutas/postulaciones.js` |

## Seguridad y validaciones

- Las contraseñas se guardan con `scrypt` (hash + sal), nunca en texto.
- Todas las consultas usan parámetros (`$1`, `$2`…), así no hay inyección SQL.
- Los textos se limpian (sin `<` `>`, sin espacios de más) y tienen largo máximo.
- Las opciones (zona, posición, nivel, formato, categoría) solo aceptan valores de la lista.
- El body de los pedidos está limitado a 10 KB.

## Cambios que te pueden pedir en vivo

| Pedido | Dónde se cambia |
| --- | --- |
| Agregar una zona | `INSERT INTO zonas (nombre) VALUES ('Florida');` en la consola SQL de Neon. El frontend la toma sola |
| Filtrar también por nivel | `backend/src/rutas/partidos.js`: otra condición como la de `zona`. Y en `Partidos.jsx`, otros chips |
| Cambiar el máximo de cupos | `backend/src/rutas/partidos.js` (`cupos`) y `Publicar.jsx` (`Math.min(10, …)`) |
| Que el comentario acepte hasta 200 caracteres | `backend/src/rutas/partidos.js` (`max: 140`), `Postularme.jsx` (`MAXIMO`) y `schema.sql` |
| Cambiar la contraseña mínima | `backend/src/rutas/auth.js` (`password.length < 6`) |
| Cambiar el color principal | `frontend/src/estilos.css` → `--violeta` |

## Publicarlo online (opcional)

La base ya está en Neon. Falta subir el backend a **Render** y el frontend a **Vercel** (los dos tienen plan gratis).

1. **Backend en Render** → New → Web Service → conectá este repo y elegí la rama.
   - Root Directory: `backend` · Build Command: `npm install` · Start Command: `npm start`
   - En Environment agregá `DATABASE_URL` con la misma connection string de Neon.
   - Al terminar te da una dirección tipo `https://me-falta-uno-api.onrender.com`. Probala con `/api/zonas`.
2. **Conectá el frontend con el backend:** en `frontend/vercel.json` reemplazá `CAMBIAR-POR-TU-BACKEND.onrender.com` por la dirección de Render. Hacé commit y push.
3. **Frontend en Vercel** → Add New → Project → este repo y la rama.
   - Root Directory: `frontend` (Vercel detecta solo que es Vite).

`vercel.json` hace que todo lo que empiece con `/api` vaya al backend, igual que el proxy de Vite en tu compu.
En el plan gratis de Render el backend se duerme después de 15 minutos sin uso: la primera carga puede tardar cerca de un minuto.

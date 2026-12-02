# Me Falta Uno — Frontend

Web app para conseguir reemplazos de último momento en partidos de fútbol 5.
Hecha con React + Vite.

## Cómo correrlo

```bash
npm install
npm run dev
```

Después abrí la dirección que aparece en la terminal (normalmente http://localhost:5173).

## Cómo está armado

```
src/
├── main.jsx            Arranca la app
├── App.jsx             Guarda los partidos y decide qué pantalla mostrar
├── datos.js            Barrios, niveles y partidos de ejemplo
├── utilidades.js       Funciones chicas: fechas y el texto "Faltan X"
├── estilos.css         Todos los estilos (los colores están arriba de todo)
├── pantallas/
│   ├── Lista.jsx       1. Partidos que buscan jugadores + filtros
│   ├── Detalle.jsx     2. Datos del partido + botón "Me sumo"
│   ├── MeSumo.jsx      3. Formulario nombre + WhatsApp, y la confirmación
│   └── Publicar.jsx    4. Formulario para publicar un partido
└── componentes/        Piezas que se repiten en varias pantallas
    ├── TarjetaPartido.jsx
    ├── EtiquetaNivel.jsx
    ├── CampoTexto.jsx
    ├── BotonVolver.jsx
    └── IconoUbicacion.jsx
```

**Cómo se pasa de una pantalla a otra:** `App.jsx` tiene un estado `pantalla`
('lista', 'detalle', 'meSumo' o 'publicar') y muestra la pantalla que corresponde.
No usa react-router, para que sea más simple.

**Regla de negocio principal:** cada vez que alguien se suma, `faltan` baja en 1.
Cuando llega a 0, el partido queda completo: desaparece de la lista y en el
detalle el botón aparece desactivado.

## Qué falta para la Fase 2

Hoy los partidos están en `datos.js` y se pierden al recargar la página.
En la Fase 2 se reemplaza por la API:

| Hoy (frontend solo)              | Fase 2 (con backend)            |
| -------------------------------- | ------------------------------- |
| `PARTIDOS_DE_EJEMPLO`            | `GET /partidos`                 |
| Filtro en `Lista.jsx`            | `GET /partidos?barrio=&nivel=`  |
| `publicarPartido` en `App.jsx`   | `POST /partidos`                |
| `sumarJugador` en `App.jsx`      | `POST /partidos/:id/jugadores`  |

## Ejemplos de cambios que te pueden pedir en vivo

- **Agregar un barrio:** sumarlo a `BARRIOS` en `datos.js`.
- **Cambiar el máximo de jugadores que pueden faltar:** el `Math.min(9, ...)` en `Publicar.jsx`.
- **Agregar un filtro por fecha:** un `useState` y un `.filter(...)` más en `Lista.jsx`.
- **Cambiar el color principal:** `--verde` en `estilos.css`.

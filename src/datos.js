import { fechaDentroDe } from './utilidades.js'

// Listas fijas que usa toda la app (las mismas del One-Pager).
export const BARRIOS = ['Vicente López', 'Olivos', 'Núñez', 'Belgrano']
export const NIVELES = ['Principiante', 'Intermedio', 'Avanzado']

// Partidos de ejemplo.
// En la Fase 2 esto se borra: los partidos van a venir de la API (GET /partidos).
export const PARTIDOS_DE_EJEMPLO = [
  {
    id: 1,
    cancha: 'Cancha El Galpón',
    direccion: 'Av. Maipú 2400',
    barrio: 'Olivos',
    fecha: fechaDentroDe(0),
    hora: '21:00',
    nivel: 'Intermedio',
    faltan: 2,
    whatsappOrganizador: '11 5555 0123',
  },
  {
    id: 2,
    cancha: 'Complejo La Redonda',
    direccion: 'Av. Cabildo 1500',
    barrio: 'Belgrano',
    fecha: fechaDentroDe(0),
    hora: '22:00',
    nivel: 'Principiante',
    faltan: 1,
    whatsappOrganizador: '11 5555 0456',
  },
  {
    id: 3,
    cancha: 'Fútbol 5 Los Pibes',
    direccion: 'Av. Crisólogo Larralde 2100',
    barrio: 'Núñez',
    fecha: fechaDentroDe(1),
    hora: '20:00',
    nivel: 'Avanzado',
    faltan: 3,
    whatsappOrganizador: '11 5555 0789',
  },
]

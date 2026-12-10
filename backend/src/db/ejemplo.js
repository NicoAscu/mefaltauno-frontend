// Carga datos de ejemplo para probar la app (BORRA los datos que haya).
// Uso: npm run db:ejemplo
// Todos los usuarios de ejemplo tienen la contraseña: futbol123
import { consulta, consultaUna, cerrar } from '../db.js'
import { hashearPassword } from '../utils/password.js'

const HORA = 60 * 60 * 1000
// Próxima hora en punto, para que los partidos queden en horarios redondos.
const base = new Date(Math.ceil(Date.now() / HORA) * HORA)
const dentroDe = (horas) => new Date(base.getTime() + horas * HORA).toISOString()

try {
  for (const tabla of ['sesiones', 'postulaciones', 'partidos', 'usuarios']) {
    await consulta(`DELETE FROM ${tabla}`)
  }
  const zona = async (nombre) => (await consultaUna('SELECT id FROM zonas WHERE nombre = $1', [nombre])).id
  const password = hashearPassword('futbol123')

  const usuario = async (nombre, email, nacimiento, whatsapp, zonaNombre, posicion, nivel) =>
    (await consultaUna(
      `INSERT INTO usuarios (nombre, email, password_hash, fecha_nacimiento, whatsapp, zona_id, posicion, nivel)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [nombre, email, password, nacimiento, whatsapp, await zona(zonaNombre), posicion, nivel]
    )).id

  const tomas = await usuario('Tomás Medina', 'tomas@mail.com', '2004-05-20', '1155550123', 'Vicente López', 'Mediocampista', 'Intermedio')
  const julian = await usuario('Julián Romero', 'julian@mail.com', '2007-03-14', '1123456789', 'Vicente López', 'Delantero', 'Intermedio')
  const martina = await usuario('Martina Gómez', 'martina@mail.com', '2005-08-02', '1133334444', 'Olivos', 'Defensor', 'Avanzado')
  const lucas = await usuario('Lucas Pérez', 'lucas@mail.com', '2004-01-10', '1144445555', 'Núñez', 'Mediocampista', 'Intermedio')
  const lucia = await usuario('Lucía Fernández', 'lucia@mail.com', '2003-11-30', '1166667777', 'Olivos', 'Arquero', 'Avanzado')

  const partido = async (org, cancha, direccion, zonaNombre, fechaHora, formato, categoria, nivel, valor, cupos) =>
    (await consultaUna(
      `INSERT INTO partidos (organizador_id, cancha, direccion, zona_id, fecha_hora, formato, categoria_edad, nivel, valor, cupos)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [org, cancha, direccion, await zona(zonaNombre), fechaHora, formato, categoria, nivel, valor, cupos]
    )).id

  const malaver = await partido(tomas, 'Cancha Malaver', 'Malaver 3000', 'Vicente López', dentroDe(3), 'F5', '18-23', 'Intermedio', 3500, 3)
  await partido(lucia, 'Fútbol Florida', 'Av. San Martín 2100', 'Vicente López', dentroDe(4), 'F7', '18-23', 'Avanzado', 4000, 1)
  await partido(martina, 'Club Olivos', 'Corrientes 1200', 'Olivos', dentroDe(26), 'F7', '18-23', 'Intermedio', 4500, 2)
  await partido(lucas, 'Polideportivo Núñez', 'Av. del Libertador 7400', 'Núñez', dentroDe(50), 'F5', '24-30', 'Principiante', 3000, 2)
  const ayer = await partido(tomas, 'Cancha Malaver', 'Malaver 3000', 'Vicente López', dentroDe(-24), 'F5', '18-23', 'Intermedio', 3500, 2)
  const semanaPasada = await partido(lucia, 'Fútbol Florida', 'Av. San Martín 2100', 'Vicente López', dentroDe(-24 * 7), 'F7', '18-23', 'Avanzado', 4000, 2)

  const postulacion = (partidoId, jugador, comentario, estado, asistio = null) =>
    consulta(
      `INSERT INTO postulaciones (partido_id, jugador_id, comentario, estado, asistio) VALUES ($1, $2, $3, $4, $5)`,
      [partidoId, jugador, comentario, estado, asistio]
    )

  // Partido de hoy de Tomás: 1 aceptado y 2 por revisar.
  await postulacion(malaver, lucas, 'Llevo pechera.', 'aceptada')
  await postulacion(malaver, julian, 'Puedo atajar si hace falta.', 'pendiente')
  await postulacion(malaver, martina, 'Juego todos los martes en Florida.', 'pendiente')
  // Partido de ayer de Tomás: falta calificar la asistencia.
  await postulacion(ayer, julian, '', 'aceptada')
  await postulacion(ayer, lucas, '', 'aceptada')
  // Historial de la semana pasada: Julián vino, Lucas no.
  await postulacion(semanaPasada, julian, '', 'aceptada', true)
  await postulacion(semanaPasada, lucas, '', 'aceptada', false)

  console.log('Listo: datos de ejemplo cargados. Contraseña de todos: futbol123')
  console.log('Probá con tomas@mail.com (organizador) o julian@mail.com (jugador).')
} catch (error) {
  console.error('No se pudieron cargar los datos:', error.message)
  process.exitCode = 1
} finally {
  await cerrar()
}

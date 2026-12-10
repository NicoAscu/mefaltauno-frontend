import { consultaUna } from './db.js'
import { edadEn } from './utils/fechas.js'

// Porcentaje de asistencia de un jugador: partidos a los que vino
// sobre partidos en los que lo aceptaron y ya se calificaron.
// Devuelve null si todavía no tiene historial ("Nuevo").
export async function asistenciaDe(usuarioId) {
  const fila = await consultaUna(
    `SELECT COUNT(asistio) AS calificados,
            SUM(CASE WHEN asistio THEN 1 ELSE 0 END) AS vino
       FROM postulaciones
      WHERE jugador_id = $1 AND estado = 'aceptada'`,
    [usuarioId]
  )
  const calificados = Number(fila.calificados)
  if (calificados === 0) return null
  return Math.round((Number(fila.vino) / calificados) * 100)
}

// Datos del usuario que puede ver él mismo (nunca la contraseña).
export async function perfilDe(usuarioId) {
  const u = await consultaUna(
    `SELECT u.id, u.nombre, u.email, u.fecha_nacimiento, u.whatsapp, u.zona_id,
            z.nombre AS zona, u.posicion, u.nivel
       FROM usuarios u JOIN zonas z ON z.id = u.zona_id
      WHERE u.id = $1`,
    [usuarioId]
  )
  if (!u) return null
  return { ...u, edad: edadEn(u.fecha_nacimiento), asistencia: await asistenciaDe(u.id) }
}

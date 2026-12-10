import { Router } from 'express'
import { consulta } from '../db.js'
import { manejar } from '../middlewares/errores.js'
import { SELECT_PARTIDO, formatearPartido, buscarPartido } from '../partidos.js'

const router = Router()

// GET /api/mis-partidos → lo que organizo y a lo que me postulé.
// No hay notificaciones: el jugador entra acá a ver si lo aceptaron.
router.get('/', manejar(async (req, res) => {
  const yo = req.usuario.id

  const filas = await consulta(
    `${SELECT_PARTIDO} WHERE p.organizador_id = $1 ORDER BY p.fecha_hora DESC LIMIT 20`,
    [yo]
  )
  const conteos = await consulta(
    `SELECT po.partido_id,
            SUM(CASE WHEN po.estado = 'pendiente' THEN 1 ELSE 0 END) AS pendientes,
            SUM(CASE WHEN po.estado = 'aceptada' AND po.asistio IS NULL THEN 1 ELSE 0 END) AS sin_calificar
       FROM postulaciones po JOIN partidos p ON p.id = po.partido_id
      WHERE p.organizador_id = $1
      GROUP BY po.partido_id`,
    [yo]
  )
  const organizo = filas.map((f) => {
    const c = conteos.find((x) => x.partido_id === f.id)
    return {
      ...formatearPartido(f, { conWhatsapp: true }),
      pendientes: Number(c?.pendientes ?? 0),
      sin_calificar: Number(c?.sin_calificar ?? 0),
    }
  })

  const mias = await consulta(
    `SELECT po.id, po.estado, po.comentario, po.partido_id
       FROM postulaciones po JOIN partidos p ON p.id = po.partido_id
      WHERE po.jugador_id = $1
      ORDER BY p.fecha_hora DESC LIMIT 20`,
    [yo]
  )
  const postulaciones = []
  for (const m of mias) {
    postulaciones.push({
      id: m.id,
      estado: m.estado,
      comentario: m.comentario,
      partido: await buscarPartido(m.partido_id, { conWhatsapp: m.estado === 'aceptada' }),
    })
  }

  res.json({ organizo, postulaciones })
}))

export default router

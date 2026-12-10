import { Router } from 'express'
import { consulta, consultaUna } from '../db.js'
import { ErrorHttp, manejar } from '../middlewares/errores.js'
import { Validador, NIVELES, FORMATOS, idDeRuta } from '../validaciones.js'
import { CATEGORIAS_EDAD, fechaHoraArgentina, rangoDelDia, edadEn } from '../utils/fechas.js'
import { SELECT_PARTIDO, formatearPartido, buscarPartido, motivoParaNoPostularse } from '../partidos.js'
import { asistenciaDe } from '../usuarios.js'

const router = Router()

// GET /api/partidos?zona=1&fecha=2026-12-10
// Listado de partidos activos: no empezaron y les faltan jugadores.
router.get('/', manejar(async (req, res) => {
  const v = new Validador(req.query)
  const zona = req.query.zona ? v.entero('zona', { min: 1, max: 1000 }) : null
  const fecha = req.query.fecha ? v.fecha('fecha') : null
  v.terminar()

  const parametros = [new Date().toISOString()]
  const condiciones = [
    'p.fecha_hora > $1',
    `p.cupos > (SELECT COUNT(*) FROM postulaciones a WHERE a.partido_id = p.id AND a.estado = 'aceptada')`,
  ]
  if (zona) {
    parametros.push(zona)
    condiciones.push(`p.zona_id = $${parametros.length}`)
  }
  if (fecha) {
    const [desde, hasta] = rangoDelDia(fecha)
    parametros.push(desde, hasta)
    condiciones.push(`p.fecha_hora >= $${parametros.length - 1}`, `p.fecha_hora < $${parametros.length}`)
  }

  const filas = await consulta(
    `${SELECT_PARTIDO} WHERE ${condiciones.join(' AND ')} ORDER BY p.fecha_hora LIMIT 50`,
    parametros
  )
  res.json(filas.map((f) => formatearPartido(f)))
}))

// GET /api/partidos/:id → detalle, con el estado de mi postulación.
router.get('/:id', manejar(async (req, res) => {
  const id = idDeRuta(req.params.id)
  const partido = await buscarPartido(id)
  if (!partido) throw new ErrorHttp(404, 'El partido no existe')

  const mia = await consultaUna(
    'SELECT id, estado, comentario FROM postulaciones WHERE partido_id = $1 AND jugador_id = $2',
    [id, req.usuario.id]
  )
  const soyOrganizador = partido.organizador.id === req.usuario.id
  // Regla: el WhatsApp del organizador se ve recién cuando te aceptan.
  const conWhatsapp = soyOrganizador || mia?.estado === 'aceptada'
  const motivo = motivoParaNoPostularse(partido, req.usuario, mia)

  res.json({
    ...(await buscarPartido(id, { conWhatsapp })),
    soy_organizador: soyOrganizador,
    mi_postulacion: mia ?? null,
    puedo_postularme: motivo === null,
    motivo: motivo ? motivo[1] : null,
  })
}))

// POST /api/partidos → publicar un faltante.
router.post('/', manejar(async (req, res) => {
  const v = new Validador(req.body)
  const cancha = v.texto('cancha', { min: 2, max: 60 })
  const direccion = v.texto('direccion', { min: 3, max: 80 })
  const zonaId = v.entero('zona_id', { min: 1, max: 1000 })
  const fecha = v.fecha('fecha')
  const hora = v.hora('hora')
  const formato = v.opcion('formato', FORMATOS)
  const categoria = v.opcion('categoria_edad', Object.keys(CATEGORIAS_EDAD))
  const nivel = v.opcion('nivel', NIVELES)
  const valor = v.entero('valor', { min: 0, max: 100000 })
  const cupos = v.entero('cupos', { min: 1, max: 10 })

  let fechaHora = null
  if (fecha && hora) {
    fechaHora = fechaHoraArgentina(fecha, hora)
    if (fechaHora <= new Date()) v.error('hora', 'Esa fecha y hora ya pasaron')
  }
  if (zonaId && !(await consultaUna('SELECT id FROM zonas WHERE id = $1', [zonaId]))) {
    v.error('zona_id', 'Esa zona no existe')
  }
  v.terminar()

  const nuevo = await consultaUna(
    `INSERT INTO partidos (organizador_id, cancha, direccion, zona_id, fecha_hora, formato, categoria_edad, nivel, valor, cupos)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id`,
    [req.usuario.id, cancha, direccion, zonaId, fechaHora.toISOString(), formato, categoria, nivel, valor, cupos]
  )
  res.status(201).json(await buscarPartido(nuevo.id, { conWhatsapp: true }))
}))

// POST /api/partidos/:id/postulaciones → postularse con un comentario opcional.
router.post('/:id/postulaciones', manejar(async (req, res) => {
  const id = idDeRuta(req.params.id)
  const v = new Validador(req.body)
  const comentario = v.texto('comentario', { min: 0, max: 140, opcional: true })
  v.terminar()

  const partido = await buscarPartido(id)
  if (!partido) throw new ErrorHttp(404, 'El partido no existe')
  const mia = await consultaUna(
    'SELECT id FROM postulaciones WHERE partido_id = $1 AND jugador_id = $2',
    [id, req.usuario.id]
  )
  const motivo = motivoParaNoPostularse(partido, req.usuario, mia)
  if (motivo) throw new ErrorHttp(motivo[0], motivo[1])

  try {
    const nueva = await consultaUna(
      `INSERT INTO postulaciones (partido_id, jugador_id, comentario)
       VALUES ($1, $2, $3)
       RETURNING id, estado, comentario`,
      [id, req.usuario.id, comentario]
    )
    res.status(201).json(nueva)
  } catch (error) {
    // 23505 = se repetiría la combinación partido + jugador (dos clics seguidos).
    if (error.code === '23505') throw new ErrorHttp(409, 'Ya te postulaste a este partido')
    throw error
  }
}))

// GET /api/partidos/:id/postulaciones → solo el organizador ve a los postulantes.
router.get('/:id/postulaciones', manejar(async (req, res) => {
  const id = idDeRuta(req.params.id)
  const partido = await buscarPartido(id, { conWhatsapp: true })
  if (!partido) throw new ErrorHttp(404, 'El partido no existe')
  if (partido.organizador.id !== req.usuario.id) {
    throw new ErrorHttp(403, 'Solo el organizador puede ver los postulantes')
  }

  const filas = await consulta(
    `SELECT po.id, po.comentario, po.estado, po.asistio,
            u.id AS jugador_id, u.nombre, u.fecha_nacimiento, u.posicion, u.nivel, u.whatsapp
       FROM postulaciones po JOIN usuarios u ON u.id = po.jugador_id
      WHERE po.partido_id = $1
      ORDER BY po.creada_en, po.id`,
    [id]
  )
  const postulaciones = []
  for (const f of filas) {
    postulaciones.push({
      id: f.id,
      comentario: f.comentario,
      estado: f.estado,
      asistio: f.asistio === null ? null : Boolean(f.asistio),
      jugador: {
        id: f.jugador_id,
        nombre: f.nombre,
        edad: edadEn(f.fecha_nacimiento, new Date(partido.fecha_hora)),
        posicion: f.posicion,
        nivel: f.nivel,
        asistencia: await asistenciaDe(f.jugador_id),
        // Regla: el WhatsApp del jugador se ve recién cuando el organizador lo acepta.
        whatsapp: f.estado === 'aceptada' ? f.whatsapp : null,
      },
    })
  }
  res.json({ partido, postulaciones })
}))

export default router

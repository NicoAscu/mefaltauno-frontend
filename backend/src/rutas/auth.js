import { Router } from 'express'
import { consulta, consultaUna } from '../db.js'
import { ErrorHttp, manejar } from '../middlewares/errores.js'
import { requiereLogin } from '../middlewares/auth.js'
import { Validador, POSICIONES, NIVELES } from '../validaciones.js'
import { hashearPassword, verificarPassword, nuevoToken } from '../utils/password.js'
import { edadEn } from '../utils/fechas.js'
import { perfilDe } from '../usuarios.js'

const router = Router()

async function crearSesion(usuarioId) {
  const token = nuevoToken()
  await consulta('INSERT INTO sesiones (token, usuario_id) VALUES ($1, $2)', [token, usuarioId])
  return token
}

// POST /api/auth/registro → crea la cuenta y ya deja la sesión iniciada.
router.post('/registro', manejar(async (req, res) => {
  const v = new Validador(req.body)
  const nombre = v.texto('nombre', { min: 2, max: 60 })
  const email = v.email('email')
  const password = req.body?.password
  if (typeof password !== 'string' || password.length < 6 || password.length > 72) {
    v.error('password', 'Tiene que tener entre 6 y 72 caracteres')
  }
  const fechaNacimiento = v.fecha('fecha_nacimiento')
  const whatsapp = v.whatsapp('whatsapp')
  const zonaId = v.entero('zona_id', { min: 1, max: 1000 })
  const posicion = v.opcion('posicion', POSICIONES)
  const nivel = v.opcion('nivel', NIVELES)

  // Regla: la app es para personas de 15 a 30 años.
  if (fechaNacimiento) {
    const edad = edadEn(fechaNacimiento)
    if (edad < 15 || edad > 30) v.error('fecha_nacimiento', 'La app es para personas de 15 a 30 años')
  }
  if (zonaId && !(await consultaUna('SELECT id FROM zonas WHERE id = $1', [zonaId]))) {
    v.error('zona_id', 'Esa zona no existe')
  }
  v.terminar()

  if (await consultaUna('SELECT id FROM usuarios WHERE email = $1', [email])) {
    throw new ErrorHttp(409, 'Ya hay una cuenta con ese email')
  }

  const nuevo = await consultaUna(
    `INSERT INTO usuarios (nombre, email, password_hash, fecha_nacimiento, whatsapp, zona_id, posicion, nivel)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [nombre, email, hashearPassword(password), fechaNacimiento, whatsapp, zonaId, posicion, nivel]
  )
  const token = await crearSesion(nuevo.id)
  res.status(201).json({ usuario: await perfilDe(nuevo.id), token })
}))

// POST /api/auth/login → devuelve un token nuevo.
router.post('/login', manejar(async (req, res) => {
  const v = new Validador(req.body)
  const email = v.email('email')
  const password = req.body?.password
  if (typeof password !== 'string' || password === '') v.error('password', 'Es obligatorio')
  v.terminar()

  const usuario = await consultaUna('SELECT id, password_hash FROM usuarios WHERE email = $1', [email])
  if (!usuario || !verificarPassword(password, usuario.password_hash)) {
    throw new ErrorHttp(401, 'Email o contraseña incorrectos')
  }
  const token = await crearSesion(usuario.id)
  res.json({ usuario: await perfilDe(usuario.id), token })
}))

// POST /api/auth/logout → borra la sesión.
router.post('/logout', requiereLogin, manejar(async (req, res) => {
  await consulta('DELETE FROM sesiones WHERE token = $1', [req.token])
  res.status(204).end()
}))

// GET /api/auth/yo → datos del usuario que ingresó.
router.get('/yo', requiereLogin, manejar(async (req, res) => {
  res.json(await perfilDe(req.usuario.id))
}))

export default router

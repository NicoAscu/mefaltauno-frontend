import express from 'express'
import { consulta } from './db.js'
import { manejar, manejadorDeErrores, rutaNoEncontrada } from './middlewares/errores.js'
import { requiereLogin } from './middlewares/auth.js'
import auth from './rutas/auth.js'
import partidos from './rutas/partidos.js'
import postulaciones from './rutas/postulaciones.js'
import misPartidos from './rutas/misPartidos.js'

const app = express()

// Lee el body en JSON (hasta 10 KB, para que nadie mande algo gigante).
app.use(express.json({ limit: '10kb' }))

// Rutas públicas
app.get('/api/salud', (req, res) => res.json({ ok: true }))
app.get('/api/zonas', manejar(async (req, res) => {
  res.json(await consulta('SELECT id, nombre FROM zonas ORDER BY id'))
}))
app.use('/api/auth', auth)

// Rutas que necesitan haber ingresado
app.use('/api/partidos', requiereLogin, partidos)
app.use('/api/postulaciones', requiereLogin, postulaciones)
app.use('/api/mis-partidos', requiereLogin, misPartidos)

// Errores (siempre al final)
app.use(rutaNoEncontrada)
app.use(manejadorDeErrores)

const puerto = Number(process.env.PORT) || 3000
app.listen(puerto, () => {
  console.log(`API de Me Falta Uno en http://localhost:${puerto}`)
})

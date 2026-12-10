// Crea las tablas en la base de datos ejecutando schema.sql.
// Uso: npm run db:crear
import { readFileSync } from 'node:fs'
import { consulta, cerrar } from '../db.js'

const sql = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')

try {
  await consulta(sql)
  console.log('Listo: tablas creadas y zonas cargadas.')
} catch (error) {
  console.error('No se pudieron crear las tablas:', error.message)
  process.exitCode = 1
} finally {
  await cerrar()
}

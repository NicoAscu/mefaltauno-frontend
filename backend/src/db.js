import pg from 'pg'

// Las fechas tipo DATE (fecha de nacimiento) vuelven como texto 'AAAA-MM-DD'
// y no como objeto Date, así no se corren por la zona horaria.
pg.types.setTypeParser(1082, (valor) => valor)

if (!process.env.DATABASE_URL) {
  console.error('Falta DATABASE_URL en el archivo .env (mirá .env.example).')
  process.exit(1)
}

// La conexión segura (SSL) la pide la misma URL con "?sslmode=require".
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

// Ejecuta una consulta SQL con parámetros ($1, $2...) y devuelve las filas.
// Los parámetros van separados del SQL: así se evita la inyección SQL.
export async function consulta(sql, parametros = []) {
  const resultado = await pool.query(sql, parametros)
  return resultado.rows
}

// Igual que consulta() pero devuelve solo la primera fila (o undefined).
export async function consultaUna(sql, parametros = []) {
  const filas = await consulta(sql, parametros)
  return filas[0]
}

export async function cerrar() {
  await pool.end()
}

// Carga MUCHOS datos de ejemplo para probar la app (BORRA los datos que haya).
// Uso: npm run db:ejemplo-grande
// Incluye los mismos 5 usuarios y partidos de db:ejemplo (Tomás, Julián, Martina, Lucas y Lucía)
// y agrega más usuarios, partidos en las 4 zonas y un historial de asistencia.
// Todos los usuarios tienen la contraseña: futbol123
import { consulta, consultaUna, cerrar } from '../db.js'
import { hashearPassword } from '../utils/password.js'

const HORA = 60 * 60 * 1000
const AHORA = Date.now()

// Dentro de X horas, empezando en la próxima hora en punto.
const dentroDe = (horas) => new Date(Math.ceil(AHORA / HORA) * HORA + horas * HORA).toISOString()

// Un día y una hora de Argentina (UTC-3). Ej.: dia(1, 21) = mañana a las 21 hs; dia(-3, 20) = hace 3 días a las 20 hs.
function dia(dias, hora) {
  const fecha = new Date(AHORA - 3 * HORA) // la hora de Argentina, guardada como si fuera UTC
  fecha.setUTCDate(fecha.getUTCDate() + dias)
  fecha.setUTCHours(hora + 3, 0, 0, 0) // se vuelve a sumar las 3 horas para guardarla en UTC
  return fecha.toISOString()
}

// clave, nombre, fecha de nacimiento, WhatsApp, zona, posición, nivel
// El email de cada uno es <clave>@mail.com
const USUARIOS = [
  // Los 5 de db:ejemplo (18 a 23 años)
  ['tomas', 'Tomás Medina', '2004-05-20', '1155550123', 'Vicente López', 'Mediocampista', 'Intermedio'],
  ['julian', 'Julián Romero', '2007-03-14', '1123456789', 'Vicente López', 'Delantero', 'Intermedio'],
  ['martina', 'Martina Gómez', '2005-08-02', '1133334444', 'Olivos', 'Defensor', 'Avanzado'],
  ['lucas', 'Lucas Pérez', '2004-01-10', '1144445555', 'Núñez', 'Mediocampista', 'Intermedio'],
  ['lucia', 'Lucía Fernández', '2003-11-30', '1166667777', 'Olivos', 'Arquero', 'Avanzado'],
  // 15 a 17 años
  ['bauti', 'Bautista Ríos', '2010-04-12', '1150000101', 'Belgrano', 'Delantero', 'Intermedio'],
  ['thiago', 'Thiago Sosa', '2009-09-03', '1150000102', 'Núñez', 'Mediocampista', 'Avanzado'],
  ['valentin', 'Valentín Acosta', '2011-02-20', '1150000103', 'Olivos', 'Defensor', 'Principiante'],
  ['sofia', 'Sofía Herrera', '2010-07-08', '1150000104', 'Vicente López', 'Mediocampista', 'Intermedio'],
  ['mateo', 'Mateo Castro', '2009-12-25', '1150000105', 'Belgrano', 'Arquero', 'Intermedio'],
  ['joaquin', 'Joaquín Molina', '2010-10-30', '1150000106', 'Núñez', 'Delantero', 'Principiante'],
  ['benja', 'Benjamín Ortiz', '2011-06-15', '1150000107', 'Vicente López', 'Delantero', 'Intermedio'],
  // 18 a 23 años
  ['agustin', 'Agustín Silva', '2006-02-11', '1150000201', 'Belgrano', 'Defensor', 'Intermedio'],
  ['camila', 'Camila Torres', '2005-05-19', '1150000202', 'Núñez', 'Delantero', 'Avanzado'],
  ['nicolas', 'Nicolás Díaz', '2008-03-02', '1150000203', 'Olivos', 'Arquero', 'Intermedio'],
  ['franco', 'Franco Benítez', '2004-09-14', '1150000204', 'Vicente López', 'Delantero', 'Avanzado'],
  ['santiago', 'Santiago López', '2007-11-21', '1150000205', 'Belgrano', 'Mediocampista', 'Principiante'],
  ['emilia', 'Emilia Rojas', '2006-08-05', '1150000206', 'Olivos', 'Mediocampista', 'Intermedio'],
  ['ignacio', 'Ignacio Vega', '2005-01-28', '1150000207', 'Núñez', 'Defensor', 'Avanzado'],
  ['facundo', 'Facundo Ruiz', '2007-06-17', '1150000208', 'Vicente López', 'Arquero', 'Principiante'],
  ['valentina', 'Valentina Morales', '2004-12-01', '1150000209', 'Belgrano', 'Delantero', 'Intermedio'],
  ['gonzalo', 'Gonzalo Navarro', '2006-04-23', '1150000210', 'Olivos', 'Defensor', 'Intermedio'],
  // 24 a 30 años
  ['martin', 'Martín Suárez', '1998-07-09', '1150000301', 'Belgrano', 'Mediocampista', 'Avanzado'],
  ['federico', 'Federico Álvarez', '2000-03-15', '1150000302', 'Núñez', 'Arquero', 'Intermedio'],
  ['pablo', 'Pablo Giménez', '1997-10-02', '1150000303', 'Vicente López', 'Defensor', 'Intermedio'],
  ['juancruz', 'Juan Cruz Romero', '2001-05-27', '1150000304', 'Olivos', 'Delantero', 'Avanzado'],
  ['rodrigo', 'Rodrigo Paz', '1999-01-19', '1150000305', 'Núñez', 'Mediocampista', 'Principiante'],
  ['carolina', 'Carolina Ibarra', '2002-08-30', '1150000306', 'Belgrano', 'Defensor', 'Intermedio'],
  ['esteban', 'Esteban Quiroga', '1998-12-11', '1150000307', 'Vicente López', 'Delantero', 'Intermedio'],
  ['leandro', 'Leandro Ferreyra', '2000-11-04', '1150000308', 'Olivos', 'Arquero', 'Avanzado'],
  ['diego', 'Diego Cabrera', '2001-02-14', '1150000309', 'Núñez', 'Defensor', 'Principiante'],
]

// clave: [nombre, dirección, zona]
const CANCHAS = {
  malaver: ['Cancha Malaver', 'Malaver 3000', 'Vicente López'],
  florida: ['Fútbol Florida', 'Av. San Martín 2100', 'Vicente López'],
  puntoGol: ['Punto Gol', 'Av. Maipú 1400', 'Vicente López'],
  clubOlivos: ['Club Olivos', 'Corrientes 1200', 'Olivos'],
  canchita: ['La Canchita de Olivos', 'Ugarte 1800', 'Olivos'],
  poliNunez: ['Polideportivo Núñez', 'Av. del Libertador 7400', 'Núñez'],
  complejoNunez: ['Complejo Núñez', 'Crisólogo Larralde 1500', 'Núñez'],
  belgrano5: ['Belgrano Fútbol 5', 'Juramento 2500', 'Belgrano'],
  belgranoNorte: ['Club Belgrano Norte', 'Monroe 3200', 'Belgrano'],
}

// Cada postulación: [jugador, estado, comentario, asistió]
// asistió: true = vino, false = faltó, sin poner = todavía no se calificó
const PARTIDOS = [
  // ── Los mismos de db:ejemplo ──
  // Partido de hoy de Tomás: 1 aceptado y 2 por revisar.
  { org: 'tomas', cancha: 'malaver', cuando: dentroDe(3), formato: 'F5', cat: '18-23', nivel: 'Intermedio', valor: 3500, cupos: 3,
    post: [['lucas', 'aceptada', 'Llevo pechera.'], ['julian', 'pendiente', 'Puedo atajar si hace falta.'],
      ['martina', 'pendiente', 'Juego todos los martes en Florida.']] },
  { org: 'lucia', cancha: 'florida', cuando: dentroDe(4), formato: 'F7', cat: '18-23', nivel: 'Avanzado', valor: 4000, cupos: 1, post: [] },
  { org: 'martina', cancha: 'clubOlivos', cuando: dentroDe(26), formato: 'F7', cat: '18-23', nivel: 'Intermedio', valor: 4500, cupos: 2, post: [] },
  { org: 'lucas', cancha: 'poliNunez', cuando: dentroDe(50), formato: 'F5', cat: '24-30', nivel: 'Principiante', valor: 3000, cupos: 2, post: [] },
  // Partido de ayer de Tomás: falta calificar la asistencia.
  { org: 'tomas', cancha: 'malaver', cuando: dentroDe(-24), formato: 'F5', cat: '18-23', nivel: 'Intermedio', valor: 3500, cupos: 2,
    post: [['julian', 'aceptada', ''], ['lucas', 'aceptada', '']] },
  // Semana pasada: Julián vino, Lucas no.
  { org: 'lucia', cancha: 'florida', cuando: dentroDe(-24 * 7), formato: 'F7', cat: '18-23', nivel: 'Avanzado', valor: 4000, cupos: 2,
    post: [['julian', 'aceptada', '', true], ['lucas', 'aceptada', '', false]] },

  // ── Próximos partidos: 18 a 23 años ──
  { org: 'agustin', cancha: 'belgrano5', cuando: dentroDe(5), formato: 'F5', cat: '18-23', nivel: 'Intermedio', valor: 3800, cupos: 2,
    post: [['valentina', 'aceptada', ''], ['santiago', 'pendiente', 'Juego de 5 o de 8.'], ['emilia', 'pendiente', '']] },
  { org: 'camila', cancha: 'complejoNunez', cuando: dia(1, 20), formato: 'F7', cat: '18-23', nivel: 'Avanzado', valor: 4200, cupos: 3,
    post: [['ignacio', 'aceptada', ''], ['franco', 'aceptada', 'Voy con botines de cancha sintética.'],
      ['gonzalo', 'pendiente', 'Llego 10 minutos antes.'], ['martina', 'pendiente', '']] },
  { org: 'franco', cancha: 'puntoGol', cuando: dia(1, 22), formato: 'F5', cat: '18-23', nivel: 'Avanzado', valor: 3500, cupos: 1,
    post: [['tomas', 'pendiente', 'Si querés llevo pelota.'], ['julian', 'pendiente', '']] },
  // Completo: ya no aparece en el listado, pero sí en Mis partidos.
  { org: 'nicolas', cancha: 'florida', cuando: dia(1, 19), formato: 'F5', cat: '18-23', nivel: 'Intermedio', valor: 3500, cupos: 2,
    post: [['tomas', 'aceptada', ''], ['franco', 'aceptada', ''], ['facundo', 'rechazada', 'Puedo ir.']] },
  { org: 'emilia', cancha: 'canchita', cuando: dia(2, 19), formato: 'F8', cat: '18-23', nivel: 'Intermedio', valor: 4000, cupos: 4,
    post: [['nicolas', 'aceptada', 'Atajo.'], ['gonzalo', 'aceptada', ''], ['julian', 'aceptada', '']] },
  { org: 'valentina', cancha: 'belgranoNorte', cuando: dia(2, 21), formato: 'F11', cat: '18-23', nivel: 'Intermedio', valor: 5000, cupos: 6,
    post: [['agustin', 'aceptada', ''], ['santiago', 'aceptada', ''], ['camila', 'pendiente', ''],
      ['facundo', 'pendiente', 'Primera vez en cancha de 11.']] },
  { org: 'gonzalo', cancha: 'clubOlivos', cuando: dia(3, 20), formato: 'F5', cat: '18-23', nivel: 'Principiante', valor: 3000, cupos: 2, post: [] },
  { org: 'ignacio', cancha: 'poliNunez', cuando: dia(4, 21), formato: 'F7', cat: '18-23', nivel: 'Avanzado', valor: 4500, cupos: 2,
    post: [['lucia', 'pendiente', 'Atajo o juego de defensora.']] },

  // ── Próximos partidos: 15 a 17 años ──
  { org: 'thiago', cancha: 'complejoNunez', cuando: dia(1, 18), formato: 'F5', cat: '15-17', nivel: 'Intermedio', valor: 2500, cupos: 2,
    post: [['joaquin', 'aceptada', ''], ['bauti', 'pendiente', 'Juego de 9.'], ['mateo', 'pendiente', '']] },
  { org: 'sofia', cancha: 'puntoGol', cuando: dia(2, 17), formato: 'F5', cat: '15-17', nivel: 'Principiante', valor: 2000, cupos: 3,
    post: [['benja', 'aceptada', ''], ['valentin', 'pendiente', '']] },
  // Completo
  { org: 'bauti', cancha: 'belgrano5', cuando: dia(3, 18), formato: 'F7', cat: '15-17', nivel: 'Intermedio', valor: 2500, cupos: 3,
    post: [['mateo', 'aceptada', ''], ['thiago', 'aceptada', ''], ['sofia', 'aceptada', '']] },
  { org: 'mateo', cancha: 'canchita', cuando: dia(5, 17), formato: 'F5', cat: '15-17', nivel: 'Avanzado', valor: 2500, cupos: 1, post: [] },

  // ── Próximos partidos: 24 a 30 años ──
  { org: 'martin', cancha: 'belgranoNorte', cuando: dentroDe(6), formato: 'F8', cat: '24-30', nivel: 'Avanzado', valor: 4500, cupos: 3,
    post: [['juancruz', 'aceptada', ''], ['carolina', 'pendiente', 'Puedo de 3 o de 4.'], ['esteban', 'pendiente', '']] },
  { org: 'federico', cancha: 'complejoNunez', cuando: dia(1, 21), formato: 'F5', cat: '24-30', nivel: 'Intermedio', valor: 3500, cupos: 2,
    post: [['rodrigo', 'aceptada', ''], ['diego', 'pendiente', '']] },
  { org: 'pablo', cancha: 'puntoGol', cuando: dia(2, 20), formato: 'F11', cat: '24-30', nivel: 'Intermedio', valor: 5500, cupos: 5,
    post: [['esteban', 'aceptada', ''], ['leandro', 'aceptada', 'Atajo.'], ['martin', 'pendiente', ''], ['federico', 'pendiente', '']] },
  { org: 'juancruz', cancha: 'clubOlivos', cuando: dia(3, 22), formato: 'F7', cat: '24-30', nivel: 'Avanzado', valor: 4500, cupos: 2,
    post: [['leandro', 'pendiente', '']] },
  { org: 'carolina', cancha: 'belgrano5', cuando: dia(4, 19), formato: 'F5', cat: '24-30', nivel: 'Principiante', valor: 3000, cupos: 3,
    post: [['diego', 'pendiente', ''], ['rodrigo', 'pendiente', 'Vamos con un amigo si hace falta.']] },
  { org: 'esteban', cancha: 'florida', cuando: dia(5, 21), formato: 'F7', cat: '24-30', nivel: 'Intermedio', valor: 4000, cupos: 2, post: [] },

  // ── Partidos que ya pasaron (historial de asistencia) ──
  { org: 'tomas', cancha: 'puntoGol', cuando: dia(-3, 21), formato: 'F5', cat: '18-23', nivel: 'Intermedio', valor: 3500, cupos: 3,
    post: [['julian', 'aceptada', '', true], ['franco', 'aceptada', '', true], ['martina', 'aceptada', '', true]] },
  { org: 'camila', cancha: 'complejoNunez', cuando: dia(-5, 20), formato: 'F7', cat: '18-23', nivel: 'Avanzado', valor: 4200, cupos: 3,
    post: [['ignacio', 'aceptada', '', true], ['lucas', 'aceptada', '', false], ['valentina', 'aceptada', '', true]] },
  { org: 'emilia', cancha: 'clubOlivos', cuando: dia(-10, 19), formato: 'F5', cat: '18-23', nivel: 'Intermedio', valor: 3500, cupos: 2,
    post: [['gonzalo', 'aceptada', '', true], ['santiago', 'aceptada', '', false]] },
  { org: 'martin', cancha: 'belgranoNorte', cuando: dia(-4, 21), formato: 'F8', cat: '24-30', nivel: 'Avanzado', valor: 4500, cupos: 3,
    post: [['juancruz', 'aceptada', '', true], ['leandro', 'aceptada', '', true], ['rodrigo', 'aceptada', '', false]] },
  { org: 'federico', cancha: 'poliNunez', cuando: dia(-8, 20), formato: 'F5', cat: '24-30', nivel: 'Intermedio', valor: 3500, cupos: 2,
    post: [['esteban', 'aceptada', '', true], ['diego', 'aceptada', '', true]] },
  { org: 'thiago', cancha: 'belgrano5', cuando: dia(-6, 18), formato: 'F5', cat: '15-17', nivel: 'Intermedio', valor: 2500, cupos: 2,
    post: [['bauti', 'aceptada', '', true], ['joaquin', 'aceptada', '', true]] },
  // Jugado ayer, Martina todavía no calificó.
  { org: 'martina', cancha: 'clubOlivos', cuando: dia(-1, 20), formato: 'F5', cat: '18-23', nivel: 'Intermedio', valor: 3500, cupos: 2,
    post: [['emilia', 'aceptada', ''], ['nicolas', 'aceptada', '']] },
  // Vencido: llegó la hora y no se llenó.
  { org: 'agustin', cancha: 'florida', cuando: dia(-2, 20), formato: 'F5', cat: '18-23', nivel: 'Principiante', valor: 3000, cupos: 3,
    post: [['santiago', 'aceptada', ''], ['facundo', 'pendiente', '']] },
]

try {
  for (const tabla of ['sesiones', 'postulaciones', 'partidos', 'usuarios']) {
    await consulta(`DELETE FROM ${tabla}`)
  }

  const zonas = {}
  for (const zona of await consulta('SELECT id, nombre FROM zonas')) zonas[zona.nombre] = zona.id

  const password = hashearPassword('futbol123')
  const ids = {} // clave del usuario → id en la base
  for (const [clave, nombre, nacimiento, whatsapp, zona, posicion, nivel] of USUARIOS) {
    const fila = await consultaUna(
      `INSERT INTO usuarios (nombre, email, password_hash, fecha_nacimiento, whatsapp, zona_id, posicion, nivel)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [nombre, `${clave}@mail.com`, password, nacimiento, whatsapp, zonas[zona], posicion, nivel]
    )
    ids[clave] = fila.id
  }

  let postulaciones = 0
  for (const p of PARTIDOS) {
    const [cancha, direccion, zona] = CANCHAS[p.cancha]
    const partido = await consultaUna(
      `INSERT INTO partidos (organizador_id, cancha, direccion, zona_id, fecha_hora, formato, categoria_edad, nivel, valor, cupos)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [ids[p.org], cancha, direccion, zonas[zona], p.cuando, p.formato, p.cat, p.nivel, p.valor, p.cupos]
    )
    for (const [jugador, estado, comentario, asistio = null] of p.post) {
      await consulta(
        'INSERT INTO postulaciones (partido_id, jugador_id, comentario, estado, asistio) VALUES ($1, $2, $3, $4, $5)',
        [partido.id, ids[jugador], comentario, estado, asistio]
      )
      postulaciones++
    }
  }

  console.log(`Listo: ${USUARIOS.length} usuarios, ${PARTIDOS.length} partidos y ${postulaciones} postulaciones.`)
  console.log('Contraseña de todos: futbol123. Probá con tomas@mail.com, julian@mail.com o martin@mail.com.')
} catch (error) {
  console.error('No se pudieron cargar los datos:', error.message)
  process.exitCode = 1
} finally {
  await cerrar()
}

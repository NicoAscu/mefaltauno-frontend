-- Esquema de la base de datos de Me Falta Uno (PostgreSQL).
-- Se ejecuta con: npm run db:crear

-- Zonas: lista cerrada de barrios. Es una tabla aparte (normalización):
-- los usuarios y los partidos guardan solo el id de la zona.
CREATE TABLE IF NOT EXISTS zonas (
  id     SERIAL PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS usuarios (
  id               SERIAL PRIMARY KEY,
  nombre           VARCHAR(60)  NOT NULL,
  email            VARCHAR(120) NOT NULL UNIQUE,
  password_hash    VARCHAR(200) NOT NULL,
  fecha_nacimiento DATE         NOT NULL,
  whatsapp         VARCHAR(15)  NOT NULL,
  zona_id          INTEGER      NOT NULL REFERENCES zonas(id),
  posicion         VARCHAR(20)  NOT NULL CHECK (posicion IN ('Arquero', 'Defensor', 'Mediocampista', 'Delantero')),
  nivel            VARCHAR(20)  NOT NULL CHECK (nivel IN ('Principiante', 'Intermedio', 'Avanzado')),
  creado_en        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Sesiones: cada vez que alguien ingresa se guarda un token al azar.
-- El frontend lo manda en cada pedido para decir quién es.
CREATE TABLE IF NOT EXISTS sesiones (
  token      VARCHAR(64) PRIMARY KEY,
  usuario_id INTEGER     NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  creada_en  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS partidos (
  id              SERIAL PRIMARY KEY,
  organizador_id  INTEGER     NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  cancha          VARCHAR(60) NOT NULL,
  direccion       VARCHAR(80) NOT NULL,
  zona_id         INTEGER     NOT NULL REFERENCES zonas(id),
  fecha_hora      TIMESTAMPTZ NOT NULL,
  formato         VARCHAR(3)  NOT NULL CHECK (formato IN ('F5', 'F7', 'F8', 'F11')),
  categoria_edad  VARCHAR(5)  NOT NULL CHECK (categoria_edad IN ('15-17', '18-23', '24-30')),
  nivel           VARCHAR(20) NOT NULL CHECK (nivel IN ('Principiante', 'Intermedio', 'Avanzado')),
  valor           INTEGER     NOT NULL CHECK (valor >= 0),
  cupos           INTEGER     NOT NULL CHECK (cupos BETWEEN 1 AND 10),
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Una postulación une a un jugador con un partido.
-- "asistio" queda vacío (NULL) hasta que el organizador marca si vino.
CREATE TABLE IF NOT EXISTS postulaciones (
  id         SERIAL PRIMARY KEY,
  partido_id INTEGER      NOT NULL REFERENCES partidos(id) ON DELETE CASCADE,
  jugador_id INTEGER      NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  comentario VARCHAR(140) NOT NULL DEFAULT '',
  estado     VARCHAR(10)  NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aceptada', 'rechazada')),
  asistio    BOOLEAN,
  creada_en  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE (partido_id, jugador_id)
);

INSERT INTO zonas (nombre) VALUES ('Vicente López'), ('Olivos'), ('Núñez'), ('Belgrano')
ON CONFLICT (nombre) DO NOTHING;

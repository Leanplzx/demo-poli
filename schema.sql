PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS trabajadores (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	codigo_er TEXT NOT NULL UNIQUE,
	nombre TEXT NOT NULL,
	turno TEXT NOT NULL,
	area TEXT NOT NULL,
	rol TEXT NOT NULL DEFAULT 'OPERADOR' CHECK (rol IN ('SUPERVISOR', 'OPERADOR')),
	estado TEXT NOT NULL DEFAULT 'ACTIVO',
	activo INTEGER NOT NULL DEFAULT 1,
	creado_en TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS roles_operativos (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	categoria TEXT NOT NULL CHECK (categoria IN ('Envasador', 'Operario Maquinista')),
	sub_area TEXT, -- 'Fabricación', 'Empaque', o NULL para Envasador
	especialidad TEXT NOT NULL UNIQUE,
	evalua_polivalencia INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS trabajador_roles (
	trabajador_id INTEGER NOT NULL,
	rol_id INTEGER NOT NULL,
	PRIMARY KEY (trabajador_id, rol_id),
	FOREIGN KEY (trabajador_id) REFERENCES trabajadores(id) ON DELETE CASCADE,
	FOREIGN KEY (rol_id) REFERENCES roles_operativos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS maquinas (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	codigo_int TEXT NOT NULL UNIQUE,
	nombre TEXT NOT NULL,
	ubicacion TEXT NOT NULL,
	sala TEXT NOT NULL,
	area TEXT NOT NULL CHECK (area IN ('Sólido', 'Líquido', 'Empaque', 'Fraccionamiento')),
	procedimiento TEXT NOT NULL DEFAULT 'SIN-POS',
	fabricante TEXT NOT NULL,
	modelo TEXT NOT NULL,
	nombre_matriz TEXT NOT NULL,
	nivel_requerido INTEGER NOT NULL DEFAULT 3 CHECK (nivel_requerido BETWEEN 0 AND 4)
);

CREATE TABLE IF NOT EXISTS maquina_dotacion (
	maquina_id INTEGER NOT NULL,
	rol_id INTEGER NOT NULL,
	cantidad_requerida INTEGER NOT NULL DEFAULT 1 CHECK (cantidad_requerida >= 1),
	PRIMARY KEY (maquina_id, rol_id),
	FOREIGN KEY (maquina_id) REFERENCES maquinas(id) ON DELETE CASCADE,
	FOREIGN KEY (rol_id) REFERENCES roles_operativos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS evaluaciones (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	trabajador_id INTEGER NOT NULL,
	maquina_id INTEGER NOT NULL,
	nivel_actual INTEGER NOT NULL DEFAULT 0 CHECK (nivel_actual BETWEEN 0 AND 4),
	actualizado_por_er TEXT NOT NULL,
	actualizado_en TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
	UNIQUE (trabajador_id, maquina_id),
	FOREIGN KEY (trabajador_id) REFERENCES trabajadores(id) ON DELETE CASCADE,
	FOREIGN KEY (maquina_id) REFERENCES maquinas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS audit_trail (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	fecha_hora TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
	usuario_er TEXT NOT NULL,
	rol TEXT NOT NULL,
	entidad TEXT NOT NULL,
	accion TEXT NOT NULL,
	anterior TEXT,
	nuevo TEXT,
	detalle TEXT
);

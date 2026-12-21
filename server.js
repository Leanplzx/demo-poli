const express = require('express');
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const app = express();
const PORT = 3000;
const ROOT_DIR = path.join(__dirname, '..');
const DB_PATH = path.join(ROOT_DIR, 'database.sqlite');
const SCHEMA_PATH = path.join(ROOT_DIR, 'schema.sql');
const CLIENT_DIST = path.join(ROOT_DIR, 'client', 'dist');

app.use(express.json());
app.use(express.static(CLIENT_DIST));

let db;

function guardarBD() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

async function iniciarServidor() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    db = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    db = new SQL.Database();
    const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
    db.run(schema);
    guardarBD();
  }

  // 1. Validar Código ER
  app.post('/api/login', (req, res) => {
    const { codigo_er } = req.body;
    const users = queryAll(
      'SELECT * FROM trabajadores WHERE codigo_er = ? AND activo = 1',
      [String(codigo_er).trim()]
    );
    if (users.length === 0) {
      return res
        .status(404)
        .json({ error: 'Código ER no encontrado o inactivo.' });
    }
    res.json({ usuario: users[0] });
  });

  // 2. Obtener Matriz (Trabajadores, Máquinas y Evaluaciones)
  app.get('/api/matriz', (req, res) => {
    const trabajadores = queryAll(
      'SELECT * FROM trabajadores WHERE activo = 1 ORDER BY id'
    );
    const maquinas = queryAll('SELECT * FROM maquinas ORDER BY id');
    const evaluaciones = queryAll('SELECT * FROM evaluaciones');
    res.json({ trabajadores, maquinas, evaluaciones });
  });

  // 3. Actualizar nivel por Trabajador y Máquina (Solo SUPERVISOR)
  app.post('/api/evaluaciones', (req, res) => {
    const { usuario_er, trabajador_id, maquina_id, nivel_nuevo } = req.body;

    const supervisores = queryAll(
      'SELECT * FROM trabajadores WHERE codigo_er = ? AND activo = 1',
      [String(usuario_er)]
    );
    if (supervisores.length === 0 || supervisores[0].rol !== 'SUPERVISOR') {
      return res
        .status(403)
        .json({
          error: 'Acceso denegado: Solo un SUPERVISOR puede modificar niveles.',
        });
    }

    const sup = supervisores[0];
    const trab = queryAll('SELECT * FROM trabajadores WHERE id = ?', [
      trabajador_id,
    ])[0];
    const maq = queryAll('SELECT * FROM maquinas WHERE id = ?', [
      maquina_id,
    ])[0];
    const evActual = queryAll(
      'SELECT * FROM evaluaciones WHERE trabajador_id = ? AND maquina_id = ?',
      [trabajador_id, maquina_id]
    )[0];

    const nivelAnterior = evActual ? evActual.nivel_actual : 0;

    if (Number(nivelAnterior) === Number(nivel_nuevo)) {
      return res.json({ ok: true, sinCambios: true });
    }

    db.run(
      `
      INSERT INTO evaluaciones (trabajador_id, maquina_id, nivel_actual, actualizado_por_er, actualizado_en)
      VALUES (?, ?, ?, ?, datetime('now', 'localtime'))
      ON CONFLICT(trabajador_id, maquina_id) DO UPDATE SET
        nivel_actual = excluded.nivel_actual,
        actualizado_por_er = excluded.actualizado_por_er,
        actualizado_en = excluded.actualizado_en
    `,
      [trabajador_id, maquina_id, nivel_nuevo, sup.codigo_er]
    );

    const entidad = `${trab.nombre} (${trab.codigo_er})`;
    const detalle = `Máquina: [${maq.codigo_int}] ${maq.nombre} (${maq.linea})`;
    db.run(
      `
      INSERT INTO audit_trail (usuario_er, rol, entidad, accion, anterior, nuevo, detalle)
      VALUES (?, ?, ?, 'CAMBIO_NIVEL', ?, ?, ?)
    `,
      [
        sup.codigo_er,
        sup.rol,
        entidad,
        `Nivel ${nivelAnterior}`,
        `Nivel ${nivel_nuevo}`,
        detalle,
      ]
    );

    guardarBD();
    res.json({ ok: true });
  });

  // 4. Obtener Audit Trail
  app.get('/api/audit', (req, res) => {
    const logs = queryAll(
      'SELECT * FROM audit_trail ORDER BY id DESC LIMIT 50'
    );
    res.json(logs);
  });

  app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
  });
}
app.get('*', (req, res) => {
  const indexHtml = path.join(CLIENT_DIST, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  res.status(404).send('Falta compilar el frontend en client/dist (corre npm run build en client).');
});

iniciarServidor();

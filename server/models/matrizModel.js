const { queryAll, runQuery, runTransaction } = require('../config/db');

const MatrizModel = {
  buscarUsuarioPorER: (codigo_er) => {
    if (!codigo_er) return null;
    const registro = queryAll(
      'SELECT id, nombre, codigo_er, rol FROM trabajadores WHERE TRIM(codigo_er) = ? AND activo = 1',
      [String(codigo_er).trim()]
    )[0];

    if (!registro) return null;

    return {
      id: registro.id,
      nombre: registro.nombre,
      codigo_er: String(registro.codigo_er).trim(),
      rol:
        registro.rol && registro.rol.trim() !== ''
          ? registro.rol.trim().toUpperCase()
          : 'OPERADOR',
    };
  },

  buscarTrabajadorPorId: (id) =>
    queryAll('SELECT * FROM trabajadores WHERE id = ?', [id])[0],

  buscarMaquinaPorId: (id) =>
    queryAll('SELECT * FROM maquinas WHERE id = ?', [id])[0],

  obtenerTodo: () => ({
    trabajadores: queryAll(`
        SELECT 
          t.*,
          GROUP_CONCAT(ro.especialidad, ', ') AS especialidades
        FROM trabajadores t
        LEFT JOIN trabajador_roles tr ON t.id = tr.trabajador_id
        LEFT JOIN roles_operativos ro ON tr.rol_id = ro.id AND ro.evalua_polivalencia = 1
        WHERE t.activo = 1
          AND t.id NOT IN (
            SELECT tr2.trabajador_id 
            FROM trabajador_roles tr2
            JOIN roles_operativos ro2 ON tr2.rol_id = ro2.id
            WHERE ro2.evalua_polivalencia = 0
          )
        GROUP BY t.id
        ORDER BY t.id
      `),
    maquinas: queryAll(`
        SELECT 
          m.*,
          COALESCE(SUM(md.cantidad_requerida), 1) AS dotacion_total,
          GROUP_CONCAT(md.cantidad_requerida || ' ' || ro.especialidad, ' + ') AS dotacion_optima,
          GROUP_CONCAT(ro.especialidad, ',') AS especialidades_req
        FROM maquinas m
        LEFT JOIN maquina_dotacion md ON m.id = md.maquina_id
        LEFT JOIN roles_operativos ro ON md.rol_id = ro.id AND ro.evalua_polivalencia = 1
        GROUP BY m.id
        ORDER BY m.id
      `),
    evaluaciones: queryAll('SELECT * FROM evaluaciones'),
  }),

  obtenerEvaluacion: (trabajador_id, maquina_id) =>
    queryAll(
      'SELECT * FROM evaluaciones WHERE trabajador_id = ? AND maquina_id = ?',
      [trabajador_id, maquina_id]
    )[0],

  guardarEvaluacion: (trabajador_id, maquina_id, nivel_nuevo, usuario_er) => {
    runQuery(
      `INSERT INTO evaluaciones (trabajador_id, maquina_id, nivel_actual, actualizado_por_er, actualizado_en)
       VALUES (?, ?, ?, ?, datetime('now', 'localtime'))
       ON CONFLICT(trabajador_id, maquina_id) DO UPDATE SET
         nivel_actual = excluded.nivel_actual,
         actualizado_por_er = excluded.actualizado_por_er,
         actualizado_en = excluded.actualizado_en`,
      [trabajador_id, maquina_id, nivel_nuevo, usuario_er]
    );
  },

  registrarAudit: ({
    usuario_er,
    rol,
    entidad,
    accion,
    anterior,
    nuevo,
    detalle,
  }) => {
    runQuery(
      'INSERT INTO audit_trail (usuario_er, rol, entidad, accion, anterior, nuevo, detalle) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [usuario_er, rol, entidad, accion, anterior, nuevo, detalle]
    );
  },

  guardarEvaluacionConAudit: (
    { trabajador_id, maquina_id, nivel_nuevo, usuario_er },
    auditData
  ) => {
    runTransaction((exec) => {
      exec(
        `INSERT INTO evaluaciones (trabajador_id, maquina_id, nivel_actual, actualizado_por_er, actualizado_en)
         VALUES (?, ?, ?, ?, datetime('now', 'localtime'))
         ON CONFLICT(trabajador_id, maquina_id) DO UPDATE SET
           nivel_actual = excluded.nivel_actual,
           actualizado_por_er = excluded.actualizado_por_er,
           actualizado_en = excluded.actualizado_en`,
        [trabajador_id, maquina_id, nivel_nuevo, usuario_er]
      );
      exec(
        `INSERT INTO audit_trail (usuario_er, rol, entidad, accion, anterior, nuevo, detalle)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          auditData.usuario_er,
          auditData.rol,
          auditData.entidad,
          auditData.accion,
          auditData.anterior,
          auditData.nuevo,
          auditData.detalle,
        ]
      );
    });
  },

  obtenerAudit: () =>
    queryAll('SELECT * FROM audit_trail ORDER BY id DESC LIMIT 50'),
};

module.exports = MatrizModel;

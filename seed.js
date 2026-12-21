const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_PATH = path.join(__dirname, 'database.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

async function seed() {
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.run(schema);

  // 1. Empleados
  db.run(`
    INSERT INTO trabajadores (id, codigo_er, nombre, turno, area, rol, estado) VALUES
    (1, '1001', 'Carlos Muñoz', 'A', 'Producción', 'SUPERVISOR', 'ACTIVO'),
    (2, '2010', 'Fernando González', 'A', 'Producción', 'OPERADOR', 'ACTIVO'),
    (3, '2011', 'María Fernández', 'B', 'Producción', 'OPERADOR', 'ACTIVO'),
    (4, '2012', 'Pedro Pérez', 'B', 'Producción', 'OPERADOR', 'EN_CAPACITACION');
  `);

  // 2. Roles operativos (Envasador al margen por ahora: evalua_polivalencia = 0)
  db.run(`
    INSERT OR IGNORE INTO roles_operativos (categoria, sub_area, especialidad, evalua_polivalencia) VALUES
    ('Envasador', NULL, 'Envasador', 0),
    ('Operario Maquinista', 'Fabricación', 'Granulador', 1),
    ('Operario Maquinista', 'Fabricación', 'Comprimidor', 1),
    ('Operario Maquinista', 'Fabricación', 'Recubridor', 1),
    ('Operario Maquinista', 'Fabricación', 'Encapsulador', 1),
    ('Operario Maquinista', 'Fabricación', 'Líquido', 1),
    ('Operario Maquinista', 'Fabricación', 'Versátil', 1),
    ('Operario Maquinista', 'Empaque', 'Envasado', 1),
    ('Operario Maquinista', 'Empaque', 'Estuchado', 1);
  `);

  // 3. Asignación inicial de roles a trabajadores (ejemplo base)
  db.run(`
    INSERT OR IGNORE INTO trabajador_roles (trabajador_id, rol_id)
    SELECT 2, id FROM roles_operativos WHERE especialidad IN ('Comprimidor', 'Granulador');
    INSERT OR IGNORE INTO trabajador_roles (trabajador_id, rol_id)
    SELECT 3, id FROM roles_operativos WHERE especialidad IN ('Envasado', 'Estuchado');
    INSERT OR IGNORE INTO trabajador_roles (trabajador_id, rol_id)
    SELECT 4, id FROM roles_operativos WHERE especialidad = 'Versátil';
  `);

  // 4. Máquinas (37 equipos reales)
  db.run(`
    INSERT OR IGNORE INTO maquinas (
      codigo_int, nombre, ubicacion, sala, area, procedimiento, fabricante, modelo, nombre_matriz, nivel_requerido
    ) VALUES
    ('PF-001', 'MEZCLADOR DE ALTA VELOCIDAD', 'GRANULACIÓN Y MEZCLADO 1', 'PRO-SOL-001', 'Sólido', 'POS-PENDIENTE', 'SEJONG', 'SM-100', 'Granulador Sejong', 3),
    ('PF-002', 'SECADOR LECHO FLUIDO', 'GRANULACIÓN Y MEZCLADO 1', 'PRO-SOL-001', 'Sólido', 'POS-PENDIENTE', 'SEJONG', 'D-200', 'Granulador Sejong', 3),
    ('PF-005', 'ENCAPSULADORA', 'ENCAPSULADORA', 'PRO-SOL-009', 'Sólido', 'POS-PENDIENTE', 'SEJONG', 'SF-80N', 'Encapsuladora', 3),
    ('PF-007', 'PAILA RECUBRIMIENTO 1', 'RECUBRIMIENTO 1 (SFC-130)', 'PRO-REC-001', 'Sólido', 'POS-PENDIENTE', 'SEJONG', 'SFC-130FH', 'Recubridora Sejong', 3),
    ('PF-014', 'ETIQUETADORA 1', 'EMPAQUE 7', 'ACO-S-015', 'Empaque', 'POS-PENDIENTE', 'ETIPACK', 'ETI 1 PHARMA', 'Etiquetadora', 3),
    ('PF-015', 'ETIQUETADORA 2', 'EMPAQUE 6', 'ACO-S-014', 'Empaque', 'POS-PENDIENTE', 'ETIPACK', 'ETI 1 PHARMA', 'Etiquetadora', 3),
    ('PF-016', 'ESTUCHADORA VERTICAL (CAM 1)', 'EMPAQUE 7', 'ACO-S-015', 'Empaque', 'POS-PENDIENTE', 'CAM', 'AV', 'CAM', 3),
    ('PF-017', 'ESTUCHADORA VERTICAL (CAM 2)', 'EMPAQUE 6', 'ACO-S-014', 'Empaque', 'POS-PENDIENTE', 'CAM', 'AV', 'CAM', 3),
    ('PF-018', 'ESTUCHADORA VERTICAL (CAM 3)', 'EMPAQUE 3', 'ACO-S-011', 'Empaque', 'POS-PENDIENTE', 'CAM', 'AV', 'CAM', 3),
    ('PF-024', 'TABLETERA', 'COMPRIMIDORA 3', 'PRO-SOL-006', 'Sólido', 'POS-PENDIENTE', 'T SANCHEZ', 'MASTER EXPRESS B 35 EST', 'Comprimidora Sanchez', 3),
    ('PF-026', 'BLISTERA 1', 'BLISTERA 1', 'ACO-S-001', 'Sólido', 'POS-PENDIENTE', 'ARGENTECNICA', 'MAC S-300E', 'Blistera 1', 3),
    ('PF-027', 'ESTUCHADORA (CRICCA 1)', 'EMPAQUE 1', 'ACO-S-009', 'Empaque', 'POS-PENDIENTE', 'ARGENTECNICA', 'MAC CPS-130', 'Cricca', 3),
    ('PF-028', 'BLISTERA 2', 'BLISTERA 2', 'ACO-S-002', 'Sólido', 'POS-PENDIENTE', 'ARGENTECNICA', 'MAC S-300E', 'Blistera 2', 3),
    ('PF-029', 'ESTUCHADORA (CRICCA 2)', 'EMPAQUE 4', 'ACO-S-012', 'Empaque', 'POS-PENDIENTE', 'ARGENTECNICA', 'MAC CPS-130', 'Cricca', 3),
    ('PF-030', 'BLISTERA 3', 'BLISTERA 3', 'ACO-S-003', 'Sólido', 'POS-PENDIENTE', 'ARGENTECNICA', 'MAC S-300E', 'Blistera 3', 3),
    ('PF-191', 'CABINA DE FRACCIONAMIENTO 1', 'FRACCIONAMIENTO 1', 'PRO-FRA-001', 'Fraccionamiento', 'POS-PENDIENTE', 'AIRPLAN', 'THEAIRBOTH 3600', 'Fraccionamiento', 3),
    ('PF-192', 'CABINA DE FRACCIONAMIENTO 2', 'FRACCIONAMIENTO 2', 'PRO-FRA-002', 'Fraccionamiento', 'POS-PENDIENTE', 'AIRPLAN', 'THEAIRBOTH 3600', 'Fraccionamiento', 3),
    ('PF-258', 'COMPRIMIDORA', 'COMPRIMIDORA 1', 'PRO-SOL-004', 'Sólido', 'POS-PENDIENTE', 'SEJONG', 'GRC-18S', 'Comprimidor Sejong 1', 3),
    ('PF-269', 'REACTOR 800 L', 'FABRICACIÓN LÍQUIDOS 2', 'PRO-LIQ-007', 'Líquido', 'POS-PENDIENTE', 'NO ESPECIFICADO', 'NO ESPECIFICADO', 'Tanque 800L', 3),
    ('PF-271', 'REACTOR 300 L', 'SEMISOLIDOS', 'PRO-SEM-001', 'Líquido', 'POS-PENDIENTE', 'DUMEK', 'DUMOTURBO 300', 'Dumek 300', 3),
    ('PF-273', 'ENVASADORA POMOS', 'ENVASADO SEMISOLIDOS', 'ACO-SEM-001', 'Líquido', 'POS-PENDIENTE', 'SAFE COMADIS', 'C970', 'Comadis', 3),
    ('PF-274', 'ESTUCHADORA (CAM 4)', 'EMPAQUE 10', 'ACO-S-018', 'Empaque', 'POS-PENDIENTE', 'CAM', '1C.601S AV78 36', 'CAM', 3),
    ('PF-276', 'FLEXOGRAFICA', 'SALA DE IMPRESIÓN DE ALUMINIO', 'ACO-FLX-001', 'Empaque', 'POS-PENDIENTE', 'TECNOMACO', 'SX27', 'Flexografica', 3),
    ('PF-277', 'ESTUCHADORA (CAM 5)', 'EMPAQUE 2', 'ACO-S-010', 'Empaque', 'POS-PENDIENTE', 'CAM', '1C.601S AV78 36', 'CAM', 3),
    ('PF-278', 'ETIQUETADORA', 'EMPAQUE', 'MOVIL', 'Empaque', 'POS-PENDIENTE', 'ETIPACK', 'S1FLEXO', 'Etiquetadora', 3),
    ('PF-279', 'BLISTERA 4', 'BLISTERA 4', 'ACO-S-004', 'Sólido', 'POS-PENDIENTE', 'FABRIMA', 'BP5', 'Fabrima', 3),
    ('PF-286', 'MEZCLADOR DE ALTA VELOCIDAD', 'GRANULADO-MEZCLADO 2', 'PRO-SOL-002', 'Sólido', 'POS-PENDIENTE', 'COMASA', 'MIC P-300', 'Granulador Comasa', 3),
    ('PF-287', 'SECADOR LECHO FLUIDO', 'GRANULADO-MEZCLADO 2', 'PRO-SOL-002', 'Sólido', 'POS-PENDIENTE', 'COMASA', 'ESSICCA-430', 'Granulador Comasa', 3),
    ('PF-289', 'ESTUCHADORA (CAM 6)', 'EMPAQUE 9', 'ACO-S-017', 'Empaque', 'POS-PENDIENTE', 'CAM', 'AV 65', 'CAM', 3),
    ('PF-290', 'ESTUCHADORA (CAM 7)', 'EMPAQUE 5', 'ACO-S-13', 'Empaque', 'POS-PENDIENTE', 'CAM', 'AV 65', 'CAM', 3),
    ('PF-291', 'BLISTERA 5', 'BLISTERA 5', 'ACO-S-005', 'Sólido', 'POS-PENDIENTE', 'UHLMANN PACK SYSTEM', 'UPS 2ET', 'Ulhmann', 3),
    ('PF-294', 'ESTUCHADORA IWKA', 'SEMISOLIDOS', 'ACO-S-016', 'Líquido', 'POS-PENDIENTE', 'IWKA', 'CP 80', 'IWK', 3),
    ('PF-298', 'TABLETERA', 'COMPRIMIDORA 2', 'PRO-SOL-005', 'Sólido', 'POS-PENDIENTE', 'SEJONG', 'GRC - 18S A.W.C', 'Comprimidor Sejong 2', 3),
    ('PF-304', 'ETIQUETADORA', 'EMPAQUE', 'MOVIL', 'Empaque', 'POS-PENDIENTE', 'PMR', 'M3005', 'Etiquetadora', 3),
    ('PF-305', 'TABLETERA', 'COMPRIMIDORA 4', 'PRO-SOL-007', 'Sólido', 'POS-PENDIENTE', 'MANESTY', 'UNIPRESS-20 STATIONS D', 'Comprimidora Manesty', 3),
    ('PF-307', 'REACTOR 600L', 'SEMISOLIDOS', 'PRO-SEM-001', 'Líquido', 'POS-PENDIENTE', 'DUMEK', 'TURBO-MEK 600', 'Dumek 600', 3),
    ('PF-308', 'PAILA RECUBRIDORA', 'RECUBRIMIENTO 2', 'PRO-REC-003', 'Sólido', 'POS-PENDIENTE', 'PTK', 'PC - 1301', 'Recubridora PTK', 3);
  `);

  // 5. Dotación base por máquina (1 especialista por defecto; ajusta cantidades según POS)
  db.run(`
    INSERT OR IGNORE INTO maquina_dotacion (maquina_id, rol_id, cantidad_requerida)
    SELECT m.id, r.id, 1
    FROM maquinas m
    JOIN roles_operativos r ON (
      (m.codigo_int IN ('PF-001','PF-002','PF-286','PF-287') AND r.especialidad = 'Granulador') OR
      (m.codigo_int IN ('PF-024','PF-258','PF-298','PF-305') AND r.especialidad = 'Comprimidor') OR
      (m.codigo_int IN ('PF-007','PF-308') AND r.especialidad = 'Recubridor') OR
      (m.codigo_int = 'PF-005' AND r.especialidad = 'Encapsulador') OR
      (m.area = 'Líquido' AND r.especialidad = 'Líquido') OR
      (m.area = 'Empaque' AND r.especialidad = 'Estuchado') OR
      (m.codigo_int IN ('PF-026','PF-028','PF-030','PF-279','PF-291') AND r.especialidad = 'Envasado')
    );
  `);

  // 6. Evaluaciones iniciales (Trabajadores activos x Máquinas)
  const trabajadoresStmt = db.prepare(
    'SELECT id, rol FROM trabajadores WHERE activo = 1'
  );
  const trabajadoresList = [];
  while (trabajadoresStmt.step())
    trabajadoresList.push(trabajadoresStmt.getAsObject());
  trabajadoresStmt.free();

  const maquinasStmt = db.prepare('SELECT id FROM maquinas');
  const maquinasList = [];
  while (maquinasStmt.step()) maquinasList.push(maquinasStmt.getAsObject());
  maquinasStmt.free();

  const insertEval = db.prepare(`
    INSERT OR IGNORE INTO evaluaciones (trabajador_id, maquina_id, nivel_actual, actualizado_por_er)
    VALUES (?, ?, ?, ?)
  `);

  for (const trab of trabajadoresList) {
    for (const maq of maquinasList) {
      const nivelInicial = trab.rol === 'SUPERVISOR' ? 4 : 0;
      insertEval.run([trab.id, maq.id, nivelInicial, '1001']);
    }
  }
  insertEval.free();

  // 7. Audit trail inicial
  db.run(`
    INSERT INTO audit_trail (usuario_er, rol, entidad, accion, anterior, nuevo, detalle) VALUES
    ('1001', 'SUPERVISOR', 'Sistema', 'INICIALIZACION', '-', 'Carga Base', 'Carga inicial de matriz por máquina POS-VA-021');
  `);

  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
  console.log('Base de datos actualizada con roles, dotación y evaluaciones.');
}

seed();

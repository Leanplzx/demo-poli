const MatrizModel = require('../models/matrizModel');

const MatrizController = {
  login: (req, res) => {
    const { codigo_er } = req.body;

    if (!codigo_er || !String(codigo_er).trim()) {
      return res
        .status(400)
        .json({ error: 'Debe ingresar un Código RE válido.' });
    }

    const usuario = MatrizModel.buscarUsuarioPorER(codigo_er);

    if (!usuario) {
      return res
        .status(404)
        .json({ error: 'Código RE no encontrado o inactivo en planta.' });
    }

    res.json({
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        codigo_er: usuario.codigo_er,
        rol: usuario.rol,
      },
    });
  },

  getMatriz: (req, res) => res.json(MatrizModel.obtenerTodo()),

  updateEvaluacion: (req, res) => {
    try {
      const { usuario_er, trabajador_id, maquina_id, nivel_nuevo } = req.body;
      const nivelNum = Number(nivel_nuevo);

      // 1. Validar rango permitido GMP (0 a 4)
      if (!Number.isInteger(nivelNum) || nivelNum < 0 || nivelNum > 4) {
        return res
          .status(400)
          .json({ error: 'El nivel de evaluación debe estar entre 0 y 4.' });
      }

      // 2. Validar permisos del supervisor
      const supervisor = MatrizModel.buscarUsuarioPorER(usuario_er);
      if (!supervisor || supervisor.rol !== 'SUPERVISOR') {
        return res.status(403).json({
          error: 'Acceso denegado: Solo un SUPERVISOR puede modificar niveles.',
        });
      }

      // 3. Validar existencia y estado activo de trabajador y máquina
      const trab = MatrizModel.buscarTrabajadorPorId(trabajador_id);
      const maq = MatrizModel.buscarMaquinaPorId(maquina_id);

      if (!trab || trab.activo === 0 || !maq) {
        return res.status(404).json({
          error: 'Trabajador inactivo/no encontrado o máquina inexistente.',
        });
      }

      const evActual = MatrizModel.obtenerEvaluacion(trabajador_id, maquina_id);
      const nivelAnterior = evActual ? Number(evActual.nivel_actual) : 0;

      if (nivelAnterior === nivelNum) {
        return res.json({ ok: true, sinCambios: true });
      }

      // 4. Guardar evaluación y registrar trazabilidad ASCAL de forma atómica
      const infoPos =
        maq.procedimiento && maq.procedimiento !== 'POS-PENDIENTE'
          ? ` | POS: ${maq.procedimiento}`
          : '';

      MatrizModel.guardarEvaluacionConAudit(
        {
          trabajador_id,
          maquina_id,
          nivel_nuevo: nivelNum,
          usuario_er: supervisor.codigo_er,
        },
        {
          usuario_er: supervisor.codigo_er,
          rol: supervisor.rol,
          entidad: `${trab.nombre} (RE: ${trab.codigo_er})`,
          accion: 'CAMBIO_NIVEL',
          anterior: `Nivel ${nivelAnterior}`,
          nuevo: `Nivel ${nivelNum}`,
          detalle: `Equipo: [${maq.codigo_int}] ${
            maq.nombre_matriz || maq.nombre
          } | Área: ${maq.area} | Sala: ${maq.sala} (${
            maq.ubicacion
          })${infoPos}`,
        }
      );

      res.json({ ok: true });
    } catch (error) {
      console.error('Error en updateEvaluacion:', error);
      res
        .status(500)
        .json({ error: 'Error interno al registrar la evaluación ASCAL.' });
    }
  },

  getAudit: (req, res) => {
    const { codigo_int } = req.query;
    const logs = MatrizModel.obtenerAudit();
    if (codigo_int) {
      const filtrados = logs.filter((l) =>
        (l.detalle || '').includes(`[${String(codigo_int).trim()}]`)
      );
      return res.json(filtrados);
    }
    res.json(logs);
  },
};

module.exports = MatrizController;

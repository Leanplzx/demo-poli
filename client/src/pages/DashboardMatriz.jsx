// client/src/pages/DashboardMatriz.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';

import Navbar from '../organisms/Navbar';
import TablaMatriz from '../organisms/TablaMatriz';
import ModalAudit from '../organisms/ModalAudit';
import TarjetaKpi from '../molecules/TarjetaKpi';
import DetalleMaquina from '../organisms/DetalleMaquina';
import SelectorAreas from '../organisms/SelectorAreas';
import PanelExploracion from '../organisms/PanelExploracion';
import GraficoRadar from '../organisms/GraficoRadar';
import BadgeEstado from '../atoms/BadgeEstado';
import {
  NIVELES_CONFIG,
  obtenerConfigNivel,
  formatearCodigoER,
} from '../atoms/nivelesConfig';

const AREAS_CONFIG = [
  { nombre: 'Sólido', color: '#00488E', bgBadge: '#DBEAFE', textBadge: '#00488E' },
  { nombre: 'Líquido', color: '#00B388', bgBadge: '#CCFBF1', textBadge: '#0F766E' },
  {
    nombre: 'Empaque',
    color: '#0082CB',
    bgBadge: '#E0F2FE',
    textBadge: '#0369A1',
  },
  {
    nombre: 'Fraccionamiento',
    color: '#F59E0B',
    bgBadge: '#FEF3C7',
    textBadge: '#92400E',
  },
];

const DATOS_DEMO_MAQUETA = {
  trabajadores: [
    {
      id: 1,
      codigo_er: 'ER1001',
      nombre: 'Operador Demo 1',
      area: 'Sólido',
      turno: 'A',
      especialidades: 'Comprimidor · Granulador',
      estado: 'ACTIVO',
      activo: 1,
    },
    {
      id: 2,
      codigo_er: 'ER1002',
      nombre: 'Operador Demo 2',
      area: 'Sólido',
      turno: 'B',
      especialidades: 'Comprimidor',
      estado: 'ACTIVO',
      activo: 1,
    },
    {
      id: 3,
      codigo_er: 'ER1003',
      nombre: 'Operador Demo 3',
      area: 'Líquido',
      turno: 'A',
      especialidades: 'Líquido · Envasado',
      estado: 'ACTIVO',
      activo: 1,
    },
    {
      id: 4,
      codigo_er: 'ER1004',
      nombre: 'Operador Demo 4',
      area: 'Empaque',
      turno: 'B',
      especialidades: 'Estuchado · Envasado',
      estado: 'ACTIVO',
      activo: 1,
    },
    {
      id: 5,
      codigo_er: 'ER1005',
      nombre: 'Operador Demo 5',
      area: 'Fraccionamiento',
      turno: 'A',
      especialidades: 'Versátil',
      estado: 'ACTIVO',
      activo: 1,
    },
    {
      id: 6,
      codigo_er: 'ER1006',
      nombre: 'Operador Demo 6',
      area: 'Líquido',
      turno: 'C',
      especialidades: 'Líquido',
      estado: 'ACTIVO',
      activo: 1,
    },
    {
      id: 7,
      codigo_er: 'ER1007',
      nombre: 'Operador Demo 7',
      area: 'Sólido',
      turno: 'A',
      especialidades: 'Granulador',
      estado: 'LICENCIA',
      activo: 0,
    },
  ],
  maquinas: [
    {
      id: 101,
      codigo_int: 'MAQ-A',
      nombre: 'Máquina A',
      nombre_matriz: 'Máquina A (Compresora)',
      area: 'Sólido',
      sala: 'Sala S-01',
      ubicacion: 'Planta Sólidos',
      procedimiento: 'POS-VA-021',
      especialidades_req: 'Comprimidor',
      nivel_requerido: 3,
      dotacion_total: 3,
      dotacion_optima: '3 op. N3+',
    },
    {
      id: 102,
      codigo_int: 'MAQ-B',
      nombre: 'Máquina B',
      nombre_matriz: 'Máquina B (Granulador)',
      area: 'Sólido',
      sala: 'Sala S-02',
      ubicacion: 'Planta Sólidos',
      procedimiento: 'POS-VA-022',
      especialidades_req: 'Granulador',
      nivel_requerido: 3,
      dotacion_total: 2,
      dotacion_optima: '2 op. N3+',
    },
    {
      id: 103,
      codigo_int: 'MAQ-C',
      nombre: 'Máquina C',
      nombre_matriz: 'Máquina C (Reactor)',
      area: 'Líquido',
      sala: 'Sala L-01',
      ubicacion: 'Planta Líquidos',
      procedimiento: 'POS-LI-010',
      especialidades_req: 'Líquido',
      nivel_requerido: 3,
      dotacion_total: 3,
      dotacion_optima: '3 op. N3+',
    },
    {
      id: 104,
      codigo_int: 'MAQ-D',
      nombre: 'Máquina D',
      nombre_matriz: 'Máquina D (Llenadora)',
      area: 'Líquido',
      sala: 'Sala L-02',
      ubicacion: 'Planta Líquidos',
      procedimiento: 'POS-LI-014',
      especialidades_req: 'Envasado',
      nivel_requerido: 3,
      dotacion_total: 2,
      dotacion_optima: '2 op. N3+',
    },
    {
      id: 105,
      codigo_int: 'MAQ-E',
      nombre: 'Máquina E',
      nombre_matriz: 'Máquina E (Blistera)',
      area: 'Empaque',
      sala: 'Sala E-01',
      ubicacion: 'Nave Empaque',
      procedimiento: 'POS-EM-005',
      especialidades_req: 'Envasado',
      nivel_requerido: 3,
      dotacion_total: 3,
      dotacion_optima: '3 op. N3+',
    },
    {
      id: 106,
      codigo_int: 'MAQ-F',
      nombre: 'Máquina F',
      nombre_matriz: 'Máquina F (Estuchadora)',
      area: 'Empaque',
      sala: 'Sala E-02',
      ubicacion: 'Nave Empaque',
      procedimiento: 'POS-EM-008',
      especialidades_req: 'Estuchado',
      nivel_requerido: 3,
      dotacion_total: 4,
      dotacion_optima: '4 op. N3+',
    },
    {
      id: 107,
      codigo_int: 'MAQ-G',
      nombre: 'Máquina G',
      nombre_matriz: 'Máquina G (Cabina Pesaje)',
      area: 'Fraccionamiento',
      sala: 'Sala F-01',
      ubicacion: 'Sector Fraccionamiento',
      procedimiento: 'POS-FR-003',
      especialidades_req: 'Versátil',
      nivel_requerido: 3,
      dotacion_total: 3,
      dotacion_optima: '3 op. N3+',
    },
    {
      id: 108,
      codigo_int: 'MAQ-H',
      nombre: 'Máquina H',
      nombre_matriz: 'Máquina H (Dispensador)',
      area: 'Fraccionamiento',
      sala: 'Sala F-02',
      ubicacion: 'Sector Fraccionamiento',
      procedimiento: 'POS-FR-004',
      especialidades_req: 'Versátil',
      nivel_requerido: 3,
      dotacion_total: 2,
      dotacion_optima: '2 op. N3+',
    },
  ],
  evaluaciones: [
    // Máquina A (Sólido, meta 3): 0 expertos activos (Op7 en licencia tiene N4), 1 habilitado (Op1=3) -> brecha 2
    { trabajador_id: 1, maquina_id: 101, nivel_actual: 3 },
    { trabajador_id: 2, maquina_id: 101, nivel_actual: 1 },
    { trabajador_id: 7, maquina_id: 101, nivel_actual: 4 },
    // Máquina B (Sólido, meta 2): 2 expertos activos (Op1=4, Op3=4), 3 habilitados -> óptima
    { trabajador_id: 1, maquina_id: 102, nivel_actual: 4 },
    { trabajador_id: 2, maquina_id: 102, nivel_actual: 2 },
    { trabajador_id: 3, maquina_id: 102, nivel_actual: 4 },
    { trabajador_id: 4, maquina_id: 102, nivel_actual: 1 },
    { trabajador_id: 5, maquina_id: 102, nivel_actual: 3 },
    // Máquina C (Líquido, meta 3): 0 expertos activos, 2 habilitados -> brecha 1
    { trabajador_id: 1, maquina_id: 103, nivel_actual: 3 },
    { trabajador_id: 3, maquina_id: 103, nivel_actual: 3 },
    { trabajador_id: 6, maquina_id: 103, nivel_actual: 1 },
    // Máquina D (Líquido, meta 2): 1 experto activo (Op3=4), 2 habilitados -> brecha 0
    { trabajador_id: 1, maquina_id: 104, nivel_actual: 3 },
    { trabajador_id: 3, maquina_id: 104, nivel_actual: 4 },
    { trabajador_id: 5, maquina_id: 104, nivel_actual: 2 },
    { trabajador_id: 6, maquina_id: 104, nivel_actual: 2 },
    // Máquina E (Empaque, meta 3): 1 experto activo (Op1=4), 2 habilitados -> brecha 1
    { trabajador_id: 1, maquina_id: 105, nivel_actual: 4 },
    { trabajador_id: 2, maquina_id: 105, nivel_actual: 1 },
    { trabajador_id: 3, maquina_id: 105, nivel_actual: 3 },
    { trabajador_id: 4, maquina_id: 105, nivel_actual: 2 },
    // Máquina F (Empaque, meta 4): 2 expertos activos (Op1=4, Op3=4), 2 habilitados -> brecha 2 > 0
    { trabajador_id: 1, maquina_id: 106, nivel_actual: 4 },
    { trabajador_id: 3, maquina_id: 106, nivel_actual: 4 },
    { trabajador_id: 4, maquina_id: 106, nivel_actual: 1 },
    { trabajador_id: 5, maquina_id: 106, nivel_actual: 2 },
    // Máquina G (Fraccionamiento, meta 3): 0 expertos activos, 1 habilitado -> brecha 2
    { trabajador_id: 1, maquina_id: 107, nivel_actual: 3 },
    { trabajador_id: 5, maquina_id: 107, nivel_actual: 2 },
    // Máquina H (Fraccionamiento, meta 2): 2 expertos activos, 3 habilitados -> óptima
    { trabajador_id: 1, maquina_id: 108, nivel_actual: 4 },
    { trabajador_id: 3, maquina_id: 108, nivel_actual: 4 },
    { trabajador_id: 5, maquina_id: 108, nivel_actual: 3 },
    { trabajador_id: 6, maquina_id: 108, nivel_actual: 2 },
  ],
};

function esTrabajadorActivo(t) {
  return (
    t?.activo !== 0 &&
    t?.estado !== 'INACTIVO' &&
    t?.estado !== 'LICENCIA'
  );
}

function obtenerEstiloBadgeArea(nombreArea) {
  const cfg = AREAS_CONFIG.find((a) => a.nombre === nombreArea);
  return {
    backgroundColor: cfg?.bgBadge || '#E2E8F0',
    color: cfg?.textBadge || '#003A70',
  };
}

class MatrizErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, mensaje: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      mensaje: error?.message || 'Error inesperado al renderizar el panel.',
    };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary DashboardMatriz:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            backgroundColor: '#F4F6F9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            fontFamily: "'Public Sans', Arial, sans-serif",
          }}
        >
          <div
            className="ef-card"
            style={{ maxWidth: '440px', width: '100%', textAlign: 'center' }}
          >
            <h2
              className="title is-5 mb-2"
              style={{ color: '#00488E', fontWeight: 700 }}
            >
              Recuperación de Vista
            </h2>
            <p className="is-size-7 mb-4" style={{ color: '#54565B' }}>
              {this.state.mensaje}
            </p>
            <button
              type="button"
              className="button ef-btn-primary"
              onClick={() => this.setState({ hasError: false, mensaje: '' })}
            >
              Reintentar carga
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function DashboardMatrizContent({ usuario, onCerrarSesion }) {
  const [datosMatriz, setDatosMatriz] = useState(DATOS_DEMO_MAQUETA);
  const [usandoDemoLocal, setUsandoDemoLocal] = useState(Boolean(usuario?.esDemo));
  const [toastMensaje, setToastMensaje] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [mostrarMatrizCompleta, setMostrarMatrizCompleta] = useState(false);
  const [modalAuditAbierto, setModalAuditAbierto] = useState(false);
  const [modalMaquinistasAbierto, setModalMaquinistasAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);

  // Navegación jerárquica
  const [areaSeleccionada, setAreaSeleccionada] = useState(null);
  const [maquinaSeleccionadaId, setMaquinaSeleccionadaId] = useState(null);
  const [trabajadorId, setTrabajadorId] = useState('');
  const [filtroProcedimiento, setFiltroProcedimiento] = useState('');
  const [filtroEspecialidad, setFiltroEspecialidad] = useState('');

  const esSupervisor = usuario?.rol === 'SUPERVISOR';

  const mostrarNotificacion = (texto, esError = false) => {
    setToastMensaje({ texto, esError });
    setTimeout(() => setToastMensaje(null), 3000);
  };

  const cargarDatos = useCallback(async () => {
    if (usuario?.esDemo) {
      setDatosMatriz(DATOS_DEMO_MAQUETA);
      setUsandoDemoLocal(true);
      setCargando(false);
      return;
    }

    setCargando(true);
    try {
      const resMatriz = await fetch('/api/matriz');
      if (!resMatriz.ok) {
        throw new Error('No disponible');
      }
      const dataMatriz = await resMatriz.json();
      const tieneDatos =
        Array.isArray(dataMatriz?.maquinas) && dataMatriz.maquinas.length > 0;

      if (tieneDatos) {
        setDatosMatriz(dataMatriz);
        setUsandoDemoLocal(false);
      } else {
        setDatosMatriz(DATOS_DEMO_MAQUETA);
        setUsandoDemoLocal(true);
      }

      if (esSupervisor) {
        const resAudit = await fetch('/api/audit');
        if (resAudit.ok) {
          const dataAudit = await resAudit.json();
          setAuditLogs(Array.isArray(dataAudit) ? dataAudit : []);
        }
      } else {
        setAuditLogs([]);
      }
    } catch (_error) {
      setDatosMatriz(DATOS_DEMO_MAQUETA);
      setUsandoDemoLocal(true);
    } finally {
      setCargando(false);
    }
  }, [esSupervisor, usuario?.esDemo]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Defensas Array.isArray antes de cualquier cálculo o return
  const trabajadores = useMemo(
    () =>
      Array.isArray(datosMatriz?.trabajadores) ? datosMatriz.trabajadores : [],
    [datosMatriz]
  );
  const maquinas = useMemo(
    () => (Array.isArray(datosMatriz?.maquinas) ? datosMatriz.maquinas : []),
    [datosMatriz]
  );
  const evaluaciones = useMemo(
    () =>
      Array.isArray(datosMatriz?.evaluaciones) ? datosMatriz.evaluaciones : [],
    [datosMatriz]
  );

  const mapaEvaluaciones = useMemo(() => {
    const mapa = new Map();
    evaluaciones.forEach((ev) => {
      if (ev?.trabajador_id != null && ev?.maquina_id != null) {
        mapa.set(
          `${ev.trabajador_id}-${ev.maquina_id}`,
          Number(ev.nivel_actual) || 0
        );
      }
    });
    return mapa;
  }, [evaluaciones]);

  // KPIs ejecutivos globales
  const kpisGlobales = useMemo(() => {
    const activos = trabajadores.filter(esTrabajadorActivo);
    if (maquinas.length === 0 || activos.length === 0) {
      return { cumplimiento: 0, brechas: 0, totalEquipos: maquinas.length };
    }

    let metaTotal = 0;
    let cubiertosTotal = 0;
    let brechasTotal = 0;

    maquinas.forEach((m) => {
      const req = Number(m?.nivel_requerido) || 3;
      const meta = Number(m?.dotacion_total) > 0 ? Number(m.dotacion_total) : 2;
      let cap = 0;
      activos.forEach((t) => {
        const niv = mapaEvaluaciones.get(`${t?.id}-${m?.id}`) ?? 0;
        if (niv >= req) cap++;
      });
      metaTotal += meta;
      cubiertosTotal += Math.min(meta, cap);
      brechasTotal += Math.max(0, meta - cap);
    });

    return {
      cumplimiento:
        metaTotal > 0 ? Math.round((cubiertosTotal / metaTotal) * 100) : 0,
      brechas: brechasTotal,
      totalEquipos: maquinas.length,
    };
  }, [trabajadores, maquinas, mapaEvaluaciones]);

  // Resumen por las 4 áreas para los 4 anillos y Radar General
  const resumenAreas = useMemo(() => {
    const activos = trabajadores.filter(esTrabajadorActivo);

    return AREAS_CONFIG.map(({ nombre, color, textoOscuro }) => {
      const maqsArea = maquinas.filter((m) => m?.area === nombre);
      if (maqsArea.length === 0 || activos.length === 0) {
        return {
          nombre,
          color,
          textoOscuro,
          promedio: 0,
          requerido: 3,
          cumplimiento: 0,
          critica: true,
          totalMaq: 0,
        };
      }

      let sumaPromediosMaq = 0;
      let sumaReq = 0;
      let metaArea = 0;
      let cubiertosArea = 0;
      let hayCritica = false;

      maqsArea.forEach((m) => {
        const req = Number(m?.nivel_requerido) || 3;
        const meta = Number(m?.dotacion_total) > 0 ? Number(m.dotacion_total) : 2;
        const nivelesActivos = activos
          .map((t) => mapaEvaluaciones.get(`${t?.id}-${m?.id}`) ?? 0)
          .sort((a, b) => b - a);

        const cap = nivelesActivos.filter((n) => n >= req).length;
        const expN4 = nivelesActivos.filter((n) => n === 4).length;
        const topMeta = nivelesActivos.slice(0, meta);
        const promMaq =
          topMeta.length > 0
            ? topMeta.reduce((acc, n) => acc + n, 0) / topMeta.length
            : 0;

        sumaPromediosMaq += promMaq;
        sumaReq += req;
        metaArea += meta;
        cubiertosArea += Math.min(meta, cap);
        if (expN4 <= 1 || cap < meta) {
          hayCritica = true;
        }
      });

      return {
        nombre,
        color,
        textoOscuro,
        promedio: Number((sumaPromediosMaq / maqsArea.length).toFixed(2)),
        requerido: Number((sumaReq / maqsArea.length).toFixed(2)),
        cumplimiento:
          metaArea > 0 ? Math.round((cubiertosArea / metaArea) * 100) : 0,
        critica: hayCritica,
        totalMaq: maqsArea.length,
      };
    });
  }, [trabajadores, maquinas, mapaEvaluaciones]);

  // Cuadrante 2: Máquinas Críticas (0 expertos, 1 experto, brecha > 0)
  const maquinasCriticas = useMemo(() => {
    const activos = trabajadores.filter(esTrabajadorActivo);

    const evaluadas = maquinas.map((m) => {
      const req = Number(m?.nivel_requerido) || 3;
      const meta = Number(m?.dotacion_total) > 0 ? Number(m.dotacion_total) : 2;
      let expertosActivos = 0;
      let capacitadosActivos = 0;

      activos.forEach((t) => {
        const nivel = mapaEvaluaciones.get(`${t?.id}-${m?.id}`) ?? 0;
        if (nivel === 4) expertosActivos++;
        if (nivel >= req) capacitadosActivos++;
      });

      const brecha = Math.max(0, meta - capacitadosActivos);
      const esCritica = expertosActivos <= 1 || brecha > 0;
      const prioridad =
        expertosActivos === 0 ? 0 : expertosActivos === 1 ? 1 : 2;

      return {
        ...m,
        expertosActivos,
        capacitadosActivos,
        meta,
        brecha,
        esCritica,
        prioridad,
      };
    });

    return evaluadas
      .filter((m) => m.esCritica)
      .sort((a, b) => {
        if (a.prioridad !== b.prioridad) return a.prioridad - b.prioridad;
        if (b.brecha !== a.brecha) return b.brecha - a.brecha;
        return String(a?.nombre || '').localeCompare(String(b?.nombre || ''));
      });
  }, [trabajadores, maquinas, mapaEvaluaciones]);

  // Cuadrante 3: Listado de Maquinistas con datos ficticios para modal/desplegable
  const maquinistasListado = useMemo(() => {
    const fuente =
      usandoDemoLocal && trabajadores.length > 0
        ? { trabs: trabajadores, maqs: maquinas, mapa: mapaEvaluaciones }
        : {
            trabs: DATOS_DEMO_MAQUETA.trabajadores,
            maqs: DATOS_DEMO_MAQUETA.maquinas,
            mapa: new Map(
              DATOS_DEMO_MAQUETA.evaluaciones.map((e) => [
                `${e.trabajador_id}-${e.maquina_id}`,
                e.nivel_actual,
              ])
            ),
          };

    return fuente.trabs.map((t) => {
      let n4 = 0;
      let n3Mas = 0;
      const detalleMaq = [];

      fuente.maqs.forEach((m) => {
        const niv = fuente.mapa.get(`${t?.id}-${m?.id}`) ?? 0;
        const req = Number(m?.nivel_requerido) || 3;
        if (niv === 4) n4++;
        if (niv >= req) n3Mas++;
        if (niv > 0) {
          detalleMaq.push({
            id: m?.id,
            nombre: m?.nombre || m?.codigo_int,
            nivel: niv,
          });
        }
      });

      return {
        ...t,
        activoBool: esTrabajadorActivo(t),
        experticiasN4: n4,
        habilitadas: n3Mas,
        totalMaquinas: fuente.maqs.length,
        detalleMaq: detalleMaq.sort((a, b) => b.nivel - a.nivel),
      };
    });
  }, [usandoDemoLocal, trabajadores, maquinas, mapaEvaluaciones]);

  // Cuadrante 4: Menos Polivalentes (ranking ascendente + máquina crítica de su área con nivel <= 2)
  const menosPolivalentes = useMemo(() => {
    const activos = trabajadores.filter(esTrabajadorActivo);
    if (activos.length === 0 || maquinas.length === 0) return [];

    const inferirAreaOperador = (t) => {
      if (t?.area) return t.area;
      let mejorArea = AREAS_CONFIG[0].nombre;
      let mejorNivel = -1;
      maquinas.forEach((m) => {
        const niv = mapaEvaluaciones.get(`${t?.id}-${m?.id}`) ?? 0;
        if (niv > mejorNivel && m?.area) {
          mejorNivel = niv;
          mejorArea = m.area;
        }
      });
      return mejorArea;
    };

    const ranking = activos.map((t) => {
      const areaOp = inferirAreaOperador(t);
      let habilitadas = 0;
      let sumaNiveles = 0;
      let experticias = 0;

      maquinas.forEach((m) => {
        const niv = mapaEvaluaciones.get(`${t?.id}-${m?.id}`) ?? 0;
        const req = Number(m?.nivel_requerido) || 3;
        sumaNiveles += niv;
        if (niv >= req) habilitadas++;
        if (niv === 4) experticias++;
      });

      const promedio = Number((sumaNiveles / maquinas.length).toFixed(2));

      // Máquina sugerida: crítica de su área donde el operador tenga nivel <= 2
      const candidatasAreaCriticas = maquinasCriticas
        .filter((mc) => mc?.area === areaOp)
        .map((mc) => ({
          maquina: mc,
          nivelActual: mapaEvaluaciones.get(`${t?.id}-${mc?.id}`) ?? 0,
        }))
        .filter((item) => item.nivelActual <= 2);

      // Priorizar la más crítica del área (ya viene ordenada por 0 exp, 1 exp, brecha)
      let sugerencia = candidatasAreaCriticas[0] || null;

      if (!sugerencia) {
        const candidataPlanta = maquinasCriticas
          .map((mc) => ({
            maquina: mc,
            nivelActual: mapaEvaluaciones.get(`${t?.id}-${mc?.id}`) ?? 0,
          }))
          .find((item) => item.nivelActual <= 2);
        sugerencia = candidataPlanta || null;
      }

      return {
        ...t,
        areaOperador: areaOp,
        habilitadas,
        experticias,
        promedio,
        sugerencia,
      };
    });

    return ranking
      .sort((a, b) => {
        if (a.habilitadas !== b.habilitadas)
          return a.habilitadas - b.habilitadas;
        if (a.promedio !== b.promedio) return a.promedio - b.promedio;
        return a.experticias - b.experticias;
      })
      .slice(0, 5);
  }, [trabajadores, maquinas, mapaEvaluaciones, maquinasCriticas]);

  // Máquinas filtradas por Área (Nivel 2)
  const maquinasDelArea = useMemo(() => {
    if (!areaSeleccionada) return [];
    return maquinas.filter((m) => {
      if (m?.area !== areaSeleccionada) return false;
      if (filtroProcedimiento && m?.procedimiento !== filtroProcedimiento)
        return false;
      if (
        filtroEspecialidad &&
        !String(m?.especialidades_req || '').includes(filtroEspecialidad)
      )
        return false;
      return true;
    });
  }, [maquinas, areaSeleccionada, filtroProcedimiento, filtroEspecialidad]);

  // Máquina seleccionada (Nivel 3)
  const maquinaActual = useMemo(() => {
    if (!maquinaSeleccionadaId) return null;
    return maquinas.find((m) => m?.id === maquinaSeleccionadaId) || null;
  }, [maquinas, maquinaSeleccionadaId]);

  const handleActualizarNivel = async (
    trabajador_id,
    maquina_id,
    nivel_nuevo
  ) => {
    if (!esSupervisor) return;
    const nivelNum = Number(nivel_nuevo);

    if (usandoDemoLocal) {
      setDatosMatriz((prev) => {
        const prevEvs = Array.isArray(prev?.evaluaciones)
          ? [...prev.evaluaciones]
          : [];
        const idx = prevEvs.findIndex(
          (e) =>
            e?.trabajador_id === trabajador_id && e?.maquina_id === maquina_id
        );
        if (idx >= 0) {
          prevEvs[idx] = { ...prevEvs[idx], nivel_actual: nivelNum };
        } else {
          prevEvs.push({
            trabajador_id,
            maquina_id,
            nivel_actual: nivelNum,
          });
        }
        return { ...prev, evaluaciones: prevEvs };
      });
      mostrarNotificacion('Nivel actualizado en vista de demostración');
      return;
    }

    try {
      const res = await fetch('/api/evaluaciones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usuario_er: String(usuario?.codigo_er || '').replace(/^er/i, ''),
          trabajador_id,
          maquina_id,
          nivel_nuevo: nivelNum,
        }),
      });

      if (res.ok) {
        await cargarDatos();
        mostrarNotificacion('Evaluación guardada correctamente');
      } else {
        const err = await res.json().catch(() => ({}));
        mostrarNotificacion(
          err?.error || 'No se pudo actualizar el nivel.',
          true
        );
      }
    } catch (_error) {
      mostrarNotificacion('Error de red al guardar la evaluación.', true);
    }
  };

  const cambiarArea = (nuevaArea) => {
    setAreaSeleccionada(nuevaArea);
    setTrabajadorId('');
    setFiltroProcedimiento('');
    setFiltroEspecialidad('');
  };

  const handleVolver = () => {
    if (maquinaSeleccionadaId) {
      setMaquinaSeleccionadaId(null);
      return;
    }
    if (areaSeleccionada) {
      cambiarArea(null);
    }
  };

  return (
    <div
      className="ef-print-root"
      style={{
        minHeight: '100dvh',
        backgroundColor: '#F4F6F9',
        fontFamily: "'Public Sans', Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Navbar
        usuario={usuario}
        onCerrarSesion={onCerrarSesion}
        onVolverInicio={() => {
          setMaquinaSeleccionadaId(null);
          setAreaSeleccionada(null);
        }}
      />

      {toastMensaje && (
        <div
          className="no-print"
          style={{
            position: 'fixed',
            bottom: '1.2rem',
            right: '1.2rem',
            zIndex: 50,
            backgroundColor: toastMensaje.esError ? '#B91C1C' : '#00488E',
            color: '#FFFFFF',
            padding: '0.65rem 1rem',
            borderRadius: '8px',
            fontSize: '0.82rem',
            fontWeight: 700,
            boxShadow: '0 8px 20px rgba(0, 58, 112, 0.22)',
          }}
        >
          {toastMensaje.texto}
        </div>
      )}

      <main
        className="container is-fluid py-4 px-3"
        style={{ flex: 1, maxWidth: '1120px', width: '100%' }}
      >
        {/* Cabecera de contexto + Volver + Imprimir */}
        <div
          className="mb-3 is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap"
          style={{ gap: '0.6rem' }}
        >
          <div
            className="is-flex is-align-items-center"
            style={{ gap: '0.65rem' }}
          >
            {(maquinaSeleccionadaId || areaSeleccionada) && (
              <button
                type="button"
                onClick={handleVolver}
                className="button is-small no-print"
                style={{
                  backgroundColor: '#00488E',
                  color: '#FFFFFF',
                  borderRadius: '999px',
                  border: 'none',
                  fontWeight: 700,
                  paddingLeft: '0.9rem',
                  paddingRight: '0.9rem',
                }}
              >
                ← Volver
              </button>
            )}
            <div>
              <h1
                className="title is-5 mb-0"
                style={{ color: '#00488E', fontWeight: 700 }}
              >
                {maquinaActual
                  ? `${maquinaActual?.codigo_int} · ${
                      maquinaActual?.nombre_matriz || maquinaActual?.nombre
                    }`
                  : areaSeleccionada
                  ? `Área Productiva: ${areaSeleccionada}`
                  : 'Mapeo General de Planta'}
              </h1>
              <p className="is-size-7" style={{ color: '#54565B' }}>
                {maquinaActual
                  ? `${maquinaActual?.area} · ${maquinaActual?.sala} (${maquinaActual?.ubicacion})`
                  : `${usuario?.nombre || 'Operador Demo 1'} (${formatearCodigoER(
                      usuario?.codigo_er
                    )}) · Perfil ${esSupervisor ? 'SUPERVISOR' : 'CONSULTA'}`}
              </p>
            </div>
          </div>

          <div
            className="is-flex is-align-items-center no-print"
            style={{ gap: '0.5rem' }}
          >
            {cargando && (
              <span className="tag is-info is-light is-small">
                Actualizando...
              </span>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="button is-small"
              style={{
                backgroundColor: '#FFFFFF',
                color: '#00488E',
                border: '1px solid #CBD5E1',
                borderRadius: '8px',
                fontWeight: 700,
              }}
            >
              Imprimir / PDF
            </button>
          </div>
        </div>

        {/* NIVEL 3: DETALLE DE MÁQUINA */}
        {maquinaActual ? (
          <DetalleMaquina
            maquina={maquinaActual}
            trabajadores={trabajadores}
            mapaEvaluaciones={mapaEvaluaciones}
            esSupervisor={esSupervisor}
            onActualizarNivel={handleActualizarNivel}
          />
        ) : (
          <div className="mb-4">
            {/* 1. KPIs Ejecutivos Superiores (Mantenidos) */}
            <div className="columns is-mobile is-multiline mb-3">
              <div className="column is-4-tablet is-6-mobile">
                <TarjetaKpi
                  titulo="Cumplimiento Dotación"
                  valor={`${kpisGlobales.cumplimiento}%`}
                  color="#00488E"
                />
              </div>

              <div className="column is-4-tablet is-6-mobile">
                <TarjetaKpi
                  titulo="Brechas Activas"
                  valor={kpisGlobales.brechas}
                  color="#EF4444"
                />
              </div>

              <div className="column is-4-tablet is-12-mobile">
                <TarjetaKpi
                  titulo="Dotación / Equipos"
                  valor={`${
                    trabajadores.filter(esTrabajadorActivo).length
                  } act. · ${kpisGlobales.totalEquipos} máq.`}
                  color="#00B388"
                />
              </div>
            </div>

            {/* 2. Los 4 Anillos por Área (Sólido, Líquido, Empaque, Fraccionamiento) */}
            <SelectorAreas
              resumenAreas={resumenAreas}
              areaSeleccionada={areaSeleccionada}
              onSeleccionarArea={cambiarArea}
            />

            {/* 3. Contenido inferior: Área filtrada vs Grilla 2x2 de Mapeo General */}
            {areaSeleccionada ? (
              <PanelExploracion
                areaSeleccionada={areaSeleccionada}
                resumenAreas={resumenAreas}
                trabajadores={trabajadores}
                maquinas={maquinas}
                maquinasDelArea={maquinasDelArea}
                evaluaciones={evaluaciones}
                trabajadorId={trabajadorId}
                filtroProcedimiento={filtroProcedimiento}
                filtroEspecialidad={filtroEspecialidad}
                onCambiarTrabajador={setTrabajadorId}
                onCambiarProcedimiento={setFiltroProcedimiento}
                onCambiarEspecialidad={setFiltroEspecialidad}
                onSeleccionarArea={cambiarArea}
                onSeleccionarMaquina={setMaquinaSeleccionadaId}
              />
            ) : (
              <div className="ef-planta-grid">
                {/* CUADRANTE 1: Radar General por Área (tal cual) */}
                <div>
                  <GraficoRadar
                    modo="planta"
                    titulo="Radar General por Área (Toca un área para explorar)"
                    resumenAreas={resumenAreas}
                    onSeleccionarArea={cambiarArea}
                  />
                </div>

                {/* CUADRANTE 2: Máquinas Críticas */}
                <div
                  className="ef-card"
                  style={{ borderTop: '3px solid #EF4444' }}
                >
                  <div
                    className="is-flex is-justify-content-space-between is-align-items-center mb-2"
                    style={{ gap: '0.5rem' }}
                  >
                    <div>
                      <h2
                        className="title is-6 mb-0"
                        style={{ color: '#00488E', fontWeight: 700 }}
                      >
                        Máquinas Críticas
                      </h2>
                      <p
                        style={{
                          fontSize: '0.72rem',
                          color: '#64748B',
                          margin: 0,
                        }}
                      >
                        Prioridad: 0 expertos (N4), 1 experto o brecha &gt; 0
                      </p>
                    </div>
                    <span
                      className="tag is-small has-text-weight-bold"
                      style={{
                        backgroundColor: '#FEE2E2',
                        color: '#B91C1C',
                        border: '1px solid #FCA5A5',
                      }}
                    >
                      {maquinasCriticas.length} críticas
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      maxHeight: '305px',
                      overflowY: 'auto',
                    }}
                  >
                    {maquinasCriticas.length === 0 ? (
                      <p className="is-size-7" style={{ color: '#166534' }}>
                        Todas las máquinas cuentan con cobertura óptima (2+
                        expertos activos y sin brechas).
                      </p>
                    ) : (
                      maquinasCriticas.map((mc) => {
                        const estiloArea = obtenerEstiloBadgeArea(mc?.area);
                        const sinExpertos = mc.expertosActivos === 0;
                        const unExperto = mc.expertosActivos === 1;

                        return (
                          <div
                            key={mc?.id}
                            className="ef-list-row ef-list-row-clickable"
                            onClick={() => setMaquinaSeleccionadaId(mc?.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                setMaquinaSeleccionadaId(mc?.id);
                              }
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div
                                className="is-flex is-align-items-center is-flex-wrap-wrap"
                                style={{ gap: '0.35rem' }}
                              >
                                <strong
                                  style={{
                                    fontSize: '0.8rem',
                                    color: '#003A70',
                                  }}
                                >
                                  {mc?.nombre_matriz || mc?.nombre}
                                </strong>
                                <span
                                  style={{
                                    fontSize: '0.66rem',
                                    fontWeight: 700,
                                    padding: '0.1rem 0.45rem',
                                    borderRadius: '999px',
                                    ...estiloArea,
                                  }}
                                >
                                  {mc?.area}
                                </span>
                              </div>
                              <span
                                style={{
                                  fontSize: '0.69rem',
                                  color: '#64748B',
                                }}
                              >
                                {mc?.codigo_int} · Meta {mc.meta} op. (Hab:{' '}
                                {mc.capacitadosActivos})
                              </span>
                            </div>

                            <div
                              className="is-flex is-align-items-center is-flex-wrap-wrap"
                              style={{
                                gap: '0.35rem',
                                justifyContent: 'flex-end',
                                flexShrink: 0,
                              }}
                            >
                              <span
                                style={{
                                  fontSize: '0.69rem',
                                  fontWeight: 700,
                                  padding: '0.15rem 0.48rem',
                                  borderRadius: '6px',
                                  backgroundColor: sinExpertos
                                    ? '#FEE2E2'
                                    : unExperto
                                    ? '#FEF3C7'
                                    : '#DBEAFE',
                                  color: sinExpertos
                                    ? '#B91C1C'
                                    : unExperto
                                    ? '#92400E'
                                    : '#00488E',
                                  border: `1px solid ${
                                    sinExpertos
                                      ? '#FCA5A5'
                                      : unExperto
                                      ? '#FCD34D'
                                      : '#93C5FD'
                                  }`,
                                }}
                              >
                                N4: {mc.expertosActivos} exp.
                              </span>

                              <span
                                style={{
                                  fontSize: '0.69rem',
                                  fontWeight: 700,
                                  padding: '0.15rem 0.48rem',
                                  borderRadius: '6px',
                                  backgroundColor:
                                    mc.brecha > 0 ? '#FEF2F2' : '#F1F5F9',
                                  color:
                                    mc.brecha > 0 ? '#B91C1C' : '#475569',
                                  border: `1px solid ${
                                    mc.brecha > 0 ? '#FECACA' : '#CBD5E1'
                                  }`,
                                }}
                              >
                                Brecha: {mc.brecha}
                              </span>

                              <span
                                className="no-print"
                                style={{
                                  color: '#0082CB',
                                  fontWeight: 800,
                                  fontSize: '0.8rem',
                                }}
                              >
                                →
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* CUADRANTE 3: Botón Compacto de Maquinistas */}
                <div
                  className="ef-card"
                  style={{
                    borderTop: '3px solid #0082CB',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      className="is-flex is-justify-content-space-between is-align-items-center mb-2"
                      style={{ gap: '0.5rem' }}
                    >
                      <h2
                        className="title is-6 mb-0"
                        style={{ color: '#00488E', fontWeight: 700 }}
                      >
                        Dotación de Maquinistas
                      </h2>
                      <span
                        className="tag is-small"
                        style={{
                          backgroundColor: '#E0F2FE',
                          color: '#00488E',
                          fontWeight: 700,
                        }}
                      >
                        Turnos A · B · C
                      </span>
                    </div>

                    <p
                      style={{
                        fontSize: '0.77rem',
                        color: '#54565B',
                        marginBottom: '0.85rem',
                        lineHeight: 1.4,
                      }}
                    >
                      Consulta rápida del padrón operativo, disponibilidad por
                      turno y dominio certificado en escala 0–4.
                    </p>

                    <div
                      className="is-flex is-flex-wrap-wrap mb-3"
                      style={{ gap: '0.5rem' }}
                    >
                      <div
                        style={{
                          flex: '1 1 95px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: '8px',
                          padding: '0.5rem 0.65rem',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            color: '#64748B',
                            textTransform: 'uppercase',
                          }}
                        >
                          Activos Hoy
                        </div>
                        <div
                          style={{
                            fontSize: '1.1rem',
                            fontWeight: 800,
                            color: '#00488E',
                          }}
                        >
                          {
                            maquinistasListado.filter((m) => m.activoBool)
                              .length
                          }{' '}
                          <small
                            style={{
                              fontSize: '0.72rem',
                              color: '#64748B',
                              fontWeight: 600,
                            }}
                          >
                            / {maquinistasListado.length}
                          </small>
                        </div>
                      </div>

                      <div
                        style={{
                          flex: '1 1 95px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          borderRadius: '8px',
                          padding: '0.5rem 0.65rem',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            color: '#64748B',
                            textTransform: 'uppercase',
                          }}
                        >
                          Mentores / Expertos N4
                        </div>
                        <div
                          style={{
                            fontSize: '1.1rem',
                            fontWeight: 800,
                            color: '#00B388',
                          }}
                        >
                          {
                            maquinistasListado.filter(
                              (m) => m.activoBool && m.experticiasN4 > 0
                            ).length
                          }
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Botón compacto "Ver listado de maquinistas" + contador */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setModalMaquinistasAbierto(true)}
                      className="button is-small no-print"
                      style={{
                        backgroundColor: '#00488E',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 700,
                        height: '38px',
                        padding: '0 0.95rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.55rem',
                      }}
                    >
                      <span>Ver listado de maquinistas</span>
                      <span
                        style={{
                          backgroundColor: '#0082CB',
                          color: '#FFFFFF',
                          border: '1px solid rgba(255, 242, 0, 0.75)',
                          borderRadius: '999px',
                          padding: '0.05rem 0.5rem',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                        }}
                      >
                        {maquinistasListado.length}
                      </span>
                    </button>
                  </div>
                </div>

                {/* CUADRANTE 4: Menos Polivalentes */}
                <div
                  className="ef-card"
                  style={{ borderTop: '3px solid #F59E0B' }}
                >
                  <div
                    className="is-flex is-justify-content-space-between is-align-items-center mb-2"
                    style={{ gap: '0.5rem' }}
                  >
                    <div>
                      <h2
                        className="title is-6 mb-0"
                        style={{ color: '#00488E', fontWeight: 700 }}
                      >
                        Menos Polivalentes · Foco Entrenamiento
                      </h2>
                      <p
                        style={{
                          fontSize: '0.72rem',
                          color: '#64748B',
                          margin: 0,
                        }}
                      >
                        Ranking ascendente y máquina crítica sugerida (nivel ≤
                        2)
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                    }}
                  >
                    {menosPolivalentes.map((op, index) => {
                      const estiloArea = obtenerEstiloBadgeArea(
                        op.areaOperador
                      );
                      const maqSug = op.sugerencia?.maquina;
                      const nivSug = op.sugerencia?.nivelActual ?? 0;
                      const cfgNivSug = obtenerConfigNivel(nivSug);

                      return (
                        <div key={op?.id} className="ef-list-row">
                          <div
                            className="is-flex is-align-items-center"
                            style={{ gap: '0.55rem', minWidth: 0 }}
                          >
                            <span
                              style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                backgroundColor:
                                  index < 2 ? '#FEF3C7' : '#E2E8F0',
                                color: index < 2 ? '#92400E' : '#334155',
                                fontWeight: 800,
                                fontSize: '0.72rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {index + 1}°
                            </span>

                            <div style={{ minWidth: 0 }}>
                              <div
                                className="is-flex is-align-items-center is-flex-wrap-wrap"
                                style={{ gap: '0.35rem' }}
                              >
                                <strong
                                  style={{
                                    fontSize: '0.79rem',
                                    color: '#003A70',
                                  }}
                                >
                                  {op?.nombre}
                                </strong>
                                <span
                                  style={{
                                    fontSize: '0.66rem',
                                    color: '#64748B',
                                    fontWeight: 700,
                                  }}
                                >
                                  {formatearCodigoER(op?.codigo_er)}
                                </span>
                                <span
                                  style={{
                                    fontSize: '0.65rem',
                                    fontWeight: 700,
                                    padding: '0.08rem 0.42rem',
                                    borderRadius: '999px',
                                    ...estiloArea,
                                  }}
                                >
                                  {op.areaOperador}
                                </span>
                              </div>
                              <div
                                style={{
                                  fontSize: '0.68rem',
                                  color: '#64748B',
                                }}
                              >
                                Domina {op.habilitadas}/{maquinas.length} máq. ·
                                Prom. {op.promedio}
                              </div>
                            </div>
                          </div>

                          {maqSug ? (
                            <button
                              type="button"
                              onClick={() =>
                                setMaquinaSeleccionadaId(maqSug.id)
                              }
                              title="Ir a la ficha de la máquina sugerida"
                              style={{
                                backgroundColor: '#FFFFFF',
                                border: '1px solid #BAE6FD',
                                borderRadius: '8px',
                                padding: '0.25rem 0.5rem',
                                cursor: 'pointer',
                                textAlign: 'right',
                                flexShrink: 0,
                              }}
                            >
                              <div
                                style={{
                                  fontSize: '0.65rem',
                                  color: '#0082CB',
                                  fontWeight: 700,
                                }}
                              >
                                Sugerida: {maqSug?.nombre || maqSug?.codigo_int}
                              </div>
                              <div
                                style={{
                                  fontSize: '0.65rem',
                                  fontWeight: 700,
                                  color: cfgNivSug.color,
                                }}
                              >
                                Actual: N{nivSug} ({cfgNivSug.corto}) →
                              </div>
                            </button>
                          ) : (
                            <span
                              style={{
                                fontSize: '0.68rem',
                                color: '#166534',
                                fontWeight: 700,
                              }}
                            >
                              Área cubierta
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Leyenda Semáforo 0-4 compacta + Acceso a Matriz Completa */}
            <div
              className="ef-card mt-4 py-3 px-3"
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
              }}
            >
              <div
                className="is-flex is-align-items-center is-flex-wrap-wrap"
                style={{ gap: '0.35rem' }}
              >
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#003A70',
                    marginRight: '0.2rem',
                  }}
                >
                  Escala 0–4:
                </span>
                {[0, 1, 2, 3, 4].map((n) => {
                  const cfg = NIVELES_CONFIG[n];
                  return (
                    <span
                      key={n}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.28rem',
                        backgroundColor: cfg.bg,
                        color: cfg.color,
                        border: `1px solid ${cfg.border}`,
                        borderRadius: '999px',
                        padding: '0.12rem 0.5rem',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                      }}
                    >
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: cfg.solid,
                        }}
                      />
                      {cfg.texto}
                    </span>
                  );
                })}
              </div>

              <button
                type="button"
                className="button is-small no-print"
                onClick={() => setMostrarMatrizCompleta((prev) => !prev)}
                style={{
                  backgroundColor: mostrarMatrizCompleta
                    ? '#FFFFFF'
                    : '#00488E',
                  color: mostrarMatrizCompleta ? '#00488E' : '#FFFFFF',
                  border: '1.5px solid #00488E',
                  fontWeight: 700,
                  borderRadius: '8px',
                }}
              >
                {mostrarMatrizCompleta
                  ? 'Ocultar Matriz Completa'
                  : 'Ver Matriz Completa (POS-VA-021)'}
              </button>
            </div>

            {mostrarMatrizCompleta && (
              <div className="mt-3">
                <TablaMatriz
                  trabajadores={trabajadores}
                  maquinas={areaSeleccionada ? maquinasDelArea : maquinas}
                  evaluaciones={evaluaciones}
                  usuario={usuario}
                  onActualizarNivel={handleActualizarNivel}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal Listado de Maquinistas (Datos Ficticios) */}
      {modalMaquinistasAbierto && (
        <div className="modal is-active no-print">
          <div
            className="modal-background"
            onClick={() => setModalMaquinistasAbierto(false)}
          />
          <div
            className="modal-card"
            style={{
              maxWidth: '720px',
              width: '94vw',
              borderRadius: '12px',
              border: '1px solid #E2E8F0',
              overflow: 'hidden',
            }}
          >
            <header
              className="modal-card-head py-3 px-4"
              style={{
                backgroundColor: '#00488E',
                borderBottom: '2px solid #FFF200',
              }}
            >
              <p
                className="modal-card-title has-text-white"
                style={{ fontSize: '1rem', fontWeight: 700 }}
              >
                Listado de Maquinistas · Planta Demo ({maquinistasListado.length}
                )
              </p>
              <button
                type="button"
                className="delete"
                aria-label="Cerrar"
                onClick={() => setModalMaquinistasAbierto(false)}
              />
            </header>

            <section className="modal-card-body p-0">
              <div style={{ overflowX: 'auto' }}>
                <table className="table is-fullwidth is-striped is-hoverable is-size-7 mb-0">
                  <thead style={{ backgroundColor: '#F1F5F9' }}>
                    <tr>
                      <th style={{ color: '#00488E' }}>Código ER</th>
                      <th style={{ color: '#00488E' }}>Maquinista</th>
                      <th style={{ color: '#00488E' }}>Área / Turno</th>
                      <th
                        style={{ color: '#00488E' }}
                        className="has-text-centered"
                      >
                        N4 (Experto)
                      </th>
                      <th style={{ color: '#00488E' }}>Equipos Evaluados</th>
                      <th
                        style={{ color: '#00488E' }}
                        className="has-text-centered"
                      >
                        Estado
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {maquinistasListado.map((maqOp) => {
                      const estiloArea = obtenerEstiloBadgeArea(maqOp?.area);
                      return (
                        <tr key={maqOp?.id}>
                          <td
                            className="has-text-weight-bold"
                            style={{ color: '#003A70' }}
                          >
                            {formatearCodigoER(maqOp?.codigo_er)}
                          </td>
                          <td>
                            <strong>{maqOp?.nombre}</strong>
                            {maqOp?.especialidades && (
                              <div
                                style={{
                                  fontSize: '0.68rem',
                                  color: '#64748B',
                                }}
                              >
                                {maqOp.especialidades}
                              </div>
                            )}
                          </td>
                          <td>
                            <span
                              style={{
                                fontSize: '0.67rem',
                                fontWeight: 700,
                                padding: '0.1rem 0.45rem',
                                borderRadius: '999px',
                                marginRight: '0.35rem',
                                ...estiloArea,
                              }}
                            >
                              {maqOp?.area || 'Planta'}
                            </span>
                            <small style={{ color: '#54565B' }}>
                              T-{maqOp?.turno || 'A'}
                            </small>
                          </td>
                          <td className="has-text-centered">
                            <span
                              style={{
                                backgroundColor:
                                  maqOp.experticiasN4 > 0
                                    ? '#DBEAFE'
                                    : '#F1F5F9',
                                color:
                                  maqOp.experticiasN4 > 0
                                    ? '#00488E'
                                    : '#64748B',
                                border: `1px solid ${
                                  maqOp.experticiasN4 > 0
                                    ? '#93C5FD'
                                    : '#CBD5E1'
                                }`,
                                borderRadius: '6px',
                                padding: '0.12rem 0.45rem',
                                fontWeight: 700,
                              }}
                            >
                              {maqOp.experticiasN4}
                            </span>
                          </td>
                          <td>
                            <div
                              className="is-flex is-flex-wrap-wrap"
                              style={{ gap: '0.25rem' }}
                            >
                              {maqOp.detalleMaq.slice(0, 4).map((dm) => {
                                const cfg = obtenerConfigNivel(dm.nivel);
                                return (
                                  <span
                                    key={dm.id}
                                    style={{
                                      backgroundColor: cfg.bg,
                                      color: cfg.color,
                                      border: `1px solid ${cfg.border}`,
                                      borderRadius: '4px',
                                      padding: '0.06rem 0.35rem',
                                      fontSize: '0.65rem',
                                      fontWeight: 700,
                                    }}
                                  >
                                    {dm.nombre}: N{dm.nivel}
                                  </span>
                                );
                              })}
                            </div>
                          </td>
                          <td className="has-text-centered">
                            <BadgeEstado estado={maqOp?.estado || 'ACTIVO'} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <footer
              className="modal-card-foot is-justify-content-space-between py-2 px-4"
              style={{ backgroundColor: '#F8FAFC' }}
            >
              <span style={{ fontSize: '0.73rem', color: '#64748B' }}>
                Datos ficticios de demostración · Escala 0–4 (Nivel 4 = Experto)
              </span>
              <button
                type="button"
                className="button is-small ef-btn-primary"
                onClick={() => setModalMaquinistasAbierto(false)}
              >
                Cerrar
              </button>
            </footer>
          </div>
        </div>
      )}

      <footer>
        {esSupervisor && (
          <ModalAudit
            isOpen={modalAuditAbierto}
            onClose={() => setModalAuditAbierto(false)}
            logs={auditLogs}
          />
        )}
      </footer>
    </div>
  );
}

export default function DashboardMatriz(props) {
  return (
    <MatrizErrorBoundary>
      <DashboardMatrizContent {...props} />
    </MatrizErrorBoundary>
  );
}

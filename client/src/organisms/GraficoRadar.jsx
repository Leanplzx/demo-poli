import {
  Chart as ChartJS,
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar, Bar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Filler,
  Tooltip,
  Legend
);

ChartJS.defaults.font.family = "'Public Sans', Arial, sans-serif";

export default function GraficoRadar({
  modo = 'planta', // 'planta' (Nivel 1) | 'area' (Nivel 2)
  titulo = 'Rendimiento Planta',
  resumenAreas = [],
  trabajadores = [],
  maquinas = [],
  evaluaciones = [],
  trabajadorId = '',
  onCambiarTrabajador,
  onSeleccionarArea,
  onSeleccionarMaquina,
}) {
  const esPlanta = modo === 'planta';
  const areasSeguras = Array.isArray(resumenAreas) ? resumenAreas : [];
  const maquinasSeguras = Array.isArray(maquinas) ? maquinas : [];
  const trabajadoresSeguros = Array.isArray(trabajadores) ? trabajadores : [];
  const evaluacionesSeguras = Array.isArray(evaluaciones) ? evaluaciones : [];
  const esRadar = esPlanta || maquinasSeguras.length >= 3;

  const labels = esPlanta
    ? areasSeguras.map((a) => a?.nombre || '')
    : maquinasSeguras.map((m) => m?.codigo_int || '');

  const dataRequerido = esPlanta
    ? areasSeguras.map((a) => a?.requerido ?? 3)
    : maquinasSeguras.map((m) => m?.nivel_requerido ?? 3);

  let dataActual = [];
  let labelActual = 'Promedio Equipo';

  if (esPlanta) {
    dataActual = areasSeguras.map((a) => a?.promedio ?? 0);
  } else if (!trabajadorId) {
    dataActual = maquinasSeguras.map((m) => {
      const evs = evaluacionesSeguras.filter((e) => e?.maquina_id === m?.id);
      if (evs.length === 0) return 0;
      const suma = evs.reduce((acc, e) => acc + (Number(e?.nivel_actual) || 0), 0);
      return Number((suma / evs.length).toFixed(2));
    });
  } else {
    const trab = trabajadoresSeguros.find((t) => t?.id === Number(trabajadorId));
    labelActual = trab ? trab.nombre : 'Operador';
    dataActual = maquinasSeguras.map((m) => {
      const ev = evaluacionesSeguras.find(
        (e) => e?.trabajador_id === Number(trabajadorId) && e?.maquina_id === m?.id
      );
      return ev ? Number(ev.nivel_actual) || 0 : 0;
    });
  }

  const data = {
    labels,
    datasets: [
      {
        label: labelActual,
        data: dataActual,
        backgroundColor: esRadar ? 'rgba(0, 72, 142, 0.22)' : '#00488E',
        borderColor: '#00488E',
        pointBackgroundColor: '#00488E',
        borderWidth: 2.5,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: 'Nivel Requerido',
        data: dataRequerido,
        backgroundColor: esRadar
          ? 'rgba(249, 66, 58, 0.08)'
          : 'rgba(249, 66, 58, 0.85)',
        borderColor: '#F9423A',
        pointBackgroundColor: '#F9423A',
        borderDash: esRadar ? [5, 5] : [],
        borderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  const handleChartClick = (_event, elements) => {
    if (!elements || elements.length === 0) return;
    const index = elements[0].index;

    if (esPlanta && onSeleccionarArea && resumenAreas[index]) {
      onSeleccionarArea(resumenAreas[index].nombre);
    } else if (!esPlanta && onSeleccionarMaquina && maquinas[index]) {
      onSeleccionarMaquina(maquinas[index]);
    }
  };

  const tooltipCallbacks = {
    title: (items) => {
      const idx = items[0].dataIndex;
      if (esPlanta) {
        const area = resumenAreas[idx];
        return area ? `${area.nombre} (${area.totalMaq} equipos)` : '';
      }
      const maq = maquinas[idx];
      return maq
        ? `${maq.codigo_int} · ${maq.nombre_matriz || maq.nombre}`
        : '';
    },
    afterTitle: (items) => {
      if (esPlanta) return 'Toca para ver máquinas del área';
      const maq = maquinas[items[0].dataIndex];
      if (!maq) return '';
      const lineas = [`Sala: ${maq.sala}`];
      if (maq.procedimiento) lineas.push(`POS: ${maq.procedimiento}`);
      if (maq.dotacion_optima) lineas.push(`Dotación: ${maq.dotacion_optima}`);
      lineas.push('(Toca para ver operadores)');
      return lineas;
    },
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    onClick: handleChartClick,
    layout: { padding: { left: 12, right: 12, top: 8, bottom: 8 } },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#54565B',
          padding: 14,
          font: { size: 11, weight: 'bold' },
        },
      },
      tooltip: { callbacks: tooltipCallbacks },
    },
    scales: {
      r: {
        min: 0,
        max: 4,
        ticks: {
          stepSize: 1,
          color: '#54565B',
          backdropColor: 'transparent',
          font: { size: 10 },
        },
        grid: { color: '#D9D9D6' },
        angleLines: { color: '#D9D9D6' },
        pointLabels: {
          color: '#00488E',
          font: { size: esPlanta ? 12 : 10, weight: 'bold' },
        },
      },
    },
  };

  const barOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    onClick: handleChartClick,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#54565B',
          padding: 12,
          font: { size: 11, weight: 'bold' },
        },
      },
      tooltip: { callbacks: tooltipCallbacks },
    },
    scales: {
      x: {
        min: 0,
        max: 4,
        ticks: { stepSize: 1, color: '#54565B', font: { size: 11 } },
        grid: { color: '#D9D9D6' },
      },
      y: {
        ticks: { color: '#00488E', font: { size: 11, weight: 'bold' } },
        grid: { display: false },
      },
    },
  };

  return (
    <div
      className="ef-card mb-0"
      style={{
        borderTop: '3px solid #00488E',
        fontFamily: "'Public Sans', Arial, sans-serif",
        height: '100%',
      }}
    >
      <div
        className="is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap mb-2"
        style={{ gap: '0.5rem' }}
      >
        <h2
          className="title is-6 mb-0"
          style={{ color: '#00488E', fontWeight: 700 }}
        >
          {titulo}
        </h2>

        {!esPlanta && onCambiarTrabajador && (
          <div
            className="select is-small no-print"
            style={{ minWidth: '210px' }}
          >
            <select
              value={trabajadorId}
              onChange={(e) => onCambiarTrabajador(e.target.value)}
              style={{
                fontWeight: 600,
                color: '#003A70',
                borderColor: '#00488E',
                borderRadius: '6px',
                width: '100%',
              }}
            >
              <option value="">Equipo completo vs. esperado</option>
              {trabajadoresSeguros.map((t) => (
                <option key={t?.id} value={t?.id}>
                  {t?.nombre} ({t?.codigo_er})
                  {t?.especialidades ? ` · ${t.especialidades}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: esRadar ? '310px' : '210px',
          cursor: 'pointer',
        }}
      >
        {esRadar ? (
          <Radar data={data} options={radarOptions} />
        ) : (
          <Bar data={data} options={barOptions} />
        )}
      </div>
    </div>
  );
}

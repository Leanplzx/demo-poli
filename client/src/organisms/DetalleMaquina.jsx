import React, { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import TarjetaKpi from '../molecules/TarjetaKpi';
import BadgeEstado from '../atoms/BadgeEstado';
import {
  NIVELES_CONFIG,
  obtenerConfigNivel,
  formatearCodigoER,
} from '../atoms/nivelesConfig';

export default function DetalleMaquina({
  maquina,
  trabajadores,
  mapaEvaluaciones,
  esSupervisor,
  onActualizarNivel,
}) {
  const listaTrabajadores = useMemo(
    () => (Array.isArray(trabajadores) ? trabajadores : []),
    [trabajadores]
  );

  const metaCapacitados =
    Number(maquina?.dotacion_total) > 0 ? Number(maquina.dotacion_total) : 2;
  const nivelReq = Number(maquina?.nivel_requerido) || 3;

  const {
    evaluacionesMaq,
    capacitadosActivos,
    expertosActivos,
    conteoPorNivel,
  } = useMemo(() => {
    let capActivos = 0;
    let expActivos = 0;
    const conteo = [0, 0, 0, 0, 0];

    if (!maquina?.id) {
      return {
        evaluacionesMaq: [],
        capacitadosActivos: 0,
        expertosActivos: 0,
        conteoPorNivel: conteo,
      };
    }

    const lista = listaTrabajadores.map((t) => {
      const nivel = Number(
        mapaEvaluaciones?.get?.(`${t?.id}-${maquina.id}`) ?? 0
      );
      const activo = t?.activo !== 0 && t?.estado !== 'INACTIVO' && t?.estado !== 'LICENCIA';
      const cumple = nivel >= nivelReq;

      if (cumple && activo) {
        capActivos++;
      }
      if (nivel === 4 && activo) {
        expActivos++;
      }
      if (nivel >= 0 && nivel <= 4) {
        conteo[nivel]++;
      }

      return { ...t, nivel, cumple, esActivo: activo };
    });

    return {
      evaluacionesMaq: lista,
      capacitadosActivos: capActivos,
      expertosActivos: expActivos,
      conteoPorNivel: conteo,
    };
  }, [listaTrabajadores, mapaEvaluaciones, maquina, nivelReq]);

  if (!maquina) return null;

  const brecha = Math.max(0, metaCapacitados - capacitadosActivos);
  const esCritica = expertosActivos <= 1 || brecha > 0;

  const barData = {
    labels: [
      '0 · Sin exp.',
      '1 · Capacitación',
      '2 · Con apoyo',
      '3 · Autónomo',
      '4 · Experto',
    ],
    datasets: [
      {
        label: 'Operadores',
        data: conteoPorNivel,
        backgroundColor: [0, 1, 2, 3, 4].map((n) => NIVELES_CONFIG[n].solid),
        borderRadius: 6,
        maxBarThickness: 54,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            `${ctx.parsed.y} ${ctx.parsed.y === 1 ? 'operador' : 'operadores'}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        suggestedMax: Math.max(listaTrabajadores.length, 4),
        ticks: {
          stepSize: 1,
          precision: 0,
          color: '#54565B',
          font: { size: 11 },
        },
        grid: { color: '#E2E8F0' },
      },
      x: {
        ticks: { color: '#003A70', font: { size: 11, weight: 'bold' } },
        grid: { display: false },
      },
    },
  };

  return (
    <div className="mb-4">
      <div className="columns is-mobile is-multiline mb-3">
        <div className="column is-3-tablet is-6-mobile">
          <TarjetaKpi
            titulo="Expertos Activos (N4)"
            valor={expertosActivos}
            color={expertosActivos <= 1 ? '#EF4444' : '#00488E'}
            centrado
          />
        </div>
        <div className="column is-3-tablet is-6-mobile">
          <TarjetaKpi
            titulo={`Habilitados (Meta ${metaCapacitados})`}
            valor={capacitadosActivos}
            color="#00B388"
            centrado
          />
        </div>
        <div className="column is-3-tablet is-6-mobile">
          <TarjetaKpi
            titulo="Brecha Dotación"
            valor={brecha}
            color={brecha > 0 ? '#F59E0B' : '#003A70'}
            centrado
          />
        </div>
        <div className="column is-3-tablet is-6-mobile">
          <TarjetaKpi
            titulo="Estado Máquina"
            valor={esCritica ? 'CRÍTICA' : 'CUBIERTA'}
            color={esCritica ? '#EF4444' : '#00B388'}
            centrado
            destacado
          />
        </div>
      </div>

      <div
        className="ef-card mb-3"
        style={{ borderTop: '3px solid #00488E' }}
      >
        <div
          className="is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap mb-2"
          style={{ gap: '0.5rem' }}
        >
          <p
            className="is-size-7 has-text-weight-bold mb-0"
            style={{ color: '#00488E' }}
          >
            Distribución Escala 0–4 por Operador (Requerido: Nivel {nivelReq} ·
            Nivel 4 = Experto)
          </p>
          <span
            className="tag is-small"
            style={{
              backgroundColor: '#E0F2FE',
              color: '#00488E',
              fontWeight: 700,
            }}
          >
            Área: {maquina?.area || 'General'}
          </span>
        </div>
        <div style={{ height: '205px', position: 'relative' }}>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>

      <div
        className="ef-card p-0"
        style={{ overflowX: 'auto', borderRadius: '12px' }}
      >
        <table className="table is-fullwidth is-striped is-hoverable mb-0 is-size-7">
          <thead style={{ backgroundColor: '#00488E' }}>
            <tr>
              <th style={{ color: '#FFFFFF' }}>Código ER</th>
              <th style={{ color: '#FFFFFF' }}>Operador</th>
              <th style={{ color: '#FFFFFF' }} className="has-text-centered">
                Disponibilidad
              </th>
              <th style={{ color: '#FFFFFF' }} className="has-text-centered">
                Nivel (0–4)
              </th>
              <th style={{ color: '#FFFFFF' }} className="has-text-centered">
                Condición
              </th>
            </tr>
          </thead>
          <tbody>
            {evaluacionesMaq.map((op) => {
              const cfg = obtenerConfigNivel(op?.nivel);
              return (
                <tr key={op?.id}>
                  <td
                    className="has-text-weight-bold"
                    style={{ color: '#003A70' }}
                  >
                    {formatearCodigoER(op?.codigo_er)}
                  </td>
                  <td>
                    <span className="has-text-weight-semibold">
                      {op?.nombre}
                    </span>
                    {op?.turno && (
                      <small
                        style={{
                          color: '#64748B',
                          marginLeft: '0.4rem',
                        }}
                      >
                        (Turno {op.turno})
                      </small>
                    )}
                  </td>
                  <td className="has-text-centered">
                    <BadgeEstado estado={op?.estado || 'ACTIVO'} />
                  </td>
                  <td className="has-text-centered">
                    {esSupervisor ? (
                      <div className="select is-small">
                        <select
                          value={op?.nivel ?? 0}
                          onChange={(e) =>
                            onActualizarNivel?.(
                              op.id,
                              maquina.id,
                              Number(e.target.value)
                            )
                          }
                          style={{
                            fontWeight: 700,
                            backgroundColor: cfg.bg,
                            color: cfg.color,
                            borderColor: cfg.border,
                          }}
                        >
                          {[0, 1, 2, 3, 4].map((n) => (
                            <option key={n} value={n}>
                              {NIVELES_CONFIG[n].texto}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span
                        className="tag is-small has-text-weight-bold"
                        style={{
                          backgroundColor: cfg.bg,
                          color: cfg.color,
                          border: `1px solid ${cfg.border}`,
                        }}
                      >
                        {cfg.texto}
                      </span>
                    )}
                  </td>
                  <td className="has-text-centered">
                    <span
                      className="tag is-small has-text-weight-bold"
                      style={{
                        backgroundColor:
                          op?.nivel === 4 && op?.esActivo
                            ? '#DBEAFE'
                            : op?.cumple && op?.esActivo
                            ? '#DCFCE7'
                            : '#FEE2E2',
                        color:
                          op?.nivel === 4 && op?.esActivo
                            ? '#00488E'
                            : op?.cumple && op?.esActivo
                            ? '#166534'
                            : '#B91C1C',
                      }}
                    >
                      {op?.nivel === 4 && op?.esActivo
                        ? 'Experto Activo'
                        : op?.cumple && op?.esActivo
                        ? 'Habilitado'
                        : !op?.esActivo
                        ? 'No disponible'
                        : 'En brecha'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React, { useMemo } from 'react';
import BadgeEstado from '../atoms/BadgeEstado';
import CeldaEvaluacion from '../molecules/CeldaEvaluacion';
import { NIVELES_CONFIG, formatearCodigoER } from '../atoms/nivelesConfig';

export default function TablaMatriz({
  trabajadores,
  maquinas,
  evaluaciones,
  usuario,
  onActualizarNivel,
}) {
  const esSupervisor = usuario?.rol === 'SUPERVISOR';

  const listaTrabajadores = useMemo(
    () => (Array.isArray(trabajadores) ? trabajadores : []),
    [trabajadores]
  );
  const listaMaquinas = useMemo(
    () => (Array.isArray(maquinas) ? maquinas : []),
    [maquinas]
  );
  const listaEvaluaciones = useMemo(
    () => (Array.isArray(evaluaciones) ? evaluaciones : []),
    [evaluaciones]
  );

  const mapaNiveles = useMemo(() => {
    const mapa = new Map();
    listaEvaluaciones.forEach((e) => {
      if (e?.trabajador_id != null && e?.maquina_id != null) {
        mapa.set(`${e.trabajador_id}-${e.maquina_id}`, Number(e.nivel_actual) || 0);
      }
    });
    return mapa;
  }, [listaEvaluaciones]);

  return (
    <div
      className="ef-card"
      style={{
        fontFamily: "'Public Sans', Arial, sans-serif",
        borderTop: '3px solid #00488E',
        padding: '1.1rem',
      }}
    >
      <div
        className="is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap mb-3"
        style={{ gap: '0.75rem' }}
      >
        <div>
          <h2
            className="title is-5 mb-2"
            style={{ color: '#00488E', fontWeight: 700 }}
          >
            Matriz de Polivalencia por Máquina y Brecha
          </h2>
          {/* Semáforo legible 0-4 */}
          <div
            className="is-flex is-flex-wrap-wrap"
            style={{ gap: '0.35rem' }}
          >
            {[0, 1, 2, 3, 4].map((n) => {
              const cfg = NIVELES_CONFIG[n];
              return (
                <span
                  key={n}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    backgroundColor: cfg.bg,
                    color: cfg.color,
                    border: `1px solid ${cfg.border}`,
                    borderRadius: '999px',
                    padding: '0.15rem 0.55rem',
                    fontSize: '0.71rem',
                    fontWeight: 700,
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: cfg.solid,
                      display: 'inline-block',
                    }}
                  />
                  {cfg.texto}
                </span>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="button is-small no-print"
          onClick={() => window.print()}
          style={{
            backgroundColor: '#00488E',
            color: '#FFFFFF',
            border: 'none',
            fontWeight: 700,
            borderRadius: '8px',
            padding: '0 0.9rem',
          }}
        >
          Imprimir / PDF
        </button>
      </div>

      <div className="table-container" style={{ overflowX: 'auto' }}>
        <table className="table is-fullwidth is-striped is-hoverable is-size-7 mb-0">
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC' }}>
              <th
                style={{
                  position: 'sticky',
                  left: 0,
                  zIndex: 2,
                  backgroundColor: '#F1F5F9',
                  color: '#00488E',
                  minWidth: '165px',
                  borderRight: '2px solid #E2E8F0',
                }}
              >
                Operador / Código ER
              </th>
              {listaMaquinas.map((m) => (
                <th
                  key={m?.id}
                  style={{
                    minWidth: '132px',
                    color: '#003A70',
                    verticalAlign: 'top',
                  }}
                >
                  <strong>{m?.nombre_matriz || m?.nombre}</strong>
                  <br />
                  <small style={{ color: '#54565B', display: 'block' }}>
                    {m?.codigo_int} • {m?.area}
                  </small>
                  {m?.procedimiento && (
                    <small
                      style={{
                        color: '#0082CB',
                        fontWeight: 700,
                        display: 'block',
                      }}
                    >
                      {m.procedimiento}
                    </small>
                  )}
                  <div
                    className="mt-1 is-flex is-flex-wrap-wrap"
                    style={{ gap: '0.25rem' }}
                  >
                    <span
                      className="tag is-small"
                      style={{
                        backgroundColor: '#E2E8F0',
                        color: '#003A70',
                        fontWeight: 700,
                      }}
                    >
                      Req: N{m?.nivel_requerido ?? 3}
                    </span>
                    {m?.dotacion_optima && (
                      <span
                        className="tag is-small"
                        style={{
                          backgroundColor: '#E0F2FE',
                          color: '#00488E',
                          fontWeight: 600,
                        }}
                      >
                        {m.dotacion_optima}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {listaTrabajadores.map((t) => (
              <tr key={t?.id}>
                <td
                  style={{
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    backgroundColor: '#FFFFFF',
                    borderRight: '2px solid #E2E8F0',
                    verticalAlign: 'middle',
                  }}
                >
                  <strong style={{ color: '#003A70' }}>{t?.nombre}</strong>
                  <br />
                  <small style={{ color: '#54565B', display: 'block' }}>
                    {formatearCodigoER(t?.codigo_er)} • Turno {t?.turno || 'A'}
                  </small>
                  {t?.area && (
                    <small
                      style={{
                        color: '#0082CB',
                        fontWeight: 700,
                        display: 'block',
                        fontSize: '0.7rem',
                      }}
                    >
                      Área: {t.area}
                    </small>
                  )}
                  <div className="mt-1">
                    <BadgeEstado estado={t?.estado || 'ACTIVO'} />
                  </div>
                </td>
                {listaMaquinas.map((m) => (
                  <CeldaEvaluacion
                    key={m?.id}
                    nivel={mapaNiveles.get(`${t?.id}-${m?.id}`) ?? 0}
                    requerido={m?.nivel_requerido ?? 3}
                    esSupervisor={esSupervisor}
                    onCambiar={(nuevoNivel) =>
                      onActualizarNivel?.(t.id, m.id, nuevoNivel)
                    }
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

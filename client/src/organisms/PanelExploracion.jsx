// client/src/organisms/PanelExploracion.jsx
import React, { useMemo } from 'react';
import GraficoRadar from './GraficoRadar';

const ESPECIALIDADES = [
  'Granulador',
  'Comprimidor',
  'Recubridor',
  'Encapsulador',
  'Líquido',
  'Versátil',
  'Envasado',
  'Estuchado',
];

export default function PanelExploracion({
  areaSeleccionada,
  resumenAreas,
  trabajadores,
  maquinas,
  maquinasDelArea,
  evaluaciones,
  trabajadorId,
  filtroProcedimiento,
  filtroEspecialidad,
  onCambiarTrabajador,
  onCambiarProcedimiento,
  onCambiarEspecialidad,
  onSeleccionarArea,
  onSeleccionarMaquina,
}) {
  const listaMaquinas = useMemo(
    () => (Array.isArray(maquinas) ? maquinas : []),
    [maquinas]
  );
  const listaMaquinasArea = useMemo(
    () => (Array.isArray(maquinasDelArea) ? maquinasDelArea : []),
    [maquinasDelArea]
  );
  const listaEvaluaciones = useMemo(
    () => (Array.isArray(evaluaciones) ? evaluaciones : []),
    [evaluaciones]
  );
  const listaTrabajadores = useMemo(
    () => (Array.isArray(trabajadores) ? trabajadores : []),
    [trabajadores]
  );

  // Calculamos las opciones únicas de POS para el área seleccionada
  const opcionesPos = useMemo(() => {
    if (!areaSeleccionada) return [];
    const lista = listaMaquinas
      .filter((m) => m?.area === areaSeleccionada && m?.procedimiento)
      .map((m) => m.procedimiento);
    return [...new Set(lista)];
  }, [listaMaquinas, areaSeleccionada]);

  // VISTA A: PLANTA COMPLETA (Cuando no hay área seleccionada)
  if (!areaSeleccionada) {
    return (
      <>
        <GraficoRadar
          modo="planta"
          titulo="Radar General por Área (Toca un área para explorar)"
          resumenAreas={resumenAreas}
          onSeleccionarArea={onSeleccionarArea}
        />

        <div
          className="box p-0 mt-3"
          style={{ overflowX: 'auto', borderRadius: '8px' }}
        >
          <table className="table is-fullwidth is-hoverable mb-0 is-size-7">
            <thead style={{ backgroundColor: '#00488E' }}>
              <tr>
                <th style={{ color: '#FFFFFF' }}>Área Productiva</th>
                <th style={{ color: '#FFFFFF' }} className="has-text-centered">
                  Equipos
                </th>
                <th style={{ color: '#FFFFFF' }} className="has-text-centered">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody>
              {resumenAreas.map((a) => (
                <tr
                  key={a.nombre}
                  onClick={() => onSeleccionarArea(a.nombre)}
                  style={{ cursor: 'pointer' }}
                >
                  <td
                    className="has-text-weight-bold"
                    style={{ color: '#003A70' }}
                  >
                    {a.nombre}
                  </td>
                  <td className="has-text-centered has-text-weight-bold">
                    {a.totalMaq}
                  </td>
                  <td className="has-text-centered">
                    <span
                      className="tag is-small has-text-weight-bold"
                      style={{
                        backgroundColor: a.critica ? '#F9423A' : '#00B388',
                        color: '#FFFFFF',
                      }}
                    >
                      {a.critica ? 'Crítico' : 'Óptimo'} →
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  // VISTA B: ÁREA FILTRADA (Plano, sin anidación else)
  return (
    <>
      {/* Filtros por Procedimiento (POS) y Especialidad */}
      <div className="box py-2 px-3 mb-3">
        <div className="columns is-mobile is-variable is-2 mb-0">
          <div className="column is-6">
            <label
              style={{ fontSize: '0.68rem', fontWeight: 700, color: '#54565B' }}
            >
              PROCEDIMIENTO (POS)
            </label>
            <div className="select is-small is-fullwidth">
              <select
                value={filtroProcedimiento}
                onChange={(e) => onCambiarProcedimiento(e.target.value)}
              >
                <option value="">Todos los POS</option>
                {opcionesPos.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="column is-6">
            <label
              style={{ fontSize: '0.68rem', fontWeight: 700, color: '#54565B' }}
            >
              ROL / ESPECIALIDAD
            </label>
            <div className="select is-small is-fullwidth">
              <select
                value={filtroEspecialidad}
                onChange={(e) => onCambiarEspecialidad(e.target.value)}
              >
                <option value="">Todas las especialidades</option>
                {ESPECIALIDADES.map((esp) => (
                  <option key={esp} value={esp}>
                    {esp}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico actualizado con los equipos del área */}
      <GraficoRadar
        modo="area"
        titulo={`Equipos de ${areaSeleccionada}`}
        trabajadores={trabajadores}
        maquinas={maquinasDelArea}
        evaluaciones={evaluaciones}
        trabajadorId={trabajadorId}
        onCambiarTrabajador={onCambiarTrabajador}
        onSeleccionarMaquina={(maq) => onSeleccionarMaquina(maq.id)}
      />

      {/* Lista táctil de máquinas del área */}
      <div
        className="box p-0 mt-3"
        style={{ overflowX: 'auto', borderRadius: '8px' }}
      >
        <table className="table is-fullwidth is-hoverable mb-0 is-size-7">
          <thead style={{ backgroundColor: '#00488E' }}>
            <tr>
              <th style={{ color: '#FFFFFF' }}>Código</th>
              <th style={{ color: '#FFFFFF' }}>Equipo / Proceso</th>
              <th style={{ color: '#FFFFFF' }} className="has-text-centered">
                Estado
              </th>
            </tr>
          </thead>
          <tbody>
            {listaMaquinasArea.map((m) => {
              const evs = listaEvaluaciones.filter((e) => e?.maquina_id === m?.id);
              const idsActivos = new Set(
                listaTrabajadores
                  .filter(
                    (t) =>
                      t?.activo !== 0 &&
                      t?.estado !== 'INACTIVO' &&
                      t?.estado !== 'LICENCIA'
                  )
                  .map((t) => t.id)
              );
              const evsActivas = evs.filter((e) => idsActivos.has(e?.trabajador_id));
              const req = Number(m?.nivel_requerido) || 3;
              const capacitados = evsActivas.filter(
                (e) => Number(e?.nivel_actual) >= req
              ).length;
              const expertosN4 = evsActivas.filter(
                (e) => Number(e?.nivel_actual) === 4
              ).length;
              const metaMaq = Number(m?.dotacion_total) > 0 ? Number(m.dotacion_total) : 2;
              const critica = expertosN4 <= 1 || capacitados < metaMaq;

              return (
                <tr
                  key={m.id}
                  onClick={() => onSeleccionarMaquina(m.id)}
                  style={{ cursor: 'pointer' }}
                >
                  <td
                    className="has-text-weight-bold"
                    style={{ color: '#00488E' }}
                  >
                    {m.codigo_int}
                  </td>
                  <td>
                    <div className="has-text-weight-bold">
                      {m.nombre_matriz || m.nombre}
                    </div>
                    <div style={{ fontSize: '0.68rem', color: '#54565B' }}>
                      {m.sala} {m.procedimiento ? `· ${m.procedimiento}` : ''}
                    </div>
                    {m.dotacion_optima && (
                      <div
                        style={{
                          fontSize: '0.66rem',
                          color: '#00488E',
                          fontWeight: 600,
                        }}
                      >
                        Req: {m.dotacion_optima}
                      </div>
                    )}
                  </td>
                  <td className="has-text-centered">
                    <span
                      className="tag is-small has-text-weight-bold"
                      style={{
                        backgroundColor: critica ? '#F9423A' : '#00B388',
                        color: '#FFFFFF',
                      }}
                    >
                      {critica ? 'Crítico' : 'Óptimo'} →
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

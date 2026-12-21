// client/src/organisms/SelectorAreas.jsx
import React from 'react';

export default function SelectorAreas({
  resumenAreas,
  areaSeleccionada,
  onSeleccionarArea,
}) {
  const listaAreas = Array.isArray(resumenAreas) ? resumenAreas : [];

  return (
    <div className="box py-3 px-2 mb-3" style={{ borderRadius: '12px' }}>
      <div
        className="is-flex is-justify-content-space-between is-align-items-center px-2 mb-2"
        style={{ minHeight: '22px' }}
      >
        <p
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            color: '#54565B',
            textTransform: 'uppercase',
            letterSpacing: '0.03em',
            margin: 0,
          }}
        >
          {areaSeleccionada
            ? `Área filtrada: ${areaSeleccionada}`
            : 'Cumplimiento por Área (Toca para filtrar)'}
        </p>

        {areaSeleccionada && (
          <button
            type="button"
            onClick={() => onSeleccionarArea(null)}
            className="button is-small is-light py-0 px-2"
            style={{
              height: '22px',
              fontSize: '0.68rem',
              fontWeight: 700,
              color: '#00488E',
              borderColor: '#00488E',
            }}
          >
            Ver toda la planta
          </button>
        )}
      </div>

      <div
        className="is-flex is-justify-content-space-around is-align-items-start"
        style={{ gap: '0.4rem' }}
      >
        {listaAreas.map((a) => {
          const estaSeleccionada = areaSeleccionada === a.nombre;
          const atenuada = areaSeleccionada && !estaSeleccionada;
          const colorActivo = a.textoOscuro ? '#003A70' : a.color;
          const colorAnillo = atenuada ? '#BBBABA' : colorActivo;

          return (
            <button
              key={a.nombre}
              type="button"
              onClick={() =>
                onSeleccionarArea(estaSeleccionada ? null : a.nombre)
              }
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                flex: 1,
                opacity: atenuada ? 0.45 : 1,
                filter: atenuada ? 'grayscale(100%)' : 'none',
                transform: estaSeleccionada ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.2s ease',
              }}
            >
              <div
                style={{
                  width: '62px',
                  height: '62px',
                  borderRadius: '50%',
                  background: `conic-gradient(${colorAnillo} ${a.cumplimiento}%, #E2E8F0 0%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '6px',
                }}
              >
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    color: atenuada ? '#54565B' : '#00488E',
                  }}
                >
                  {a.cumplimiento}%
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: estaSeleccionada ? 800 : 700,
                  color: atenuada ? '#54565B' : '#00488E',
                }}
              >
                {a.nombre}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

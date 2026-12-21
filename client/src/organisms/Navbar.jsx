import React from 'react';
import LogoEurofarma from '../atoms/LogoEurofarma';
import { formatearCodigoER } from '../atoms/nivelesConfig';

export default function Navbar({ usuario, onCerrarSesion, onVolverInicio }) {
  const esSupervisor = usuario?.rol === 'SUPERVISOR';

  return (
    <header
      style={{
        backgroundColor: '#00488E',
        color: '#FFFFFF',
        borderBottom: '2px solid #FFF200',
        fontFamily: "'Public Sans', Arial, sans-serif",
        padding: '0.7rem 1rem',
      }}
    >
      <div
        className="container is-flex is-justify-content-space-between is-align-items-center"
        style={{ gap: '0.75rem', maxWidth: '1120px' }}
      >
        <div
          onClick={onVolverInicio || onCerrarSesion}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          title="Volver al Mapeo General"
        >
          <LogoEurofarma variante="negativo" conSlogan={false} width={136} />
        </div>

        <div
          className="is-flex is-align-items-center"
          style={{ gap: '0.55rem' }}
        >
          {usuario && (
            <span
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                color: '#FFFFFF',
                border: esSupervisor
                  ? '1px solid #FFF200'
                  : '1px solid rgba(255, 255, 255, 0.35)',
                fontWeight: 700,
                fontSize: '0.76rem',
                padding: '0.28rem 0.65rem',
                borderRadius: '6px',
                whiteSpace: 'nowrap',
              }}
            >
              {usuario?.nombre || 'Operador'} ·{' '}
              {formatearCodigoER(usuario?.codigo_er)}
            </span>
          )}

          <button
            type="button"
            className="button is-small no-print"
            onClick={onCerrarSesion}
            style={{
              backgroundColor: '#0082CB',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.3)',
              fontWeight: 700,
              borderRadius: '6px',
              padding: '0 0.85rem',
            }}
          >
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}

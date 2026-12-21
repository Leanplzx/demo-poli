// client/src/molecules/TarjetaKpi.jsx
import React from 'react';

export default function TarjetaKpi({
  titulo,
  valor,
  color = '#00488E',
  centrado = false,
  destacado = false,
}) {
  // Si es destacado (como la tarjeta roja/verde de ESTADO), pinta todo el fondo
  const estiloCaja = destacado
    ? { backgroundColor: color, color: '#FFFFFF', height: '100%' }
    : { borderLeft: `4px solid ${color}`, height: '100%' };

  return (
    <div
      className={`box py-3 px-3 mb-0 ${centrado ? 'has-text-centered' : ''}`}
      style={estiloCaja}
    >
      <p
        style={{
          fontSize: '0.72rem',
          color: destacado ? '#FFFFFF' : '#54565B',
          fontWeight: 700,
          textTransform: 'uppercase',
          opacity: destacado ? 0.9 : 1,
        }}
      >
        {titulo}
      </p>
      <p
        style={{
          fontSize: '1.45rem',
          color: destacado ? '#FFFFFF' : color,
          fontWeight: 800,
          lineHeight: 1.2,
        }}
      >
        {valor}
      </p>
    </div>
  );
}

import React from 'react';
import { NIVELES_CONFIG, obtenerConfigNivel } from '../atoms/nivelesConfig';

export default function CeldaEvaluacion({
  nivel,
  requerido,
  esSupervisor,
  onCambiar,
}) {
  const nivelNum = Number(nivel) || 0;
  const reqNum = Number(requerido) || 3;
  const cfg = obtenerConfigNivel(nivelNum);
  const brecha = nivelNum - reqNum;
  const textoBrecha = brecha >= 0 ? `+${brecha}` : `${brecha}`;

  return (
    <td
      style={{
        backgroundColor: cfg.bg,
        color: cfg.color,
        borderLeft: `3px solid ${cfg.solid}`,
        fontWeight: 600,
        verticalAlign: 'middle',
      }}
    >
      {esSupervisor ? (
        <select
          className="select is-small"
          style={{
            fontWeight: 700,
            backgroundColor: '#FFFFFF',
            color: cfg.color,
            border: `1px solid ${cfg.border}`,
            borderRadius: '6px',
            padding: '0.15rem 0.35rem',
            fontSize: '0.74rem',
          }}
          value={nivelNum}
          onChange={(e) => onCambiar?.(Number(e.target.value))}
        >
          {[0, 1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {NIVELES_CONFIG[n].texto}
            </option>
          ))}
        </select>
      ) : (
        <span style={{ fontWeight: 700 }}>{cfg.texto}</span>
      )}
      <div
        style={{
          fontSize: '0.68rem',
          fontWeight: 600,
          marginTop: '2px',
          opacity: 0.9,
        }}
      >
        Brecha: {textoBrecha}
      </div>
    </td>
  );
}

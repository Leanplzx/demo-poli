export const NIVELES_CONFIG = {
  0: {
    nivel: 0,
    corto: 'Sin exp.',
    texto: '0 - Sin exp.',
    bg: '#F1F5F9', // Gris legible
    border: '#CBD5E1',
    color: '#475569',
    solid: '#94A3B8',
  },
  1: {
    nivel: 1,
    corto: 'Capacitación',
    texto: '1 - Capacitación',
    bg: '#FEE2E2', // Rojo / Coral
    border: '#FCA5A5',
    color: '#B91C1C',
    solid: '#EF4444',
  },
  2: {
    nivel: 2,
    corto: 'Con apoyo',
    texto: '2 - Con apoyo',
    bg: '#FEF3C7', // Ámbar
    border: '#FCD34D',
    color: '#92400E',
    solid: '#F59E0B',
  },
  3: {
    nivel: 3,
    corto: 'Autónomo',
    texto: '3 - Autónomo',
    bg: '#DCFCE7', // Verde
    border: '#86EFAC',
    color: '#166534',
    solid: '#10B981',
  },
  4: {
    nivel: 4,
    corto: 'Experto',
    texto: '4 - Experto',
    bg: '#DBEAFE', // Azul
    border: '#93C5FD',
    color: '#00488E',
    solid: '#00488E',
  },
};

export function obtenerConfigNivel(nivel) {
  return NIVELES_CONFIG[Number(nivel)] || NIVELES_CONFIG[0];
}

export function formatearCodigoER(codigo) {
  if (!codigo) return 'ER—';
  const limpio = String(codigo).trim().toUpperCase();
  return limpio.startsWith('ER') ? limpio : `ER${limpio}`;
}

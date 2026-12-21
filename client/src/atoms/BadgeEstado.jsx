export default function BadgeEstado({ estado }) {
  const clase =
    estado === 'ACTIVO' ? 'is-success is-light' : 'is-warning is-light';
  return <span className={`tag is-small ${clase}`}>{estado}</span>;
}

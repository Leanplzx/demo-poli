export default function LogoEurofarma({
  variante = 'negativo',
  conSlogan = true,
  width = 220,
}) {
  let archivo = 'Eurofarma Horizontal Blanco con slogan.png';

  if (variante === 'negativo') {
    archivo = conSlogan
      ? 'Eurofarma Horizontal Blanco con slogan.png'
      : 'Eurofarma Horizontal Blanco sin slogan.png';
  } else {
    archivo = conSlogan
      ? 'Eurofarma Horizontal Color con slogan.png'
      : 'Eurofarma Horizontal Color sin slogan.png';
  }

  return (
    <img
      src={`/${encodeURI(archivo)}`}
      alt="Eurofarma"
      style={{
        width: `${width}px`,
        minWidth: conSlogan ? '85px' : '57px', // Mínimo digital oficial (Pág. 9)
        height: 'auto',
        display: 'block',
        userSelect: 'none',
      }}
    />
  );
}

export default function TablaAudit({ logs, onRefrescar }) {
  return (
    <div className="box">
      <div
        className="is-flex is-justify-content-space-between is-align-items-center is-flex-wrap-wrap mb-2"
        style={{ gap: '0.5rem' }}
      >
        <h2 className="title is-5 mb-0">
          Audit Trail (registro inmutable de cambios)
        </h2>
        <button
          className="button is-small is-light no-print"
          onClick={onRefrescar}
        >
          Actualizar historial
        </button>
      </div>
      <div className="table-container">
        <table className="table is-fullwidth is-narrow is-striped is-size-7">
          <thead>
            <tr>
              <th>Fecha / Hora</th>
              <th>Usuario ER</th>
              <th>Rol</th>
              <th>Entidad / Registro</th>
              <th>Acción</th>
              <th>Anterior</th>
              <th>Nuevo</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td>{l.fecha_hora}</td>
                <td>
                  <strong>{l.usuario_er}</strong>
                </td>
                <td>
                  <span className="tag is-light">{l.rol}</span>
                </td>
                <td>{l.entidad}</td>
                <td>{l.accion}</td>
                <td>{l.anterior || '-'}</td>
                <td>
                  <strong>{l.nuevo || '-'}</strong>
                </td>
                <td>{l.detalle || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

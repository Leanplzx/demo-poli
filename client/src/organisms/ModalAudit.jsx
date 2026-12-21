import TablaAudit from './TablaAudit';

export default function ModalAudit({ isOpen, onClose, logs }) {
  if (!isOpen) return null;

  return (
    <div
      className="modal is-active"
      style={{ fontFamily: "'Public Sans', Arial, sans-serif" }}
    >
      <div className="modal-background" onClick={onClose}></div>

      <div
        className="modal-card"
        style={{
          width: '95%',
          maxWidth: '920px',
          borderRadius: '10px',
          overflow: 'hidden',
        }}
      >
        <header
          className="modal-card-head"
          style={{
            backgroundColor: '#00488E', // Pantone 2146 C - Azul Institucional
            borderBottom: '3px solid #FFF200', // Pantone Process Yellow C
          }}
        >
          <p
            className="modal-card-title has-text-white"
            style={{ fontSize: '1rem', fontWeight: 700 }}
          >
            Validación ASCAL · Trazabilidad de Cambios (Audit Trail)
          </p>
          <button
            type="button"
            className="delete"
            aria-label="close"
            onClick={onClose}
          ></button>
        </header>

        <section
          className="modal-card-body"
          style={{ backgroundColor: '#F8FAFC', padding: '1rem' }}
        >
          <TablaAudit logs={logs} />
        </section>

        <footer
          className="modal-card-foot is-justify-content-flex-end"
          style={{ backgroundColor: '#FFFFFF' }}
        >
          <button
            type="button"
            className="button is-small"
            onClick={onClose}
            style={{
              backgroundColor: '#00488E',
              color: '#FFFFFF',
              fontWeight: 700,
              borderRadius: '6px',
            }}
          >
            Cerrar
          </button>
        </footer>
      </div>
    </div>
  );
}

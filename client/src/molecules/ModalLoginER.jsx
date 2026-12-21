import React, { useState } from 'react';
import { formatearCodigoER } from '../atoms/nivelesConfig';

export default function ModalLoginER({ isOpen, onClose, onLoginSuccess }) {
  const [codigoER, setCodigoER] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!codigoER.trim()) {
      setError('Por favor, ingrese su Código ER.');
      return;
    }

    const normalizado = formatearCodigoER(codigoER);
    if (normalizado === 'ER1001' || normalizado === 'ER1002') {
      onLoginSuccess?.({
        id: normalizado === 'ER1001' ? 1 : 2,
        codigo_er: normalizado,
        nombre:
          normalizado === 'ER1001' ? 'Operador Demo 1' : 'Operador Demo 2',
        rol: normalizado === 'ER1001' ? 'SUPERVISOR' : 'CONSULTA',
        esDemo: true,
      });
      setCodigoER('');
      onClose?.();
      return;
    }

    setCargando(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codigo_er: codigoER.replace(/^er/i, '').trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || 'Código ER no encontrado.');
      } else {
        setCodigoER('');
        onLoginSuccess?.({
          ...data.usuario,
          codigo_er: formatearCodigoER(data?.usuario?.codigo_er),
        });
        onClose?.();
      }
    } catch (_err) {
      setError('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div
      className="modal is-active no-print"
      style={{ fontFamily: "'Public Sans', Arial, sans-serif" }}
    >
      <div className="modal-background" onClick={onClose}></div>
      <div
        className="modal-card"
        style={{
          maxWidth: '420px',
          borderRadius: '12px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden',
        }}
      >
        <header
          className="modal-card-head"
          style={{
            backgroundColor: '#00488E',
            borderBottom: '2px solid #FFF200',
          }}
        >
          <p
            className="modal-card-title has-text-white"
            style={{ fontSize: '1.05rem', fontWeight: 700 }}
          >
            Cambiar Usuario (Código ER)
          </p>
          <button
            type="button"
            className="delete"
            aria-label="close"
            onClick={onClose}
          ></button>
        </header>

        <form onSubmit={handleSubmit}>
          <section className="modal-card-body">
            <p
              className="mb-3"
              style={{ color: '#003A70', fontSize: '0.88rem' }}
            >
              Acceso individual: ingrese su <strong>Código ER</strong> para
              consultar o supervisar.
            </p>

            <div className="field">
              <label
                className="label is-small"
                style={{ color: '#00488E', fontWeight: 700 }}
              >
                Código ER
              </label>
              <div className="control">
                <input
                  className="input"
                  type="text"
                  placeholder="Ej. ER1001"
                  value={codigoER}
                  onChange={(e) => setCodigoER(e.target.value)}
                  autoFocus
                  style={{ borderColor: '#CBD5E1', borderRadius: '8px' }}
                />
              </div>
            </div>

            {error && (
              <div
                className="notification is-danger is-light py-2 px-3 mt-3"
                style={{ fontSize: '0.85rem' }}
              >
                {error}
              </div>
            )}
          </section>

          <footer
            className="modal-card-foot is-justify-content-flex-end"
            style={{ backgroundColor: '#F8FAFC' }}
          >
            <button
              type="button"
              className="button is-small"
              onClick={onClose}
              disabled={cargando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`button is-small ${cargando ? 'is-loading' : ''}`}
              style={{
                backgroundColor: '#00488E',
                color: '#FFFFFF',
                fontWeight: 700,
                border: 'none',
              }}
            >
              Ingresar
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}

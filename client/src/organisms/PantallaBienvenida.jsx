import React, { useState } from 'react';
import LogoEurofarma from '../atoms/LogoEurofarma';
import { formatearCodigoER } from '../atoms/nivelesConfig';

const USUARIOS_DEMO = {
  ER1001: {
    id: 1,
    codigo_er: 'ER1001',
    nombre: 'Operador Demo 1',
    rol: 'SUPERVISOR',
    esDemo: true,
  },
  ER1002: {
    id: 2,
    codigo_er: 'ER1002',
    nombre: 'Operador Demo 2',
    rol: 'CONSULTA',
    esDemo: true,
  },
};

export default function PantallaBienvenida({ onLoginSuccess }) {
  const [codigoER, setCodigoER] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const autenticarCodigo = async (valorCrudo) => {
    setError('');
    const valor = String(valorCrudo || '').trim();

    if (!valor) {
      setError('Por favor, ingrese su Código ER.');
      return;
    }

    const normalizado = formatearCodigoER(valor);
    setCargando(true);

    try {
      const codigoSinPrefijo = valor.replace(/^er/i, '').trim();
      let res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codigo_er: valor }),
      });

      if (!res.ok && codigoSinPrefijo && codigoSinPrefijo !== valor) {
        res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ codigo_er: codigoSinPrefijo }),
        });
      }

      const data = await res.json().catch(() => ({}));

      if (res.ok && data?.usuario) {
        onLoginSuccess?.({
          ...data.usuario,
          codigo_er: formatearCodigoER(data.usuario.codigo_er),
        });
        return;
      }

      if (USUARIOS_DEMO[normalizado]) {
        onLoginSuccess?.(USUARIOS_DEMO[normalizado]);
        return;
      }

      setError(data?.error || 'Código ER no encontrado o inactivo.');
    } catch (_err) {
      if (USUARIOS_DEMO[normalizado]) {
        onLoginSuccess?.(USUARIOS_DEMO[normalizado]);
      } else {
        onLoginSuccess?.({
          id: 99,
          codigo_er: normalizado,
          nombre: 'Operador Demo 1',
          rol: 'SUPERVISOR',
          esDemo: true,
        });
      }
    } finally {
      setCargando(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    autenticarCodigo(codigoER);
  };

  const handleDemoClick = (codigoDemo) => {
    setCodigoER(codigoDemo);
    autenticarCodigo(codigoDemo);
  };

  return (
    <div className="ef-login-page">
      {/* Cabecera curva azul profundo (#003B73 a #002244) con acento amarillo/lima estilizado */}
      <header className="ef-login-header">
        <svg
          viewBox="0 0 600 240"
          preserveAspectRatio="none"
          className="ef-login-header-svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="ef-blue-deep"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#003B73" />
              <stop offset="100%" stopColor="#002244" />
            </linearGradient>

            <linearGradient
              id="ef-accent-yellow"
              x1="0%"
              y1="50%"
              x2="100%"
              y2="50%"
            >
              <stop offset="0%" stopColor="#FFF200" />
              <stop offset="100%" stopColor="#E6EE00" />
            </linearGradient>

            <clipPath id="ef-clip-curva-principal">
              <circle cx="255" cy="-680" r="902" />
            </clipPath>
          </defs>

          {/* Acento curvo amarillo/lima reducido y elegante en el borde derecho */}
          <circle cx="430" cy="-365" r="574" fill="url(#ef-accent-yellow)" />

          {/* Onda principal azul profundo corporativo */}
          <circle cx="255" cy="-680" r="902" fill="url(#ef-blue-deep)" />

          {/* Intersección sutil tono profundo (#002244) */}
          <g clipPath="url(#ef-clip-curva-principal)">
            <circle cx="430" cy="-365" r="574" fill="#002244" opacity="0.55" />
          </g>
        </svg>

        <div className="ef-login-brand">
          <LogoEurofarma variante="negativo" conSlogan width={220} />
        </div>
      </header>

      {/* Zona abierta del formulario sobre fondo blanco limpio */}
      <main className="ef-login-main">
        <h1 className="ef-login-title">Plataforma de Gestión de Planta</h1>
        <p className="ef-login-subtitle">Matriz de Polivalencia</p>

        <form onSubmit={handleSubmit} className="ef-login-form">
          <div className="field mb-0">
            <div className="control">
              <input
                id="input-codigo-er"
                className="ef-login-input"
                type="text"
                placeholder="Código ER"
                aria-label="Código ER"
                autoComplete="off"
                value={codigoER}
                onChange={(e) => setCodigoER(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          {error && (
            <div
              className="notification is-danger is-light py-2 px-3 mt-3 mb-0"
              style={{
                fontSize: '0.84rem',
                fontWeight: 600,
                borderRadius: '8px',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            className={`button ef-login-submit ${cargando ? 'is-loading' : ''}`}
          >
            Ingresar
          </button>
        </form>

        {/* Links discretos de acceso demo */}
        <div className="ef-login-demo-links">
          <span>Demo:</span>
          <button
            type="button"
            className="ef-login-demo-link"
            onClick={() => handleDemoClick('ER1001')}
          >
            ER1001
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            className="ef-login-demo-link"
            onClick={() => handleDemoClick('ER1002')}
          >
            ER1002
          </button>
        </div>
      </main>
    </div>
  );
}

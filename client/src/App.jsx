import React, { useState } from 'react';
import './eurofarma-theme.css';
import PantallaBienvenida from './organisms/PantallaBienvenida';
import DashboardMatriz from './pages/DashboardMatriz';

export default function App() {
  const [usuario, setUsuario] = useState(null);

  if (!usuario) {
    return (
      <PantallaBienvenida
        onLoginSuccess={(usuarioAutenticado) => setUsuario(usuarioAutenticado)}
      />
    );
  }

  return (
    <DashboardMatriz
      usuario={usuario}
      onCambiarUsuario={(nuevoUsuario) => setUsuario(nuevoUsuario)}
      onCerrarSesion={() => setUsuario(null)}
    />
  );
}

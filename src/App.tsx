import { Routes, Route, Navigate } from 'react-router-dom';
import { CartaOnlinePage } from './pages/CartaOnlinePage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<CartaOnlinePage />} />
      <Route path="/carta" element={<CartaOnlinePage />} />
      <Route path="/pedido" element={<CartaOnlinePage />} />
      <Route
        path="/libro-reclamaciones"
        element={<CartaOnlinePage initialLegalTopic="libro-reclamaciones" />}
      />
      <Route
        path="/politica-de-privacidad"
        element={<CartaOnlinePage initialLegalTopic="privacidad-web" />}
      />
      <Route
        path="/derechos-arco"
        element={<CartaOnlinePage initialLegalTopic="derechos-arco" />}
      />
      <Route
        path="/privacidad-redes"
        element={<CartaOnlinePage initialLegalTopic="privacidad-redes" />}
      />
      <Route
        path="/videovigilancia"
        element={<CartaOnlinePage initialLegalTopic="videovigilancia" />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

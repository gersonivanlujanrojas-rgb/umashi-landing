import { Routes, Route } from 'react-router-dom';
import { CartaOnlinePage } from './pages/CartaOnlinePage';
import { NotFoundPage } from './pages/NotFoundPage';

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
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;

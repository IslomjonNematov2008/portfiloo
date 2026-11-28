import { useCallback, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LoadingScreen } from './components/LoadingScreen';
import { CustomCursor } from './components/CustomCursor';
import { ToastContainer, ToastMessage } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  const [engineReady, setEngineReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const handleNotify = useCallback(
    (title: string, detail?: string, tone: 'cyan' | 'emerald' | 'amber' = 'cyan') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    [],
  );

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleEngineReady = useCallback(() => {
    setEngineReady(true);
  }, []);

  return (
    <BrowserRouter>
      {!loaderDone && (
        <LoadingScreen
          engineReady={engineReady}
          onComplete={() => setLoaderDone(true)}
        />
      )}

      <CustomCursor />
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              onEngineReady={handleEngineReady}
              onNotify={handleNotify}
            />
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

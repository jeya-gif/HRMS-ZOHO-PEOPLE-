import { Toaster } from 'react-hot-toast';
import { AppRouter } from './router/AppRouter';
import { useAuthBootstrap } from './hooks/useAuth';

function App() {
  useAuthBootstrap();
  return (
    <>
      <AppRouter />
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
    </>
  );
}

export default App;

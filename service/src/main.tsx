import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import 'lenis/dist/lenis.css';
import './styles/Global.css';

import { initLanguage } from './i18n';

import App from './App';

const queryClient = new QueryClient();

// Keep offline errors visible (Home)
queryClient.setQueryDefaults(['catalog'], {
  networkMode: 'always',
  refetchOnReconnect: true,
  retry: false,
});

void initLanguage().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>,
  );
});

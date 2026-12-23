import { useLayoutEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { ReactLenis } from 'lenis/react';

import AuthProvider from './context/AuthProvider';
import MainLayout from './layouts/MainLayout';
import RequireAuth from './layouts/RequireAuth';
import Home from './pages/Home/Home';
import { REGION_UNAVAILABLE } from './api/availability';
import ErrorScreen from './pages/ErrorScreen/ErrorScreen';
import { OAuthCallback, Profile, Terms, TestPage } from './pages/lazy';

// для тач устройств
const SMOOTH_SCROLL = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function App() {
  const [blocked, setBlocked] = useState(false);
  useLayoutEffect(() => {
    const block = () => setBlocked(true);
    window.addEventListener(REGION_UNAVAILABLE, block);
    return () => window.removeEventListener(REGION_UNAVAILABLE, block);
  }, []);

  return (
    <BrowserRouter>
      {blocked ? (
        <ErrorScreen kind="451" />
      ) : (
        <AuthProvider>
          {SMOOTH_SCROLL && <ReactLenis root options={{ lerp: 0.07 }} />}
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="reset-password" element={<Home />} />
              <Route path="oauth/callback" element={<OAuthCallback />} />
              <Route path="terms" element={<Terms />} />
              <Route path="tests/:id" element={<TestPage />} />
              <Route element={<RequireAuth />}>
                <Route path="profile" element={<Profile />} />
              </Route>
            </Route>
            <Route path="451" element={<ErrorScreen kind="451" />} />
            <Route
              path="offline"
              element={<ErrorScreen kind="OFF" onRetry={() => window.location.assign('/')} />}
            />
            <Route path="*" element={<ErrorScreen kind="404" />} />
          </Routes>
        </AuthProvider>
      )}
    </BrowserRouter>
  );
}

export default App;

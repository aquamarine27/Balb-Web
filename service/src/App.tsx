import { Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import { ReactLenis } from 'lenis/react'

import AuthProvider from './context/AuthProvider'
import MainLayout from './layouts/MainLayout'
import RequireAuth from './layouts/RequireAuth'
import Home from './pages/Home/Home'
import { NotFound, Profile, Terms, TestPage } from './pages/lazy'

// для тач устройств
const SMOOTH_SCROLL = window.matchMedia('(hover: hover) and (pointer: fine)').matches

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {SMOOTH_SCROLL && <ReactLenis root options={{ lerp: 0.07 }} />}
        <Suspense>
          <Routes>
            <Route element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route element={<RequireAuth />}>
                <Route path="profile" element={<Profile />} />
              </Route>
              <Route path="terms" element={<Terms />} />
              <Route path="404" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route element={<MainLayout footer={false} />}>
              <Route path="tests/:id" element={<TestPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App

import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Routes, Route } from 'react-router'
import { ReactLenis } from 'lenis/react'

import AuthProvider from './context/AuthProvider'
import MainLayout from './layouts/MainLayout'
import RequireAuth from './layouts/RequireAuth'
import Home from './pages/Home/Home'


const Profile = lazy(() => import('./pages/Profile/Profile'))
const TestPage = lazy(() => import('./pages/TestPage/TestPage'))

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
              <Route path="*" element={<Navigate to="/" replace />} />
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

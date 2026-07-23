import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { StaffOnly } from './components/StaffOnly'
import { RoleProvider } from './context/RoleContext'
import { HomePage } from './pages/HomePage'
import { ReturnReviewPage } from './pages/ReturnReviewPage'
import { StatusPage } from './pages/StatusPage'
import { CollaborationPage } from './pages/CollaborationPage'
import { LibraryPage } from './pages/LibraryPage'
import { AffordancesPage } from './pages/AffordancesPage'
import { GuidePage } from './pages/GuidePage'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RoleProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="guide" element={<GuidePage />} />
            <Route path="status" element={<StatusPage />} />
            <Route
              path="library"
              element={
                <StaffOnly>
                  <LibraryPage />
                </StaffOnly>
              }
            />
            <Route
              path="labels"
              element={
                <StaffOnly>
                  <AffordancesPage />
                </StaffOnly>
              }
            />
            <Route path="affordances" element={<Navigate to="/labels" replace />} />
            <Route
              path="returns/:returnId"
              element={
                <StaffOnly>
                  <ReturnReviewPage />
                </StaffOnly>
              }
            />
            <Route path="returns/:returnId/messages" element={<CollaborationPage />} />
            <Route path="*" element={<Navigate to="/guide" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </RoleProvider>
  </StrictMode>,
)

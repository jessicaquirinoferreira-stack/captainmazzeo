import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { PortalProvider } from './context/PortalContext.tsx';
import { Header } from './components/Header.tsx';
import { EditorialSubBar } from './components/EditorialSubBar.tsx';
import { SearchOverlay } from './components/SearchOverlay.tsx';
import { Footer } from './components/Footer.tsx';
import { FloatingSocialButtons } from './components/FloatingSocialButtons.tsx';
import { VirtualAssistant } from './components/VirtualAssistant.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { CategoryPage } from './pages/CategoryPage.tsx';
import { ArticlePage } from './pages/ArticlePage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';

export default function App() {
  return (
    <ErrorBoundary>
      <PortalProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#0E0E0E] dark:bg-[#0B0C0E] dark:text-[#F3F2EE] transition-colors duration-200">
            <Header />
            <main className="flex-1 pb-6 sm:pb-0">
              <EditorialSubBar />
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/categoria/:slug" element={<CategoryPage />} />
                <Route path="/artigo/:slug" element={<ArticlePage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <SearchOverlay />
            <FloatingSocialButtons />
            <VirtualAssistant />
          </div>
        </BrowserRouter>
      </PortalProvider>
    </ErrorBoundary>
  );
}

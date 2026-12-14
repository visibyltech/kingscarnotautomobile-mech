import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppProvider } from './context/AppContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ContactPage } from './pages/ContactPage';
import { CustomerPortalPage } from './pages/CustomerPortalPage';
import { DiagnosticsPage } from './pages/DiagnosticsPage';
import { FaqPage } from './pages/FaqPage';
import { HomePage } from './pages/HomePage';
import { MediaCentrePage } from './pages/MediaCentrePage';
import { MercedesKeysPage } from './pages/MercedesKeysPage';
import { NewsPage } from './pages/NewsPage';
import { ServicesPage } from './pages/ServicesPage';
import { SparePartsPage } from './pages/SparePartsPage';
import { SpecialOffersPage } from './pages/SpecialOffersPage';
import { SubscriptionsPage } from './pages/SubscriptionsPage';
import { TechnicalResourcesPage } from './pages/TechnicalResourcesPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/spare-parts" element={<SparePartsPage />} />
                <Route path="/mercedes-keys" element={<MercedesKeysPage />} />
                <Route path="/diagnostics" element={<DiagnosticsPage />} />
                <Route path="/technical-resources" element={<TechnicalResourcesPage />} />
                <Route path="/news" element={<NewsPage />} />
                <Route path="/media-centre" element={<MediaCentrePage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/special-offers" element={<SpecialOffersPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/subscriptions" element={<SubscriptionsPage />} />
                <Route path="/portal" element={<CustomerPortalPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}

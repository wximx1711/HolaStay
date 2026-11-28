import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { DemoBanner } from './components/common/DemoBanner';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { Toast } from './components/common/Toast';
import { HolaCompareBar } from './components/comparison/HolaCompareBar';

import { HomePage } from './pages/HomePage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { RoomDetailPage } from './pages/RoomDetailPage';
import { ComparePage } from './pages/ComparePage';
import { AdminPage } from './pages/AdminPage';
import { MovingServicePage } from './pages/MovingServicePage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-warm-cream text-dark-espresso antialiased selection:bg-warm-orange selection:text-white">
          {/* Top Demo Banner & Role Switcher */}
          <DemoBanner />

          {/* Sticky Header Navigation */}
          <Navbar />

          {/* Main Content View */}
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/rooms" element={<DiscoveryPage />} />
              <Route path="/rooms/:id" element={<RoomDetailPage />} />
              <Route path="/room/:id" element={<RoomDetailPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/moving-service" element={<MovingServicePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Persistent Floating Comparison Bar */}
          <HolaCompareBar />

          {/* Global Notification Toast */}
          <Toast />

          {/* Comprehensive Footer */}
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;

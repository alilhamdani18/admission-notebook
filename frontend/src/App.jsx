import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';

import Sidebar from './layouts/Sidebar';
import Header from './layouts/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DoctorsSchedule from './pages/DoctorsSchedules';
import DiagnoseCode from './pages/DiagnoseCodes';
import PriceRoom from './pages/PriceListRoom';
import PersonalNotes from './pages/PersonalNotes';
// import Settings from './pages/Settings';

function ProtectedLayout() {
  const { session, loading } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#FAFAFA] text-sm text-zinc-500">
        Memuat aplikasi...
      </div>
    );
  }

  // Jika belum login, paksa redirect ke halaman /login
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-[#FAFAFA] text-zinc-900 antialiased selection:bg-zinc-900 selection:text-white">
      {/* Sidebar Navigasi */}
      <Sidebar
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      {/* Area Konten Utama */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onOpenMobileMenu={() => setIsMobileOpen(true)} />

        <main className="flex-1 overflow-y-auto px-4 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rute Publik */}
          <Route path="/login" element={<Login />} />

          {/* Rute Terproteksi (Wajib Login) */}
          <Route element={<ProtectedLayout />}>
            <Route path="/" element={<Dashboard title="Dashboard" />} />
            <Route path="/doctors-schedules" element={<DoctorsSchedule />} />
            <Route path="/diagnose-codes" element={<DiagnoseCode />} />
            <Route path="/price-room" element={<PriceRoom />} />
            <Route path="/personal-notes" element={<PersonalNotes />} />
            {/* <Route path="/settings" element={<Settings />} /> */}
          </Route>

          {/* Fallback jika URL tidak ditemukan */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
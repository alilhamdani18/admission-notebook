import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import Sidebar from './layouts/Sidebar';
import Header from './layouts/Header';
import Dashboard from './pages/Dashboard';
import DoctorsSchedule from './pages/DoctorsSchedules';
import DiagnoseCode from './pages/DiagnoseCodes';
import PriceRoom from './pages/PriceListRoom';
import PersonalNotes from './pages/PersonalNotes';
import Settings from './pages/Settings';

export default function App() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <BrowserRouter>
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
            <Routes>
              <Route path="/" element={<Dashboard title="Dashboard" />} />
              <Route path="/doctors-schedules" element={<DoctorsSchedule />} />
              <Route path="/diagnose-codes" element={<DiagnoseCode />} />
              <Route path="/price-room" element={<PriceRoom />} />
              <Route path="/personal-notes" element={<PersonalNotes />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardPage from './pages/DashboardPage';
import WilayahPage from './pages/WilayahPage';
import BlokPage from './pages/BlokPage';
import SimulasiPage from './pages/SimulasiPage';
import RiwayatPage from './pages/RiwayatPage';
import AnalisisPage from './pages/AnalisisPage';
import PengaturanPage from './pages/PengaturanPage';
import { useSimStore } from './store/simStore';

export default function App() {
  const { activeMenu } = useSimStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderPage = () => {
    switch (activeMenu) {
      case 'dashboard':   return <DashboardPage />;
      case 'wilayah':     return <WilayahPage />;
      case 'blok':        return <BlokPage />;
      case 'simulasi':    return <SimulasiPage />;
      case 'riwayat':     return <RiwayatPage />;
      case 'analisis':    return <AnalisisPage />;
      case 'pengaturan':  return <PengaturanPage />;
      default:            return <DashboardPage />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontSize: '13px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          },
          success: { iconTheme: { primary: '#06b6d4', secondary: '#fff' } },
        }}
      />
    </div>
  );
}

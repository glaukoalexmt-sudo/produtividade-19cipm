import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  ListChecks, 
  Zap, 
  History, 
  Trophy, 
  FileText, 
  Database,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: string;
  setView: (view: string) => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'policiais', label: 'Policiais', icon: Users },
  { id: 'itens', label: 'Itens de Produtividade', icon: ListChecks },
  { id: 'lancamento', label: 'Lançamento Rápido', icon: Zap },
  { id: 'historico', label: 'Histórico', icon: History },
  { id: 'ranking', label: 'Ranking Mensal', icon: Trophy },
  { id: 'relatorios', label: 'Relatórios', icon: FileText },
  { id: 'backup', label: 'Backup', icon: Database },
];

export default function Layout({ children, currentView, setView }: LayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleNav = (id: string) => {
    setView(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col md:flex-row font-sans text-[#141414]">
      {/* Mobile Header */}
      <header className="md:hidden bg-[#141414] text-white p-4 flex items-center justify-between sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-2">
          <div className="bg-white p-1 rounded">
            <img src="https://picsum.photos/seed/police/32/32" alt="Logo" className="w-6 h-6 object-contain" referrerPolicy="no-referrer" />
          </div>
          <span className="font-bold text-sm tracking-tight">19ª CIPM - QUERÊNCIA</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-1">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-72 bg-[#141414] text-white h-screen sticky top-0 shadow-xl border-r border-[#141414]">
        <div className="p-8 border-b border-white/10 flex items-center gap-4">
          <div className="bg-white p-2 rounded-lg shadow-inner">
            <img src="https://picsum.photos/seed/police/64/64" alt="Logo" className="w-10 h-10 object-contain" referrerPolicy="no-referrer" />
          </div>
          <div>
            <h1 className="font-black text-xl leading-none tracking-tighter">CIPM</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-50 font-bold mt-1">19ª Unidade - Querência</p>
          </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'bg-white text-[#141414] font-bold shadow-lg shadow-black/20' 
                    : 'hover:bg-white/5 text-white/70 hover:text-white'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-[#141414]' : 'text-white/40 group-hover:text-white'} />
                <span className="text-sm">{item.label}</span>
                {isActive && <ChevronRight size={16} className="ml-auto opacity-50" />}
              </button>
            );
          })}
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="bg-white/5 rounded-xl p-4 border border-white/5">
            <p className="text-[10px] uppercase tracking-widest opacity-40 font-bold mb-1">Sistema de Produtividade</p>
            <p className="text-xs font-medium opacity-80">v1.0.0 - Local Mode</p>
          </div>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed inset-0 z-40 bg-[#141414] text-white flex flex-col pt-20"
          >
            <nav className="flex-1 px-6 py-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl text-lg ${
                      isActive ? 'bg-white text-[#141414] font-bold' : 'text-white/70'
                    }`}
                  >
                    <Icon size={24} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Desktop Header (Breadcrumb/Title) */}
        <header className="hidden md:flex bg-white border-b border-gray-200 px-8 py-4 items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight capitalize">
              {menuItems.find(m => m.id === currentView)?.label}
            </h2>
            <div className="h-4 w-[1px] bg-gray-300 mx-2"></div>
            <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
              19ª CIPM / Administrativo
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-xs font-bold text-gray-900">Operador Local</p>
              <p className="text-[10px] text-gray-500 uppercase tracking-tighter">Acesso Administrativo</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
              <Users size={20} className="text-gray-400" />
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#F8F9FA]">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="max-w-7xl mx-auto"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}

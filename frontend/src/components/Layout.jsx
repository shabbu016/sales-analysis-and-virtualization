import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, LayoutDashboard, BarChart3, Layers, Database, Menu, X, Bell, User, LogOut, ChevronLeft } from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, active, onClick, collapsed }) => (
  <motion.div
    whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group ${
      active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'text-slate-400 hover:text-slate-100'
    }`}
  >
    <Icon size={22} className={active ? 'text-white' : 'group-hover:text-indigo-400'} />
    {!collapsed && <span className="font-semibold tracking-tight">{label}</span>}
  </motion.div>
);

export default function Layout({ children, currentView, setView }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'AI Analytics', icon: BarChart3 },
    { id: 'inventory', label: 'Logistics', icon: Layers },
    { id: 'raw', label: 'SQL Logs', icon: Database },
  ];

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 flex font-sans">
      {/* Sidebar - Desktop */}
      <aside className={`hidden lg:flex flex-col bg-[#0b0f1a] border-r border-slate-800/50 transition-all duration-300 sticky top-0 h-screen ${collapsed ? 'w-20' : 'w-72'}`}>
        <div className="p-6 mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-indigo-500/20 shadow-lg">
              <Zap size={20} fill="white" className="text-white" />
            </div>
            {!collapsed && <span className="text-xl font-black tracking-tighter text-white uppercase italic">Oracle.AI</span>}
          </div>
          <button onClick={() => setCollapsed(!collapsed)} className="text-slate-500 hover:text-white transition-colors">
            <ChevronLeft size={20} className={collapsed ? 'rotate-180' : ''} />
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {menuItems.map((item) => (
            <SidebarItem 
              key={item.id} 
              {...item} 
              active={currentView === item.id} 
              onClick={() => setView(item.id)} 
              collapsed={collapsed}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/50">
          <SidebarItem icon={LogOut} label="Logout" collapsed={collapsed} />
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-20 bg-[#020617]/80 backdrop-blur-md border-b border-slate-800/50 flex items-center justify-between px-8 sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenu(true)} className="lg:hidden text-slate-400"><Menu /></button>
            <h2 className="text-lg font-bold text-white tracking-tight uppercase">{currentView} Control</h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative group cursor-pointer">
              <Bell size={20} className="text-slate-400 group-hover:text-indigo-400 transition-colors" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#020617]"></span>
            </div>
            <div className="flex items-center gap-3 pl-6 border-l border-slate-800">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white leading-none">Shabbu</p>
                <p className="text-[10px] font-medium text-indigo-400 uppercase tracking-widest mt-1">Super Admin</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg">S</div>
            </div>
          </div>
        </header>

        <main className="p-8 max-w-[1600px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
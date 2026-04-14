import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { DollarSign, ShoppingBag, TrendingUp, Activity, Download, AlertCircle, Zap, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import Layout from './components/Layout';
import { Card, KpiCard } from './components/Components';
import { api } from './services/api';

export default function App() {
  const [view, setView] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [data, setData] = useState({
    stats: { totalSales: 0, totalOrders: 0 },
    trends: [],
    regions: [],
    sales: [],
    forecast: { nextMonthForecast: 0, confidenceScore: '0%' },
    anomalies: []
  });

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, t, r, f, reg, a] = await Promise.all([
        api.getStats(),
        api.getTrends(),
        api.getRecentSales(),
        api.getForecast(),
        api.getRegionSales(),
        api.getAnomalies()
      ]);
      setData({
        stats: s.data,
        trends: t.data,
        sales: r.data,
        forecast: f.data,
        regions: reg.data,
        anomalies: a.data
      });
    } catch (e) {
      console.error("Sync Error:", e);
      setError("Failed to synchronize with Oracle backend. Ensure the server is online.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAllData(); }, []);

  return (
    <Layout currentView={view} setView={setView}>
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-40">
             <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
             <p className="text-indigo-400 font-bold animate-pulse tracking-widest text-sm uppercase">ORACLE AI SYNCING...</p>
          </motion.div>
        ) : error ? (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-40 text-center">
            <AlertCircle size={64} className="text-rose-500 mb-6 mx-auto" />
            <h2 className="text-2xl font-black text-white mb-2">Connection Fatal Error</h2>
            <p className="text-slate-400 max-w-md mx-auto">{error}</p>
            <button onClick={loadAllData} className="mt-8 bg-white/10 hover:bg-white/20 px-6 py-2 rounded-xl text-white font-bold transition-all">Retry Connection</button>
          </motion.div>
        ) : (
          <motion.div key={view} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
            {view === 'overview' && <OverviewTab data={data} />}
            {view === 'analytics' && <AnalyticsTab forecast={data.forecast} />}
            {view === 'inventory' && <LogisticsTab regionData={data.regions} anomalies={data.anomalies} />}
            {view === 'raw' && <SqlLogsTab initialSales={data.sales} />}
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}

// --- SUB-VIEWS ---

const OverviewTab = ({ data }) => (
  <div className="space-y-8">
    <div className="flex justify-between items-center bg-[#0b0f1a] border border-slate-800/50 p-4 rounded-2xl">
      <h2 className="text-xl font-bold text-white">Live Operations</h2>
      <div className="flex gap-2">
        <button className="px-4 py-2 bg-indigo-600 rounded-xl text-xs font-bold text-white shadow-lg shadow-indigo-500/20">30 Days</button>
        <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-300 transition-colors">7 Days</button>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      <KpiCard label="Total Revenue" value={`₹${data.stats.totalSales.toLocaleString('en-IN')}`} icon={DollarSign} trend="12.5" colorClass="text-indigo-500 bg-indigo-500" />
      <KpiCard label="AI Forecast" value={`₹${data.forecast.nextMonthForecast.toLocaleString('en-IN')}`} icon={TrendingUp} trend="8.2" colorClass="text-emerald-500 bg-emerald-500" />
      <KpiCard label="Total Orders" value={data.stats.totalOrders} icon={ShoppingBag} trend="-2.4" colorClass="text-amber-500 bg-amber-500" />
      <KpiCard label="Avg Ticket" value={`₹${(data.stats.totalSales / (data.stats.totalOrders || 1)).toFixed(0)}`} icon={Activity} trend="4.1" colorClass="text-rose-500 bg-rose-500" />
    </div>
    <Card className="p-8">
      <h3 className="text-xl font-bold text-white mb-8">Revenue Stream Analysis (Linear Progression)</h3>
      <div className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.trends}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => `₹${val/1000}k`} />
            <Tooltip contentStyle={{ backgroundColor: '#0b0f1a', border: '1px solid #334155', borderRadius: '12px' }} itemStyle={{ color: '#fff', fontWeight: 'bold' }} />
            <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={4} fill="url(#colorSales)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  </div>
);

const AnalyticsTab = ({ forecast }) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
    <Card className="lg:col-span-2 py-16 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-900/30 to-[#020617] border-indigo-500/30 shadow-[0_0_50px_rgba(99,102,241,0.1)] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent pointer-events-none" />
      <div className="bg-indigo-500/20 p-5 rounded-full mb-6 relative hover:scale-110 transition-transform">
        <Zap size={48} className="text-indigo-400 drop-shadow-[0_0_15px_rgba(129,140,248,0.5)]" />
      </div>
      <p className="text-slate-400 font-black uppercase tracking-[0.3em] text-sm mb-3 text-center">Linear Forecast Mode</p>
      <h1 className="text-7xl lg:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 tracking-tighter italic text-center drop-shadow-lg">
        ₹{forecast.nextMonthForecast.toLocaleString('en-IN')}
      </h1>
      <div className="mt-10 flex items-center gap-3 text-emerald-400 bg-emerald-500/10 px-8 py-3 rounded-2xl font-bold border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
        <TrendingUp size={20} /> High Growth Potential
      </div>
    </Card>
    <Card className="flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
      <h3 className="text-slate-500 font-bold text-xs uppercase tracking-widest mb-6 mt-4">Predictive Confidence</h3>
      <div className="text-7xl font-black text-white mb-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">{forecast.confidenceScore}</div>
      <p className="text-slate-500 text-sm px-6 mt-4 font-medium leading-relaxed italic bg-slate-800/30 p-4 rounded-xl">Analysis powered by scikit-learn LinearRegression model running internally.</p>
    </Card>
  </div>
);

const LogisticsTab = ({ regionData, anomalies }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <Card>
      <h3 className="font-bold text-white mb-8">Regional Market Distribution</h3>
      <div className="h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={regionData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="region" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(val) => `₹${val/1000}k`} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#0b0f1a', border: '1px solid #334155', borderRadius: '12px' }} />
            <Bar dataKey="sales" fill="#6366f1" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
    <Card className="border-rose-500/30 bg-gradient-to-br from-[#0b0f1a] to-rose-900/10 shadow-[0_0_30px_rgba(244,63,94,0.05)]">
      <h3 className="font-bold text-rose-400 flex items-center gap-2 mb-6 text-lg">
        <AlertCircle size={22} className="animate-pulse" /> Outlier Detection
      </h3>
      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {anomalies.length > 0 ? anomalies.map((a, i) => (
          <div key={i} className="flex justify-between items-center p-5 bg-slate-900/60 rounded-2xl border border-rose-500/20 hover:border-rose-500/50 transition-colors group">
            <div>
              <p className="text-white font-bold text-base group-hover:text-rose-200 transition-colors">{a.customer}</p>
              <p className="text-[11px] text-slate-500 uppercase font-black tracking-widest mt-1">ID: {a.id}</p>
            </div>
            <div className="text-right">
              <p className="text-rose-400 font-black text-lg">₹{a.amount.toLocaleString()}</p>
              <p className="text-[10px] text-rose-500 font-bold uppercase tracking-wider bg-rose-500/10 px-2 py-0.5 rounded-md inline-block mt-1">Spike > 3x Avg</p>
            </div>
          </div>
        )) : <p className="text-slate-500 text-sm italic p-4 bg-slate-800/30 rounded-xl">No statistical anomalies found.</p>}
      </div>
    </Card>
  </div>
);

const SqlLogsTab = ({ initialSales }) => {
  const [sales, setSales] = useState(initialSales);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 5;

  const fetchSales = async (searchTerm) => {
    setLoading(true);
    try {
      const res = await api.getRecentSales(searchTerm);
      setSales(res.data);
      setPage(1);
    } catch(e) { console.error(e); }
    setLoading(false);
  };

  // Debounced search logic could be used here, but we will trigger on enter or button click
  const handleSearch = (e) => {
    e.preventDefault();
    fetchSales(search);
  };

  const paginatedSales = useMemo(() => {
    const start = (page - 1) * limit;
    return sales.slice(start, start + limit);
  }, [sales, page]);

  const totalPages = Math.ceil(sales.length / limit) || 1;

  return (
    <Card className="overflow-hidden p-0 border-slate-800/50 flex flex-col min-h-[500px]">
      <div className="p-6 border-b border-slate-800/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/30">
        <h3 className="font-bold text-white text-lg">Transactional Logs</h3>
        
        <div className="flex w-full md:w-auto items-center gap-4">
            <form onSubmit={handleSearch} className="relative flex-1 md:w-64">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                    type="text" 
                    placeholder="Search orders..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-[#020617] border border-slate-700 text-sm text-slate-200 rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:border-indigo-500 transition-colors"
                />
            </form>
            <button className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700 px-4 py-2 rounded-xl text-sm font-bold border border-slate-700 transition-all text-slate-300">
                <Download size={16} /> Export
            </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-x-auto">
      {loading ? (
          <div className="flex justify-center items-center h-full min-h-[300px]">
              <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
      ) : (
          <table className="w-full border-collapse">
            <thead>
                <tr className="text-left text-slate-500 text-[11px] uppercase tracking-[0.15em] bg-[#020617]/50 border-b border-slate-800/50">
                <th className="px-8 py-5 font-black whitespace-nowrap">Order ID</th>
                <th className="px-8 py-5 font-black whitespace-nowrap">Customer</th>
                <th className="px-8 py-5 font-black whitespace-nowrap">Category</th>
                <th className="px-8 py-5 font-black whitespace-nowrap">Amount</th>
                <th className="px-8 py-5 font-black whitespace-nowrap">Date</th>
                <th className="px-8 py-5 font-black whitespace-nowrap text-right">Status</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
                <AnimatePresence>
                {paginatedSales.map((s, i) => (
                <motion.tr 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={s.id + i} 
                    className="hover:bg-slate-800/30 transition-colors group"
                >
                    <td className="px-8 py-5 text-indigo-400 font-mono text-sm font-bold">#{s.id}</td>
                    <td className="px-8 py-5 font-bold text-white pr-10">{s.customer}</td>
                    <td className="px-8 py-5 text-slate-400 font-medium text-xs uppercase tracking-wider">{s.category}</td>
                    <td className="px-8 py-5 text-slate-200 font-bold whitespace-nowrap">₹{s.amount.toLocaleString()}</td>
                    <td className="px-8 py-5 text-slate-500 font-mono text-xs">{s.date}</td>
                    <td className="px-8 py-5 text-right flex justify-end">
                    <span className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full w-fit border border-emerald-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_#34d399]" />
                        Success
                    </span>
                    </td>
                </motion.tr>
                ))}
                </AnimatePresence>
                {paginatedSales.length === 0 && (
                    <tr>
                        <td colSpan="6" className="px-8 py-10 text-center text-slate-500 italic">No exact logs matching your query.</td>
                    </tr>
                )}
            </tbody>
        </table>
      )}
      </div>

      <div className="p-4 border-t border-slate-800/50 flex justify-between items-center bg-[#020617]/50">
          <p className="text-xs text-slate-500 font-bold tracking-widest uppercase">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
              <button 
                  disabled={page === 1} 
                  onClick={() => setPage(p => p - 1)}
                  className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-50 transition-colors"
                >
                  <ChevronLeft size={16} />
              </button>
              <button 
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white disabled:opacity-50 transition-colors"
                >
                  <ChevronRight size={16} />
              </button>
          </div>
      </div>
    </Card>
  );
};
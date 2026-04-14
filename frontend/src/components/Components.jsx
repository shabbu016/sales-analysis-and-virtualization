import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const Card = ({ children, className = "" }) => (
  <div className={`bg-[#0b0f1a] border border-slate-800/50 rounded-3xl p-6 shadow-xl shadow-black/20 ${className}`}>
    {children}
  </div>
);

export const KpiCard = ({ label, value, icon: Icon, trend, colorClass }) => {
  const isPositive = trend && parseFloat(trend) >= 0;
  
  return (
    <motion.div 
      whileHover={{ y: -5, scale: 1.02, transition: { duration: 0.2 } }}
      className="bg-[#0b0f1a] border border-slate-800/50 hover:border-indigo-500/30 rounded-[2rem] p-6 flex flex-col justify-between relative overflow-hidden group transition-all"
    >
      <div className={`absolute top-0 right-0 w-32 h-32 opacity-[0.03] group-hover:opacity-10 -mr-8 -mt-8 group-hover:scale-125 transition-all duration-500 ${colorClass}`}>
          <Icon size={128} />
      </div>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl bg-opacity-10 ${colorClass} bg-current group-hover:shadow-[0_0_20px_rgba(0,0,0,0.3)] transition-all`}>
          <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-black px-2 py-1 flex items-center gap-1 rounded-lg ${isPositive ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12}/>}
            {Math.abs(parseFloat(trend))}%
          </span>
        )}
      </div>
      <div className="z-10 relative">
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{label}</p>
        <h3 className="text-2xl font-black text-white tracking-tight">{value}</h3>
      </div>
      
      {/* Glow Effect on Hover */}
      <div className={`absolute bottom-0 left-0 w-full h-1 ${colorClass.replace('text-', 'bg-')} bg-current opacity-0 group-hover:opacity-100 transition-opacity`} />
    </motion.div>
  );
}
import React from 'react';
import { Activity, Heart, Shield, Terminal, Cpu, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full glass-panel border-t border-slate-800/80 mt-16 py-8 px-4 sm:px-6 lg:px-8 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand signature */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-600 p-0.5 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[7px] flex items-center justify-center">
              <Activity className="w-4 h-4 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="font-bold text-slate-200 text-sm tracking-tight">
              Journey of Data Packets
            </div>
            <p className="text-[11px] text-slate-400">
              High-performance network simulator crafted with React, Canvas API & Tailwind CSS
            </p>
          </div>
        </div>

        {/* Keyboard Shortcuts Legend */}
        <div className="hidden lg:flex items-center gap-3 bg-slate-950/80 px-4 py-2 rounded-xl border border-slate-800/80 text-[11px] font-mono">
          <span className="text-slate-400 font-bold">Shortcuts:</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-200">Space</kbd>
            <span className="text-slate-400">Play/Pause</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-200">R</kbd>
            <span className="text-slate-400">Reset</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-[10px] text-slate-200">S</kbd>
            <span className="text-slate-400">Step</span>
          </span>
        </div>

        {/* Credits */}
        <div className="flex flex-col sm:flex-row items-center gap-2 text-slate-400 text-xs">
          <div className="flex items-center gap-1.5 font-medium text-slate-200">
            <span>Developed by</span>
            <span className="font-bold text-cyan-400 hover:text-cyan-300 transition-colors">Ashutosh Dash</span>
          </div>
          <span className="hidden sm:inline text-slate-700">•</span>
          <div className="flex items-center gap-1.5 text-slate-400">
            <span>Created with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-current animate-pulse" />
            <span>for Computer Networks & Systems</span>
          </div>
        </div>

      </div>
    </footer>
  );
};

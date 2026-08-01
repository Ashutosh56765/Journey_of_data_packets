import React from 'react';
import {
  Activity,
  Home,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  Download,
  HelpCircle,
  Settings,
  Layers,
  FileCode2,
  RotateCcw
} from 'lucide-react';
import { soundFx } from '../services/audio';

interface NavbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenTutorial: () => void;
  onOpenHeaderSpec: () => void;
  onExportLogs: () => void;
  onResetSimulation: () => void;
  activeSection: string;
  onNavigateSection: (sectionId: string) => void;
  status: 'idle' | 'transmitting' | 'paused' | 'completed';
}

export const Navbar: React.FC<NavbarProps> = ({
  theme,
  onToggleTheme,
  isMuted,
  onToggleMute,
  isFullscreen,
  onToggleFullscreen,
  onOpenTutorial,
  onOpenHeaderSpec,
  onExportLogs,
  onResetSimulation,
  activeSection,
  onNavigateSection,
  status
}) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'transmitting':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 animate-pulse">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            Transmitting
          </span>
        );
      case 'paused':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            Paused
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            100% Assembled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-500/10 text-slate-400 border border-slate-500/30">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            Idle
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-slate-800/60 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => {
            soundFx.playClickSound();
            onNavigateSection('hero');
          }}
        >
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all duration-300">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Activity className="w-5 h-5 text-cyan-400 group-hover:rotate-12 transition-transform duration-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Journey of Data Packets
              </span>
              {getStatusBadge()}
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              Interactive Network Packet Routing & Reassembly Engine
            </p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1 rounded-full border border-slate-800">
          <button
            onClick={() => { soundFx.playClickSound(); onNavigateSection('hero'); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeSection === 'hero'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <button
            onClick={() => { soundFx.playClickSound(); onNavigateSection('simulator'); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeSection === 'simulator'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Playground
          </button>
          <button
            onClick={() => { soundFx.playClickSound(); onNavigateSection('stats'); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeSection === 'stats'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Telemetry
          </button>
          <button
            onClick={() => { soundFx.playClickSound(); onNavigateSection('settings'); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeSection === 'settings'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Topology & Parameters
          </button>
          <button
            onClick={() => { soundFx.playClickSound(); onNavigateSection('packets'); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeSection === 'packets'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Live Logs
          </button>
        </nav>

        {/* Header Actions */}
        <div className="flex items-center gap-2">
          
          <button
            onClick={() => {
              soundFx.playClickSound();
              onOpenHeaderSpec();
            }}
            title="Inspect Protocol Headers (IPv4/IPv6/TCP/UDP)"
            className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 border border-slate-700/50 transition-colors"
          >
            <FileCode2 className="w-4 h-4 text-purple-400" />
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onOpenTutorial();
            }}
            title="Interactive Walkthrough Tutorial"
            className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 border border-slate-700/50 transition-colors flex items-center gap-1.5 text-xs font-medium"
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span className="hidden lg:inline">Guide</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onToggleMute();
            }}
            title={isMuted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
            className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 border border-slate-700/50 transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            )}
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onToggleTheme();
            }}
            title="Toggle Theme"
            className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 border border-slate-700/50 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-400" />
            )}
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onExportLogs();
            }}
            title="Export JSON Telemetry Log"
            className="hidden sm:flex p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 text-slate-300 border border-slate-700/50 transition-colors items-center gap-1 text-xs"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span className="hidden xl:inline">Export</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onResetSimulation();
            }}
            title="Reset All Packets & State"
            className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors flex items-center gap-1 text-xs font-medium"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset</span>
          </button>

        </div>

      </div>
    </header>
  );
};

import React from 'react';
import {
  Send,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  Zap,
  Activity,
  Percent,
  TrendingUp,
  Server
} from 'lucide-react';
import { NetworkStats } from '../types';

interface StatsDashboardProps {
  stats: NetworkStats;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ stats }) => {
  return (
    <div className="w-full space-y-4">
      
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h2 className="text-lg font-bold text-white tracking-wide">
            Live Telemetry & Performance Dashboard
          </h2>
        </div>
        <span className="text-xs text-slate-400 font-mono bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
          Uptime: {stats.timeElapsedSeconds}s
        </span>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        
        {/* Packets Sent */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-cyan-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Sent</span>
            <Send className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-mono font-black text-cyan-400">
            {stats.packetsSent}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Total Dispatched</p>
        </div>

        {/* Packets Delivered */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-emerald-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Delivered</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-mono font-black text-emerald-400">
            {stats.packetsDelivered}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Verified In Order</p>
        </div>

        {/* Packets Lost */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-rose-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Lost</span>
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <div className="text-xl font-mono font-black text-rose-400">
            {stats.packetsLost}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Dropped / Corrupt</p>
        </div>

        {/* Retransmissions */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-amber-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Retries</span>
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-mono font-black text-amber-400">
            {stats.retransmissions}
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">TCP Resends</p>
        </div>

        {/* Average Delay */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-purple-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Avg Latency</span>
            <Clock className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-xl font-mono font-black text-purple-400">
            {stats.avgDelayMs}<span className="text-xs font-normal">ms</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Round Trip Time</p>
        </div>

        {/* Throughput */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-blue-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Throughput</span>
            <Zap className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-xl font-mono font-black text-blue-400">
            {stats.throughputKbps > 1024
              ? (stats.throughputKbps / 1024).toFixed(1)
              : stats.throughputKbps}
            <span className="text-xs font-normal">
              {stats.throughputKbps > 1024 ? 'MB/s' : 'KB/s'}
            </span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Effective Rate</p>
        </div>

        {/* Bandwidth Usage */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-indigo-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Bandwidth</span>
            <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-mono font-black text-indigo-400">
            {stats.bandwidthUsagePercent}<span className="text-xs font-normal">%</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Link Capacity</p>
        </div>

        {/* Completion % */}
        <div className="glass-panel p-3.5 rounded-xl border border-slate-800/80 hover:border-teal-500/40 transition-colors">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1 font-medium">
            <span>Progress</span>
            <Percent className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-xl font-mono font-black text-teal-400">
            {stats.completionPercent}<span className="text-xs font-normal">%</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Buffer Assembled</p>
        </div>

      </div>

    </div>
  );
};

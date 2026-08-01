import React from 'react';
import {
  Settings,
  Sliders,
  ShieldAlert,
  Clock,
  Radio,
  Layers,
  Cpu,
  RefreshCw,
  HardDrive
} from 'lucide-react';
import { SimulationConfig, ProtocolType } from '../types';
import { soundFx } from '../services/audio';

interface NetworkSettingsProps {
  config: SimulationConfig;
  onUpdateConfig: (newConfig: SimulationConfig) => void;
  onApplySettingsAndRestart: () => void;
}

export const NetworkSettings: React.FC<NetworkSettingsProps> = ({
  config,
  onUpdateConfig,
  onApplySettingsAndRestart
}) => {
  const protocols: ProtocolType[] = ['TCP', 'UDP', 'IPv4', 'IPv6', 'QUIC'];

  return (
    <div className="w-full glass-panel p-5 rounded-2xl border border-slate-800 space-y-5">
      
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-white tracking-wide">
            Network Parameters & Protocol Configuration
          </h2>
        </div>

        <button
          onClick={() => {
            soundFx.playClickSound();
            onApplySettingsAndRestart();
          }}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
          <span>Apply & Restart Simulation</span>
        </button>
      </div>

      {/* Grid of Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs">
        
        {/* Protocol Selector */}
        <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <label className="flex items-center justify-between text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-purple-400" />
              Protocol Architecture
            </span>
            <span className="text-purple-400 font-mono font-bold">{config.protocol}</span>
          </label>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {protocols.map((p) => (
              <button
                key={p}
                onClick={() => {
                  soundFx.playClickSound();
                  onUpdateConfig({ ...config, protocol: p });
                }}
                className={`flex-1 py-1.5 px-2.5 rounded-lg font-mono text-xs font-bold transition-all ${
                  config.protocol === p
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-400 pt-1">
            {config.protocol === 'TCP' && 'Reliable connection-oriented transport with ACKs and retransmission.'}
            {config.protocol === 'UDP' && 'Fast, unacknowledged datagram streaming without retransmission.'}
            {config.protocol === 'IPv4' && 'Standard 32-bit IP routing with hop-by-hop TTL decrementing.'}
            {config.protocol === 'IPv6' && 'Next-gen 128-bit hex addressing with jumbo payload support.'}
            {config.protocol === 'QUIC' && 'Multiplexed UDP-based encrypted transport layer.'}
          </p>
        </div>

        {/* Packet Loss Slider */}
        <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Packet Loss Probability
            </span>
            <span className="text-rose-400 font-mono font-bold">{config.lossPercentage}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            step="5"
            value={config.lossPercentage}
            onChange={(e) => {
              onUpdateConfig({ ...config, lossPercentage: Number(e.target.value) });
            }}
            className="w-full accent-rose-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>0% (Lossless)</span>
            <span>20% (Medium)</span>
            <span>50% (Extreme)</span>
          </div>
        </div>

        {/* Packet Count */}
        <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-cyan-400" />
              Packet Count
            </span>
            <span className="text-cyan-400 font-mono font-bold">{config.packetCount}</span>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            step="5"
            value={config.packetCount}
            onChange={(e) => {
              onUpdateConfig({ ...config, packetCount: Number(e.target.value) });
            }}
            className="w-full accent-cyan-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>5 Packets</span>
            <span>50 Packets</span>
            <span>100 Packets</span>
          </div>
        </div>

        {/* Hop Latency / Delay */}
        <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-blue-400" />
              Base Latency per Hop
            </span>
            <span className="text-blue-400 font-mono font-bold">{config.baseLatencyMs} ms</span>
          </div>
          <input
            type="range"
            min="10"
            max="300"
            step="10"
            value={config.baseLatencyMs}
            onChange={(e) => {
              onUpdateConfig({ ...config, baseLatencyMs: Number(e.target.value) });
            }}
            className="w-full accent-blue-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>10 ms (Fiber)</span>
            <span>150 ms (Broadband)</span>
            <span>300 ms (Satellite)</span>
          </div>
        </div>

        {/* Router Buffer Queue Size */}
        <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <Cpu className="w-4 h-4 text-amber-400" />
              Router Queue Capacity
            </span>
            <span className="text-amber-400 font-mono font-bold">{config.routerQueueCapacity} pkts</span>
          </div>
          <input
            type="range"
            min="2"
            max="20"
            step="1"
            value={config.routerQueueCapacity}
            onChange={(e) => {
              onUpdateConfig({ ...config, routerQueueCapacity: Number(e.target.value) });
            }}
            className="w-full accent-amber-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          <p className="text-[10px] text-slate-400">
            Excess packets beyond queue depth trigger router tail-drop congestion.
          </p>
        </div>

        {/* Packet Size / MTU */}
        <div className="space-y-2 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-emerald-400" />
              Packet Size (MTU)
            </span>
            <span className="text-emerald-400 font-mono font-bold">{config.packetSizeBytes} B</span>
          </div>
          <input
            type="range"
            min="64"
            max="1500"
            step="64"
            value={config.packetSizeBytes}
            onChange={(e) => {
              onUpdateConfig({ ...config, packetSizeBytes: Number(e.target.value) });
            }}
            className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-mono">
            <span>64 Bytes</span>
            <span>512 Bytes</span>
            <span>1500 Bytes (Ethernet)</span>
          </div>
        </div>

      </div>

    </div>
  );
};

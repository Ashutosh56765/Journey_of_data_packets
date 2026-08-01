import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Square,
  StepForward,
  Sparkles,
  Gauge,
  Activity,
  Layers
} from 'lucide-react';
import { SimulationConfig } from '../types';
import { soundFx } from '../services/audio';

interface ControlBarProps {
  config: SimulationConfig;
  onTogglePlayPause: () => void;
  onStepForward: () => void;
  onRestart: () => void;
  onStop: () => void;
  onGenerateNewPackets: () => void;
  onSpeedChange: (speed: number) => void;
  deliveredCount: number;
  totalCount: number;
  lostCount: number;
  retransmitCount: number;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  config,
  onTogglePlayPause,
  onStepForward,
  onRestart,
  onStop,
  onGenerateNewPackets,
  onSpeedChange,
  deliveredCount,
  totalCount,
  lostCount,
  retransmitCount
}) => {
  const speeds = [0.25, 0.5, 1, 2, 5];
  const progressPercent = totalCount > 0 ? Math.round((deliveredCount / totalCount) * 100) : 0;

  return (
    <div className="w-full glass-panel p-4 rounded-2xl border border-slate-800 shadow-xl space-y-4">
      
      <div className="flex flex-wrap items-center justify-between gap-4">
        
        {/* Playback Button Group */}
        <div className="flex items-center gap-2">
          
          <button
            onClick={() => {
              soundFx.playClickSound();
              onTogglePlayPause();
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all duration-200 ${
              config.isPaused
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-emerald-500/20'
                : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-amber-500/20'
            }`}
          >
            {config.isPaused ? (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>Pause</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onStepForward();
            }}
            title="Step 1 frame forward for step-by-step packet debugging"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <StepForward className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">Step</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onRestart();
            }}
            title="Restart current simulation"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">Restart</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onStop();
            }}
            title="Stop simulation & clear transit queue"
            className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors flex items-center gap-1.5 text-xs font-semibold"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Stop</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onGenerateNewPackets();
            }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs transition-all shadow-md shadow-purple-500/20 flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-purple-200" />
            <span>New Packets</span>
          </button>

        </div>

        {/* Speed Multiplier Pills */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-1.5 px-2 text-xs font-bold text-slate-400">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden lg:inline">Speed:</span>
          </div>

          {speeds.map((s) => (
            <button
              key={s}
              onClick={() => {
                soundFx.playClickSound();
                onSpeedChange(s);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                config.speedMultiplier === s
                  ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-500/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

      </div>

      {/* Progress & Delivery Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-3">
            <span className="text-slate-300">
              Transfer Completion:{' '}
              <span className="text-cyan-400 font-mono font-bold">{progressPercent}%</span>
            </span>
            <span className="text-slate-400 font-normal hidden sm:inline">
              ({deliveredCount} / {totalCount} Delivered)
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono">
            {lostCount > 0 && (
              <span className="text-rose-400 font-semibold">
                Lost: {lostCount}
              </span>
            )}
            {retransmitCount > 0 && (
              <span className="text-amber-400 font-semibold">
                Retries: {retransmitCount}
              </span>
            )}
            <span className="text-slate-400">
              Protocol: <span className="text-purple-400 font-bold">{config.protocol}</span>
            </span>
          </div>
        </div>

        {/* Outer Bar */}
        <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5 relative">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-300 shadow-lg shadow-cyan-500/30"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

    </div>
  );
};

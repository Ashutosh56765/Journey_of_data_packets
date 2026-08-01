import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ReassemblyBufferItem } from '../types';
import { CheckCircle2, FileCheck, Layers, Sparkles, X, Download, Home, RotateCcw } from 'lucide-react';
import { soundFx } from '../services/audio';

interface ReassemblyModalProps {
  isOpen: boolean;
  onClose: () => void;
  bufferItems: ReassemblyBufferItem[];
  totalExpected: number;
  onGoHome?: () => void;
  onResetSimulation?: () => void;
}

export const ReassemblyModal: React.FC<ReassemblyModalProps> = ({
  isOpen,
  onClose,
  bufferItems,
  totalExpected,
  onGoHome,
  onResetSimulation
}) => {
  useEffect(() => {
    if (isOpen && bufferItems.length >= totalExpected && totalExpected > 0) {
      soundFx.playSuccessSound();
      // Launch celebration confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [isOpen, bufferItems.length, totalExpected]);

  if (!isOpen) return null;

  const isComplete = bufferItems.length >= totalExpected && totalExpected > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-wide">
                Destination Packet Reassembly Buffer
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                TCP Out-of-Order Buffer & Sequence Assembly Engine
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Completion Banner */}
        {isComplete ? (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center gap-3 animate-pulse">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Transfer Completed Successfully!</h4>
              <p className="text-xs text-emerald-400/80 font-mono">
                100% Data Integrity Verified. All {totalExpected} chunks assembled in sequence.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400 animate-spin" style={{ animationDuration: '4s' }} />
              <span className="text-xs font-bold font-mono">
                Assembling Buffer: {bufferItems.length} / {totalExpected} Packets Received
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-400">
              {Math.round((bufferItems.length / Math.max(1, totalExpected)) * 100)}%
            </span>
          </div>
        )}

        {/* Visual Reassembly Grid Chunks */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Sequence Buffer Allocation Grid:
          </label>
          
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800 max-h-48 overflow-y-auto">
            {Array.from({ length: totalExpected }).map((_, idx) => {
              const arrived = bufferItems.find((item) => item.chunkIndex === idx);
              return (
                <div
                  key={idx}
                  className={`h-12 rounded-lg border flex flex-col items-center justify-center p-1 transition-all duration-300 ${
                    arrived
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-md shadow-emerald-500/10 scale-100'
                      : 'bg-slate-900 border-slate-800 text-slate-600 scale-95'
                  }`}
                >
                  <span className="text-[10px] font-mono font-bold">#{idx + 1}</span>
                  {arrived ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 mt-0.5" />
                  ) : (
                    <span className="text-[9px] font-mono text-slate-600">WAIT</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Completed File Payload Mock Preview */}
        {isComplete && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between text-slate-400">
              <span>ASSEMBLED FILE PAYLOAD:</span>
              <span className="text-emerald-400 font-bold">journey_data_stream.bin</span>
            </div>
            <div className="p-3 rounded bg-slate-900 text-emerald-300 text-xs break-all border border-slate-800">
              [PNG 1.0 HEADER: 0x8950 0x4E47] - Real-time packet telemetry dataset assembled with 0 checksum errors.
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <div className="flex items-center gap-2">
            {onGoHome && (
              <button
                onClick={() => {
                  soundFx.playClickSound();
                  onGoHome();
                }}
                className="px-4 py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-bold text-xs flex items-center gap-2 transition-all hover:scale-105"
              >
                <Home className="w-4 h-4" />
                <span>Go to Home Page</span>
              </button>
            )}

            {onResetSimulation && (
              <button
                onClick={() => {
                  soundFx.playClickSound();
                  onResetSimulation();
                }}
                className="px-4 py-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 font-bold text-xs flex items-center gap-2 transition-all hover:scale-105"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Simulation</span>
              </button>
            )}
          </div>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onClose();
            }}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
          >
            Close Buffer
          </button>
        </div>

      </div>
    </div>
  );
};

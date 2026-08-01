import React from 'react';
import { Packet } from '../types';
import {
  X,
  ShieldCheck,
  Globe,
  Clock,
  RotateCcw,
  Terminal,
  Layers,
  FileCode2,
  CheckCircle,
  AlertOctagon,
  ArrowRight
} from 'lucide-react';
import { soundFx } from '../services/audio';

interface PacketInspectorProps {
  packet: Packet | null;
  onClose: () => void;
}

export const PacketInspector: React.FC<PacketInspectorProps> = ({ packet, onClose }) => {
  if (!packet) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-950/95 backdrop-blur-xl border-l border-slate-800 shadow-2xl p-6 overflow-y-auto flex flex-col justify-between space-y-6">
      
      {/* Header */}
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <span
              className="w-4 h-4 rounded-full shadow-md"
              style={{ backgroundColor: packet.color }}
            ></span>
            <div>
              <h3 className="text-lg font-bold text-white font-mono">
                Packet Inspector #{packet.id}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Seq: {packet.sequenceNum} | Protocol: {packet.header.protocol}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Cards */}
        <div className="mt-5 space-y-4 text-xs font-mono">
          
          {/* Status Badge Banner */}
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <span className="text-slate-400 font-semibold font-sans">Current Status:</span>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              {packet.status}
            </span>
          </div>

          {/* Network Header Inspection */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-cyan-400 font-bold font-sans text-xs border-b border-slate-800 pb-2">
              <Globe className="w-4 h-4" />
              <span>IP & Port Header Data</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-slate-500 text-[10px] block">SOURCE IP:PORT</span>
                <span className="text-slate-200 font-bold">{packet.header.sourceIp}:{packet.header.sourcePort}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">DESTINATION IP:PORT</span>
                <span className="text-slate-200 font-bold">{packet.header.destIp}:{packet.header.destPort}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">TIME TO LIVE (TTL)</span>
                <span className="text-amber-400 font-bold">{packet.header.ttl} Hops</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] block">PAYLOAD SIZE</span>
                <span className="text-emerald-400 font-bold">{packet.sizeBytes} Bytes</span>
              </div>
            </div>
          </div>

          {/* TCP / Protocol Flags */}
          {packet.header.protocol === 'TCP' && (
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-purple-400 font-bold font-sans text-xs border-b border-slate-800 pb-2">
                <FileCode2 className="w-4 h-4" />
                <span>TCP Control Flags</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <span className={`px-2.5 py-1 rounded font-bold text-[10px] ${packet.header.flags.syn ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' : 'bg-slate-800 text-slate-600'}`}>
                  SYN
                </span>
                <span className={`px-2.5 py-1 rounded font-bold text-[10px] ${packet.header.flags.ack ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800 text-slate-600'}`}>
                  ACK
                </span>
                <span className={`px-2.5 py-1 rounded font-bold text-[10px] ${packet.header.flags.psh ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'bg-slate-800 text-slate-600'}`}>
                  PSH
                </span>
                <span className={`px-2.5 py-1 rounded font-bold text-[10px] ${packet.header.flags.fin ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-slate-800 text-slate-600'}`}>
                  FIN
                </span>
              </div>
            </div>
          )}

          {/* Hex Payload Preview */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold font-sans text-xs border-b border-slate-800 pb-2">
              <Terminal className="w-4 h-4" />
              <span>Payload Byte Chunk</span>
            </div>
            <div className="p-2.5 rounded bg-slate-950 text-slate-300 text-[11px] font-mono break-all border border-slate-800">
              {packet.payloadChunk || '0x4500 003c 1c46 4000 4006 8c3d c0a8 0169'}
            </div>
          </div>

          {/* Route Hop History */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-blue-400 font-bold font-sans text-xs border-b border-slate-800 pb-2">
              <Layers className="w-4 h-4" />
              <span>Network Hop Lifecycle Trace</span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto py-2 text-[11px]">
              {packet.routeHistory.map((hopNodeId, idx) => (
                <React.Fragment key={idx}>
                  <div className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700 capitalize font-bold whitespace-nowrap">
                    {hopNodeId}
                  </div>
                  {idx < packet.routeHistory.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Footer Close Button */}
      <div className="pt-4 border-t border-slate-800">
        <button
          onClick={() => {
            soundFx.playClickSound();
            onClose();
          }}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
        >
          Close Inspector
        </button>
      </div>

    </div>
  );
};

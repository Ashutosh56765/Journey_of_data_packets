import React, { useState } from 'react';
import { FileCode2, X, Terminal, Cpu, Radio, ShieldCheck } from 'lucide-react';
import { soundFx } from '../services/audio';

interface HeaderSpecModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HeaderSpecModal: React.FC<HeaderSpecModalProps> = ({ isOpen, onClose }) => {
  const [selectedProto, setSelectedProto] = useState<'TCP' | 'UDP' | 'IPv4' | 'IPv6'>('TCP');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white tracking-wide">
              Protocol Packet Header Specifications
            </h3>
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

        {/* Protocol Tabs */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 font-mono text-xs">
          {(['TCP', 'UDP', 'IPv4', 'IPv6'] as const).map((proto) => (
            <button
              key={proto}
              onClick={() => {
                soundFx.playClickSound();
                setSelectedProto(proto);
              }}
              className={`flex-1 py-2 rounded-lg font-bold transition-all ${
                selectedProto === proto
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {proto}
            </button>
          ))}
        </div>

        {/* Visual Bit Fields Grid */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4 font-mono text-xs">
          
          {selectedProto === 'TCP' && (
            <div className="space-y-3">
              <div className="text-purple-400 font-bold font-sans flex items-center justify-between border-b border-slate-800 pb-2">
                <span>TCP Transmission Control Protocol (20 Bytes Header)</span>
                <span className="text-[10px] text-slate-500">RFC 793</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 0-15</span>
                  <span className="text-cyan-300 font-bold">Source Port (16 Bits)</span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 16-31</span>
                  <span className="text-cyan-300 font-bold">Destination Port (16 Bits)</span>
                </div>
                <div className="col-span-2 p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 32-63</span>
                  <span className="text-emerald-300 font-bold">Sequence Number (32 Bits)</span>
                </div>
                <div className="col-span-2 p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 64-95</span>
                  <span className="text-amber-300 font-bold">Acknowledgement Number (32 Bits)</span>
                </div>
                <div className="col-span-2 p-2.5 rounded bg-purple-950/40 border border-purple-500/30">
                  <span className="text-slate-400 block text-[9px]">CONTROL FLAGS</span>
                  <span className="text-purple-300 font-bold">URG | ACK | PSH | RST | SYN | FIN</span>
                </div>
              </div>
            </div>
          )}

          {selectedProto === 'UDP' && (
            <div className="space-y-3">
              <div className="text-blue-400 font-bold font-sans flex items-center justify-between border-b border-slate-800 pb-2">
                <span>UDP User Datagram Protocol (8 Bytes Header)</span>
                <span className="text-[10px] text-slate-500">RFC 768</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 0-15</span>
                  <span className="text-blue-300 font-bold">Source Port (16 Bits)</span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 16-31</span>
                  <span className="text-blue-300 font-bold">Destination Port (16 Bits)</span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 32-47</span>
                  <span className="text-emerald-300 font-bold">Length (16 Bits)</span>
                </div>
                <div className="p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block text-[9px]">BITS 48-63</span>
                  <span className="text-amber-300 font-bold">Checksum (16 Bits)</span>
                </div>
              </div>
            </div>
          )}

          {selectedProto === 'IPv4' && (
            <div className="space-y-3">
              <div className="text-cyan-400 font-bold font-sans flex items-center justify-between border-b border-slate-800 pb-2">
                <span>IPv4 Internet Protocol v4 (20 Bytes Header)</span>
                <span className="text-[10px] text-slate-500">RFC 791</span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block">Version (4b)</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block">IHL (4b)</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-cyan-300 font-bold">TTL (8 Bits)</span>
                </div>
                <div className="col-span-3 p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-emerald-300 font-bold">Source IPv4 Address (32 Bits)</span>
                </div>
                <div className="col-span-3 p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-purple-300 font-bold">Destination IPv4 Address (32 Bits)</span>
                </div>
              </div>
            </div>
          )}

          {selectedProto === 'IPv6' && (
            <div className="space-y-3">
              <div className="text-emerald-400 font-bold font-sans flex items-center justify-between border-b border-slate-800 pb-2">
                <span>IPv6 Next Generation Internet Protocol (40 Bytes Header)</span>
                <span className="text-[10px] text-slate-500">RFC 8200</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-[10px]">
                <div className="col-span-2 p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-emerald-300 font-bold">Flow Label (20 Bits) + Traffic Class (8 Bits)</span>
                </div>
                <div className="col-span-2 p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-cyan-300 font-bold">Source IPv6 Address (128 Bits / 16 Bytes)</span>
                </div>
                <div className="col-span-2 p-2.5 rounded bg-slate-900 border border-slate-800">
                  <span className="text-purple-300 font-bold">Destination IPv6 Address (128 Bits / 16 Bytes)</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Close button */}
        <div className="pt-2 border-t border-slate-800">
          <button
            onClick={() => {
              soundFx.playClickSound();
              onClose();
            }}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
          >
            Close Specification
          </button>
        </div>

      </div>
    </div>
  );
};

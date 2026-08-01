import React, { useState } from 'react';
import { Packet, PacketStatus } from '../types';
import { Search, Filter, ShieldAlert, CheckCircle2, Clock, RotateCcw, Eye, FileText } from 'lucide-react';
import { soundFx } from '../services/audio';

interface PacketTableProps {
  packets: Packet[];
  onSelectPacket: (packet: Packet) => void;
  selectedPacketId: number | null;
}

export const PacketTable: React.FC<PacketTableProps> = ({
  packets,
  onSelectPacket,
  selectedPacketId
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredPackets = packets.filter((p) => {
    const matchesSearch =
      p.id.toString().includes(searchTerm) ||
      p.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.header.protocol.toLowerCase().includes(searchTerm.toLowerCase());

    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && p.status === statusFilter;
  });

  const getStatusBadge = (status: PacketStatus) => {
    switch (status) {
      case 'delivered':
      case 'reassembled':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" />
            Delivered
          </span>
        );
      case 'lost':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse">
            <ShieldAlert className="w-3 h-3" />
            Lost
          </span>
        );
      case 'retransmitting':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <RotateCcw className="w-3 h-3" />
            Retrying
          </span>
        );
      case 'in-transit':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Clock className="w-3 h-3" />
            In-Transit
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
            Queued
          </span>
        );
    }
  };

  return (
    <div className="w-full glass-panel p-4 rounded-2xl border border-slate-800 space-y-4">
      
      {/* Header & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          <h2 className="text-base font-bold text-white tracking-wide">
            Live Packet Sequence Log & Queue Inspector
          </h2>
          <span className="text-xs font-mono text-slate-400 bg-slate-900 px-2.5 py-0.5 rounded-full border border-slate-800">
            {packets.length} Total
          </span>
        </div>

        {/* Search bar & filter pills */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Packet ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs">
            {['all', 'in-transit', 'delivered', 'lost', 'retransmitting'].map((filterKey) => (
              <button
                key={filterKey}
                onClick={() => {
                  soundFx.playClickSound();
                  setStatusFilter(filterKey);
                }}
                className={`px-2.5 py-1 rounded-lg font-medium capitalize transition-all ${
                  statusFilter === filterKey
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {filterKey}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Packet Table */}
      <div className="overflow-x-auto max-h-72 border border-slate-800/80 rounded-xl bg-slate-950/60">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-900/80 text-slate-400 text-[11px] font-mono uppercase tracking-wider sticky top-0 z-10 border-b border-slate-800">
            <tr>
              <th className="px-4 py-2.5">Packet ID</th>
              <th className="px-4 py-2.5">Seq #</th>
              <th className="px-4 py-2.5">Protocol</th>
              <th className="px-4 py-2.5">Size</th>
              <th className="px-4 py-2.5">TTL</th>
              <th className="px-4 py-2.5">Current Hop</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Retries</th>
              <th className="px-4 py-2.5 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {filteredPackets.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-slate-500 font-sans">
                  No packets match the filter criteria.
                </td>
              </tr>
            ) : (
              filteredPackets.map((pkt) => {
                const isSelected = selectedPacketId === pkt.id;
                return (
                  <tr
                    key={pkt.id}
                    onClick={() => {
                      soundFx.playClickSound();
                      onSelectPacket(pkt);
                    }}
                    className={`cursor-pointer hover:bg-slate-800/50 transition-colors ${
                      isSelected ? 'bg-cyan-950/40 border-l-4 border-l-cyan-400' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 font-bold text-slate-200 flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: pkt.color }}
                      ></span>
                      #{pkt.id}
                    </td>
                    <td className="px-4 py-2.5 text-cyan-400">{pkt.sequenceNum}</td>
                    <td className="px-4 py-2.5 font-bold text-purple-400">{pkt.header.protocol}</td>
                    <td className="px-4 py-2.5">{pkt.sizeBytes} B</td>
                    <td className="px-4 py-2.5">{pkt.header.ttl}</td>
                    <td className="px-4 py-2.5 text-slate-400 capitalize">{pkt.currentNodeId}</td>
                    <td className="px-4 py-2.5">{getStatusBadge(pkt.status)}</td>
                    <td className="px-4 py-2.5 text-amber-400">
                      {pkt.retryCount > 0 ? `#${pkt.retryCount}` : '-'}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          soundFx.playClickSound();
                          onSelectPacket(pkt);
                        }}
                        className="p-1 rounded bg-slate-800 hover:bg-cyan-500/20 text-cyan-400 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

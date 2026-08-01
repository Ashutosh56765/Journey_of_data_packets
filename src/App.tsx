/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  NetworkNode,
  NetworkConnection,
  Packet,
  SimulationConfig,
  NetworkStats,
  LogEvent,
  ReassemblyBufferItem,
  ProtocolType
} from './types';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { NetworkCanvas } from './components/NetworkCanvas';
import { ControlBar } from './components/ControlBar';
import { StatsDashboard } from './components/StatsDashboard';
import { NetworkSettings } from './components/NetworkSettings';
import { PacketTable } from './components/PacketTable';
import { PacketInspector } from './components/PacketInspector';
import { ReassemblyModal } from './components/ReassemblyModal';
import { InteractiveTutorial } from './components/InteractiveTutorial';
import { HeaderSpecModal } from './components/HeaderSpecModal';
import { Footer } from './components/Footer';
import { soundFx } from './services/audio';

export default function App() {
  // Theme & Sound
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Modals & Panels
  const [isTutorialOpen, setIsTutorialOpen] = useState<boolean>(false);
  const [isHeaderSpecOpen, setIsHeaderSpecOpen] = useState<boolean>(false);
  const [isReassemblyModalOpen, setIsReassemblyModalOpen] = useState<boolean>(false);
  const [hasDismissedCompletion, setHasDismissedCompletion] = useState<boolean>(false);
  const [selectedPacket, setSelectedPacket] = useState<Packet | null>(null);
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [activeSection, setActiveSection] = useState<string>('simulator');

  // Topology Nodes
  const [nodes, setNodes] = useState<NetworkNode[]>([
    {
      id: 'source',
      label: 'Source PC',
      sublabel: 'Client Workstation',
      type: 'source',
      ip: '192.168.1.105',
      x: 8,
      y: 50,
      queueCount: 0,
      maxQueue: 10,
      cpuLoad: 12,
      droppedCount: 0,
      processedCount: 0,
      status: 'online',
      iconName: 'Laptop'
    },
    {
      id: 'router1',
      label: 'Router 1',
      sublabel: 'Edge Gateway',
      type: 'router',
      ip: '10.0.0.1',
      x: 28,
      y: 30,
      queueCount: 0,
      maxQueue: 10,
      cpuLoad: 24,
      droppedCount: 0,
      processedCount: 0,
      status: 'online',
      iconName: 'Router'
    },
    {
      id: 'router2',
      label: 'Router 2',
      sublabel: 'ISP Core Switch',
      type: 'router',
      ip: '172.16.0.1',
      x: 48,
      y: 70,
      queueCount: 0,
      maxQueue: 10,
      cpuLoad: 35,
      droppedCount: 0,
      processedCount: 0,
      status: 'online',
      iconName: 'Router'
    },
    {
      id: 'firewall',
      label: 'Firewall',
      sublabel: 'UTM Security Guard',
      type: 'firewall',
      ip: '172.16.0.254',
      x: 68,
      y: 30,
      queueCount: 0,
      maxQueue: 10,
      cpuLoad: 18,
      droppedCount: 0,
      processedCount: 0,
      status: 'online',
      iconName: 'Shield'
    },
    {
      id: 'switch',
      label: 'Switch',
      sublabel: 'LAN Distribution',
      type: 'switch',
      ip: '192.168.2.1',
      x: 84,
      y: 60,
      queueCount: 0,
      maxQueue: 10,
      cpuLoad: 10,
      droppedCount: 0,
      processedCount: 0,
      status: 'online',
      iconName: 'Network'
    },
    {
      id: 'destination',
      label: 'Destination Server',
      sublabel: 'Cloud Server',
      type: 'destination',
      ip: '142.250.190.46',
      x: 95,
      y: 40,
      queueCount: 0,
      maxQueue: 10,
      cpuLoad: 15,
      droppedCount: 0,
      processedCount: 0,
      status: 'online',
      iconName: 'Server'
    }
  ]);

  // Network Connections
  const [connections] = useState<NetworkConnection[]>([
    { id: 'c1', fromNodeId: 'source', toNodeId: 'router1', latencyMs: 10, bandwidthMbps: 1000, lossRate: 0 },
    { id: 'c2', fromNodeId: 'router1', toNodeId: 'router2', latencyMs: 25, bandwidthMbps: 500, lossRate: 0 },
    { id: 'c3', fromNodeId: 'router2', toNodeId: 'firewall', latencyMs: 15, bandwidthMbps: 1000, lossRate: 0 },
    { id: 'c4', fromNodeId: 'firewall', toNodeId: 'switch', latencyMs: 5, bandwidthMbps: 1000, lossRate: 0 },
    { id: 'c5', fromNodeId: 'switch', toNodeId: 'destination', latencyMs: 2, bandwidthMbps: 1000, lossRate: 0 }
  ]);

  // Route sequence helper
  const routeNodeSequence = ['source', 'router1', 'router2', 'firewall', 'switch', 'destination'];

  // Simulation Parameters Config
  const [config, setConfig] = useState<SimulationConfig>({
    packetCount: 15,
    packetSizeBytes: 512,
    protocol: 'TCP',
    lossPercentage: 0,
    baseLatencyMs: 20,
    jitterMs: 5,
    speedMultiplier: 1.0,
    autoRetransmit: true,
    enableCongestion: true,
    routerQueueCapacity: 8,
    isPaused: true
  });

  // Packets State
  const [packets, setPackets] = useState<Packet[]>([]);
  const [reassemblyBuffer, setReassemblyBuffer] = useState<ReassemblyBufferItem[]>([]);
  const [logEvents, setLogEvents] = useState<LogEvent[]>([]);

  // Telemetry Stats State
  const [stats, setStats] = useState<NetworkStats>({
    packetsSent: 0,
    packetsDelivered: 0,
    packetsLost: 0,
    retransmissions: 0,
    avgDelayMs: 20,
    throughputKbps: 0,
    bandwidthUsagePercent: 0,
    completionPercent: 0,
    activePackets: 0,
    timeElapsedSeconds: 0
  });

  // Color palette for packets
  const packetColors = [
    '#06b6d4', '#3b82f6', '#a855f7', '#10b981', '#ec4899',
    '#f59e0b', '#0284c7', '#8b5cf6', '#14b8a6', '#f43f5e'
  ];

  // Helper to create initial packet list
  const generatePacketList = useCallback(
    (count: number, proto: ProtocolType) => {
      const list: Packet[] = [];
      for (let i = 1; i <= count; i++) {
        list.push({
          id: i,
          label: `Packet #${i}`,
          color: packetColors[(i - 1) % packetColors.length],
          sizeBytes: config.packetSizeBytes,
          sequenceNum: (i - 1) * 1024,
          totalPackets: count,
          priority: i % 4 === 0 ? 'qos' : 'normal',
          header: {
            version: proto === 'IPv6' ? '6' : '4',
            ttl: 64,
            protocol: proto,
            sourceIp: '192.168.1.105',
            destIp: '142.250.190.46',
            sourcePort: 49152 + i,
            destPort: 443,
            sequenceNum: (i - 1) * 1024,
            ackNum: proto === 'TCP' ? (i - 1) * 1024 + 512 : 0,
            flags: {
              syn: i === 1,
              ack: i > 1,
              fin: i === count,
              rst: false,
              psh: true
            },
            checksum: `0x${Math.floor(Math.random() * 65535).toString(16).padStart(4, '0')}`
          },
          status: 'queued',
          currentConnectionIndex: 0,
          progressOnConnection: 0,
          currentNodeId: 'source',
          targetNodeId: 'router1',
          baseDelayMs: config.baseLatencyMs,
          currentDelayMs: config.baseLatencyMs,
          retryCount: 0,
          maxRetries: 3,
          createdAt: Date.now(),
          hopCount: 0,
          routeHistory: ['source'],
          payloadChunk: `0x${(i * 12345).toString(16).padStart(8, '0')} DATA CHUNK #${i}`
        });
      }
      return list;
    },
    [config.packetSizeBytes, config.baseLatencyMs]
  );

  // Initialize Packets
  useEffect(() => {
    const initialPackets = generatePacketList(config.packetCount, config.protocol);
    setPackets(initialPackets);
    setReassemblyBuffer([]);
    setStats((prev) => ({
      ...prev,
      packetsSent: 0,
      packetsDelivered: 0,
      packetsLost: 0,
      retransmissions: 0,
      completionPercent: 0,
      timeElapsedSeconds: 0
    }));
  }, [config.packetCount, config.protocol, generatePacketList]);

  // Main Simulation Loop Step Update
  const advanceSimulationStep = useCallback(() => {
    setPackets((prevPackets) => {
      let newlyDeliveredCount = 0;
      let newlyLostCount = 0;
      let newlyRetransmittedCount = 0;

      const nextPackets = prevPackets.map((pkt) => {
        if (pkt.status === 'delivered' || pkt.status === 'lost') {
          return pkt;
        }

        // 1. Dispatch queued packet incrementally
        if (pkt.status === 'queued') {
          // Stagger packet release
          const activeInTransit = prevPackets.filter((p) => p.status === 'in-transit').length;
          if (activeInTransit < 4) {
            soundFx.playHopSound();
            return {
              ...pkt,
              status: 'in-transit',
              dispatchedAt: Date.now()
            };
          }
          return pkt;
        }

        // 2. Move packet along current link
        if (pkt.status === 'in-transit' || pkt.status === 'retransmitting') {
          const moveDelta = 0.03 * config.speedMultiplier;
          const nextProgress = pkt.progressOnConnection + moveDelta;

          if (nextProgress < 1.0) {
            return {
              ...pkt,
              progressOnConnection: nextProgress
            };
          }

          // Arrived at target hop node!
          const reachedNodeId = pkt.targetNodeId;
          const currentHopIdx = routeNodeSequence.indexOf(reachedNodeId);

          // Check for Random Packet Loss at hop
          const shouldDrop =
            Math.random() * 100 < config.lossPercentage &&
            reachedNodeId !== 'destination' &&
            reachedNodeId !== 'source';

          if (shouldDrop) {
            newlyLostCount++;
            return {
              ...pkt,
              status: 'lost',
              isExploding: true,
              explosionProgress: 0,
              routeHistory: [...pkt.routeHistory, reachedNodeId]
            };
          }

          // Check if arrived at Destination PC
          if (reachedNodeId === 'destination') {
            newlyDeliveredCount++;
            soundFx.playSuccessSound();

            // Add to reassembly buffer
            setReassemblyBuffer((buf) => {
              if (buf.some((b) => b.packetId === pkt.id)) return buf;
              return [
                ...buf,
                {
                  packetId: pkt.id,
                  sequenceNum: pkt.sequenceNum,
                  chunkIndex: pkt.id - 1,
                  totalChunks: config.packetCount,
                  payload: pkt.payloadChunk,
                  color: pkt.color,
                  arrivedAt: Date.now()
                }
              ];
            });

            return {
              ...pkt,
              status: 'delivered',
              deliveredAt: Date.now(),
              currentNodeId: 'destination',
              progressOnConnection: 1.0,
              routeHistory: [...pkt.routeHistory, 'destination']
            };
          }

          // Forward to next hop in sequence
          const nextTargetNodeId = routeNodeSequence[currentHopIdx + 1] || 'destination';
          soundFx.playHopSound();

          return {
            ...pkt,
            currentNodeId: reachedNodeId,
            targetNodeId: nextTargetNodeId,
            progressOnConnection: 0,
            hopCount: pkt.hopCount + 1,
            header: {
              ...pkt.header,
              ttl: Math.max(0, pkt.header.ttl - 1)
            },
            routeHistory: [...pkt.routeHistory, reachedNodeId]
          };
        }

        return pkt;
      });

      // Handle Automatic Retransmission for lost packets if TCP
      if (config.protocol === 'TCP' && config.autoRetransmit) {
        const lostPackets = nextPackets.filter(
          (p) => p.status === 'lost' && p.retryCount < p.maxRetries
        );

        if (lostPackets.length > 0) {
          lostPackets.forEach((lp) => {
            newlyRetransmittedCount++;
            soundFx.playRetrySound();

            // Reset packet to Source with Retry flag
            const retryIndex = nextPackets.findIndex((p) => p.id === lp.id);
            if (retryIndex !== -1) {
              nextPackets[retryIndex] = {
                ...lp,
                status: 'retransmitting',
                retryCount: lp.retryCount + 1,
                currentNodeId: 'source',
                targetNodeId: 'router1',
                progressOnConnection: 0,
                isExploding: false,
                routeHistory: ['source']
              };
            }
          });
        }
      }

      // Update Live Telemetry Stats
      setStats((prev) => {
        const deliveredTotal = prev.packetsDelivered + newlyDeliveredCount;
        const lostTotal = prev.packetsLost + newlyLostCount;
        const retryTotal = prev.retransmissions + newlyRetransmittedCount;
        const sentTotal = prevPackets.filter((p) => p.status !== 'queued').length;
        const completion = Math.round((deliveredTotal / config.packetCount) * 100);

        return {
          ...prev,
          packetsSent: sentTotal,
          packetsDelivered: deliveredTotal,
          packetsLost: lostTotal,
          retransmissions: retryTotal,
          completionPercent: completion,
          throughputKbps: Math.round(sentTotal * (config.packetSizeBytes / 1024) * 10),
          bandwidthUsagePercent: Math.min(100, Math.round(sentTotal * 8))
        };
      });

      return nextPackets;
    });
  }, [config, routeNodeSequence]);

  // Main 100ms Simulation Interval Timer
  useEffect(() => {
    if (config.isPaused) return;

    const interval = setInterval(() => {
      advanceSimulationStep();
      setStats((prev) => ({
        ...prev,
        timeElapsedSeconds: prev.timeElapsedSeconds + 1
      }));
    }, 120);

    return () => clearInterval(interval);
  }, [config.isPaused, advanceSimulationStep]);

  // Check for 100% completion
  useEffect(() => {
    if (stats.completionPercent >= 100 && !isReassemblyModalOpen && !hasDismissedCompletion && config.packetCount > 0) {
      setIsReassemblyModalOpen(true);
    }
  }, [stats.completionPercent, isReassemblyModalOpen, hasDismissedCompletion, config.packetCount]);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setConfig((c) => ({ ...c, isPaused: !c.isPaused }));
      } else if (e.code === 'KeyR') {
        handleResetSimulation();
      } else if (e.code === 'KeyS') {
        advanceSimulationStep();
      } else if (e.code === 'KeyT') {
        setIsTutorialOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [advanceSimulationStep]);

  // Handlers
  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('light', next === 'light');
      return next;
    });
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundFx.setMuted(nextMuted);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleResetSimulation = () => {
    const freshPackets = generatePacketList(config.packetCount, config.protocol);
    setPackets(freshPackets);
    setReassemblyBuffer([]);
    setConfig((c) => ({ ...c, isPaused: true }));
    setHasDismissedCompletion(false);
    setIsReassemblyModalOpen(false);
    setStats({
      packetsSent: 0,
      packetsDelivered: 0,
      packetsLost: 0,
      retransmissions: 0,
      avgDelayMs: config.baseLatencyMs,
      throughputKbps: 0,
      bandwidthUsagePercent: 0,
      completionPercent: 0,
      activePackets: 0,
      timeElapsedSeconds: 0
    });
  };

  const handleGoHome = () => {
    setIsReassemblyModalOpen(false);
    setHasDismissedCompletion(true);
    setActiveSection('hero');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const heroEl = document.getElementById('hero');
    if (heroEl) heroEl.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectPreset = (presetName: string) => {
    switch (presetName) {
      case 'standard':
        setConfig({
          packetCount: 15,
          packetSizeBytes: 512,
          protocol: 'TCP',
          lossPercentage: 0,
          baseLatencyMs: 20,
          jitterMs: 5,
          speedMultiplier: 1.0,
          autoRetransmit: true,
          enableCongestion: true,
          routerQueueCapacity: 10,
          isPaused: false
        });
        break;
      case 'high-loss':
        setConfig({
          packetCount: 20,
          packetSizeBytes: 512,
          protocol: 'TCP',
          lossPercentage: 20,
          baseLatencyMs: 40,
          jitterMs: 10,
          speedMultiplier: 1.0,
          autoRetransmit: true,
          enableCongestion: true,
          routerQueueCapacity: 8,
          isPaused: false
        });
        break;
      case 'udp-flood':
        setConfig({
          packetCount: 40,
          packetSizeBytes: 256,
          protocol: 'UDP',
          lossPercentage: 10,
          baseLatencyMs: 15,
          jitterMs: 5,
          speedMultiplier: 2.0,
          autoRetransmit: false,
          enableCongestion: false,
          routerQueueCapacity: 15,
          isPaused: false
        });
        break;
      case 'high-congestion':
        setConfig({
          packetCount: 30,
          packetSizeBytes: 1024,
          protocol: 'TCP',
          lossPercentage: 5,
          baseLatencyMs: 100,
          jitterMs: 20,
          speedMultiplier: 0.8,
          autoRetransmit: true,
          enableCongestion: true,
          routerQueueCapacity: 4,
          isPaused: false
        });
        break;
      default:
        break;
    }
  };

  const handleExportLogs = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(
        JSON.stringify(
          {
            timestamp: new Date().toISOString(),
            config,
            stats,
            packets,
            reassemblyBuffer
          },
          null,
          2
        )
      );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'journey_simulation_log.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleRandomizeTopology = () => {
    setNodes((prev) =>
      prev.map((n) => {
        if (n.type === 'source' || n.type === 'destination') return n;
        return {
          ...n,
          x: Math.floor(Math.random() * 60) + 20,
          y: Math.floor(Math.random() * 60) + 20
        };
      })
    );
  };

  const handleAddCustomNode = () => {
    const newId = `router_${Date.now().toString().slice(-4)}`;
    const newHopNode: NetworkNode = {
      id: newId,
      label: `Proxy Node ${nodes.length - 1}`,
      sublabel: 'Satellite Bridge',
      type: 'router',
      ip: `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.1`,
      x: 50,
      y: 50,
      queueCount: 0,
      maxQueue: 10,
      cpuLoad: 15,
      droppedCount: 0,
      processedCount: 0,
      status: 'online',
      iconName: 'Router'
    };
    setNodes((prev) => [...prev, newHopNode]);
  };

  return (
    <div className={`min-h-screen bg-[#090d16] text-slate-100 flex flex-col font-sans transition-colors`}>
      
      {/* Navigation Header */}
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isFullscreen={isFullscreen}
        onToggleFullscreen={handleToggleFullscreen}
        onOpenTutorial={() => setIsTutorialOpen(true)}
        onOpenHeaderSpec={() => setIsHeaderSpecOpen(true)}
        onExportLogs={handleExportLogs}
        onResetSimulation={handleResetSimulation}
        activeSection={activeSection}
        onNavigateSection={(sec) => {
          setActiveSection(sec);
          if (sec === 'hero') {
            setIsReassemblyModalOpen(false);
            setHasDismissedCompletion(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
          const el = document.getElementById(sec);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        status={
          stats.completionPercent >= 100
            ? 'completed'
            : !config.isPaused
            ? 'transmitting'
            : packets.some((p) => p.status === 'in-transit')
            ? 'paused'
            : 'idle'
        }
      />

      {/* Hero Section */}
      <div id="hero">
        <Hero
          onStartSimulation={() => {
            setConfig((c) => ({ ...c, isPaused: false }));
            const el = document.getElementById('simulator');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onResetSimulation={handleResetSimulation}
          onOpenTutorial={() => setIsTutorialOpen(true)}
          onSelectPreset={handleSelectPreset}
        />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Simulator Topology Stage */}
        <section id="simulator" className="space-y-4">
          <NetworkCanvas
            nodes={nodes}
            connections={connections}
            packets={packets}
            config={config}
            onUpdateNodes={setNodes}
            onSelectPacket={setSelectedPacket}
            onSelectNode={setSelectedNode}
            selectedPacketId={selectedPacket?.id || null}
            selectedNodeId={selectedNode?.id || null}
            onRandomizeTopology={handleRandomizeTopology}
            onAddCustomNode={handleAddCustomNode}
          />

          {/* Playback & Speed Control Toolbar */}
          <ControlBar
            config={config}
            onTogglePlayPause={() => setConfig((c) => ({ ...c, isPaused: !c.isPaused }))}
            onStepForward={advanceSimulationStep}
            onRestart={handleResetSimulation}
            onStop={() => {
              setConfig((c) => ({ ...c, isPaused: true }));
              setPackets((prev) => prev.map((p) => ({ ...p, status: 'queued' })));
            }}
            onGenerateNewPackets={() => {
              const fresh = generatePacketList(config.packetCount, config.protocol);
              setPackets(fresh);
            }}
            onSpeedChange={(speed) => setConfig((c) => ({ ...c, speedMultiplier: speed }))}
            deliveredCount={stats.packetsDelivered}
            totalCount={config.packetCount}
            lostCount={stats.packetsLost}
            retransmitCount={stats.retransmissions}
          />
        </section>

        {/* Telemetry Dashboard */}
        <section id="stats">
          <StatsDashboard stats={stats} />
        </section>

        {/* Network Parameters & Settings */}
        <section id="settings">
          <NetworkSettings
            config={config}
            onUpdateConfig={setConfig}
            onApplySettingsAndRestart={handleResetSimulation}
          />
        </section>

        {/* Packet Queue Table & Live Logs */}
        <section id="packets">
          <PacketTable
            packets={packets}
            onSelectPacket={setSelectedPacket}
            selectedPacketId={selectedPacket?.id || null}
          />
        </section>

      </main>

      {/* Footer */}
      <Footer />

      {/* Slide-over Packet Inspector */}
      <PacketInspector
        packet={selectedPacket}
        onClose={() => setSelectedPacket(null)}
      />

      {/* Packet Reassembly Modal */}
      <ReassemblyModal
        isOpen={isReassemblyModalOpen}
        onClose={() => {
          setIsReassemblyModalOpen(false);
          setHasDismissedCompletion(true);
        }}
        bufferItems={reassemblyBuffer}
        totalExpected={config.packetCount}
        onGoHome={handleGoHome}
        onResetSimulation={handleResetSimulation}
      />

      {/* Interactive Guide Tutorial Modal */}
      <InteractiveTutorial
        isOpen={isTutorialOpen}
        onClose={() => setIsTutorialOpen(false)}
      />

      {/* Protocol Header Specification Modal */}
      <HeaderSpecModal
        isOpen={isHeaderSpecOpen}
        onClose={() => setIsHeaderSpecOpen(false)}
      />

    </div>
  );
}

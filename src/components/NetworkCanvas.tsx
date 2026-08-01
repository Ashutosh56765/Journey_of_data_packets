import React, { useRef, useEffect, useState, useCallback } from 'react';
import { NetworkNode, NetworkConnection, Packet, SimulationConfig } from '../types';
import { soundFx } from '../services/audio';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Move,
  Plus,
  Shuffle,
  Info,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface NetworkCanvasProps {
  nodes: NetworkNode[];
  connections: NetworkConnection[];
  packets: Packet[];
  config: SimulationConfig;
  onUpdateNodes: (newNodes: NetworkNode[]) => void;
  onSelectPacket: (packet: Packet) => void;
  onSelectNode: (node: NetworkNode) => void;
  selectedPacketId: number | null;
  selectedNodeId: string | null;
  onRandomizeTopology: () => void;
  onAddCustomNode: () => void;
}

interface ParticleExplosion {
  x: number;
  y: number;
  color: string;
  particles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    alpha: number;
    color: string;
  }[];
  life: number;
}

export const NetworkCanvas: React.FC<NetworkCanvasProps> = ({
  nodes,
  connections,
  packets,
  config,
  onUpdateNodes,
  onSelectPacket,
  onSelectNode,
  selectedPacketId,
  selectedNodeId,
  onRandomizeTopology,
  onAddCustomNode
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Interaction State
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [hoveredPacketId, setHoveredPacketId] = useState<number | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Explosions state ref for persistent rendering across frame loops
  const explosionsRef = useRef<ParticleExplosion[]>([]);

  // Node position map helper (percentage 0..100 to canvas px)
  const getNodePos = useCallback(
    (node: NetworkNode, canvasWidth: number, canvasHeight: number) => {
      const padding = 80;
      const x = padding + ((canvasWidth - padding * 2) * node.x) / 100;
      const y = padding + ((canvasHeight - padding * 2) * node.y) / 100;
      return { x, y };
    },
    []
  );

  // Connection path calculation (Bézier curved line between nodes)
  const getCurveControlPoint = (
    p1: { x: number; y: number },
    p2: { x: number; y: number }
  ) => {
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    // Slight perpendicular offset for smooth cyber curve
    const offset = Math.sin(Math.atan2(dy, dx)) * 25;
    return { x: midX - offset, y: midY + offset };
  };

  // Evaluate point on quadratic Bézier curve at ratio t (0..1)
  const getBezierPoint = (
    p1: { x: number; y: number },
    cp: { x: number; y: number },
    p2: { x: number; y: number },
    t: number
  ) => {
    const invT = 1 - t;
    const x = invT * invT * p1.x + 2 * invT * t * cp.x + t * t * p2.x;
    const y = invT * invT * p1.y + 2 * invT * t * cp.y + t * t * p2.y;
    return { x, y };
  };

  // Trigger particle explosion when packet is lost
  useEffect(() => {
    packets.forEach((p) => {
      if (p.status === 'lost' && p.isExploding && p.explosionProgress === 0) {
        // Find position of packet loss
        const sourceNode = nodes.find((n) => n.id === p.currentNodeId);
        const targetNode = nodes.find((n) => n.id === p.targetNodeId);

        if (sourceNode && targetNode && canvasRef.current) {
          const canvas = canvasRef.current;
          const p1 = getNodePos(sourceNode, canvas.width, canvas.height);
          const p2 = getNodePos(targetNode, canvas.width, canvas.height);
          const cp = getCurveControlPoint(p1, p2);
          const pos = getBezierPoint(p1, cp, p2, p.progressOnConnection);

          // Spawn explosion particles
          const newParticles = Array.from({ length: 24 }, () => ({
            x: pos.x,
            y: pos.y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            radius: Math.random() * 4 + 2,
            alpha: 1,
            color: '#ef4444'
          }));

          explosionsRef.current.push({
            x: pos.x,
            y: pos.y,
            color: '#ef4444',
            particles: newParticles,
            life: 1.0
          });

          soundFx.playLossSound();
        }
      }
    });
  }, [packets, nodes, getNodePos]);

  // Main 60 FPS Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    const resizeCanvas = () => {
      if (!canvas || !canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = Math.max(520, rect.height) * window.devicePixelRatio;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let frameCount = 0;

    const render = () => {
      frameCount++;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      ctx.save();
      // Apply Zoom around center
      ctx.translate(width / 2, height / 2);
      ctx.scale(zoomLevel, zoomLevel);
      ctx.translate(-width / 2, -height / 2);

      // 1. Draw Grid Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 2. Draw Connections (Bézier curves)
      connections.forEach((conn) => {
        const fromNode = nodes.find((n) => n.id === conn.fromNodeId);
        const toNode = nodes.find((n) => n.id === conn.toNodeId);
        if (!fromNode || !toNode) return;

        const p1 = getNodePos(fromNode, width, height);
        const p2 = getNodePos(toNode, width, height);
        const cp = getCurveControlPoint(p1, p2);

        // Connection line background
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(cp.x, cp.y, p2.x, p2.y);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -frameCount * 0.8;
        ctx.stroke();
        ctx.restore();

        // Pulsing energy wave along connection
        const waveT = (frameCount * 0.02) % 1;
        const wavePos = getBezierPoint(p1, cp, p2, waveT);
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#06b6d4';
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.arc(wavePos.x, wavePos.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Connection Latency / Loss Label
        const midT = 0.5;
        const midPos = getBezierPoint(p1, cp, p2, midT);
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        const labelText = `${conn.latencyMs}ms | ${conn.bandwidthMbps}Mbps`;
        ctx.font = '10px monospace';
        const textWidth = ctx.measureText(labelText).width;
        ctx.beginPath();
        ctx.roundRect(
          midPos.x - textWidth / 2 - 6,
          midPos.y - 10,
          textWidth + 12,
          18,
          6
        );
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, midPos.x, midPos.y);
        ctx.restore();
      });

      // 3. Render Packets Moving on Connections
      packets.forEach((pkt) => {
        if (pkt.status === 'queued' || pkt.status === 'delivered') return;

        const sourceNode = nodes.find((n) => n.id === pkt.currentNodeId);
        const targetNode = nodes.find((n) => n.id === pkt.targetNodeId);
        if (!sourceNode || !targetNode) return;

        const p1 = getNodePos(sourceNode, width, height);
        const p2 = getNodePos(targetNode, width, height);
        const cp = getCurveControlPoint(p1, p2);
        const pos = getBezierPoint(p1, cp, p2, pkt.progressOnConnection);

        const isSelected = selectedPacketId === pkt.id;
        const isHovered = hoveredPacketId === pkt.id;

        ctx.save();

        // Draw packet trail
        const prevT = Math.max(0, pkt.progressOnConnection - 0.08);
        const prevPos = getBezierPoint(p1, cp, p2, prevT);
        const grad = ctx.createLinearGradient(prevPos.x, prevPos.y, pos.x, pos.y);
        grad.addColorStop(0, 'transparent');
        grad.addColorStop(1, pkt.color);

        ctx.beginPath();
        ctx.moveTo(prevPos.x, prevPos.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = isSelected ? 6 : 4;
        ctx.stroke();

        // Draw Packet Capsule Body
        const pktRadius = isSelected || isHovered ? 12 : 9;
        ctx.shadowBlur = isSelected ? 20 : 12;
        ctx.shadowColor = pkt.status === 'lost' ? '#ef4444' : pkt.color;
        ctx.fillStyle = pkt.status === 'lost' ? '#ef4444' : pkt.color;

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pktRadius, 0, Math.PI * 2);
        ctx.fill();

        // Outer halo
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = isSelected ? 2.5 : 1;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, pktRadius + 2, 0, Math.PI * 2);
        ctx.stroke();

        // Packet ID / Sequence Label inside/above packet
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`#${pkt.id}`, pos.x, pos.y);

        // Badge banner above packet
        if (pkt.status === 'retransmitting') {
          ctx.fillStyle = '#f59e0b';
          ctx.font = 'bold 9px sans-serif';
          ctx.fillText(`Retry #${pkt.retryCount}`, pos.x, pos.y - 18);
        } else if (pkt.status === 'delayed') {
          ctx.fillStyle = '#a855f7';
          ctx.font = 'bold 9px sans-serif';
          ctx.fillText(`Delayed`, pos.x, pos.y - 18);
        }

        ctx.restore();
      });

      // 4. Render Particle Explosions for Lost Packets
      explosionsRef.current.forEach((exp, expIdx) => {
        exp.life -= 0.03;
        exp.particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha = Math.max(0, exp.life);

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Floating "Packet Lost" Badge text
        ctx.save();
        ctx.globalAlpha = Math.max(0, exp.life);
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ PACKET LOST', exp.x, exp.y - (1 - exp.life) * 30);
        ctx.restore();

        if (exp.life <= 0) {
          explosionsRef.current.splice(expIdx, 1);
        }
      });

      // 5. Draw Network Nodes
      nodes.forEach((node) => {
        const pos = getNodePos(node, width, height);
        const isSelected = selectedNodeId === node.id;
        const isHovered = hoveredNodeId === node.id;
        const isBeingDragged = draggedNodeId === node.id;

        ctx.save();

        // Node halo / glow
        const haloColor =
          node.type === 'source'
            ? '#06b6d4'
            : node.type === 'destination'
            ? '#10b981'
            : node.type === 'firewall'
            ? '#a855f7'
            : '#3b82f6';

        ctx.shadowBlur = isSelected || isBeingDragged ? 25 : 12;
        ctx.shadowColor = haloColor;

        // Outer Ring
        ctx.strokeStyle = isSelected
          ? '#ffffff'
          : isHovered
          ? haloColor
          : 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';

        const radius = isSelected || isHovered ? 28 : 24;

        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Core Node Fill Circle
        ctx.fillStyle = haloColor;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
        ctx.fill();

        // Queue Badge if congested
        if (node.queueCount > 0) {
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(pos.x + radius - 4, pos.y - radius + 4, 10, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#000000';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`${node.queueCount}`, pos.x + radius - 4, pos.y - radius + 4);
        }

        // Node Label & IP
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(node.label, pos.x, pos.y + radius + 16);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px monospace';
        ctx.fillText(node.ip, pos.x, pos.y + radius + 28);

        // CPU Load Bar
        if (node.type === 'router' || node.type === 'firewall') {
          const barWidth = 36;
          const barHeight = 4;
          const loadRatio = Math.min(1, node.cpuLoad / 100);

          ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.beginPath();
          ctx.roundRect(pos.x - barWidth / 2, pos.y - radius - 10, barWidth, barHeight, 2);
          ctx.fill();

          ctx.fillStyle = loadRatio > 0.8 ? '#ef4444' : loadRatio > 0.5 ? '#f59e0b' : '#10b981';
          ctx.beginPath();
          ctx.roundRect(
            pos.x - barWidth / 2,
            pos.y - radius - 10,
            barWidth * loadRatio,
            barHeight,
            2
          );
          ctx.fill();
        }

        ctx.restore();
      });

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [
    nodes,
    connections,
    packets,
    selectedPacketId,
    selectedNodeId,
    hoveredPacketId,
    hoveredNodeId,
    draggedNodeId,
    zoomLevel,
    getNodePos
  ]);

  // Mouse / Touch Dragging Logic
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);

    // 1. Check if clicked on a node
    for (const node of nodes) {
      const pos = getNodePos(node, canvas.width, canvas.height);
      const dist = Math.hypot(mouseX - pos.x, mouseY - pos.y);
      if (dist <= 30) {
        setDraggedNodeId(node.id);
        setDragOffset({ x: mouseX - pos.x, y: mouseY - pos.y });
        onSelectNode(node);
        soundFx.playClickSound();
        return;
      }
    }

    // 2. Check if clicked on a packet
    for (const pkt of packets) {
      if (pkt.status === 'queued' || pkt.status === 'delivered') continue;
      const sourceNode = nodes.find((n) => n.id === pkt.currentNodeId);
      const targetNode = nodes.find((n) => n.id === pkt.targetNodeId);
      if (!sourceNode || !targetNode) continue;

      const p1 = getNodePos(sourceNode, canvas.width, canvas.height);
      const p2 = getNodePos(targetNode, canvas.width, canvas.height);
      const cp = getCurveControlPoint(p1, p2);
      const pos = getBezierPoint(p1, cp, p2, pkt.progressOnConnection);

      const dist = Math.hypot(mouseX - pos.x, mouseY - pos.y);
      if (dist <= 16) {
        onSelectPacket(pkt);
        soundFx.playClickSound();
        return;
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);

    // If dragging node
    if (draggedNodeId) {
      const padding = 80;
      const newXPercent = Math.max(
        0,
        Math.min(
          100,
          ((mouseX - dragOffset.x - padding) / (canvas.width - padding * 2)) * 100
        )
      );
      const newYPercent = Math.max(
        0,
        Math.min(
          100,
          ((mouseY - dragOffset.y - padding) / (canvas.height - padding * 2)) * 100
        )
      );

      const updatedNodes = nodes.map((n) =>
        n.id === draggedNodeId
          ? { ...n, x: Math.round(newXPercent), y: Math.round(newYPercent) }
          : n
      );
      onUpdateNodes(updatedNodes);
      return;
    }

    // Hover state checks
    let foundNodeHover: string | null = null;
    for (const node of nodes) {
      const pos = getNodePos(node, canvas.width, canvas.height);
      if (Math.hypot(mouseX - pos.x, mouseY - pos.y) <= 30) {
        foundNodeHover = node.id;
        break;
      }
    }
    setHoveredNodeId(foundNodeHover);

    let foundPacketHover: number | null = null;
    for (const pkt of packets) {
      if (pkt.status === 'queued' || pkt.status === 'delivered') continue;
      const sourceNode = nodes.find((n) => n.id === pkt.currentNodeId);
      const targetNode = nodes.find((n) => n.id === pkt.targetNodeId);
      if (!sourceNode || !targetNode) continue;

      const p1 = getNodePos(sourceNode, canvas.width, canvas.height);
      const p2 = getNodePos(targetNode, canvas.width, canvas.height);
      const cp = getCurveControlPoint(p1, p2);
      const pos = getBezierPoint(p1, cp, p2, pkt.progressOnConnection);

      if (Math.hypot(mouseX - pos.x, mouseY - pos.y) <= 16) {
        foundPacketHover = pkt.id;
        break;
      }
    }
    setHoveredPacketId(foundPacketHover);
  };

  const handleMouseUp = () => {
    if (draggedNodeId) {
      setDraggedNodeId(null);
    }
  };

  return (
    <div className="relative w-full rounded-2xl glass-panel border border-slate-800 overflow-hidden shadow-2xl">
      
      {/* Top Topology Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-3 sm:p-4 bg-slate-900/80 border-b border-slate-800/80 gap-2">
        <div className="flex items-center gap-2">
          <Move className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-slate-200 tracking-wide uppercase">
            Interactive Network Topology
          </span>
          <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full hidden sm:inline">
            Drag Routers to Adjust Links
          </span>
        </div>

        <div className="flex items-center gap-2">
          
          <button
            onClick={() => {
              soundFx.playClickSound();
              onAddCustomNode();
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Add Hop Node</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onRandomizeTopology();
            }}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center gap-1 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Randomize</span>
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1"></div>

          <button
            onClick={() => {
              soundFx.playClickSound();
              setZoomLevel((prev) => Math.min(1.5, prev + 0.1));
            }}
            title="Zoom In"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              setZoomLevel((prev) => Math.max(0.7, prev - 0.1));
            }}
            title="Zoom Out"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              setZoomLevel(1);
            }}
            title="Reset Zoom"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="relative w-full h-[520px] bg-slate-950 cyber-grid overflow-hidden cursor-crosshair">
        
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className="w-full h-full block"
        />

        {/* Floating Canvas Legend */}
        <div className="absolute bottom-3 left-3 glass-panel p-2.5 rounded-xl border border-slate-800/80 text-[11px] text-slate-300 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
            <span>Source</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
            <span>Router</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
            <span>Firewall</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span>Destination</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
            <span>Packet Loss</span>
          </div>
        </div>

      </div>

    </div>
  );
};

import React, { useEffect, useRef } from 'react';
import { Play, RotateCcw, BookOpen, ShieldAlert, Zap, Cpu, Network, Radio, Sparkles } from 'lucide-react';
import { soundFx } from '../services/audio';

interface HeroProps {
  onStartSimulation: () => void;
  onResetSimulation: () => void;
  onOpenTutorial: () => void;
  onSelectPreset: (presetName: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onStartSimulation,
  onResetSimulation,
  onOpenTutorial,
  onSelectPreset
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Background animated particle & cyber grid canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 450);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight || 450;
    };
    window.addEventListener('resize', handleResize);

    // Generate floating glowing nodes & packets
    const particles = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: (Math.random() - 0.5) * 0.8,
      radius: Math.random() * 2.5 + 1,
      color: ['#06b6d4', '#3b82f6', '#a855f7', '#10b981', '#ec4899'][
        Math.floor(Math.random() * 5)
      ],
      alpha: Math.random() * 0.7 + 0.3
    }));

    // Grid nodes
    const gridNodes = Array.from({ length: 8 }, (_, i) => ({
      x: (width / 9) * (i + 1),
      y: height * 0.4 + Math.sin(i) * 50,
      label: `POP-${i + 1}`,
      pulse: Math.random() * Math.PI
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw faint cyber grid line connections
      ctx.lineWidth = 0.5;
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw node connection links
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      gridNodes.forEach((node, idx) => {
        if (idx === 0) ctx.moveTo(node.x, node.y);
        else ctx.lineTo(node.x, node.y);
      });
      ctx.stroke();

      // Animate floating packet particles
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Draw glowing particle
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Connect nearby particles with glowing lines
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 90) {
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = (1 - dist / 90) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      // Draw grid nodes with pulsing halos
      gridNodes.forEach((node) => {
        node.pulse += 0.03;
        const radius = 6 + Math.sin(node.pulse) * 2;

        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#06b6d4';
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius * 2.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section className="relative overflow-hidden pt-8 pb-12 px-4 sm:px-6 lg:px-8 border-b border-slate-800/80">
      
      {/* Background canvas */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-80">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>

      {/* Decorative Radial Gradients */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute top-20 -right-20 w-[400px] h-[300px] bg-purple-500/15 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto">
        
        {/* Top Eyebrow Tag */}
        <div className="flex justify-center mb-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill border border-cyan-500/30 text-cyan-300 text-xs font-semibold tracking-wide shadow-lg shadow-cyan-500/10">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Interactive Network Architecture Playground</span>
            <span className="bg-cyan-500/20 text-cyan-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
              v2.5
            </span>
          </div>
        </div>

        {/* Main Heading */}
        <div className="text-center max-w-4xl mx-auto space-y-4">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-tight">
            Journey of{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent underline decoration-cyan-500/30 underline-offset-8">
              Data Packets
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Visualize how packets travel across a network in real time. Inspect headers, simulate latency, drop rates, TCP retransmissions, and packet reassembly.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          
          <button
            onClick={() => {
              soundFx.playClickSound();
              onStartSimulation();
            }}
            className="group relative inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
          >
            <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
            <span>Start Simulation</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onResetSimulation();
            }}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 hover:border-slate-600 transition-all shadow-md"
          >
            <RotateCcw className="w-4 h-4 text-slate-400" />
            <span>Reset</span>
          </button>

          <button
            onClick={() => {
              soundFx.playClickSound();
              onOpenTutorial();
            }}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 hover:border-slate-600 transition-all shadow-md"
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>Documentation & Guide</span>
          </button>

        </div>

        {/* Preset Quick Scenarios */}
        <div className="mt-8 pt-6 border-t border-slate-800/60 max-w-3xl mx-auto">
          <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Quick Scenario Presets:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            
            <button
              onClick={() => {
                soundFx.playClickSound();
                onSelectPreset('standard');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-cyan-950/60 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 text-xs font-medium transition-all flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Standard Gigabit (15 Packets)</span>
            </button>

            <button
              onClick={() => {
                soundFx.playClickSound();
                onSelectPreset('high-loss');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-950/60 text-slate-300 hover:text-rose-300 border border-slate-800 hover:border-rose-500/40 text-xs font-medium transition-all flex items-center gap-1.5"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              <span>Lossy Link (20% Loss + Retransmit)</span>
            </button>

            <button
              onClick={() => {
                soundFx.playClickSound();
                onSelectPreset('udp-flood');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-purple-950/60 text-slate-300 hover:text-purple-300 border border-slate-800 hover:border-purple-500/40 text-xs font-medium transition-all flex items-center gap-1.5"
            >
              <Radio className="w-3.5 h-3.5 text-purple-400" />
              <span>UDP Live Video Stream (50 Packets)</span>
            </button>

            <button
              onClick={() => {
                soundFx.playClickSound();
                onSelectPreset('high-congestion');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-amber-950/60 text-slate-300 hover:text-amber-300 border border-slate-800 hover:border-amber-500/40 text-xs font-medium transition-all flex items-center gap-1.5"
            >
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              <span>Congested Core Routers</span>
            </button>

          </div>
        </div>

        {/* Hero Features Bar */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel p-4 rounded-xl border border-slate-800/80 text-center hover:border-cyan-500/30 transition-colors">
            <div className="text-2xl font-black text-cyan-400 font-mono">60 FPS</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Physics Engine</div>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-slate-800/80 text-center hover:border-blue-500/30 transition-colors">
            <div className="text-2xl font-black text-blue-400 font-mono">TCP / UDP</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Full Protocol Logic</div>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-slate-800/80 text-center hover:border-purple-500/30 transition-colors">
            <div className="text-2xl font-black text-purple-400 font-mono">Interactive</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Draggable Topology</div>
          </div>
          <div className="glass-panel p-4 rounded-xl border border-slate-800/80 text-center hover:border-emerald-500/30 transition-colors">
            <div className="text-2xl font-black text-emerald-400 font-mono">Buffer Map</div>
            <div className="text-xs text-slate-400 mt-1 font-medium">Live File Reassembly</div>
          </div>
        </div>

      </div>
    </section>
  );
};

import React, { useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
  Layers,
  Globe,
  ShieldCheck,
  Zap,
  Check
} from 'lucide-react';
import { soundFx } from '../services/audio';

interface InteractiveTutorialProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InteractiveTutorial: React.FC<InteractiveTutorialProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const tutorialSteps = [
    {
      title: '1. What is a Data Packet?',
      icon: <Layers className="w-6 h-6 text-cyan-400" />,
      content:
        'When files, videos, or messages travel across the Internet, they are broken down into small digital chunks called packets. Each packet contains a Header (source/destination IP, sequence number, protocol flags, and TTL) and a Payload chunk.'
    },
    {
      title: '2. Network Hops & Routing Nodes',
      icon: <Globe className="w-6 h-6 text-blue-400" />,
      content:
        'Packets do not take a straight line! They hop through edge routers, core ISP switches, and firewalls. Each router inspects the packet header destination IP and forwards it along the optimal path.'
    },
    {
      title: '3. TTL (Time-To-Live) & Packet Loss',
      icon: <ShieldCheck className="w-6 h-6 text-rose-400" />,
      content:
        'To prevent infinite routing loops, every packet has a TTL counter (e.g. 64). Each router decrements TTL by 1. If TTL hits 0 or line noise/congestion occurs, the packet is dropped (Lost).'
    },
    {
      title: '4. TCP vs. UDP Protocols',
      icon: <Zap className="w-6 h-6 text-purple-400" />,
      content:
        'TCP ensures 100% reliability by requiring ACKs (Acknowledgements). If a packet is lost, TCP automatically triggers Retransmission. UDP skips ACKs for ultra-fast low-latency streaming (like live video games or VoIP).'
    },
    {
      title: '5. Buffer Reassembly at Destination',
      icon: <Sparkles className="w-6 h-6 text-emerald-400" />,
      content:
        'Packets often arrive out of order! The destination computer places incoming packets into a reassembly buffer, sorts them by Sequence Number, and reconstructs the original file seamlessly.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white tracking-wide">
              Computer Networking Interactive Guide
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

        {/* Step Content */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              {tutorialSteps[currentStep].icon}
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                STEP {currentStep + 1} OF {tutorialSteps.length}
              </span>
              <h4 className="text-lg font-bold text-white">
                {tutorialSteps[currentStep].title}
              </h4>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed font-sans">
            {tutorialSteps[currentStep].content}
          </p>
        </div>

        {/* Step Indicator Dots */}
        <div className="flex justify-center items-center gap-2">
          {tutorialSteps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                soundFx.playClickSound();
                setCurrentStep(idx);
              }}
              className={`h-2 rounded-full transition-all ${
                currentStep === idx ? 'w-8 bg-cyan-400' : 'w-2 bg-slate-800 hover:bg-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Footer Navigation Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <button
            onClick={() => {
              soundFx.playClickSound();
              setCurrentStep((prev) => Math.max(0, prev - 1));
            }}
            disabled={currentStep === 0}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-bold text-xs flex items-center gap-1 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          {currentStep < tutorialSteps.length - 1 ? (
            <button
              onClick={() => {
                soundFx.playClickSound();
                setCurrentStep((prev) => Math.min(tutorialSteps.length - 1, prev + 1));
              }}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1 shadow-lg shadow-cyan-500/20 transition-all"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={() => {
                soundFx.playClickSound();
                onClose();
              }}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Check className="w-4 h-4" />
              Got It! Start Simulation
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

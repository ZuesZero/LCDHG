import React, { useState } from 'react';
import { X, ExternalLink, Activity, ShieldCheck, Cpu, Sliders } from 'lucide-react';
import { DeploymentItem, Language } from '../types';
import { DeploymentCanvas } from './DeploymentCanvas';
import { getT } from '../data/translations';

interface ProjectDetailModalProps {
  item: DeploymentItem | null;
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  language,
}) => {
  const t = getT(language);
  const [controlValue, setControlValue] = useState(85);

  if (!isOpen || !item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#0e1316] border border-[#2e3a42] rounded-lg shadow-2xl overflow-hidden font-mono-tactical text-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#232d34] bg-[#11171a]">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e5b83b] animate-ping" />
            <div>
              <h3 className="font-tech font-bold text-lg text-white uppercase tracking-wider">
                {item.title}
              </h3>
              <p className="text-xs text-gray-400 font-mono-tactical">
                {item.subtitle} // {item.sector}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1e262c] rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Live Visualization Banner */}
          <div className="rounded border border-[#232d34] overflow-hidden">
            <DeploymentCanvas type={item.type} placeholderText={item.placeholderText} />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <span className="text-[11px] text-gray-500 uppercase tracking-wider block">
              Operational Objective
            </span>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              {item.description}
            </p>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {item.metrics.map((m, idx) => (
              <div key={idx} className="bg-[#131a1e] p-3 rounded border border-[#232d34] space-y-1">
                <span className="text-[10px] text-gray-400 uppercase block">{m.label}</span>
                <span className="text-sm font-bold text-[#e5b83b]">{m.value}</span>
              </div>
            ))}
          </div>

          {/* Subsystem Real-time Controls */}
          <div className="bg-[#11171a] p-4 rounded border border-[#232d34] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-gray-300 font-bold uppercase">
                <Sliders className="w-4 h-4 text-[#e5b83b]" />
                <span>Real-Time Output Throttle</span>
              </div>
              <span className="text-[#e5b83b] font-bold">{controlValue}%</span>
            </div>

            <input
              type="range"
              min={10}
              max={100}
              value={controlValue}
              onChange={(e) => setControlValue(Number(e.target.value))}
              className="w-full accent-[#e5b83b] bg-[#1e262c] h-2 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-500">
              <span>Eco-Reserve (10%)</span>
              <span>Nominal (50%)</span>
              <span>Full Overdrive (100%)</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-[#232d34] bg-[#11171a]">
          <span className="text-[11px] text-gray-400">
            Node Status: <span className="text-emerald-400 font-bold">ONLINE & SYNCHRONIZED</span>
          </span>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded text-gray-300 hover:text-white hover:bg-[#161c20] text-xs font-tech font-bold uppercase"
            >
              {t.modal.close}
            </button>
            {item.hasLiveApp && (
              <button
                onClick={() => alert(`Connecting directly to live stream for ${item.title}...`)}
                className="flex items-center gap-1.5 bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-tech font-bold px-4 py-1.5 rounded text-xs uppercase shadow-md transition-all"
              >
                <span>Launch Stream</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

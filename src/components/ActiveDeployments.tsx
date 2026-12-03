import React, { useState } from 'react';
import { LayoutGrid, Globe, MoreVertical, ExternalLink, Edit3, CheckCircle2 } from 'lucide-react';
import { DeploymentCanvas } from './DeploymentCanvas';
import { DeploymentItem, Language } from '../types';
import { getT } from '../data/translations';

interface ActiveDeploymentsProps {
  language: Language;
  onOpenProject: (item: DeploymentItem) => void;
  onOpenLiveApp: (item: DeploymentItem) => void;
}

export const ActiveDeployments: React.FC<ActiveDeploymentsProps> = ({
  language,
  onOpenProject,
  onOpenLiveApp,
}) => {
  const t = getT(language);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Exact data from the screenshot
  const deployments: DeploymentItem[] = [
    {
      id: 'dep-milli',
      title: t.deployments.items.milli.title,
      subtitle: t.deployments.createdWith,
      placeholderText: t.deployments.items.milli.placeholder,
      type: 'drone',
      progress: 95,
      status: 'ACTIVE',
      updatedText: t.deployments.updatedJustNow,
      updatedKey: 'just_now',
      hasLiveApp: true,
      sector: 'Sector 7G-Agri',
      description: 'Autonomous crop yield optimization and multispectral NDVI drone mapping for agricultural sectors.',
      metrics: [
        { label: 'Crop Health Index', value: '98.4%' },
        { label: 'Battery Capacity', value: '88%' },
        { label: 'Coverage Area', value: '1,420 Hectares' },
        { label: 'Active Drones', value: '6 Airborne' },
      ],
    },
    {
      id: 'dep-cloudpulse',
      title: t.deployments.items.cloudpulse.title,
      subtitle: t.deployments.createdWith,
      placeholderText: t.deployments.items.cloudpulse.placeholder,
      type: 'cyber',
      progress: 72,
      status: 'ACTIVE',
      updatedText: t.deployments.updated1d,
      updatedKey: '1d_ago',
      hasLiveApp: false,
      sector: 'Core Cyber-Grid',
      description: 'Enterprise threat detection, anomalous traffic isolation, and intrusion countermeasure dashboard.',
      metrics: [
        { label: 'Network Latency', value: '1.2 ms' },
        { label: 'Firewall Throughput', value: '48.6 Gbps' },
        { label: 'Mitigated Threats', value: '142 / hr' },
        { label: 'Integrity Score', value: '99.98%' },
      ],
    },
    {
      id: 'dep-itsi',
      title: t.deployments.items.itsi.title,
      subtitle: t.deployments.createdWith,
      placeholderText: t.deployments.items.itsi.placeholder,
      type: 'irrigation',
      progress: 96,
      status: 'ACTIVE',
      updatedText: t.deployments.updatedJustNow,
      updatedKey: 'just_now',
      hasLiveApp: true,
      sector: 'Hydro-Grid 03',
      description: 'Variable-rate precision water & nutrient distribution system utilizing real-time soil moisture sensors.',
      metrics: [
        { label: 'Flow Rate', value: '340 L/min' },
        { label: 'Moisture Target', value: 'Optimal (64%)' },
        { label: 'Active Valves', value: '42 Online' },
        { label: 'Water Saved', value: '38.2%' },
      ],
    },
  ];

  return (
    <section className="w-full space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-white">
          <LayoutGrid className="w-5 h-5 text-[#e5b83b]" />
          <h2 className="font-display-tactical font-bold text-lg sm:text-xl tracking-wider uppercase text-white">
            {t.deployments.title}
          </h2>
        </div>

        {/* Global Network Indicator */}
        <div className="flex items-center gap-2 text-xs font-mono-tactical tracking-wider text-gray-400">
          <Globe className="w-4 h-4 text-[#e5b83b]" />
          <span className="font-bold tracking-widest uppercase">{t.deployments.globalNetwork}</span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {deployments.map((card) => {
          const isMenuOpen = activeMenuId === card.id;

          return (
            <div
              key={card.id}
              id={`deployment-card-${card.id}`}
              className="bg-[#0e1316] border border-[#232d34] hover:border-[#384650] rounded-lg overflow-hidden flex flex-col justify-between shadow-lg transition-all duration-200 group"
            >
              {/* Card Header & Canvas Visual */}
              <div className="relative">
                {/* ACTIVE Tag Top Right */}
                <div className="absolute top-3 right-3 z-10">
                  <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono-tactical font-bold tracking-widest text-[#e5b83b] bg-[#0e1316]/90 border border-[#e5b83b]/50 rounded-sm">
                    {t.deployments.statusActive}
                  </span>
                </div>

                {/* Canvas Simulation */}
                <DeploymentCanvas
                  type={card.type}
                  placeholderText={card.placeholderText}
                />
              </div>

              {/* Card Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                {/* Title & 3-dots Menu */}
                <div className="relative flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-tech font-bold text-sm sm:text-base text-gray-100 uppercase tracking-wide group-hover:text-[#e5b83b] transition-colors">
                      {card.title}
                    </h3>
                    <p className="font-mono-tactical text-xs text-gray-400">
                      {card.subtitle}
                    </p>
                  </div>

                  {/* 3-dots Menu Button */}
                  <div className="relative">
                    <button
                      id={`card-menu-btn-${card.id}`}
                      onClick={() => setActiveMenuId(isMenuOpen ? null : card.id)}
                      className="p-1 text-gray-400 hover:text-gray-200 hover:bg-[#1b2328] rounded transition-colors focus:outline-none"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {/* Popover Dropdown */}
                    {isMenuOpen && (
                      <div className="absolute right-0 top-7 w-44 bg-[#11171a] border border-[#2e3940] rounded shadow-2xl py-1 z-30 font-mono-tactical text-xs">
                        <button
                          onClick={() => {
                            setActiveMenuId(null);
                            onOpenProject(card);
                          }}
                          className="w-full text-left px-3 py-2 text-gray-300 hover:bg-[#1e262c] hover:text-[#e5b83b] flex items-center gap-2"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          View Specs
                        </button>
                        <button
                          onClick={() => {
                            setActiveMenuId(null);
                            alert(`Telemetry snapshot for ${card.title} exported to local terminal.`);
                          }}
                          className="w-full text-left px-3 py-2 text-gray-300 hover:bg-[#1e262c] hover:text-[#e5b83b] flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Ping Subsystem
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between font-mono-tactical text-[11px] text-gray-400 tracking-wider">
                    <span>{t.deployments.progressLabel}</span>
                    <span className="text-gray-200 font-bold">{card.progress}%</span>
                  </div>
                  <div className="w-full bg-[#182025] h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#e5b83b] h-full rounded-full transition-all duration-500 shadow-[0_0_8px_#e5b83b]"
                      style={{ width: `${card.progress}%` }}
                    />
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-2 border-t border-[#1e262c] flex items-center justify-between font-mono-tactical text-xs">
                  <span className="text-gray-400 text-[11px]">
                    {card.updatedText}
                  </span>

                  <div className="flex items-center gap-2">
                    {/* LIVE APP button */}
                    {card.hasLiveApp && (
                      <button
                        id={`live-app-btn-${card.id}`}
                        onClick={() => onOpenLiveApp(card)}
                        className="flex items-center gap-1 bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-tech font-bold px-2.5 py-1 rounded text-[11px] uppercase tracking-wider transition-all shadow-sm cursor-pointer"
                      >
                        <span>{t.deployments.liveApp}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}

                    {/* VIEW PROJECT button */}
                    <button
                      id={`view-project-btn-${card.id}`}
                      onClick={() => onOpenProject(card)}
                      className="flex items-center gap-1 text-gray-300 hover:text-white font-tech font-semibold px-2 py-1 text-[11px] uppercase tracking-wider transition-colors cursor-pointer hover:bg-[#161c20] rounded"
                    >
                      <Edit3 className="w-3 h-3 text-[#e5b83b]" />
                      <span>{t.deployments.viewProject}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

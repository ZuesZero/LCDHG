import React, { useState, useEffect } from 'react';
import { Shield, Swords, Rocket, PlusSquare, Activity, BarChart2, ChevronRight, Gauge } from 'lucide-react';
import { SubsystemItem, Language, SubsystemIntegrity } from '../types';
import { getT } from '../data/translations';

interface SystemDiagnosticsProps {
  language: Language;
}

export const SystemDiagnostics: React.FC<SystemDiagnosticsProps> = ({ language }) => {
  const t = getT(language);
  const [selectedSubsystem, setSelectedSubsystem] = useState<string | null>(null);

  // Exact data from the screenshot
  const [subsystems, setSubsystems] = useState<SubsystemItem[]>([
    {
      id: 'sub-1',
      name: 'PERIMETER SHIELDS',
      nameKey: 'perimeter_shields',
      icon: 'shield',
      integrity: 'OPTIMAL',
      powerLoad: 'LOW',
      powerLoadKey: 'low',
      powerPercentage: 24,
      lastCheckSeconds: 164, // 00:02:44
      efficiency: '99.4%',
    },
    {
      id: 'sub-2',
      name: 'WEAPONRY SYSTEMS',
      nameKey: 'weaponry_systems',
      icon: 'swords',
      integrity: 'OPTIMAL',
      powerLoad: 'STANDBY',
      powerLoadKey: 'standby',
      powerPercentage: 12,
      lastCheckSeconds: 4500, // 01:15:00
      efficiency: '100%',
    },
    {
      id: 'sub-3',
      name: 'PROPULSION DRIVE',
      nameKey: 'propulsion_drive',
      icon: 'rocket',
      integrity: 'DEGRADED',
      powerLoad: 'ELEVATED',
      powerLoadKey: 'elevated',
      powerPercentage: 88,
      lastCheckSeconds: 2712, // 00:45:12
      efficiency: '74.2%',
    },
    {
      id: 'sub-4',
      name: 'LIFE SUPPORT',
      nameKey: 'life_support',
      icon: 'cross',
      integrity: 'OPTIMAL',
      powerLoad: 'NOMINAL',
      powerLoadKey: 'nominal',
      powerPercentage: 45,
      lastCheckSeconds: 15, // 00:00:15
      efficiency: '99.8%',
    },
  ]);

  // Live timer tick
  useEffect(() => {
    const interval = setInterval(() => {
      setSubsystems((prev) =>
        prev.map((sub) => {
          const nextSec = sub.lastCheckSeconds > 0 ? sub.lastCheckSeconds - 1 : 3600;
          return { ...sub, lastCheckSeconds: nextSec };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTimestamp = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `T-MINUS ${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const renderIcon = (icon: string) => {
    switch (icon) {
      case 'shield':
        return <Shield className="w-4 h-4 text-[#e5b83b]" />;
      case 'swords':
        return <Swords className="w-4 h-4 text-gray-400" />;
      case 'rocket':
        return <Rocket className="w-4 h-4 text-[#e5b83b]" />;
      case 'cross':
        return <PlusSquare className="w-4 h-4 text-gray-400" />;
      default:
        return <Shield className="w-4 h-4 text-[#e5b83b]" />;
    }
  };

  const renderIntegrityBadge = (integrity: SubsystemIntegrity) => {
    if (integrity === 'OPTIMAL') {
      return (
        <span className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tactical font-bold uppercase tracking-wider text-[#e5b83b] bg-[#e5b83b]/10 border border-[#e5b83b]/40 rounded-sm">
          {t.diagnostics.integrities.OPTIMAL}
        </span>
      );
    }
    if (integrity === 'DEGRADED') {
      return (
        <span className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tactical font-bold uppercase tracking-wider text-[#f59e0b] bg-[#f59e0b]/15 border border-[#f59e0b]/50 rounded-sm">
          {t.diagnostics.integrities.DEGRADED}
        </span>
      );
    }
    return (
      <span className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tactical font-bold uppercase tracking-wider text-[#ef4444] bg-[#ef4444]/15 border border-[#ef4444]/50 rounded-sm">
        {t.diagnostics.integrities.CRITICAL}
      </span>
    );
  };

  const renderPowerLoad = (sub: SubsystemItem) => {
    if (sub.powerLoadKey === 'elevated') {
      return (
        <span className="font-mono-tactical font-bold text-xs sm:text-sm text-[#e5b83b] tracking-wider uppercase">
          {t.diagnostics.powerLoads.elevated}
        </span>
      );
    }
    if (sub.powerLoadKey === 'low') {
      return (
        <span className="font-mono-tactical text-xs sm:text-sm text-gray-300 tracking-wider uppercase">
          {t.diagnostics.powerLoads.low}
        </span>
      );
    }
    if (sub.powerLoadKey === 'standby') {
      return (
        <span className="font-mono-tactical text-xs sm:text-sm text-gray-400 tracking-wider uppercase">
          {t.diagnostics.powerLoads.standby}
        </span>
      );
    }
    return (
      <span className="font-mono-tactical text-xs sm:text-sm text-gray-300 tracking-wider uppercase">
        {t.diagnostics.powerLoads.nominal}
      </span>
    );
  };

  const handleRecalibrate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSubsystems((prev) =>
      prev.map((sub) => {
        if (sub.id === id) {
          return {
            ...sub,
            integrity: 'OPTIMAL',
            powerLoadKey: 'nominal',
            powerLoad: 'NOMINAL',
            powerPercentage: 40,
            lastCheckSeconds: 5,
            efficiency: '99.9%',
          };
        }
        return sub;
      })
    );
  };

  return (
    <section className="w-full space-y-3">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-white">
          <BarChart2 className="w-5 h-5 text-[#e5b83b]" />
          <h2 className="font-display-tactical font-bold text-lg sm:text-xl tracking-wider uppercase text-white">
            {t.diagnostics.title}
          </h2>
        </div>

        {/* Telemetry Indicator */}
        <div className="flex items-center gap-2 text-xs font-mono-tactical tracking-wider text-gray-400">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="font-bold tracking-widest hidden sm:inline">{t.diagnostics.telemetry}</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="w-full bg-[#0e1316] border border-[#232d34] rounded-lg overflow-x-auto shadow-md">
        <table className="w-full text-left border-collapse min-w-[620px]">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-[#232d34] bg-[#11171a] font-mono-tactical text-[11px] sm:text-xs text-gray-400 tracking-wider">
              <th className="py-3.5 px-4 font-semibold uppercase">{t.diagnostics.headers.subsystem}</th>
              <th className="py-3.5 px-4 font-semibold uppercase">{t.diagnostics.headers.integrity}</th>
              <th className="py-3.5 px-4 font-semibold uppercase">{t.diagnostics.headers.powerLoad}</th>
              <th className="py-3.5 px-4 font-semibold uppercase text-right sm:text-left">{t.diagnostics.headers.lastCheck}</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-[#1e262c] text-xs sm:text-sm font-mono-tactical">
            {subsystems.map((sub) => {
              const isSelected = selectedSubsystem === sub.id;
              return (
                <React.Fragment key={sub.id}>
                  <tr
                    id={`diagnostic-row-${sub.id}`}
                    onClick={() => setSelectedSubsystem(isSelected ? null : sub.id)}
                    className={`hover:bg-[#151c20] transition-colors cursor-pointer group ${
                      isSelected ? 'bg-[#151c20]/80' : ''
                    }`}
                  >
                    {/* Subsystem Name */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="p-1 rounded bg-[#161c20] border border-[#2a353c] group-hover:border-[#e5b83b]/40 transition-colors">
                          {renderIcon(sub.icon)}
                        </div>
                        <span className="font-tech font-bold tracking-wider text-gray-200 group-hover:text-white uppercase">
                          {t.diagnostics.subsystems[sub.nameKey]}
                        </span>
                      </div>
                    </td>

                    {/* Integrity */}
                    <td className="py-3.5 px-4">
                      {renderIntegrityBadge(sub.integrity)}
                    </td>

                    {/* Power Load */}
                    <td className="py-3.5 px-4">
                      {renderPowerLoad(sub)}
                    </td>

                    {/* Last Check */}
                    <td className="py-3.5 px-4 text-right sm:text-left">
                      <div className="flex items-center justify-between sm:justify-start gap-3">
                        <span className="text-gray-300 tracking-wider">
                          {formatTimestamp(sub.lastCheckSeconds)}
                        </span>
                        <ChevronRight className={`w-3.5 h-3.5 text-gray-500 transition-transform ${isSelected ? 'rotate-90 text-[#e5b83b]' : 'group-hover:translate-x-1'}`} />
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Subsystem Diagnostics Details */}
                  {isSelected && (
                    <tr className="bg-[#12171a] border-b border-[#232d34]">
                      <td colSpan={4} className="p-4">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono-tactical bg-[#0a0d0f] p-3.5 rounded border border-[#232d34] items-center">
                          <div>
                            <span className="text-gray-500 uppercase block mb-1">Efficiency Output</span>
                            <span className="text-emerald-400 font-bold text-sm">{sub.efficiency}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase block mb-1">Power Draw ({sub.powerPercentage}%)</span>
                            <div className="w-full bg-[#1e262c] h-2 rounded-full overflow-hidden mt-1">
                              <div
                                className={`h-full rounded-full ${
                                  sub.powerPercentage > 80 ? 'bg-[#e5b83b]' : 'bg-emerald-500'
                                }`}
                                style={{ width: `${sub.powerPercentage}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase block mb-1">Relay Status</span>
                            <span className="text-gray-300">Synchronized (Node 04)</span>
                          </div>
                          <div className="flex justify-end">
                            <button
                              id={`recalibrate-btn-${sub.id}`}
                              onClick={(e) => handleRecalibrate(sub.id, e)}
                              className="px-3 py-1.5 rounded bg-[#e5b83b]/10 hover:bg-[#e5b83b]/20 border border-[#e5b83b]/40 text-[#e5b83b] font-bold text-xs uppercase transition-colors"
                            >
                              Recalibrate
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

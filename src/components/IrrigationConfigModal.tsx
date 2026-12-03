import React, { useState, useEffect } from 'react';
import { X, Droplets, CheckCircle2, Sliders, Shield, Wifi, Gauge, Sparkles, ArrowRight } from 'lucide-react';
import { Language } from '../types';
import { getT } from '../data/translations';

export type IrrigationSystemType = 'residential' | 'commercial' | 'agricultural';

interface IrrigationConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  systemType: IrrigationSystemType | null;
  language: Language;
}

export const IrrigationConfigModal: React.FC<IrrigationConfigModalProps> = ({
  isOpen,
  onClose,
  systemType,
  language,
}) => {
  const t = getT(language);
  const it = t.irrigationTable;

  const [zones, setZones] = useState<number>(6);
  const [coverageArea, setCoverageArea] = useState<number>(1200); // sq meters or hectares
  const [activeSensors, setActiveSensors] = useState<Record<string, boolean>>({
    moistureSensors: true,
    dripEmitters: true,
    weatherSync: true,
    nutrientSync: false,
    loraWireless: true,
  });
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  // Set intelligent defaults based on system type
  useEffect(() => {
    if (systemType === 'residential') {
      setZones(4);
      setCoverageArea(850);
      setActiveSensors({
        moistureSensors: true,
        dripEmitters: true,
        weatherSync: true,
        nutrientSync: false,
        loraWireless: false,
      });
    } else if (systemType === 'commercial') {
      setZones(18);
      setCoverageArea(8500);
      setActiveSensors({
        moistureSensors: true,
        dripEmitters: true,
        weatherSync: true,
        nutrientSync: true,
        loraWireless: true,
      });
    } else if (systemType === 'agricultural') {
      setZones(48);
      setCoverageArea(45000);
      setActiveSensors({
        moistureSensors: true,
        dripEmitters: true,
        weatherSync: true,
        nutrientSync: true,
        loraWireless: true,
      });
    }
    setIsSuccess(false);
  }, [systemType]);

  if (!isOpen || !systemType) return null;

  const currentCard = it.cards[systemType];

  const handleToggleSensor = (key: string) => {
    setActiveSensors((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDeploy = () => {
    setIsDeploying(true);
    setTimeout(() => {
      setIsDeploying(false);
      setIsSuccess(true);
    }, 900);
  };

  // Calculate dynamic telemetry
  const estimatedFlowRate = zones * (systemType === 'agricultural' ? 65 : systemType === 'commercial' ? 28 : 9);
  const waterSavings = (32 + (activeSensors.weatherSync ? 6 : 0) + (activeSensors.moistureSensors ? 5 : 0)).toFixed(1);

  return (
    <div 
      id="irrigation-config-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-xl bg-[#0e1317] border border-[#2e3b44] rounded-2xl shadow-2xl overflow-hidden font-sans text-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#232d34] bg-[#11181c]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e5b83b]/10 border border-[#e5b83b]/30 flex items-center justify-center text-[#e5b83b]">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 rounded bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 font-semibold">
                  {currentCard.badge}
                </span>
                <span className="text-xs text-gray-400 font-mono">SPEC_V4.2</span>
              </div>
              <h3 className="font-bold text-lg text-white mt-0.5">
                {currentCard.title}
              </h3>
            </div>
          </div>
          <button
            id="close-irrigation-modal-btn"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-[#1a2328] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          {isSuccess ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#e5b83b]/20 border-2 border-[#e5b83b] mx-auto flex items-center justify-center text-[#e5b83b] animate-bounce shadow-[0_0_20px_rgba(229,184,59,0.3)]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xl font-bold text-white uppercase tracking-wide">
                  {language === 'ES' ? 'Configuración Aprobada' : 'Architecture Confirmed'}
                </h4>
                <p className="text-sm text-gray-300 max-w-md mx-auto">
                  {it.modal.successMsg}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#141c22] border border-[#27353f] max-w-md mx-auto text-left space-y-2 text-xs font-mono text-gray-300">
                <div className="flex justify-between">
                  <span className="text-gray-400">{language === 'ES' ? 'Modo del Sistema:' : 'System Mode:'}</span>
                  <span className="text-[#e5b83b] font-semibold">{currentCard.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">{language === 'ES' ? 'Zonas Asignadas:' : 'Allocated Zones:'}</span>
                  <span className="text-white font-semibold">{zones} {language === 'ES' ? 'Zonas Activas' : 'Active Zones'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">{language === 'ES' ? 'Flujo de Salida:' : 'Flow Output:'}</span>
                  <span className="text-white font-semibold">{estimatedFlowRate} L/min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">{language === 'ES' ? 'Conservación Objetivo:' : 'Target Conservation:'}</span>
                  <span className="text-[#e5b83b] font-semibold">{waterSavings}% {language === 'ES' ? 'Reducción' : 'Reduction'}</span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="mt-4 px-6 py-2.5 bg-[#e5b83b] hover:bg-[#d4a733] text-black font-semibold rounded-xl transition-colors shadow-lg"
              >
                {it.modal.close}
              </button>
            </div>
          ) : (
            <>
              {/* Dynamic Sizing Controls */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono text-gray-300 uppercase tracking-wider flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5 text-[#e5b83b]" />
                    {it.modal.zones}
                  </label>
                  <span className="text-sm font-mono font-bold text-[#e5b83b] bg-[#e5b83b]/10 px-2.5 py-0.5 rounded border border-[#e5b83b]/30">
                    {zones} {language === 'ES' ? 'Zonas' : 'Zones'}
                  </span>
                </div>
                <input
                  type="range"
                  min={systemType === 'residential' ? 2 : systemType === 'commercial' ? 8 : 16}
                  max={systemType === 'residential' ? 12 : systemType === 'commercial' ? 40 : 120}
                  value={zones}
                  onChange={(e) => setZones(parseInt(e.target.value))}
                  className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-mono text-gray-300 uppercase tracking-wider flex items-center gap-2">
                    <Gauge className="w-3.5 h-3.5 text-[#e5b83b]" />
                    {it.modal.acres}
                  </label>
                  <span className="text-sm font-mono font-bold text-white bg-[#1a2329] px-2.5 py-0.5 rounded border border-[#2e3e48]">
                    {coverageArea.toLocaleString()} {systemType === 'agricultural' ? (language === 'ES' ? 'Hectáreas' : 'Hectares') : 'm²'}
                  </span>
                </div>
                <input
                  type="range"
                  min={systemType === 'residential' ? 200 : systemType === 'commercial' ? 2000 : 10000}
                  max={systemType === 'residential' ? 2500 : systemType === 'commercial' ? 25000 : 150000}
                  step={systemType === 'agricultural' ? 1000 : 100}
                  value={coverageArea}
                  onChange={(e) => setCoverageArea(parseInt(e.target.value))}
                  className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                />
              </div>

              {/* Real-time Telemetry Cards */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-[#131b20] border border-[#24313a] space-y-1">
                  <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
                    {it.modal.estimatedFlow}
                  </span>
                  <div className="text-lg font-bold text-white font-mono flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-[#e5b83b]" />
                    {estimatedFlowRate} <span className="text-xs font-normal text-gray-400">L/min</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#131b20] border border-[#24313a] space-y-1">
                  <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider block">
                    {it.modal.waterSaving}
                  </span>
                  <div className="text-lg font-bold text-[#e5b83b] font-mono flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#e5b83b]" />
                    {waterSavings}% <span className="text-xs font-normal text-gray-400">{language === 'ES' ? 'Meta' : 'Target'}</span>
                  </div>
                </div>
              </div>

              {/* Module Toggles */}
              <div className="space-y-2.5 pt-2">
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider block">
                  {it.modal.featuresTitle}
                </span>
                <div className="space-y-2">
                  {[
                    { key: 'moistureSensors', label: currentCard.features[0], icon: Shield },
                    { key: 'dripEmitters', label: currentCard.features[1], icon: Droplets },
                    { key: 'weatherSync', label: currentCard.features[2], icon: Sparkles },
                    { key: 'loraWireless', label: language === 'ES' ? 'Enlace Inalámbrico LoRa / Celular' : 'LoRa Long-Range Wireless Mesh', icon: Wifi },
                  ].map((sensor) => {
                    const Icon = sensor.icon;
                    const isChecked = activeSensors[sensor.key];
                    return (
                      <button
                        key={sensor.key}
                        type="button"
                        onClick={() => handleToggleSensor(sensor.key)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                          isChecked
                            ? 'bg-[#221c0c] border-[#e5b83b]/60 text-white shadow-sm'
                            : 'bg-[#12191d] border-[#222d35] text-gray-400 hover:border-gray-600'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isChecked ? 'text-[#e5b83b]' : 'text-gray-500'}`} />
                          <span className="text-xs sm:text-sm font-medium">{sensor.label}</span>
                        </div>
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          isChecked ? 'bg-[#e5b83b] border-[#e5b83b] text-black' : 'border-gray-600'
                        }`}>
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <button
                id="submit-irrigation-deploy-btn"
                type="button"
                disabled={isDeploying}
                onClick={handleDeploy}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#b3891e] via-[#e5b83b] to-[#b3891e] hover:brightness-110 text-black font-bold text-sm shadow-lg shadow-[#e5b83b]/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 tracking-wide font-mono-tactical"
              >
                {isDeploying ? (
                  <span className="flex items-center gap-2 font-mono">
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    {language === 'ES' ? 'PROCESANDO CONFIGURACIÓN...' : 'PROCESSING SPECIFICATIONS...'}
                  </span>
                ) : (
                  <>
                    <span>{it.modal.deployAction}</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

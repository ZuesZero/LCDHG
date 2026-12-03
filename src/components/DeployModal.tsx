import React, { useState } from 'react';
import { X, ShieldAlert, Rocket, CheckCircle2, Terminal } from 'lucide-react';
import { Language } from '../types';
import { getT } from '../data/translations';

interface DeployModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const DeployModal: React.FC<DeployModalProps> = ({ isOpen, onClose, language }) => {
  const t = getT(language);
  const [selectedSector, setSelectedSector] = useState('Sector 7G-Alpha');
  const [unitType, setUnitType] = useState('Autonomous Recon Squadron');
  const [authKey, setAuthKey] = useState('ALPHA-99-SECURE');
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploySuccess, setDeploySuccess] = useState(false);
  const [deployLog, setDeployLog] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleLaunch = () => {
    setIsDeploying(true);
    setDeployLog(['[SYS] Authorizing deployment sequence...', '[AUTH] Command clearance verified.']);

    setTimeout(() => {
      setDeployLog((prev) => [...prev, '[GRID] Vector locks acquired in ' + selectedSector]);
    }, 600);

    setTimeout(() => {
      setDeployLog((prev) => [...prev, '[THRUST] Launch bay pressurized. Units deployed.']);
      setIsDeploying(false);
      setDeploySuccess(true);
    }, 1400);
  };

  const handleReset = () => {
    setDeploySuccess(false);
    setDeployLog([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0e1316] border border-[#2e3a42] rounded-lg shadow-2xl p-6 space-y-5 text-gray-200 font-mono-tactical">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#232d34] pb-4">
          <div className="flex items-center gap-2.5 text-[#e5b83b]">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="font-tech font-bold text-lg uppercase tracking-wider text-white">
              {t.modal.deployTitle}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white hover:bg-[#1e262c] rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {!deploySuccess ? (
          <div className="space-y-4 text-xs">
            <p className="text-gray-300 leading-relaxed">
              {t.modal.deployDesc}
            </p>

            {/* Target Sector */}
            <div className="space-y-1.5">
              <label className="text-gray-400 block uppercase">{t.modal.sectorTarget}</label>
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="w-full bg-[#141b1f] border border-[#2a353c] text-gray-200 p-2.5 rounded focus:border-[#e5b83b] outline-none"
              >
                <option value="Sector 7G-Alpha">Sector 7G-Alpha (Defensive Perimeter)</option>
                <option value="Sector 4-South">Sector 4-South (Hostile Corridor)</option>
                <option value="Orbital Arc 12">Orbital Arc 12 (High Reconnaissance)</option>
                <option value="Hydro-Grid 03">Hydro-Grid 03 (Agri-Telemetry)</option>
              </select>
            </div>

            {/* Unit Classification */}
            <div className="space-y-1.5">
              <label className="text-gray-400 block uppercase">Unit Taskforce Classification</label>
              <select
                value={unitType}
                onChange={(e) => setUnitType(e.target.value)}
                className="w-full bg-[#141b1f] border border-[#2a353c] text-gray-200 p-2.5 rounded focus:border-[#e5b83b] outline-none"
              >
                <option value="Autonomous Recon Squadron">Autonomous Recon Squadron (Milli Mk.IV)</option>
                <option value="Cyber Defense Grid Core">Cyber Defense Grid Core (CloudPulse Relay)</option>
                <option value="Precision Soil Moisture Matrix">Precision Soil Moisture Matrix (Itsi Array)</option>
                <option value="Heavy Shield Vanguard">Heavy Shield Vanguard (Hierro Class)</option>
              </select>
            </div>

            {/* Override Key */}
            <div className="space-y-1.5">
              <label className="text-gray-400 block uppercase">{t.modal.securityOverride}</label>
              <input
                type="text"
                value={authKey}
                onChange={(e) => setAuthKey(e.target.value)}
                className="w-full bg-[#141b1f] border border-[#2a353c] text-gray-200 p-2.5 rounded focus:border-[#e5b83b] outline-none font-mono-tactical"
              />
            </div>

            {/* Terminal Live Output */}
            {deployLog.length > 0 && (
              <div className="bg-black/70 p-3 rounded border border-[#232d34] space-y-1 text-[11px] text-emerald-400">
                <div className="flex items-center gap-1.5 text-gray-500 pb-1 border-b border-[#232d34]">
                  <Terminal className="w-3 h-3" />
                  <span>LAUNCH LOGS</span>
                </div>
                {deployLog.map((log, idx) => (
                  <div key={idx}>{log}</div>
                ))}
              </div>
            )}

            {/* Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#232d34]">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded text-gray-400 hover:text-white hover:bg-[#161c20] transition-colors uppercase text-xs"
              >
                {t.modal.cancel}
              </button>
              <button
                onClick={handleLaunch}
                disabled={isDeploying}
                className="flex items-center gap-2 bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-tech font-bold px-4 py-2 rounded uppercase tracking-wider text-xs shadow-md transition-all disabled:opacity-50"
              >
                <Rocket className={`w-4 h-4 ${isDeploying ? 'animate-bounce' : ''}`} />
                <span>{isDeploying ? 'ENGAGING...' : t.modal.launchSequence}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Success Screen */
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="font-tech font-bold text-lg text-white uppercase">
              DEPLOYMENT PROTOCOL ENGAGED
            </h4>
            <p className="text-xs text-gray-300 max-w-sm mx-auto">
              Unit <span className="text-[#e5b83b]">{unitType}</span> has been dispatched to{' '}
              <span className="text-[#e5b83b]">{selectedSector}</span> with optimal signal link.
            </p>
            <button
              onClick={handleReset}
              className="bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-tech font-bold px-6 py-2 rounded uppercase tracking-wider text-xs shadow-md transition-all"
            >
              {t.modal.close}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

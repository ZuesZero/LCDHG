import React from 'react';
import { X, Lock, HelpCircle, FileText, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';

interface SecurityModalProps {
  type: 'ENCRYPTION' | 'SUPPORT' | 'INTEL' | 'SETTINGS' | null;
  onClose: () => void;
  language: Language;
}

export const SecurityModal: React.FC<SecurityModalProps> = ({
  type,
  onClose,
  language,
}) => {
  if (!type) return null;

  const isEs = language === 'ES';

  const typeLabels: Record<'ENCRYPTION' | 'SUPPORT' | 'INTEL' | 'SETTINGS', string> = {
    ENCRYPTION: isEs ? 'ENCRIPTACIÓN // INFO DE PROTOCOLO' : 'ENCRYPTION // PROTOCOL INFO',
    SUPPORT: isEs ? 'SOPORTE // INFO DE PROTOCOLO' : 'SUPPORT // PROTOCOL INFO',
    INTEL: isEs ? 'INTELIGENCIA // INFO DE PROTOCOLO' : 'INTEL // PROTOCOL INFO',
    SETTINGS: isEs ? 'CONFIGURACIÓN // INFO DE PROTOCOLO' : 'SETTINGS // PROTOCOL INFO',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0e1316] border border-[#2e3a42] rounded-lg shadow-2xl p-6 space-y-4 text-gray-200 font-mono-tactical">
        <div className="flex items-center justify-between border-b border-[#232d34] pb-4">
          <div className="flex items-center gap-2.5 text-[#e5b83b]">
            {type === 'ENCRYPTION' && <Lock className="w-5 h-5" />}
            {type === 'SUPPORT' && <HelpCircle className="w-5 h-5" />}
            {type === 'INTEL' && <FileText className="w-5 h-5" />}
            {type === 'SETTINGS' && <CheckCircle2 className="w-5 h-5" />}
            <h3 className="font-tech font-bold text-lg uppercase tracking-wider text-white">
              {typeLabels[type]}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white hover:bg-[#1e262c] rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-gray-300">
          {type === 'ENCRYPTION' && (
            <>
              <p className="leading-relaxed">
                {isEs
                  ? 'Todos los nodos de Aegis Command se comunican utilizando algoritmos de cifrado post-cuántico de 4096 bits basados en retículos.'
                  : 'All Aegis Command nodes communicate using 4096-bit post-quantum lattice-based encryption algorithms.'}
              </p>
              <div className="p-3 bg-[#131a1e] rounded border border-[#232d34] space-y-1">
                <div>
                  {isEs ? 'Estado:' : 'Status:'}{' '}
                  <span className="text-emerald-400 font-bold">
                    {isEs ? 'BLOQUEADO Y VERIFICADO' : 'LOCKED & VERIFIED'}
                  </span>
                </div>
                <div>
                  {isEs ? 'Algoritmo:' : 'Algorithm:'}{' '}
                  <span className="text-[#e5b83b]">AES-GCM-256 / KYBER-1024</span>
                </div>
                <div>
                  {isEs ? 'Rotación Activa de Claves:' : 'Active Key Rotation:'}{' '}
                  <span className="text-gray-400">
                    {isEs ? 'Cada 600 segundos' : 'Every 600 seconds'}
                  </span>
                </div>
              </div>
            </>
          )}

          {type === 'SUPPORT' && (
            <>
              <p className="leading-relaxed">
                {isEs
                  ? 'Enlace directo de soporte táctico con el Cuartel General Sector 7G.'
                  : 'Direct tactical support link with Command HQ Sector 7G.'}
              </p>
              <div className="p-3 bg-[#131a1e] rounded border border-[#232d34] space-y-1">
                <div>
                  {isEs ? 'Canal:' : 'Channel:'}{' '}
                  <span className="text-[#e5b83b]">ALPHA-EMERGENCY-LINK</span>
                </div>
                <div>
                  {isEs ? 'Frecuencia:' : 'Frequency:'}{' '}
                  <span className="text-gray-300">
                    {isEs ? 'Subportadora 433.920 MHz' : '433.920 MHz Sub-carrier'}
                  </span>
                </div>
                <div>
                  {isEs ? 'Tiempo Estimado de Respuesta:' : 'Response ETA:'}{' '}
                  <span className="text-emerald-400">
                    {isEs ? '< 15 segundos' : '< 15 seconds'}
                  </span>
                </div>
              </div>
            </>
          )}

          {type === 'INTEL' && (
            <>
              <p className="leading-relaxed">
                {isEs
                  ? 'Informe de inteligencia táctica para el teatro operativo de Los Compas de Hierro.'
                  : 'Tactical intelligence briefing for Los Compas de Hierro operational theater.'}
              </p>
              <div className="p-3 bg-[#131a1e] rounded border border-[#232d34] space-y-1">
                <div>
                  {isEs ? 'Red Operativa:' : 'Operational Grid:'}{' '}
                  <span className="text-[#e5b83b]">
                    {isEs ? 'Sector 7G / Clúster Regional GDL' : 'Sector 7G / GDL Regional Cluster'}
                  </span>
                </div>
                <div>
                  {isEs ? 'Contramedidas Activas:' : 'Active Countermeasures:'}{' '}
                  <span className="text-emerald-400">
                    {isEs ? '3 Escuadrones en Línea' : '3 Squadrons Online'}
                  </span>
                </div>
                <div>
                  {isEs ? 'Nivel de Amenaza:' : 'Threat Rating:'}{' '}
                  <span className="text-[#f59e0b]">DEFCON 3</span>
                </div>
              </div>
            </>
          )}

          {type === 'SETTINGS' && (
            <>
              <p className="leading-relaxed">
                {isEs
                  ? 'Credenciales del perfil de comandante y preferencias de visualización de telemetría.'
                  : 'Commander profile credentials and telemetry display preferences.'}
              </p>
              <div className="p-3 bg-[#131a1e] rounded border border-[#232d34] space-y-2">
                <div>
                  {isEs ? 'Comandante:' : 'Commander:'}{' '}
                  <span className="text-[#e5b83b] font-bold">
                    {isEs ? 'ALFA-1 // LUIS DE LA ROSA' : 'ALPHA-1 // LUIS DE LA ROSA'}
                  </span>
                </div>
                <div>
                  {isEs ? 'Estación:' : 'Station:'}{' '}
                  <span className="text-gray-300">
                    {isEs ? 'Núcleo de Comando Guadalajara' : 'Guadalajara Command Core'}
                  </span>
                </div>
                <div>
                  {isEs ? 'Nivel de Acceso:' : 'Access Clearance:'}{' '}
                  <span className="text-emerald-400 font-bold">
                    {isEs ? 'NIVEL 5 ALTO SECRETO' : 'LEVEL 5 TOP SECRET'}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-tech font-bold px-5 py-1.5 rounded uppercase text-xs tracking-wider transition-all cursor-pointer"
          >
            {isEs ? 'Entendido' : 'Acknowledge'}
          </button>
        </div>
      </div>
    </div>
  );
};

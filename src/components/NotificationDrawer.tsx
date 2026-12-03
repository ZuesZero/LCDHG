import React, { useState, useEffect } from 'react';
import {
  X,
  Bell,
  Plus,
  Edit3,
  Trash2,
  Check,
  RotateCcw,
  AlertTriangle,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { Language } from '../types';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface AlertItem {
  id: string;
  title: string;
  desc: string;
  type: AlertSeverity;
  time: string;
  defaultKey?: 'a1' | 'a2' | 'a3';
}

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

const STORAGE_KEY = 'compas_tactical_alerts_v1';

const DEFAULT_ALERTS: AlertItem[] = [
  {
    id: 'a1',
    defaultKey: 'a1',
    title: 'INCURSIÓN HOSTIL DETECTADA',
    desc: 'Alerta de interferencia electrónica en Sector 4-Sur registrada en T-MENOS 04:30:12.',
    type: 'critical',
    time: 'hace 4m',
  },
  {
    id: 'a2',
    defaultKey: 'a2',
    title: 'CARGA ELEVADA EN PROPULSIÓN',
    desc: 'Banco de propulsores 3 operando al 88% de capacidad.',
    type: 'warning',
    time: 'hace 18m',
  },
  {
    id: 'a3',
    defaultKey: 'a3',
    title: 'CALIBRACIÓN DE ESCUDOS',
    desc: 'Escudos defensivos ciclando al 99.4% de eficiencia.',
    type: 'info',
    time: 'hace 1h',
  },
];

const DEFAULT_TRANSLATIONS: Record<
  'a1' | 'a2' | 'a3',
  Record<Language, { title: string; desc: string; time: string }>
> = {
  a1: {
    EN: {
      title: 'HOSTILE INCURSION DETECTED',
      desc: 'Sector 4-South electronic jamming alert logged at T-MINUS 04:30:12.',
      time: '4m ago',
    },
    ES: {
      title: 'INCURSIÓN HOSTIL DETECTADA',
      desc: 'Alerta de interferencia electrónica en Sector 4-Sur registrada en T-MENOS 04:30:12.',
      time: 'hace 4m',
    },
  },
  a2: {
    EN: {
      title: 'PROPULSION DRIVE ELEVATED LOAD',
      desc: 'Thruster bank 3 heat index operating at 88% capacity.',
      time: '18m ago',
    },
    ES: {
      title: 'CARGA ELEVADA EN PROPULSIÓN',
      desc: 'Banco de propulsores 3 operando al 88% de capacidad.',
      time: 'hace 18m',
    },
  },
  a3: {
    EN: {
      title: 'PERIMETER SHIELD CALIBRATION',
      desc: 'Defensive shields cycling at 99.4% efficiency.',
      time: '1h ago',
    },
    ES: {
      title: 'CALIBRACIÓN DE ESCUDOS',
      desc: 'Escudos defensivos ciclando al 99.4% de eficiencia.',
      time: 'hace 1h',
    },
  },
};

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  const { isAuthorizedUser } = useAuth();
  const isEs = language === 'ES';

  const [alerts, setAlerts] = useState<AlertItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return DEFAULT_ALERTS;
  });

  // Add / Edit form state (strictly for luis.delarosacosio@gmail.com)
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formType, setFormType] = useState<AlertSeverity>('warning');
  const [formTime, setFormTime] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(alerts));
    } catch {
      // ignore storage errors
    }
  }, [alerts]);

  // Close composer/editor if user switches away from authorized account
  useEffect(() => {
    if (!isAuthorizedUser) {
      setIsComposerOpen(false);
      setEditingId(null);
    }
  }, [isAuthorizedUser]);

  if (!isOpen) return null;

  const getDisplayAlert = (item: AlertItem) => {
    if (item.defaultKey && DEFAULT_TRANSLATIONS[item.defaultKey]) {
      const localized = DEFAULT_TRANSLATIONS[item.defaultKey][language];
      return {
        ...item,
        title: localized.title,
        desc: localized.desc,
        time: localized.time,
      };
    }
    return item;
  };

  const openAddForm = () => {
    if (!isAuthorizedUser) return;
    setEditingId(null);
    setFormTitle('');
    setFormDesc('');
    setFormType('warning');
    setFormTime(isEs ? 'ahora' : 'just now');
    setIsComposerOpen(true);
  };

  const openEditForm = (item: AlertItem) => {
    if (!isAuthorizedUser) return;
    const display = getDisplayAlert(item);
    setIsComposerOpen(false);
    setEditingId(item.id);
    setFormTitle(display.title);
    setFormDesc(display.desc);
    setFormType(display.type);
    setFormTime(display.time);
  };

  const handleSaveNewAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorizedUser || !formTitle.trim() || !formDesc.trim()) return;

    const newAlert: AlertItem = {
      id: `alert-${Date.now()}`,
      title: formTitle.trim().toUpperCase(),
      desc: formDesc.trim(),
      type: formType,
      time: formTime.trim() || (isEs ? 'ahora' : 'just now'),
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setIsComposerOpen(false);
    setFormTitle('');
    setFormDesc('');
    setFormTime('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorizedUser || !editingId || !formTitle.trim() || !formDesc.trim()) return;

    setAlerts((prev) =>
      prev.map((item) =>
        item.id === editingId
          ? {
              id: item.id,
              title: formTitle.trim().toUpperCase(),
              desc: formDesc.trim(),
              type: formType,
              time: formTime.trim() || (isEs ? 'editado' : 'edited'),
              // Clear defaultKey so custom edits persist across language toggles
              defaultKey: undefined,
            }
          : item
      )
    );
    setEditingId(null);
    setFormTitle('');
    setFormDesc('');
    setFormTime('');
  };

  const handleDeleteAlert = (id: string) => {
    if (!isAuthorizedUser) return;
    setAlerts((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const handleRestoreDefaults = () => {
    if (!isAuthorizedUser) return;
    setAlerts(DEFAULT_ALERTS);
    setEditingId(null);
    setIsComposerOpen(false);
  };

  const severityLabel = (sev: AlertSeverity) => {
    if (sev === 'critical') return isEs ? 'Crítica (Rojo)' : 'Critical (Red)';
    if (sev === 'warning') return isEs ? 'Advertencia (Ámbar)' : 'Warning (Amber)';
    return isEs ? 'Informativa (Gris)' : 'Info (Slate)';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-md bg-[#0e1316] border-l border-[#2e3a42] h-full shadow-2xl flex flex-col font-mono-tactical text-gray-200">
        {/* Header */}
        <div className="p-4 border-b border-[#232d34] flex items-center justify-between bg-[#11171a]">
          <div className="flex items-center gap-2 text-[#e5b83b]">
            <Bell className="w-5 h-5" />
            <h3 className="font-tech font-bold text-base uppercase tracking-wider text-white">
              {isEs ? 'ALERTAS' : 'ALERTS'}
            </h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#1a2228] border border-[#2d3942] text-gray-300">
              {alerts.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isAuthorizedUser && (
              <button
                type="button"
                id="btn-add-alert"
                onClick={openAddForm}
                title={
                  isEs
                    ? `Agregar nueva alerta (${AUTHORIZED_USER_EMAIL})`
                    : `Add new alert (${AUTHORIZED_USER_EMAIL})`
                }
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#e5b83b] hover:bg-[#f3c64c] text-black font-tech font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-[0_0_10px_rgba(229,184,59,0.25)]"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{isEs ? 'Agregar' : 'Add'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={isEs ? 'Cerrar' : 'Close'}
              className="p-1 text-gray-400 hover:text-white hover:bg-[#1e262c] rounded transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* New Alert Composer (Authorized User Only) */}
        {isAuthorizedUser && isComposerOpen && (
          <form
            onSubmit={handleSaveNewAlert}
            className="p-4 border-b border-[#2e3a42] bg-[#12191e] space-y-3 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-tech font-bold uppercase tracking-wider text-[#e5b83b]">
                {isEs ? 'NUEVA ALERTA' : 'NEW ALERT'}
              </span>
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[10px] text-gray-400 uppercase mb-1">
                {isEs ? 'Título de la Alerta *' : 'Alert Title *'}
              </label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder={isEs ? 'ej. REUNIÓN DE ESCUADRÓN' : 'e.g. SQUADRON BRIEFING'}
                className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2.5 py-1.5 text-white outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-gray-400 uppercase mb-1">
                {isEs ? 'Mensaje / Descripción *' : 'Message / Description *'}
              </label>
              <textarea
                rows={2}
                required
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder={
                  isEs
                    ? 'Escribe el detalle de la alerta...'
                    : 'Write alert details...'
                }
                className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2.5 py-1.5 text-white outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-gray-400 uppercase mb-1">
                  {isEs ? 'Nivel / Color' : 'Severity / Color'}
                </label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as AlertSeverity)}
                  className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2 py-1.5 text-white outline-none"
                >
                  <option value="critical">{severityLabel('critical')}</option>
                  <option value="warning">{severityLabel('warning')}</option>
                  <option value="info">{severityLabel('info')}</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-gray-400 uppercase mb-1">
                  {isEs ? 'Marca de Tiempo' : 'Timestamp'}
                </label>
                <input
                  type="text"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  placeholder={isEs ? 'ahora' : 'just now'}
                  className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2.5 py-1.5 text-white outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsComposerOpen(false)}
                className="px-3 py-1.5 rounded text-gray-400 hover:text-white hover:bg-[#1b242a] uppercase cursor-pointer"
              >
                {isEs ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#e5b83b] hover:bg-[#f3c64c] text-black font-tech font-bold uppercase cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isEs ? 'Publicar Alerta' : 'Post Alert'}</span>
              </button>
            </div>
          </form>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {alerts.length === 0 ? (
            <div className="py-12 text-center space-y-3 text-xs text-gray-400">
              <p>{isEs ? 'No hay alertas activas en este momento.' : 'No active alerts at this time.'}</p>
              {isAuthorizedUser && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={openAddForm}
                    className="px-3 py-1.5 rounded bg-[#e5b83b] hover:bg-[#f3c64c] text-black font-tech font-bold uppercase cursor-pointer"
                  >
                    {isEs ? 'Escribir Alerta' : 'Write Alert'}
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreDefaults}
                    className="flex items-center gap-1 px-3 py-1.5 rounded bg-[#182025] hover:bg-[#222d34] text-gray-300 border border-[#2e3940] uppercase cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isEs ? 'Restaurar' : 'Restore'}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            alerts.map((rawItem) => {
              const item = getDisplayAlert(rawItem);
              const isEditingThis = isAuthorizedUser && editingId === item.id;

              if (isEditingThis) {
                return (
                  <form
                    key={item.id}
                    onSubmit={handleSaveEdit}
                    className="p-3.5 rounded border border-[#e5b83b]/70 bg-[#12191e] space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between text-[#e5b83b] font-tech font-bold uppercase">
                      <span>{isEs ? 'EDITAR ALERTA' : 'EDIT ALERT'}</span>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-gray-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder={isEs ? 'Título' : 'Title'}
                      className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2.5 py-1.5 text-white outline-none"
                    />

                    <textarea
                      rows={2}
                      required
                      value={formDesc}
                      onChange={(e) => setFormDesc(e.target.value)}
                      placeholder={isEs ? 'Descripción' : 'Description'}
                      className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2.5 py-1.5 text-white outline-none resize-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={formType}
                        onChange={(e) => setFormType(e.target.value as AlertSeverity)}
                        className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2 py-1.5 text-white outline-none"
                      >
                        <option value="critical">{severityLabel('critical')}</option>
                        <option value="warning">{severityLabel('warning')}</option>
                        <option value="info">{severityLabel('info')}</option>
                      </select>

                      <input
                        type="text"
                        value={formTime}
                        onChange={(e) => setFormTime(e.target.value)}
                        placeholder={isEs ? 'Tiempo (ej. ahora)' : 'Time (e.g. now)'}
                        className="w-full bg-[#0b0e11] border border-[#2c3842] focus:border-[#e5b83b] rounded px-2.5 py-1.5 text-white outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-2.5 py-1 rounded text-gray-400 hover:text-white hover:bg-[#1b242a] uppercase cursor-pointer"
                      >
                        {isEs ? 'Cancelar' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="flex items-center gap-1 px-3 py-1 rounded bg-[#e5b83b] hover:bg-[#f3c64c] text-black font-tech font-bold uppercase cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isEs ? 'Guardar' : 'Save'}</span>
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded border text-xs space-y-1.5 transition-colors ${
                    item.type === 'critical'
                      ? 'bg-[#ef4444]/10 border-[#ef4444]/40 text-gray-200'
                      : item.type === 'warning'
                      ? 'bg-[#f59e0b]/10 border-[#f59e0b]/40 text-gray-200'
                      : 'bg-[#141b1f] border-[#232d34] text-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {item.type === 'critical' ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-[#f87171] flex-shrink-0" />
                      ) : item.type === 'warning' ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-[#fbbf24] flex-shrink-0" />
                      ) : (
                        <Info className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      )}
                      <span className="font-tech font-bold uppercase tracking-wider text-white truncate">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[10px] text-gray-400">{item.time}</span>
                      {isAuthorizedUser && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditForm(rawItem)}
                            title={isEs ? 'Editar alerta' : 'Edit alert'}
                            className="p-1 text-gray-400 hover:text-[#e5b83b] hover:bg-black/30 rounded transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAlert(item.id)}
                            title={isEs ? 'Eliminar alerta' : 'Delete alert'}
                            className="p-1 text-gray-400 hover:text-[#f87171] hover:bg-black/30 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-300 leading-relaxed text-[11px]">{item.desc}</p>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#232d34] bg-[#11171a] space-y-2">
          {isAuthorizedUser && alerts.length > 0 && (
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="w-full flex items-center justify-center gap-1.5 bg-[#12181c] hover:bg-[#192127] text-gray-400 hover:text-gray-200 font-mono-tactical py-1.5 rounded text-[11px] uppercase tracking-wider transition-colors border border-[#232d34] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isEs ? 'RESTAURAR ALERTAS POR DEFECTO' : 'RESTORE DEFAULT ALERTS'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-[#182025] hover:bg-[#202a30] text-gray-200 font-tech font-bold py-2 rounded text-xs uppercase tracking-wider transition-colors border border-[#2e3940] cursor-pointer"
          >
            {isEs ? 'RECONOCER TODAS LAS ALERTAS' : 'ACKNOWLEDGE ALL ALERTS'}
          </button>
        </div>
      </div>
    </div>
  );
};

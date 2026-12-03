import React, { useState, useEffect } from 'react';
import {
  Target,
  Radio,
  AlertTriangle,
  Droplets,
  Wrench,
  Zap,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Dumbbell,
  Users,
  Heart,
  Flame,
  X,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { ActivityLogItem, Language, ActivityStatus, ActivityPriority } from '../types';
import { getT } from '../data/translations';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import { CLOUD_SYNC_EVENT, writeCloudEntry } from '../utils/cloudSync';

interface TacticalActivityLogProps {
  language: Language;
  onSelectOperation?: (item: ActivityLogItem) => void;
}

const STORAGE_KEY = 'compas_hierro_activities_v1';

export const TacticalActivityLog: React.FC<TacticalActivityLogProps> = ({
  language,
  onSelectOperation,
}) => {
  const { isAuthorizedUser, currentUserEmail } = useAuth();
  const t = getT(language);
  const isEs = language === 'ES';
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCalendarHovered, setIsCalendarHovered] = useState(false);
  const [calendarMonthDate, setCalendarMonthDate] = useState<Date>(() => new Date());

  // Default initial activities
  const getDefaultActivities = (): ActivityLogItem[] => [
    {
      id: 'act-1',
      activity: 'COMMUNITY CALISTHENICS & CONDITIONING',
      activityKey: 'exercise_session',
      icon: 'dumbbell',
      status: 'IN PROGRESS',
      scheduleText: 'TODAY • 06:30 - 08:00 AM',
      timestampSeconds: 236, // Live countdown
      priority: 'HIGH PRIORITY',
      details: 'High-intensity calisthenics, functional strength circuits, and outdoor teamwork drills at Parque Metropolitano.',
      sector: 'Parque Metropolitano GDL',
      category: 'EXERCISE',
    },
    {
      id: 'act-2',
      activity: 'SOCIAL LABOR & REFORESTATION DRIVE',
      activityKey: 'social_labor',
      icon: 'heart',
      status: 'SCHEDULED',
      scheduleText: 'AUG 30, 2026 • 08:00 AM',
      priority: 'HIGH PRIORITY',
      details: 'Community volunteering, tree planting, and local park rehabilitation in collaboration with neighborhood councils.',
      sector: 'Bosque La Primavera Sector Norte',
      category: 'SOCIAL',
    },
    {
      id: 'act-3',
      activity: 'TEAM WORK & LEADERSHIP STRATEGY',
      activityKey: 'teamwork_workshop',
      icon: 'users',
      status: 'SCHEDULED',
      scheduleText: 'AUG 31, 2026 • 18:30 PM',
      priority: 'ROUTINE',
      details: 'Personal development workshop, peer-to-peer accountability circles, and collective goal setting.',
      sector: 'Centro Comunitario Hierro GDL',
      category: 'TEAMWORK',
    },
    {
      id: 'act-4',
      activity: 'DRONE SOIL & MOISTURE SURVEY',
      activityKey: 'drone_survey',
      icon: 'target',
      status: 'SCHEDULED',
      scheduleText: 'SEP 01, 2026 • 07:00 AM',
      priority: 'ROUTINE',
      details: t.activityLog.details.drone_survey,
      sector: t.activityLog.sectors.sector_all,
      category: 'SURVEY',
    },
    {
      id: 'act-5',
      activity: 'AUTOMATED DEEP-ROOT IRRIGATION',
      activityKey: 'deep_root_irrigation',
      icon: 'droplet',
      status: 'COMPLETED',
      scheduleText: 'AUG 29, 2026 • 04:00 AM',
      priority: 'OPTIMAL',
      details: t.activityLog.details.deep_root_irrigation,
      sector: t.activityLog.sectors.sector_alpha,
      category: 'IRRIGATION',
    },
  ];

  // Initialize from localStorage or defaults
  const [items, setItems] = useState<ActivityLogItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage parsing error
    }
    return getDefaultActivities();
  });

  // Listen for live cloud sync updates
  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setItems(parsed);
          }
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener(CLOUD_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(CLOUD_SYNC_EVENT, handleSync);
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage error
    }
  }, [items]);

  // Live timer tick for active in-progress activity
  useEffect(() => {
    const interval = setInterval(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.status === 'IN PROGRESS' && item.timestampSeconds !== undefined) {
            const nextSec = item.timestampSeconds > 0 ? item.timestampSeconds - 1 : 0;
            return { ...item, timestampSeconds: nextSec };
          }
          return item;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Form State for New Activity
  const [formActivity, setFormActivity] = useState('');
  const [formCategory, setFormCategory] = useState<'EXERCISE' | 'SOCIAL' | 'TEAMWORK' | 'SURVEY' | 'IRRIGATION' | 'MAINTENANCE'>('EXERCISE');
  const [formIcon, setFormIcon] = useState<'dumbbell' | 'heart' | 'users' | 'target' | 'droplet' | 'wrench' | 'flame'>('dumbbell');
  const [formStatus, setFormStatus] = useState<ActivityStatus>('SCHEDULED');
  const [formPriority, setFormPriority] = useState<ActivityPriority>('HIGH PRIORITY');
  const [formSchedule, setFormSchedule] = useState('SEP 05, 2026 • 07:00 AM');
  const [formSector, setFormSector] = useState('Parque Metropolitano GDL');
  const [formDetails, setFormDetails] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCategoryChange = (cat: 'EXERCISE' | 'SOCIAL' | 'TEAMWORK' | 'SURVEY' | 'IRRIGATION' | 'MAINTENANCE') => {
    setFormCategory(cat);
    switch (cat) {
      case 'EXERCISE':
        setFormIcon('dumbbell');
        if (!formSector || formSector === 'Sector 7G-Alpha') setFormSector('Parque Metropolitano GDL');
        break;
      case 'SOCIAL':
        setFormIcon('heart');
        if (!formSector) setFormSector('Comunidad GDL Sector 4');
        break;
      case 'TEAMWORK':
        setFormIcon('users');
        if (!formSector) setFormSector('Sede Central Los Compas');
        break;
      case 'SURVEY':
        setFormIcon('target');
        break;
      case 'IRRIGATION':
        setFormIcon('droplet');
        break;
      case 'MAINTENANCE':
        setFormIcon('wrench');
        break;
    }
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formActivity.trim()) return;

    const newActivity: ActivityLogItem = {
      id: `act-${Date.now()}`,
      activity: formActivity.trim().toUpperCase(),
      icon: formIcon,
      status: formStatus,
      scheduleText: formSchedule.trim() || 'UPCOMING • 08:00 AM',
      timestampSeconds: formStatus === 'IN PROGRESS' ? 3600 : undefined,
      priority: formPriority,
      details: formDetails.trim() || 'Scheduled activity with Los Compas de Hierro personal development community.',
      sector: formSector.trim() || 'GDL Sector 7G',
      category: formCategory,
    };

    const nextItems = [newActivity, ...items];
    setItems(nextItems);
    void writeCloudEntry('activity_log', STORAGE_KEY, nextItems);
    setIsAddModalOpen(false);
    showToast(language === 'ES' ? '¡Actividad agregada con éxito!' : 'Activity scheduled successfully!');

    // Reset Form
    setFormActivity('');
    setFormDetails('');
  };

  const handleDeleteActivity = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const nextItems = items.filter((item) => item.id !== id);
    setItems(nextItems);
    void writeCloudEntry('activity_log', STORAGE_KEY, nextItems);
    if (selectedId === id) setSelectedId(null);
    setItemToDelete(null);
    showToast(language === 'ES' ? 'Actividad eliminada' : 'Activity removed');
  };

  const handleRestoreDefaults = () => {
    const defaults = getDefaultActivities();
    setItems(defaults);
    void writeCloudEntry('activity_log', STORAGE_KEY, defaults);
    showToast(language === 'ES' ? 'Actividades restauradas' : 'Defaults restored');
  };

  const formatCountdown = (seconds?: number) => {
    if (seconds === undefined) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `T-MINUS 00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case 'dumbbell':
        return <Dumbbell className="w-4 h-4 text-[#e5b83b]" />;
      case 'heart':
        return <Heart className="w-4 h-4 text-[#ef4444]" />;
      case 'users':
        return <Users className="w-4 h-4 text-emerald-400" />;
      case 'flame':
        return <Flame className="w-4 h-4 text-orange-400" />;
      case 'target':
        return <Target className="w-4 h-4 text-[#e5b83b]" />;
      case 'droplet':
        return <Droplets className="w-4 h-4 text-cyan-400" />;
      case 'wrench':
        return <Wrench className="w-4 h-4 text-[#ef4444]" />;
      case 'leaf':
        return <Zap className="w-4 h-4 text-emerald-400" />;
      case 'radar':
        return <Radio className="w-4 h-4 text-gray-400" />;
      case 'alert-triangle':
        return <AlertTriangle className="w-4 h-4 text-[#ef4444]" />;
      default:
        return <Calendar className="w-4 h-4 text-[#e5b83b]" />;
    }
  };

  const renderStatusBadge = (status: string) => {
    if (status === 'IN PROGRESS') {
      return (
        <span className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tactical font-bold uppercase tracking-wider text-[#e5b83b] bg-[#e5b83b]/10 border border-[#e5b83b]/40 rounded-sm animate-pulse">
          {t.activityLog.statuses['IN PROGRESS'] || 'IN PROGRESS'}
        </span>
      );
    }
    if (status === 'URGENT' || status === 'CRITICAL') {
      return (
        <span className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tactical font-bold uppercase tracking-wider text-[#f87171] bg-[#ef4444]/15 border border-[#ef4444]/50 rounded-sm shadow-[0_0_8px_rgba(239,68,68,0.2)]">
          {t.activityLog.statuses['URGENT'] || 'URGENT'}
        </span>
      );
    }
    if (status === 'SCHEDULED') {
      return (
        <span className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tactical font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 border border-cyan-700/40 rounded-sm">
          {t.activityLog.statuses['SCHEDULED'] || 'SCHEDULED'}
        </span>
      );
    }
    return (
      <span className="inline-block px-2.5 py-0.5 text-[11px] font-mono-tactical font-bold uppercase tracking-wider text-gray-400 bg-[#161c20] border border-[#2e3940] rounded-sm">
        {t.activityLog.statuses['COMPLETED'] || 'COMPLETED'}
      </span>
    );
  };

  const renderPriority = (priority: string) => {
    if (priority === 'HIGH PRIORITY' || priority === 'ELEVATED') {
      return (
        <span className="font-mono-tactical font-bold text-xs sm:text-sm text-[#e5b83b] tracking-wider uppercase">
          {t.activityLog.threats['HIGH PRIORITY'] || 'HIGH PRIORITY'}
        </span>
      );
    }
    if (priority === 'URGENT' || priority === 'SEVERE') {
      return (
        <span className="font-mono-tactical font-bold text-xs sm:text-sm text-[#f87171] tracking-wider uppercase">
          {t.activityLog.threats['URGENT'] || 'URGENT'}
        </span>
      );
    }
    if (priority === 'OPTIMAL') {
      return (
        <span className="font-mono-tactical font-bold text-xs sm:text-sm text-emerald-400 tracking-wider uppercase">
          {t.activityLog.threats['OPTIMAL'] || 'OPTIMAL'}
        </span>
      );
    }
    return (
      <span className="font-mono-tactical font-bold text-xs sm:text-sm text-gray-300 tracking-wider uppercase">
        {t.activityLog.threats['ROUTINE'] || 'ROUTINE'}
      </span>
    );
  };

  return (
    <section className="w-full space-y-3 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-0 right-0 z-50 flex items-center gap-2 bg-[#121a1d] border border-[#e5b83b] text-[#e5b83b] px-4 py-2 rounded shadow-lg text-xs font-mono-tactical animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-[#e5b83b]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-white">
          <div className="grid grid-cols-2 gap-0.5 w-4 h-4 p-0.5 border border-[#e5b83b] rounded-sm">
            <span className="bg-[#e5b83b] rounded-[0.5px]" />
            <span className="bg-[#e5b83b] rounded-[0.5px]" />
            <span className="bg-[#e5b83b] rounded-[0.5px]" />
            <span className="bg-[#e5b83b] rounded-[0.5px]" />
          </div>
          <h2 className="font-display-tactical font-bold text-lg sm:text-xl tracking-wider uppercase text-white">
            {t.activityLog.title}
          </h2>
        </div>

        {/* Action Controls: Add Activity Button & Cycle Badge */}
        <div className="flex items-center gap-2.5">
          {isAuthorizedUser && (
            <button
              id="btn-add-new-activity"
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono-tactical font-bold uppercase tracking-wider text-black bg-[#e5b83b] hover:bg-[#f3c64c] active:scale-95 transition-all rounded shadow-[0_0_12px_rgba(229,184,59,0.3)] cursor-pointer"
              title={`Authorized access: ${AUTHORIZED_USER_EMAIL}`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>{t.activityLog.addActivityButton || 'ADD ACTIVITY'}</span>
            </button>
          )}

          <div
            className="relative"
            onMouseEnter={() => {
              setCalendarMonthDate(new Date());
              setIsCalendarHovered(true);
            }}
            onMouseLeave={() => setIsCalendarHovered(false)}
          >
            <button
              id="btn-activity-date-badge"
              type="button"
              onClick={() => {
                setCalendarMonthDate(new Date());
                setIsCalendarHovered((prev) => !prev);
              }}
              aria-expanded={isCalendarHovered}
              aria-label={isEs ? 'Ver calendario del mes actual' : 'View current month calendar'}
              className={`flex items-center gap-2 text-xs font-mono-tactical tracking-wider bg-[#0e1316] border px-3 py-1.5 rounded transition-colors cursor-pointer ${
                isCalendarHovered
                  ? 'border-[#e5b83b] text-white shadow-[0_0_12px_rgba(229,184,59,0.2)]'
                  : 'border-[#232d34] text-gray-400 hover:border-[#e5b83b]/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5 text-[#e5b83b]" />
              <span className="font-bold text-gray-300">
                {(() => {
                  const now = new Date();
                  const shortMonth = now
                    .toLocaleDateString(isEs ? 'es-MX' : 'en-US', { month: 'short' })
                    .replace(/\./g, '')
                    .toUpperCase();
                  return `${shortMonth} - ${now.getFullYear()}`;
                })()}
              </span>
            </button>

            {isCalendarHovered && (() => {
              const today = new Date();
              const year = calendarMonthDate.getFullYear();
              const month = calendarMonthDate.getMonth();
              const firstDayOfWeek = new Date(year, month, 1).getDay();
              const daysInMonth = new Date(year, month + 1, 0).getDate();
              const monthLabel = calendarMonthDate.toLocaleDateString(
                isEs ? 'es-MX' : 'en-US',
                { month: 'long', year: 'numeric' }
              );
              const weekdays = isEs
                ? ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá']
                : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

              const cells: Array<number | null> = [
                ...Array.from({ length: firstDayOfWeek }, () => null),
                ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
              ];

              return (
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full pt-2 z-50 w-[280px] sm:w-[300px]">
                  <div
                    id="date-hover-calendar"
                    className="bg-[#0c1115] border border-[#e5b83b]/60 rounded-lg shadow-[0_18px_45px_rgba(0,0,0,0.88)] p-3.5 font-mono-tactical"
                  >
                    {/* Calendar Header */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#232d34]">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonthDate(new Date(year, month - 1, 1))
                        }
                        aria-label={isEs ? 'Mes anterior' : 'Previous month'}
                        className="p-1 rounded text-gray-400 hover:text-[#e5b83b] hover:bg-[#161e24] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        {monthLabel}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonthDate(new Date(year, month + 1, 1))
                        }
                        aria-label={isEs ? 'Mes siguiente' : 'Next month'}
                        className="p-1 rounded text-gray-400 hover:text-[#e5b83b] hover:bg-[#161e24] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Weekday Labels */}
                    <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
                      {weekdays.map((day, idx) => (
                        <div
                          key={day}
                          className={`text-[10px] font-bold uppercase py-1 ${
                            idx === 0 ? 'text-[#e5b83b]' : 'text-gray-500'
                          }`}
                        >
                          {day}
                        </div>
                      ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {cells.map((dayNum, index) => {
                        if (dayNum === null) {
                          return <div key={`empty-${index}`} className="h-8" />;
                        }
                        const isToday =
                          dayNum === today.getDate() &&
                          month === today.getMonth() &&
                          year === today.getFullYear();
                        const isSunday = new Date(year, month, dayNum).getDay() === 0;

                        return (
                          <div
                            key={`day-${dayNum}`}
                            className={`h-8 rounded flex items-center justify-center text-xs transition-colors ${
                              isToday
                                ? 'bg-[#e5b83b] text-black font-extrabold shadow-[0_0_10px_rgba(229,184,59,0.45)]'
                                : isSunday
                                  ? 'bg-[#e5b83b]/10 text-[#e5b83b] border border-[#e5b83b]/30 font-semibold'
                                  : 'text-gray-300 hover:bg-[#161e24]'
                            }`}
                          >
                            {dayNum}
                          </div>
                        );
                      })}
                    </div>

                    {/* Footer Legend */}
                    <div className="mt-3 pt-2.5 border-t border-[#232d34] flex items-center justify-between text-[10px] text-gray-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#e5b83b]" />
                        {isEs ? 'Hoy' : 'Today'}
                      </span>
                      <span className="text-[#e5b83b]">
                        {isEs ? 'Dom · Colomos 10:00 AM' : 'Sun · Colomos 10:00 AM'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="w-full bg-[#0e1316] border border-[#232d34] rounded-lg overflow-x-auto shadow-md">
        {items.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-3">
            <p className="text-gray-400 font-mono-tactical text-xs tracking-wider">
              {t.activityLog.emptyState || 'NO SCHEDULED ACTIVITIES RECORDED'}
            </p>
            {isAuthorizedUser && (
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-4 py-2 text-xs font-mono-tactical font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] rounded cursor-pointer"
                >
                  {t.activityLog.addActivityButton || 'ADD ACTIVITY'}
                </button>
                <button
                  onClick={handleRestoreDefaults}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono-tactical text-gray-400 hover:text-white bg-[#161c20] border border-[#2e3940] rounded cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.activityLog.resetDefaults || 'RESTORE DEFAULTS'}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[640px]">
            {/* Table Header */}
            <thead>
              <tr className="border-b border-[#232d34] bg-[#11171a] font-mono-tactical text-[11px] sm:text-xs text-gray-400 tracking-wider">
                <th className="py-3.5 px-4 font-semibold uppercase">{t.activityLog.headers.operation}</th>
                <th className="py-3.5 px-4 font-semibold uppercase">{t.activityLog.headers.status}</th>
                <th className="py-3.5 px-4 font-semibold uppercase">{t.activityLog.headers.timestamp}</th>
                <th className="py-3.5 px-4 font-semibold uppercase">{t.activityLog.headers.threatLevel}</th>
                <th className="py-3.5 px-4 font-semibold uppercase text-right w-16"></th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-[#1e262c] text-xs sm:text-sm font-mono-tactical">
              {items.map((item) => {
                const isSelected = selectedId === item.id;
                const localizedTitle =
                  (item.activityKey && t.activityLog.operations[item.activityKey as keyof typeof t.activityLog.operations]) ||
                  item.activity;
                const localizedDetails =
                  (item.activityKey && t.activityLog.details[item.activityKey as keyof typeof t.activityLog.details]) ||
                  item.details;

                return (
                  <React.Fragment key={item.id}>
                    <tr
                      id={`log-row-${item.id}`}
                      onClick={() => {
                        setSelectedId(isSelected ? null : item.id);
                        if (onSelectOperation) onSelectOperation(item);
                      }}
                      className={`hover:bg-[#151c20] transition-colors cursor-pointer group ${
                        isSelected ? 'bg-[#151c20]/80' : ''
                      }`}
                    >
                      {/* Activity / Operation */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="p-1.5 rounded bg-[#161c20] border border-[#2a353c] group-hover:border-[#e5b83b]/40 transition-colors">
                            {renderIcon(item.icon)}
                          </div>
                          <span className="font-tech font-bold tracking-wider text-gray-200 group-hover:text-white uppercase">
                            {localizedTitle}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {renderStatusBadge(item.status)}
                      </td>

                      {/* Schedule / Date */}
                      <td className="py-3.5 px-4 text-gray-300 tracking-wider">
                        <div className="flex flex-col">
                          <span>{item.scheduleText}</span>
                          {item.status === 'IN PROGRESS' && item.timestampSeconds !== undefined && (
                            <span className="text-[10px] text-[#e5b83b] font-bold mt-0.5">
                              {formatCountdown(item.timestampSeconds)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Priority / Frequency */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          {renderPriority(item.priority)}
                        </div>
                      </td>

                      {/* Row Actions: Delete (Exclusive) & Expand Indicator */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Delete Button - Strictly for authorized user */}
                          {isAuthorizedUser && (
                            <button
                              id={`btn-delete-${item.id}`}
                              title={t.activityLog.deleteButton || 'Delete'}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteActivity(item.id, e);
                              }}
                              className="p-1.5 text-gray-500 hover:text-[#ef4444] hover:bg-[#ef4444]/10 rounded border border-transparent hover:border-[#ef4444]/30 transition-all opacity-70 group-hover:opacity-100 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}

                          <ChevronRight
                            className={`w-3.5 h-3.5 text-gray-500 transition-transform ${
                              isSelected ? 'rotate-90 text-[#e5b83b]' : 'group-hover:translate-x-0.5'
                            }`}
                          />
                        </div>
                      </td>
                    </tr>

                    {/* Expanded detail drawer */}
                    {isSelected && (
                      <tr className="bg-[#12171a] border-b border-[#232d34]">
                        <td colSpan={5} className="p-4">
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono-tactical bg-[#0a0d0f] p-4 rounded border border-[#232d34]">
                            <div>
                              <span className="text-gray-500 uppercase block mb-1">
                                {isEs ? 'Sector / Ubicación' : 'Sector / Location'}
                              </span>
                              <span className="text-[#e5b83b] font-bold">{item.sector || 'GDL Sector 7G'}</span>
                            </div>
                            <div className={isAuthorizedUser ? 'md:col-span-2' : 'md:col-span-3'}>
                              <span className="text-gray-500 uppercase block mb-1">
                                {isEs ? 'Alcance y Objetivos de la Actividad' : 'Activity Scope & Goals'}
                              </span>
                              <span className="text-gray-300">{localizedDetails}</span>
                            </div>
                            {isAuthorizedUser && (
                              <div className="flex items-end justify-end">
                                <button
                                  onClick={(e) => handleDeleteActivity(item.id, e)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#f87171] bg-[#ef4444]/10 hover:bg-[#ef4444]/20 border border-[#ef4444]/40 rounded transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>{t.activityLog.deleteButton || 'DELETE ACTIVITY'}</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal: Add New Activity */}
      {isAddModalOpen && isAuthorizedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0e1316] border border-[#e5b83b]/60 rounded-lg shadow-2xl p-5 sm:p-6 overflow-hidden">
            {/* Corner Decorative Tech Elements */}
            <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e5b83b]" />
            <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#e5b83b]" />
            <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#e5b83b]" />
            <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e5b83b]" />

            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#232d34]">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#e5b83b]" />
                <h3 className="font-display-tactical font-bold text-base sm:text-lg text-white tracking-wider uppercase">
                  {t.activityLog.modal.title}
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded hover:bg-[#1f2930] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddActivity} className="mt-4 space-y-4 text-xs font-mono-tactical">
              {/* Activity Name */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1 uppercase tracking-wider">
                  {t.activityLog.modal.nameLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={formActivity}
                  onChange={(e) => setFormActivity(e.target.value)}
                  placeholder={t.activityLog.modal.namePlaceholder}
                  className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded text-xs placeholder:text-gray-600 tracking-wide"
                />
              </div>

              {/* Category Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1 uppercase tracking-wider">
                    {t.activityLog.modal.typeLabel}
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => handleCategoryChange(e.target.value as any)}
                    className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded text-xs"
                  >
                    <option value="EXERCISE">{t.activityLog.modal.types.exercise}</option>
                    <option value="SOCIAL">{t.activityLog.modal.types.social}</option>
                    <option value="TEAMWORK">{t.activityLog.modal.types.teamwork}</option>
                    <option value="SURVEY">{t.activityLog.modal.types.survey}</option>
                    <option value="IRRIGATION">{t.activityLog.modal.types.irrigation}</option>
                    <option value="MAINTENANCE">{t.activityLog.modal.types.maintenance}</option>
                  </select>
                </div>

                {/* Status Selector */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-1 uppercase tracking-wider">
                    {t.activityLog.modal.statusLabel}
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as ActivityStatus)}
                    className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded text-xs"
                  >
                    <option value="SCHEDULED">SCHEDULED (Programado)</option>
                    <option value="IN PROGRESS">IN PROGRESS (En Progreso)</option>
                    <option value="URGENT">URGENT (Urgente)</option>
                    <option value="COMPLETED">COMPLETED (Completado)</option>
                  </select>
                </div>
              </div>

              {/* Schedule & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-300 font-semibold mb-1 uppercase tracking-wider">
                    {t.activityLog.modal.scheduleLabel}
                  </label>
                  <input
                    type="text"
                    value={formSchedule}
                    onChange={(e) => setFormSchedule(e.target.value)}
                    placeholder={t.activityLog.modal.schedulePlaceholder}
                    className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded text-xs placeholder:text-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-gray-300 font-semibold mb-1 uppercase tracking-wider">
                    {t.activityLog.modal.priorityLabel}
                  </label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as ActivityPriority)}
                    className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded text-xs"
                  >
                    <option value="HIGH PRIORITY">HIGH PRIORITY (Alta Prioridad)</option>
                    <option value="ROUTINE">ROUTINE (Rutinario)</option>
                    <option value="OPTIMAL">OPTIMAL (Óptimo)</option>
                    <option value="URGENT">URGENT (Urgente)</option>
                  </select>
                </div>
              </div>

              {/* Location / Sector */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1 uppercase tracking-wider">
                  {t.activityLog.modal.locationLabel}
                </label>
                <input
                  type="text"
                  value={formSector}
                  onChange={(e) => setFormSector(e.target.value)}
                  placeholder={t.activityLog.modal.locationPlaceholder}
                  className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded text-xs placeholder:text-gray-600"
                />
              </div>

              {/* Details & Scope */}
              <div>
                <label className="block text-gray-300 font-semibold mb-1 uppercase tracking-wider">
                  {t.activityLog.modal.detailsLabel}
                </label>
                <textarea
                  rows={2}
                  value={formDetails}
                  onChange={(e) => setFormDetails(e.target.value)}
                  placeholder={t.activityLog.modal.detailsPlaceholder}
                  className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded text-xs placeholder:text-gray-600 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#232d34]">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-mono-tactical text-gray-400 hover:text-white bg-transparent border border-[#2a353c] hover:border-gray-500 rounded transition-colors"
                >
                  {t.activityLog.modal.cancelButton}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-mono-tactical font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] rounded shadow-[0_0_12px_rgba(229,184,59,0.3)] transition-all cursor-pointer"
                >
                  {t.activityLog.modal.submitButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

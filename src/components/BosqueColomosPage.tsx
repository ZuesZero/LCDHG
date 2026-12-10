import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Dumbbell,
  Footprints,
  Shield,
  Flame,
  Trees,
  Users,
  RotateCcw,
  CheckCircle2,
  Edit3,
  Sliders,
  UserPlus,
} from 'lucide-react';
import { Language, ImageCustomization } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  AUTHORIZED_USER_EMAIL,
  computeImageStyle,
  computeContainerStyle,
  getContainerAspectClass,
  saveCustomization,
  clearCustomization,
} from '../utils/imageCustomization';
import {
  ActivityKey,
  ActivityContent,
  CoachProfile,
  BosqueHeroContent,
  BosqueSectionHeading,
  DEFAULT_HERO_IMAGE,
  DEFAULT_BOSQUE_HERO,
  DEFAULT_ACTIVITIES_HEADING,
  DEFAULT_ACTIVITIES,
  DEFAULT_COACHES_HEADING,
  DEFAULT_COACHES,
  DEFAULT_COACH_IMAGE_CONFIG,
  DEFAULT_HERO_IMAGE_CONFIG,
  BOSQUE_HERO_IMG_KEY,
  getCoachCustomizationKey,
  getBosqueImageConfig,
  loadBosqueHero,
  saveBosqueHero,
  loadActivitiesHeading,
  saveActivitiesHeading,
  loadActivities,
  saveActivities,
  loadCoachesHeading,
  saveCoachesHeading,
  loadCoaches,
  saveCoaches,
} from '../utils/bosqueCustomization';
import { ImageEditorModal } from './ImageEditorModal';
import {
  BosqueCoachEditorModal,
  BosqueHeroEditorModal,
  BosqueActivityEditorModal,
  BosqueSectionHeadingModal,
} from './BosqueEditorModals';

import { EditableLocationMapSection } from './EditableLocationMapSection';
import bosqueColomosMapImg from '../assets/images/bosque_colomos_map_location.png';

interface BosqueColomosPageProps {
  language: Language;
  onBack: () => void;
}

const getActivityIcon = (id: ActivityKey): React.ReactNode => {
  switch (id) {
    case 'calisthenics':
      return <Dumbbell className="w-5 h-5" />;
    case 'running':
      return <Footprints className="w-5 h-5" />;
    case 'box':
      return <Shield className="w-5 h-5" />;
    case 'mma':
      return <Flame className="w-5 h-5" />;
    case 'recreative':
    default:
      return <Trees className="w-5 h-5" />;
  }
};

export const BosqueColomosPage: React.FC<BosqueColomosPageProps> = ({
  language,
  onBack,
}) => {
  const { isAuthorizedUser } = useAuth();
  const isEs = language === 'ES';

  // Editable page content state (persisted in localStorage & synced via Firestore)
  const [heroContent, setHeroContent] = useState<BosqueHeroContent>(loadBosqueHero);
  const [activitiesHeading, setActivitiesHeading] = useState<BosqueSectionHeading>(
    loadActivitiesHeading
  );
  const [activities, setActivities] = useState<ActivityContent[]>(loadActivities);
  const [coachesHeading, setCoachesHeading] = useState<BosqueSectionHeading>(
    loadCoachesHeading
  );
  const [coaches, setCoaches] = useState<CoachProfile[]>(loadCoaches);

  // Per-image customization configs
  const [heroImgConfig, setHeroImgConfig] = useState<ImageCustomization>(() =>
    getBosqueImageConfig(BOSQUE_HERO_IMG_KEY, DEFAULT_HERO_IMAGE_CONFIG)
  );
  const [coachImgConfigs, setCoachImgConfigs] = useState<Record<string, ImageCustomization>>(() => {
    const initial: Record<string, ImageCustomization> = {};
    for (const c of loadCoaches()) {
      initial[c.id] = getBosqueImageConfig(
        getCoachCustomizationKey(c.id),
        DEFAULT_COACH_IMAGE_CONFIG
      );
    }
    return initial;
  });

  useEffect(() => {
    const handleSync = () => {
      const freshCoaches = loadCoaches();
      setHeroContent(loadBosqueHero());
      setActivitiesHeading(loadActivitiesHeading());
      setActivities(loadActivities());
      setCoachesHeading(loadCoachesHeading());
      setCoaches(freshCoaches);
      setHeroImgConfig(getBosqueImageConfig(BOSQUE_HERO_IMG_KEY, DEFAULT_HERO_IMAGE_CONFIG));
      const nextCoachImgs: Record<string, ImageCustomization> = {};
      for (const c of freshCoaches) {
        nextCoachImgs[c.id] = getBosqueImageConfig(
          getCoachCustomizationKey(c.id),
          DEFAULT_COACH_IMAGE_CONFIG
        );
      }
      setCoachImgConfigs(nextCoachImgs);
    };
    window.addEventListener('compas:cloud-sync', handleSync);
    return () => window.removeEventListener('compas:cloud-sync', handleSync);
  }, []);

  // Modals state (gated by isAuthorizedUser)
  const [editingImageTarget, setEditingImageTarget] = useState<{
    storageKey: string;
    title: string;
    defaultImageUrl: string;
    currentConfig: ImageCustomization;
    targetKind: 'hero' | 'coach';
    coachId?: string;
  } | null>(null);

  const [isHeroTextModalOpen, setIsHeroTextModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityContent | null>(null);
  const [headingEditorTarget, setHeadingEditorTarget] = useState<'activities' | 'coaches' | null>(
    null
  );
  const [editingCoachState, setEditingCoachState] = useState<{
    coach: CoachProfile;
    isNew: boolean;
  } | null>(null);

  const [selectedActivityId, setSelectedActivityId] = useState<ActivityKey>('calisthenics');

  const activeActivity =
    activities.find((a) => a.id === selectedActivityId) || activities[0];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSaveImageConfig = (newConfig: ImageCustomization) => {
    if (!editingImageTarget || !isAuthorizedUser) return;
    saveCustomization(editingImageTarget.storageKey, newConfig);
    if (editingImageTarget.targetKind === 'hero') {
      setHeroImgConfig(newConfig);
    } else if (editingImageTarget.coachId) {
      const targetId = editingImageTarget.coachId;
      setCoachImgConfigs((prev) => ({
        ...prev,
        [targetId]: newConfig,
      }));
    }
  };

  const handleSaveCoach = (updated: CoachProfile) => {
    if (!isAuthorizedUser) return;
    setCoaches((prev) => {
      const exists = prev.some((c) => c.id === updated.id);
      const next = exists
        ? prev.map((c) => (c.id === updated.id ? updated : c))
        : [...prev, updated];
      saveCoaches(next);
      return next;
    });
    setCoachImgConfigs((prev) => {
      if (prev[updated.id]) return prev;
      return {
        ...prev,
        [updated.id]: getBosqueImageConfig(
          getCoachCustomizationKey(updated.id),
          DEFAULT_COACH_IMAGE_CONFIG
        ),
      };
    });
  };

  const handleDeleteCoach = (coachId: string) => {
    if (!isAuthorizedUser) return;
    setCoaches((prev) => {
      const next = prev.filter((c) => c.id !== coachId);
      saveCoaches(next);
      return next;
    });
    clearCustomization(getCoachCustomizationKey(coachId));
  };

  const handleAddNewCoach = () => {
    if (!isAuthorizedUser) return;
    const newId = `coach-${Date.now()}`;
    setEditingCoachState({
      isNew: true,
      coach: {
        id: newId,
        name: '',
        defaultImage: DEFAULT_COACHES[0].defaultImage,
        roleEs: '',
        roleEn: '',
        specialtyEs: '',
        specialtyEn: '',
        experienceEs: '',
        experienceEn: '',
        bioEs: '',
        bioEn: '',
      },
    });
  };

  const handleResetDefaultCoaches = () => {
    if (!isAuthorizedUser) return;
    for (const c of coaches) {
      clearCustomization(getCoachCustomizationKey(c.id));
    }
    const defaults = DEFAULT_COACHES.map((c) => ({ ...c }));
    setCoaches(defaults);
    saveCoaches(defaults);
    const resetConfigs: Record<string, ImageCustomization> = {};
    for (const c of defaults) {
      clearCustomization(getCoachCustomizationKey(c.id));
      resetConfigs[c.id] = { ...DEFAULT_COACH_IMAGE_CONFIG };
    }
    setCoachImgConfigs(resetConfigs);
  };

  const handleSaveActivity = (updated: ActivityContent) => {
    if (!isAuthorizedUser) return;
    setActivities((prev) => {
      const next = prev.map((a) => (a.id === updated.id ? updated : a));
      saveActivities(next);
      return next;
    });
  };

  const activeHeroImage = heroImgConfig.imageUrl || DEFAULT_HERO_IMAGE;

  return (
    <div id="bosque-colomos-page" className="w-full space-y-8 sm:space-y-10 pb-8">
      {/* Top Subpage Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#232d34] pb-4">
        <button
          id="btn-back-to-home"
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#12181c] hover:bg-[#1a2228] border border-[#232d34] hover:border-[#e5b83b]/60 text-sm font-mono-tactical font-bold text-gray-200 hover:text-[#e5b83b] transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEs ? 'Volver al Inicio' : 'Back to Home'}</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono-tactical text-gray-400">
          <button
            type="button"
            onClick={() => scrollToSection('colomos-activities')}
            className="hover:text-[#e5b83b] transition-colors cursor-pointer"
          >
            {isEs ? 'Actividades' : 'Activities'}
          </button>
          <span className="text-gray-600">·</span>
          <button
            type="button"
            onClick={() => scrollToSection('colomos-coaches')}
            className="hover:text-[#e5b83b] transition-colors cursor-pointer"
          >
            {isEs ? 'Coaches' : 'Coaches'}
          </button>
          <span className="text-gray-600">·</span>
          <button
            type="button"
            onClick={() => scrollToSection('colomos-map-section')}
            className="hover:text-[#e5b83b] transition-colors cursor-pointer"
          >
            {isEs ? 'Ubicación' : 'Location'}
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#232d34] bg-[#0c1014] shadow-[0_14px_44px_rgba(0,0,0,0.85)]">
        {/* Authorized Edit Controls for Hero */}
        {isAuthorizedUser && (
          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
            <button
              id="edit-bosque-hero-text-btn"
              type="button"
              onClick={() => setIsHeroTextModalOpen(true)}
              className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
              title={isEs ? `Editar texto de portada (${AUTHORIZED_USER_EMAIL})` : `Edit hero text (${AUTHORIZED_USER_EMAIL})`}
            >
              <Edit3 className="w-3 h-3" />
              <span>{isEs ? 'TEXTO' : 'TEXT'}</span>
            </button>
            <button
              id="edit-bosque-hero-img-btn"
              type="button"
              onClick={() =>
                setEditingImageTarget({
                  storageKey: BOSQUE_HERO_IMG_KEY,
                  title: 'Bosque Colomos Hero',
                  defaultImageUrl: DEFAULT_HERO_IMAGE,
                  currentConfig: heroImgConfig,
                  targetKind: 'hero',
                })
              }
              className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
              title={isEs ? `Editar imagen de portada (${AUTHORIZED_USER_EMAIL})` : `Edit hero image (${AUTHORIZED_USER_EMAIL})`}
            >
              <Sliders className="w-3 h-3" />
              <span>{isEs ? 'IMAGEN' : 'IMAGE'}</span>
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5 z-10">
            <p className="text-xs font-mono-tactical uppercase tracking-[0.2em] text-[#e5b83b]">
              {isEs ? heroContent.eyebrowEs : heroContent.eyebrowEn}
            </p>
            <h1 className="font-display-tactical text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white uppercase leading-tight">
              {heroContent.titlePrefix}{' '}
              <span className="text-[#e5b83b]">{heroContent.titleHighlight}</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
              {isEs ? heroContent.descriptionEs : heroContent.descriptionEn}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('colomos-map-section')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e5b83b] hover:bg-[#f3c64c] text-black text-sm font-mono-tactical font-bold uppercase tracking-wide shadow-[0_0_18px_rgba(229,184,59,0.3)] transition-all cursor-pointer"
              >
                <MapPin className="w-4 h-4" />
                <span>{isEs ? 'Ver Ubicación en Mapa' : 'View Map Location'}</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('colomos-coaches')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141a1f] hover:bg-[#1c242b] border border-[#2a3640] text-gray-200 hover:text-white text-sm font-mono-tactical font-bold uppercase tracking-wide transition-all cursor-pointer"
              >
                <Users className="w-4 h-4 text-[#e5b83b]" />
                <span>{isEs ? 'Conocer a los Coaches' : 'Meet the Coaches'}</span>
              </button>
            </div>
          </div>

          <div
            className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] aspect-video lg:aspect-auto overflow-hidden flex items-center justify-center"
            style={computeContainerStyle(heroImgConfig)}
          >
            {heroImgConfig.objectFit === 'contain' && (heroImgConfig.blurBackdrop ?? true) && (
              <div
                className="absolute inset-0 scale-125 opacity-30 blur-2xl pointer-events-none"
                style={{
                  backgroundImage: `url(${activeHeroImage})`,
                  backgroundPosition: 'center',
                  backgroundSize: 'cover',
                }}
              />
            )}
            <img
              src={activeHeroImage}
              alt="Bosque Colomos Training Dojo"
              referrerPolicy="no-referrer"
              style={computeImageStyle(heroImgConfig)}
              className="w-full h-full relative z-[1]"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0c1014] via-[#0c1014]/35 to-transparent pointer-events-none z-[2]" />
          </div>
        </div>
      </section>

      {/* Activities Section */}
      <section
        id="colomos-activities"
        className="rounded-2xl sm:rounded-3xl bg-[#0c1014] border border-[#232d34] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#1d262d] pb-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-1">
              <p className="text-xs font-mono-tactical uppercase tracking-[0.18em] text-[#e5b83b]">
                {isEs ? activitiesHeading.eyebrowEs : activitiesHeading.eyebrowEn}
              </p>
              {isAuthorizedUser && (
                <button
                  id="edit-activities-heading-btn"
                  type="button"
                  onClick={() => setHeadingEditorTarget('activities')}
                  className="inline-flex items-center gap-1 bg-[#141a20] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/50 text-[10px] font-mono-tactical font-bold px-2 py-0.5 rounded uppercase cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEs ? 'EDITAR TÍTULO' : 'EDIT TITLE'}</span>
                </button>
              )}
            </div>
            <h2 className="font-display-tactical text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
              {isEs ? activitiesHeading.titleEs : activitiesHeading.titleEn}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-gray-400">
            {isEs ? activitiesHeading.subtitleEs : activitiesHeading.subtitleEn}
          </p>
        </div>

        {/* 5 Disciplines Interactive Tabs + Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {activities.map((activity) => {
              const isSelected = activity.id === selectedActivityId;
              return (
                <button
                  key={activity.id}
                  id={`activity-tab-${activity.id}`}
                  type="button"
                  onClick={() => setSelectedActivityId(activity.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-start gap-3.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#17140b] border-[#e5b83b] shadow-[0_0_20px_rgba(229,184,59,0.12)]'
                      : 'bg-[#0b0e11] border-[#1f2830] hover:border-[#364450]'
                  }`}
                >
                  <div
                    className={`p-2.5 rounded-lg flex-shrink-0 ${
                      isSelected
                        ? 'bg-[#e5b83b] text-black'
                        : 'bg-[#141a20] text-[#e5b83b]'
                    }`}
                  >
                    {getActivityIcon(activity.id)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display-tactical font-bold text-base sm:text-lg text-white uppercase tracking-wide">
                      {isEs ? activity.titleEs : activity.titleEn}
                    </h3>
                    <p className="text-xs font-mono-tactical text-gray-400 mt-1 tabular-nums">
                      {isEs ? activity.scheduleEs : activity.scheduleEn} ·{' '}
                      {isEs ? activity.levelEs : activity.levelEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Activity Detailed Card */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0b0e11] border border-[#232d34] p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#e5b83b]/15 text-[#e5b83b]">
                    {getActivityIcon(activeActivity.id)}
                  </div>
                  <div>
                    <h3 className="font-display-tactical text-2xl font-bold text-white uppercase">
                      {isEs ? activeActivity.titleEs : activeActivity.titleEn}
                    </h3>
                    <p className="text-xs font-mono-tactical text-[#e5b83b] tabular-nums">
                      {isEs ? activeActivity.scheduleEs : activeActivity.scheduleEn} · Coach:{' '}
                      {activeActivity.leadCoach}
                    </p>
                  </div>
                </div>

                {isAuthorizedUser && (
                  <button
                    id={`edit-activity-btn-${activeActivity.id}`}
                    type="button"
                    onClick={() => setEditingActivity(activeActivity)}
                    className="inline-flex items-center gap-1.5 bg-[#141a20] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/60 text-[11px] font-mono-tactical font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider transition-colors cursor-pointer"
                    title={isEs ? `Editar texto de actividad (${AUTHORIZED_USER_EMAIL})` : `Edit activity text (${AUTHORIZED_USER_EMAIL})`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEs ? 'EDITAR TEXTO' : 'EDIT TEXT'}</span>
                  </button>
                )}
              </div>

              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                {isEs ? activeActivity.summaryEs : activeActivity.summaryEn}
              </p>

              <div className="pt-2 space-y-2.5">
                <p className="text-xs font-mono-tactical uppercase tracking-wider text-gray-400">
                  {isEs ? 'Enfoque de la Sesión' : 'Session Focus'}
                </p>
                <ul className="space-y-2.5">
                  {(isEs ? activeActivity.focusEs : activeActivity.focusEn).map(
                    (point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-gray-200"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#e5b83b] flex-shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#1e272e] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono-tactical">
              <span className="text-gray-400">
                <strong className="text-[#e5b83b] uppercase">
                  {isEs ? 'Equipo Sugerido: ' : 'Recommended Gear: '}
                </strong>
                {isEs ? activeActivity.gearEs : activeActivity.gearEn}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Coaches Section */}
      <section
        id="colomos-coaches"
        className="rounded-2xl sm:rounded-3xl bg-[#0c1014] border border-[#232d34] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1d262d] pb-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-1">
              <p className="text-xs font-mono-tactical uppercase tracking-[0.18em] text-[#e5b83b]">
                {isEs ? coachesHeading.eyebrowEs : coachesHeading.eyebrowEn}
              </p>
              {isAuthorizedUser && (
                <button
                  id="edit-coaches-heading-btn"
                  type="button"
                  onClick={() => setHeadingEditorTarget('coaches')}
                  className="inline-flex items-center gap-1 bg-[#141a20] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/50 text-[10px] font-mono-tactical font-bold px-2 py-0.5 rounded uppercase cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEs ? 'EDITAR TÍTULO' : 'EDIT TITLE'}</span>
                </button>
              )}
            </div>
            <h2 className="font-display-tactical text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
              {isEs ? coachesHeading.titleEs : coachesHeading.titleEn}
            </h2>
          </div>

          {isAuthorizedUser && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="btn-add-coach"
                type="button"
                onClick={handleAddNewCoach}
                className="inline-flex items-center gap-1.5 bg-[#e5b83b] hover:bg-[#f3c64c] text-black text-xs font-mono-tactical font-bold px-3.5 py-2 rounded-xl uppercase tracking-wider shadow-[0_0_12px_rgba(229,184,59,0.3)] transition-all cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{isEs ? 'AGREGAR COACH' : 'ADD COACH'}</span>
              </button>
              <button
                id="btn-restore-coaches"
                type="button"
                onClick={handleResetDefaultCoaches}
                className="inline-flex items-center gap-1.5 bg-[#141a20] hover:bg-[#1e262e] text-gray-300 hover:text-white border border-[#2a353e] text-xs font-mono-tactical font-bold px-3 py-2 rounded-xl uppercase tracking-wider transition-colors cursor-pointer"
                title={isEs ? 'Restaurar coaches y fotos originales' : 'Restore default coaches and photos'}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEs ? 'RESTAURAR' : 'RESTORE'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {coaches.map((coach) => {
            const imgConfig = coachImgConfigs[coach.id] || DEFAULT_COACH_IMAGE_CONFIG;
            const activePhoto = imgConfig.imageUrl || coach.defaultImage;
            const containerAspectClass =
              imgConfig.aspectRatio && imgConfig.aspectRatio !== '1/1'
                ? getContainerAspectClass(imgConfig.aspectRatio)
                : 'aspect-square';
            const showBlurBackdrop =
              imgConfig.objectFit === 'contain' && (imgConfig.blurBackdrop ?? true);
            const cardWidthClass =
              coaches.length === 1
                ? 'w-full max-w-sm'
                : 'w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]';

            return (
              <article
                key={coach.id}
                id={`coach-card-${coach.id}`}
                className={`${cardWidthClass} rounded-2xl overflow-hidden bg-[#0b0e11] border border-[#232d34] hover:border-[#e5b83b]/60 transition-all duration-300 flex flex-col group relative`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-[#13191f] flex items-center justify-center isolate ${containerAspectClass}`}
                  style={computeContainerStyle(imgConfig)}
                >
                  {showBlurBackdrop && (
                    <div
                      className="absolute inset-0 scale-125 opacity-30 blur-2xl pointer-events-none"
                      style={{
                        backgroundImage: `url(${activePhoto})`,
                        backgroundPosition: 'center',
                        backgroundSize: 'cover',
                      }}
                    />
                  )}

                  <img
                    src={activePhoto}
                    alt={coach.name}
                    referrerPolicy="no-referrer"
                    style={computeImageStyle(imgConfig)}
                    className="w-full h-full relative z-[1] group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Strictly visible ONLY to luis.delarosacosio@gmail.com */}
                  {isAuthorizedUser && (
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                      <button
                        id={`edit-coach-text-btn-${coach.id}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingCoachState({ coach, isNew: false });
                        }}
                        className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
                        title={isEs ? `Editar textos de ${coach.name} (${AUTHORIZED_USER_EMAIL})` : `Edit ${coach.name} text (${AUTHORIZED_USER_EMAIL})`}
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{isEs ? 'TEXTO' : 'TEXT'}</span>
                      </button>

                      <button
                        id={`edit-coach-img-btn-${coach.id}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingImageTarget({
                            storageKey: getCoachCustomizationKey(coach.id),
                            title: coach.name,
                            defaultImageUrl: coach.defaultImage,
                            currentConfig: imgConfig,
                            targetKind: 'coach',
                            coachId: coach.id,
                          });
                        }}
                        className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
                        title={isEs ? `Cambiar foto de ${coach.name} (${AUTHORIZED_USER_EMAIL})` : `Edit ${coach.name} photo (${AUTHORIZED_USER_EMAIL})`}
                      >
                        <Sliders className="w-3 h-3" />
                        <span>{isEs ? 'IMAGEN' : 'IMAGE'}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display-tactical text-xl font-bold text-white tracking-tight">
                        {coach.name}
                      </h3>
                      {isAuthorizedUser && (
                        <button
                          type="button"
                          onClick={() => setEditingCoachState({ coach, isNew: false })}
                          className="text-gray-500 hover:text-[#e5b83b] p-1 rounded transition-colors opacity-70 hover:opacity-100 cursor-pointer"
                          title={isEs ? 'Editar perfil' : 'Edit profile'}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-mono-tactical text-[#e5b83b] uppercase tracking-wide">
                      {isEs ? coach.roleEs : coach.roleEn}
                    </p>
                    <p className="text-xs text-gray-400">
                      {isEs ? coach.specialtyEs : coach.specialtyEn}
                    </p>
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed">
                    {isEs ? coach.bioEs : coach.bioEn}
                  </p>

                  <div className="pt-3 border-t border-[#1c242b] flex items-center gap-2 text-xs font-mono-tactical text-gray-400 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#e5b83b]" />
                    <span>{isEs ? coach.experienceEs : coach.experienceEn}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Google Maps Location Section (Position Editable by luis.delarosacosio@gmail.com) */}
      <EditableLocationMapSection
        sectionId="colomos-map-section"
        storageKey="compas_bosque_map_target_v1"
        language={language}
        eyebrowEs="Ubicación Oficial Google Maps"
        eyebrowEn="Official Google Maps Location"
        headingEs="Cómo Llegar a Bosque Los Colomos"
        headingEn="How to Reach Bosque Los Colomos"
        venueLabelEs="Punto de Reunión"
        venueLabelEn="Meeting Point"
        defaultTitle="Bosque Los Colomos II Patria"
        defaultAddress="Av. Patria 161, Colinas de San Javier, 44660 Guadalajara, Jal."
        primarySearchQuery="Bosque Los Colomos II Patria, Av. Patria 161, Colinas de San Javier, 44660 Guadalajara, Jal."
        staticMapImageUrl={bosqueColomosMapImg}
        defaultAccessNotesTitleEs="Indicaciones de Acceso"
        defaultAccessNotesTitleEn="Access Notes"
        defaultAccessNotesEs="Zona de barras de calistenia y circuito principal. Llega 10 minutos antes del inicio de sesión con agua y ropa deportiva."
        defaultAccessNotesEn="Outdoor calisthenics rig and main trail circuit. Arrive 10 minutes before session start with water and athletic gear."
      />

      {/* Authorized Image Editor Modal (Hero & Coaches) */}
      {editingImageTarget && isAuthorizedUser && (
        <ImageEditorModal
          isOpen={!!editingImageTarget}
          onClose={() => setEditingImageTarget(null)}
          title={editingImageTarget.title}
          defaultImageUrl={editingImageTarget.defaultImageUrl}
          currentCustomization={editingImageTarget.currentConfig}
          onSave={handleSaveImageConfig}
          language={language}
        />
      )}

      {/* Authorized Coach Profile Text Editor Modal */}
      {editingCoachState && isAuthorizedUser && (
        <BosqueCoachEditorModal
          isOpen={!!editingCoachState}
          onClose={() => setEditingCoachState(null)}
          language={language}
          coach={editingCoachState.coach}
          isNew={editingCoachState.isNew}
          canDelete={coaches.length > 1}
          onSave={handleSaveCoach}
          onDelete={handleDeleteCoach}
          onOpenImageEditor={(coach) => {
            const cfg = coachImgConfigs[coach.id] || DEFAULT_COACH_IMAGE_CONFIG;
            setEditingImageTarget({
              storageKey: getCoachCustomizationKey(coach.id),
              title: coach.name,
              defaultImageUrl: coach.defaultImage,
              currentConfig: cfg,
              targetKind: 'coach',
              coachId: coach.id,
            });
          }}
        />
      )}

      {/* Authorized Hero Text Editor Modal */}
      {isHeroTextModalOpen && isAuthorizedUser && (
        <BosqueHeroEditorModal
          isOpen={isHeroTextModalOpen}
          onClose={() => setIsHeroTextModalOpen(false)}
          language={language}
          hero={heroContent}
          onSave={(updated) => {
            setHeroContent(updated);
            saveBosqueHero(updated);
          }}
          onReset={() => {
            const def = { ...DEFAULT_BOSQUE_HERO };
            setHeroContent(def);
            saveBosqueHero(def);
          }}
        />
      )}

      {/* Authorized Activity Text Editor Modal */}
      {editingActivity && isAuthorizedUser && (
        <BosqueActivityEditorModal
          isOpen={!!editingActivity}
          onClose={() => setEditingActivity(null)}
          language={language}
          activity={editingActivity}
          onSave={handleSaveActivity}
        />
      )}

      {/* Authorized Section Heading Modal */}
      {headingEditorTarget && isAuthorizedUser && (
        <BosqueSectionHeadingModal
          isOpen={!!headingEditorTarget}
          onClose={() => setHeadingEditorTarget(null)}
          language={language}
          heading={
            headingEditorTarget === 'activities' ? activitiesHeading : coachesHeading
          }
          includeSubtitle={headingEditorTarget === 'activities'}
          modalTitle={
            headingEditorTarget === 'activities'
              ? isEs
                ? 'EDITAR TÍTULO // ACTIVIDADES'
                : 'EDIT TITLE // ACTIVITIES'
              : isEs
              ? 'EDITAR TÍTULO // COACHES'
              : 'EDIT TITLE // COACHES'
          }
          onSave={(updated) => {
            if (headingEditorTarget === 'activities') {
              setActivitiesHeading(updated);
              saveActivitiesHeading(updated);
            } else {
              setCoachesHeading(updated);
              saveCoachesHeading(updated);
            }
          }}
        />
      )}
    </div>
  );
};

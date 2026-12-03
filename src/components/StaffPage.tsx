import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Clock,
  Users,
  ShieldCheck,
  Award,
  HeartHandshake,
  HandHeart,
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
  BosqueHeroContent,
  BosqueSectionHeading,
  CoachProfile,
} from '../utils/bosqueCustomization';
import {
  StaffAreaKey,
  StaffAreaContent,
  DEFAULT_STAFF_HERO_IMAGE,
  DEFAULT_STAFF_HERO,
  DEFAULT_STAFF_AREAS_HEADING,
  DEFAULT_STAFF_AREAS,
  DEFAULT_STAFF_TEAM_HEADING,
  DEFAULT_STAFF_TEAM,
  DEFAULT_STAFF_IMAGE_CONFIG,
  DEFAULT_HERO_IMAGE_CONFIG,
  STAFF_HERO_IMG_KEY,
  getStaffMemberCustomizationKey,
  getStaffImageConfig,
  loadStaffHero,
  saveStaffHero,
  loadStaffAreasHeading,
  saveStaffAreasHeading,
  loadStaffAreas,
  saveStaffAreas,
  loadStaffTeamHeading,
  saveStaffTeamHeading,
  loadStaffTeam,
  saveStaffTeam,
} from '../utils/staffCustomization';
import { ImageEditorModal } from './ImageEditorModal';
import {
  BosqueCoachEditorModal,
  BosqueHeroEditorModal,
  BosqueActivityEditorModal,
  BosqueSectionHeadingModal,
} from './BosqueEditorModals';

interface StaffPageProps {
  language: Language;
  onBack: () => void;
}

const getStaffAreaIcon = (id: StaffAreaKey): React.ReactNode => {
  switch (id) {
    case 'staff_coordinators':
      return <ShieldCheck className="w-5 h-5" />;
    case 'certified_coaches':
      return <Award className="w-5 h-5" />;
    case 'community_support':
      return <HeartHandshake className="w-5 h-5" />;
    case 'social_labor':
    default:
      return <HandHeart className="w-5 h-5" />;
  }
};

export const StaffPage: React.FC<StaffPageProps> = ({ language, onBack }) => {
  const { isAuthorizedUser } = useAuth();
  const isEs = language === 'ES';

  // Editable page content state (persisted in localStorage)
  const [heroContent, setHeroContent] = useState<BosqueHeroContent>(loadStaffHero);
  const [areasHeading, setAreasHeading] = useState<BosqueSectionHeading>(
    loadStaffAreasHeading
  );
  const [staffAreas, setStaffAreas] = useState<StaffAreaContent[]>(loadStaffAreas);
  const [teamHeading, setTeamHeading] = useState<BosqueSectionHeading>(
    loadStaffTeamHeading
  );
  const [staffMembers, setStaffMembers] = useState<CoachProfile[]>(loadStaffTeam);

  // Per-image customization configs
  const [heroImgConfig, setHeroImgConfig] = useState<ImageCustomization>(() =>
    getStaffImageConfig(STAFF_HERO_IMG_KEY, DEFAULT_HERO_IMAGE_CONFIG)
  );
  const [memberImgConfigs, setMemberImgConfigs] = useState<
    Record<string, ImageCustomization>
  >(() => {
    const initial: Record<string, ImageCustomization> = {};
    for (const m of loadStaffTeam()) {
      initial[m.id] = getStaffImageConfig(
        getStaffMemberCustomizationKey(m.id),
        DEFAULT_STAFF_IMAGE_CONFIG
      );
    }
    return initial;
  });

  useEffect(() => {
    const handleSync = () => {
      const freshTeam = loadStaffTeam();
      setHeroContent(loadStaffHero());
      setAreasHeading(loadStaffAreasHeading());
      setStaffAreas(loadStaffAreas());
      setTeamHeading(loadStaffTeamHeading());
      setStaffMembers(freshTeam);
      setHeroImgConfig(getStaffImageConfig(STAFF_HERO_IMG_KEY, DEFAULT_HERO_IMAGE_CONFIG));
      const nextImgs: Record<string, ImageCustomization> = {};
      for (const m of freshTeam) {
        nextImgs[m.id] = getStaffImageConfig(
          getStaffMemberCustomizationKey(m.id),
          DEFAULT_STAFF_IMAGE_CONFIG
        );
      }
      setMemberImgConfigs(nextImgs);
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
    targetKind: 'hero' | 'member';
    memberId?: string;
  } | null>(null);

  const [isHeroTextModalOpen, setIsHeroTextModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<StaffAreaContent | null>(null);
  const [headingEditorTarget, setHeadingEditorTarget] = useState<
    'areas' | 'team' | null
  >(null);
  const [editingMemberState, setEditingMemberState] = useState<{
    member: CoachProfile;
    isNew: boolean;
  } | null>(null);

  const [selectedAreaId, setSelectedAreaId] =
    useState<StaffAreaKey>('staff_coordinators');

  const activeArea =
    staffAreas.find((a) => a.id === selectedAreaId) || staffAreas[0];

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
    } else if (editingImageTarget.memberId) {
      const targetId = editingImageTarget.memberId;
      setMemberImgConfigs((prev) => ({
        ...prev,
        [targetId]: newConfig,
      }));
    }
  };

  const handleSaveMember = (updated: CoachProfile) => {
    if (!isAuthorizedUser) return;
    setStaffMembers((prev) => {
      const exists = prev.some((m) => m.id === updated.id);
      const next = exists
        ? prev.map((m) => (m.id === updated.id ? updated : m))
        : [...prev, updated];
      saveStaffTeam(next);
      return next;
    });
    setMemberImgConfigs((prev) => {
      if (prev[updated.id]) return prev;
      return {
        ...prev,
        [updated.id]: getStaffImageConfig(
          getStaffMemberCustomizationKey(updated.id),
          DEFAULT_STAFF_IMAGE_CONFIG
        ),
      };
    });
  };

  const handleDeleteMember = (memberId: string) => {
    if (!isAuthorizedUser) return;
    setStaffMembers((prev) => {
      const next = prev.filter((m) => m.id !== memberId);
      saveStaffTeam(next);
      return next;
    });
    clearCustomization(getStaffMemberCustomizationKey(memberId));
  };

  const handleAddNewMember = () => {
    if (!isAuthorizedUser) return;
    const newId = `staff-member-${Date.now()}`;
    setEditingMemberState({
      isNew: true,
      member: {
        id: newId,
        name: '',
        defaultImage: DEFAULT_STAFF_TEAM[0].defaultImage,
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

  const handleResetDefaultMembers = () => {
    if (!isAuthorizedUser) return;
    for (const m of staffMembers) {
      clearCustomization(getStaffMemberCustomizationKey(m.id));
    }
    const defaults = DEFAULT_STAFF_TEAM.map((m) => ({ ...m }));
    setStaffMembers(defaults);
    saveStaffTeam(defaults);
    const resetConfigs: Record<string, ImageCustomization> = {};
    for (const m of defaults) {
      clearCustomization(getStaffMemberCustomizationKey(m.id));
      resetConfigs[m.id] = { ...DEFAULT_STAFF_IMAGE_CONFIG };
    }
    setMemberImgConfigs(resetConfigs);
  };

  const handleSaveArea = (updated: StaffAreaContent) => {
    if (!isAuthorizedUser) return;
    setStaffAreas((prev) => {
      const next = prev.map((a) => (a.id === updated.id ? updated : a));
      saveStaffAreas(next);
      return next;
    });
  };

  const activeHeroImage = heroImgConfig.imageUrl || DEFAULT_STAFF_HERO_IMAGE;

  return (
    <div id="staff-page" className="w-full space-y-8 sm:space-y-10 pb-8">
      {/* Top Subpage Navigation Bar (No Map Location link) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#232d34] pb-4">
        <button
          id="btn-back-to-home"
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#12181c] hover:bg-[#1a2228] border border-[#232d34] hover:border-[#e5b83b]/60 text-sm font-mono-tactical font-bold text-gray-200 hover:text-[#e5b83b] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEs ? 'Volver al Inicio' : 'Back to Home'}</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-mono-tactical text-gray-400">
          <button
            type="button"
            onClick={() => scrollToSection('staff-activities')}
            className="hover:text-[#e5b83b] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isEs ? 'Labor Social y Áreas' : 'Areas & Social Labor'}
          </button>
          <span className="text-gray-600" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={() => scrollToSection('staff-team')}
            className="hover:text-[#e5b83b] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isEs ? 'Equipo de Staff' : 'Staff Team'}
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#232d34] bg-[#0c1014] shadow-[0_14px_44px_rgba(0,0,0,0.85)]">
        {/* Authorized Edit Controls for Hero */}
        {isAuthorizedUser && (
          <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
            <button
              id="edit-staff-hero-text-btn"
              type="button"
              onClick={() => setIsHeroTextModalOpen(true)}
              className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
              title={
                isEs
                  ? `Editar texto de portada (${AUTHORIZED_USER_EMAIL})`
                  : `Edit hero text (${AUTHORIZED_USER_EMAIL})`
              }
            >
              <Edit3 className="w-3 h-3" />
              <span>{isEs ? 'TEXTO' : 'TEXT'}</span>
            </button>
            <button
              id="edit-staff-hero-img-btn"
              type="button"
              onClick={() =>
                setEditingImageTarget({
                  storageKey: STAFF_HERO_IMG_KEY,
                  title: 'STAFF · Los Compas De Hierro GDL',
                  defaultImageUrl: DEFAULT_STAFF_HERO_IMAGE,
                  currentConfig: heroImgConfig,
                  targetKind: 'hero',
                })
              }
              className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
              title={
                isEs
                  ? `Editar imagen de portada (${AUTHORIZED_USER_EMAIL})`
                  : `Edit hero image (${AUTHORIZED_USER_EMAIL})`
              }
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
            <h1 className="font-display-tactical text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white uppercase leading-tight text-balance">
              {heroContent.titlePrefix}{' '}
              <span className="text-[#e5b83b]">{heroContent.titleHighlight}</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
              {isEs ? heroContent.descriptionEs : heroContent.descriptionEn}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedAreaId('social_labor');
                  scrollToSection('staff-activities');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#e5b83b] hover:bg-[#f3c64c] text-black text-sm font-mono-tactical font-bold uppercase tracking-wide shadow-[0_0_18px_rgba(229,184,59,0.3)] transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <HandHeart className="w-4 h-4" />
                <span>{isEs ? 'Ver Labor Social' : 'View Social Labor'}</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('staff-team')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141a1f] hover:bg-[#1c242b] border border-[#2a3640] text-gray-200 hover:text-white text-sm font-mono-tactical font-bold uppercase tracking-wide transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <Users className="w-4 h-4 text-[#e5b83b]" />
                <span>{isEs ? 'Conocer al Staff' : 'Meet the Staff'}</span>
              </button>
            </div>
          </div>

          <div
            className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] aspect-video lg:aspect-auto overflow-hidden flex items-center justify-center bg-[#0f1419]"
            style={computeContainerStyle(heroImgConfig)}
          >
            {heroImgConfig.objectFit === 'contain' &&
              (heroImgConfig.blurBackdrop ?? true) && (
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
              alt="Los Compas De Hierro GDL Staff and Social Labor Team"
              referrerPolicy="no-referrer"
              style={computeImageStyle(heroImgConfig)}
              className="w-full h-full relative z-[1]"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#0c1014] via-[#0c1014]/35 to-transparent pointer-events-none z-[2]" />
          </div>
        </div>
      </section>

      {/* Staff Focus Pillars & Social Labor Activities Section */}
      <section
        id="staff-activities"
        className="rounded-2xl sm:rounded-3xl bg-[#0c1014] border border-[#232d34] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#1d262d] pb-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-1">
              <p className="text-xs font-mono-tactical uppercase tracking-[0.18em] text-[#e5b83b]">
                {isEs ? areasHeading.eyebrowEs : areasHeading.eyebrowEn}
              </p>
              {isAuthorizedUser && (
                <button
                  id="edit-staff-areas-heading-btn"
                  type="button"
                  onClick={() => setHeadingEditorTarget('areas')}
                  className="inline-flex items-center gap-1 bg-[#141a20] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/50 text-[10px] font-mono-tactical font-bold px-2 py-0.5 rounded uppercase cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEs ? 'EDITAR TÍTULO' : 'EDIT TITLE'}</span>
                </button>
              )}
            </div>
            <h2 className="font-display-tactical text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
              {isEs ? areasHeading.titleEs : areasHeading.titleEn}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-gray-400">
            {isEs ? areasHeading.subtitleEs : areasHeading.subtitleEn}
          </p>
        </div>

        {/* 4 Staff Focus Tabs + Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-2.5">
            {staffAreas.map((area) => {
              const isSelected = area.id === selectedAreaId;
              return (
                <button
                  key={area.id}
                  id={`staff-area-tab-${area.id}`}
                  type="button"
                  onClick={() => setSelectedAreaId(area.id)}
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
                    {getStaffAreaIcon(area.id)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display-tactical font-bold text-base sm:text-lg text-white uppercase tracking-wide">
                      {isEs ? area.titleEs : area.titleEn}
                    </h3>
                    <p className="text-xs font-mono-tactical text-gray-400 mt-1 tabular-nums">
                      {isEs ? area.scheduleEs : area.scheduleEn} ·{' '}
                      {isEs ? area.levelEs : area.levelEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Area Detailed Card */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0b0e11] border border-[#232d34] p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-[#e5b83b]/15 text-[#e5b83b]">
                    {getStaffAreaIcon(activeArea.id)}
                  </div>
                  <div>
                    <h3 className="font-display-tactical text-2xl font-bold text-white uppercase">
                      {isEs ? activeArea.titleEs : activeArea.titleEn}
                    </h3>
                    <p className="text-xs font-mono-tactical text-[#e5b83b] tabular-nums">
                      {isEs ? activeArea.scheduleEs : activeArea.scheduleEn} ·{' '}
                      {isEs ? 'Responsable:' : 'Lead:'} {activeArea.leadCoach}
                    </p>
                  </div>
                </div>

                {isAuthorizedUser && (
                  <button
                    id={`edit-staff-area-btn-${activeArea.id}`}
                    type="button"
                    onClick={() => setEditingArea(activeArea)}
                    className="inline-flex items-center gap-1.5 bg-[#141a20] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/60 text-[11px] font-mono-tactical font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider transition-colors cursor-pointer"
                    title={
                      isEs
                        ? `Editar texto del área (${AUTHORIZED_USER_EMAIL})`
                        : `Edit area text (${AUTHORIZED_USER_EMAIL})`
                    }
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEs ? 'EDITAR TEXTO' : 'EDIT TEXT'}</span>
                  </button>
                )}
              </div>

              <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
                {isEs ? activeArea.summaryEs : activeArea.summaryEn}
              </p>

              <div className="pt-2 space-y-2.5">
                <p className="text-xs font-mono-tactical uppercase tracking-wider text-gray-400">
                  {isEs ? 'Acciones y Enfoque' : 'Key Responsibilities & Focus'}
                </p>
                <ul className="space-y-2.5">
                  {(isEs ? activeArea.focusEs : activeArea.focusEn).map(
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
                  {isEs ? 'Cómo Participar / Apoyo: ' : 'How to Connect / Support: '}
                </strong>
                {isEs ? activeArea.gearEs : activeArea.gearEn}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Staff Team Profiles Section (Centered Layout, No Map Section Below) */}
      <section
        id="staff-team"
        className="rounded-2xl sm:rounded-3xl bg-[#0c1014] border border-[#232d34] p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1d262d] pb-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-1">
              <p className="text-xs font-mono-tactical uppercase tracking-[0.18em] text-[#e5b83b]">
                {isEs ? teamHeading.eyebrowEs : teamHeading.eyebrowEn}
              </p>
              {isAuthorizedUser && (
                <button
                  id="edit-staff-team-heading-btn"
                  type="button"
                  onClick={() => setHeadingEditorTarget('team')}
                  className="inline-flex items-center gap-1 bg-[#141a20] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/50 text-[10px] font-mono-tactical font-bold px-2 py-0.5 rounded uppercase cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEs ? 'EDITAR TÍTULO' : 'EDIT TITLE'}</span>
                </button>
              )}
            </div>
            <h2 className="font-display-tactical text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
              {isEs ? teamHeading.titleEs : teamHeading.titleEn}
            </h2>
          </div>

          {isAuthorizedUser && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="btn-add-staff-member"
                type="button"
                onClick={handleAddNewMember}
                className="inline-flex items-center gap-1.5 bg-[#e5b83b] hover:bg-[#f3c64c] text-black text-xs font-mono-tactical font-bold px-3.5 py-2 rounded-xl uppercase tracking-wider shadow-[0_0_12px_rgba(229,184,59,0.3)] transition-all cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{isEs ? 'AGREGAR MIEMBRO' : 'ADD MEMBER'}</span>
              </button>
              <button
                id="btn-restore-staff-members"
                type="button"
                onClick={handleResetDefaultMembers}
                className="inline-flex items-center gap-1.5 bg-[#141a20] hover:bg-[#1e262e] text-gray-300 hover:text-white border border-[#2a353e] text-xs font-mono-tactical font-bold px-3 py-2 rounded-xl uppercase tracking-wider transition-colors cursor-pointer"
                title={
                  isEs
                    ? 'Restaurar integrantes y fotos originales'
                    : 'Restore default staff members and photos'
                }
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEs ? 'RESTAURAR' : 'RESTORE'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-6">
          {staffMembers.map((member) => {
            const imgConfig =
              memberImgConfigs[member.id] || DEFAULT_STAFF_IMAGE_CONFIG;
            const activePhoto = imgConfig.imageUrl || member.defaultImage;
            const containerAspectClass =
              imgConfig.aspectRatio && imgConfig.aspectRatio !== '1/1'
                ? getContainerAspectClass(imgConfig.aspectRatio)
                : 'aspect-square';
            const showBlurBackdrop =
              imgConfig.objectFit === 'contain' &&
              (imgConfig.blurBackdrop ?? true);
            const cardWidthClass =
              staffMembers.length === 1
                ? 'w-full max-w-sm'
                : 'w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]';

            return (
              <article
                key={member.id}
                id={`staff-card-${member.id}`}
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
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    style={computeImageStyle(imgConfig)}
                    className="w-full h-full relative z-[1] group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Strictly visible ONLY to luis.delarosacosio@gmail.com */}
                  {isAuthorizedUser && (
                    <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                      <button
                        id={`edit-staff-text-btn-${member.id}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingMemberState({ member, isNew: false });
                        }}
                        className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
                        title={
                          isEs
                            ? `Editar textos de ${member.name} (${AUTHORIZED_USER_EMAIL})`
                            : `Edit ${member.name} text (${AUTHORIZED_USER_EMAIL})`
                        }
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{isEs ? 'TEXTO' : 'TEXT'}</span>
                      </button>

                      <button
                        id={`edit-staff-img-btn-${member.id}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingImageTarget({
                            storageKey: getStaffMemberCustomizationKey(member.id),
                            title: member.name,
                            defaultImageUrl: member.defaultImage,
                            currentConfig: imgConfig,
                            targetKind: 'member',
                            memberId: member.id,
                          });
                        }}
                        className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all cursor-pointer"
                        title={
                          isEs
                            ? `Cambiar foto de ${member.name} (${AUTHORIZED_USER_EMAIL})`
                            : `Edit ${member.name} photo (${AUTHORIZED_USER_EMAIL})`
                        }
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
                        {member.name}
                      </h3>
                      {isAuthorizedUser && (
                        <button
                          type="button"
                          onClick={() =>
                            setEditingMemberState({ member, isNew: false })
                          }
                          className="text-gray-500 hover:text-[#e5b83b] p-1 rounded transition-colors opacity-70 hover:opacity-100 cursor-pointer"
                          title={isEs ? 'Editar perfil' : 'Edit profile'}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-mono-tactical text-[#e5b83b] uppercase tracking-wide">
                      {isEs ? member.roleEs : member.roleEn}
                    </p>
                    <p className="text-xs text-gray-400">
                      {isEs ? member.specialtyEs : member.specialtyEn}
                    </p>
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed">
                    {isEs ? member.bioEs : member.bioEn}
                  </p>

                  <div className="pt-3 border-t border-[#1c242b] flex items-center gap-2 text-xs font-mono-tactical text-gray-400 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[#e5b83b]" />
                    <span>{isEs ? member.experienceEs : member.experienceEn}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Authorized Image Editor Modal (Hero & Staff Team) */}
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

      {/* Authorized Staff Profile Text Editor Modal */}
      {editingMemberState && isAuthorizedUser && (
        <BosqueCoachEditorModal
          isOpen={!!editingMemberState}
          onClose={() => setEditingMemberState(null)}
          language={language}
          coach={editingMemberState.member}
          isNew={editingMemberState.isNew}
          canDelete={staffMembers.length > 1}
          onSave={handleSaveMember}
          onDelete={handleDeleteMember}
          onOpenImageEditor={(member) => {
            const cfg =
              memberImgConfigs[member.id] || DEFAULT_STAFF_IMAGE_CONFIG;
            setEditingImageTarget({
              storageKey: getStaffMemberCustomizationKey(member.id),
              title: member.name,
              defaultImageUrl: member.defaultImage,
              currentConfig: cfg,
              targetKind: 'member',
              memberId: member.id,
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
          modalTitle={isEs ? 'EDITAR PORTADA STAFF' : 'EDIT STAFF HERO'}
          onSave={(updated) => {
            setHeroContent(updated);
            saveStaffHero(updated);
          }}
          onReset={() => {
            const def = { ...DEFAULT_STAFF_HERO };
            setHeroContent(def);
            saveStaffHero(def);
          }}
        />
      )}

      {/* Authorized Staff Area Text Editor Modal */}
      {editingArea && isAuthorizedUser && (
        <BosqueActivityEditorModal
          isOpen={!!editingArea}
          onClose={() => setEditingArea(null)}
          language={language}
          activity={editingArea}
          onSave={handleSaveArea}
        />
      )}

      {/* Authorized Section Heading Modal */}
      {headingEditorTarget && isAuthorizedUser && (
        <BosqueSectionHeadingModal
          isOpen={!!headingEditorTarget}
          onClose={() => setHeadingEditorTarget(null)}
          language={language}
          heading={headingEditorTarget === 'areas' ? areasHeading : teamHeading}
          includeSubtitle={headingEditorTarget === 'areas'}
          modalTitle={
            headingEditorTarget === 'areas'
              ? isEs
                ? 'EDITAR TÍTULO // ÁREAS Y LABOR SOCIAL'
                : 'EDIT TITLE // AREAS & SOCIAL LABOR'
              : isEs
              ? 'EDITAR TÍTULO // EQUIPO DE STAFF'
              : 'EDIT TITLE // STAFF TEAM'
          }
          onSave={(updated) => {
            if (headingEditorTarget === 'areas') {
              setAreasHeading(updated);
              saveStaffAreasHeading(updated);
            } else {
              setTeamHeading(updated);
              saveStaffTeamHeading(updated);
            }
          }}
        />
      )}
    </div>
  );
};

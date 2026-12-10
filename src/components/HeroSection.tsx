import React, { useState, useEffect } from 'react';
import { Camera, Pencil, X, Check, RotateCcw, ShieldCheck } from 'lucide-react';
import { Language } from '../types';
import { getT } from '../data/translations';
import { RotatingImageFrame } from './RotatingImageFrame';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import { CLOUD_SYNC_EVENT, deleteCloudEntry, writeCloudEntry } from '../utils/cloudSync';
import logoImg from '../assets/images/compas_gdl_emblem_clean.png';

interface HeroSectionProps {
  language: Language;
}

interface HeroTextOverride {
  titlePrefix: string;
  titleSuffix: string;
  description: string;
}

const HERO_TEXT_STORAGE_PREFIX = 'compas_section_text_v2_hero_';

function loadHeroTextOverride(language: Language): HeroTextOverride | null {
  try {
    const raw = localStorage.getItem(`${HERO_TEXT_STORAGE_PREFIX}${language}`);
    if (raw) {
      return JSON.parse(raw) as HeroTextOverride;
    }
  } catch {
    // ignore
  }
  return null;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ language }) => {
  const t = getT(language);
  const { brandLogoUrl, defaultLogoImg, isAuthorizedUser, setIsLogoModalOpen } = useAuth();
  const isEs = language === 'ES';

  const [heroOverride, setHeroOverride] = useState<HeroTextOverride | null>(() =>
    loadHeroTextOverride(language)
  );
  const [isHeroEditOpen, setIsHeroEditOpen] = useState(false);
  const [draftPrefix, setDraftPrefix] = useState('');
  const [draftSuffix, setDraftSuffix] = useState('');
  const [draftDescription, setDraftDescription] = useState('');

  useEffect(() => {
    setHeroOverride(loadHeroTextOverride(language));
  }, [language]);

  useEffect(() => {
    const handleSync = () => {
      setHeroOverride(loadHeroTextOverride(language));
    };
    window.addEventListener(CLOUD_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(CLOUD_SYNC_EVENT, handleSync);
  }, [language]);

  const activePrefix = heroOverride?.titlePrefix?.trim() || t.hero.titlePrefix;
  const activeSuffix = heroOverride?.titleSuffix?.trim() || t.hero.titleSuffix;
  const activeDescription = heroOverride?.description?.trim() || t.hero.description;

  const openHeroEditor = () => {
    if (!isAuthorizedUser) return;
    setDraftPrefix(activePrefix);
    setDraftSuffix(activeSuffix);
    setDraftDescription(activeDescription);
    setIsHeroEditOpen(true);
  };

  const handleSaveHeroText = () => {
    if (!isAuthorizedUser) return;
    const payload: HeroTextOverride = {
      titlePrefix: draftPrefix.trim() || t.hero.titlePrefix,
      titleSuffix: draftSuffix.trim() || t.hero.titleSuffix,
      description: draftDescription.trim() || t.hero.description,
    };
    const key = `${HERO_TEXT_STORAGE_PREFIX}${language}`;
    try {
      localStorage.setItem(key, JSON.stringify(payload));
    } catch {
      // ignore
    }
    void writeCloudEntry('section_text', key, payload);
    setHeroOverride(payload);
    setIsHeroEditOpen(false);
  };

  const handleResetHeroText = () => {
    if (!isAuthorizedUser) return;
    const key = `${HERO_TEXT_STORAGE_PREFIX}${language}`;
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
    void deleteCloudEntry(key);
    setHeroOverride(null);
    setDraftPrefix(t.hero.titlePrefix);
    setDraftSuffix(t.hero.titleSuffix);
    setDraftDescription(t.hero.description);
    setIsHeroEditOpen(false);
  };

  return (
    <section className="w-full relative bg-[#0e1316] border border-[#232d34] rounded-lg p-6 lg:p-8 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
      {/* Subtle corner accent ticks */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e5b83b]/60" />
      <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#e5b83b]/60" />
      <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#e5b83b]/60" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e5b83b]/60" />

      {/* Hero Body: Emblem Logo & Title */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 lg:gap-8">
        {/* Emblem / Seal */}
        <div className="flex-shrink-0">
          <div
            className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-[#e5b83b] shadow-[0_0_20px_rgba(229,184,59,0.35)] bg-[#0b0e11] flex items-center justify-center p-1 group transition-all duration-300 ${
              isAuthorizedUser ? 'cursor-pointer hover:scale-105 hover:border-white' : 'hover:scale-105'
            }`}
            onClick={() => {
              if (isAuthorizedUser) {
                setIsLogoModalOpen(true);
              }
            }}
            title={isAuthorizedUser ? (isEs ? 'Haz clic para modificar el logo' : 'Click to modify brand logo') : undefined}
          >
            <img
              src={brandLogoUrl || logoImg}
              alt="Los Compas De Hierro GDL"
              className="w-full h-full object-cover rounded-full"
              onError={(e) => {
                (e.target as HTMLImageElement).src = logoImg || defaultLogoImg;
              }}
            />
            {isAuthorizedUser && (
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity rounded-full">
                <Camera className="w-6 h-6 text-[#e5b83b] mb-1" />
                <span className="text-[10px] font-mono font-bold uppercase text-amber-200">
                  {isEs ? 'EDITAR' : 'EDIT'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Title and Description */}
        <div className="flex-1 text-center md:text-left space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <h1 className="font-display-tactical font-bold text-3xl sm:text-4xl lg:text-5xl tracking-wide uppercase">
              <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                {activePrefix}{' '}
              </span>
              <span className="text-[#e5b83b] drop-shadow-[0_0_15px_rgba(229,184,59,0.4)]">
                {activeSuffix}
              </span>
            </h1>

            {isAuthorizedUser && (
              <button
                id="edit-hero-text-btn"
                type="button"
                onClick={openHeroEditor}
                className="self-center sm:self-start flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-mono-tactical font-bold uppercase tracking-wider bg-[#161d24] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/50 transition-all cursor-pointer"
                title={
                  isEs
                    ? `Editar título y descripción del panel (${AUTHORIZED_USER_EMAIL})`
                    : `Edit dashboard header text (${AUTHORIZED_USER_EMAIL})`
                }
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{isEs ? 'EDITAR TEXTO' : 'EDIT TEXT'}</span>
              </button>
            )}
          </div>

          <p className="font-mono-tactical text-sm sm:text-base text-gray-300/90 max-w-none leading-relaxed">
            {activeDescription}
          </p>
        </div>
      </div>

      {/* Frame below header logo: changes every 5 seconds, uploadable, as in example */}
      <div className="mt-8 pt-6 border-t border-[#232d34]/70">
        <RotatingImageFrame language={language} />
      </div>

      {/* Hero Header Text Editor Modal (Authorized User Only) */}
      {isHeroEditOpen && isAuthorizedUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#0c1014] border border-[#e5b83b]/60 rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-[#232d34] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#e5b83b]/10 border border-[#e5b83b]/40 text-[#e5b83b]">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display-tactical text-base sm:text-lg font-bold text-white uppercase">
                      {isEs ? 'Editar Encabezado del Panel' : 'Edit Dashboard Header'}
                    </h3>
                    <span className="inline-flex items-center gap-1 bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] font-mono-tactical px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" />
                      {AUTHORIZED_USER_EMAIL}
                    </span>
                  </div>
                  <p className="font-mono-tactical text-xs text-gray-400">
                    {isEs
                      ? 'Personaliza el título principal y la descripción superior'
                      : 'Customize the main dashboard title and top description'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHeroEditOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3.5 font-mono-tactical text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1 uppercase">
                    {isEs ? 'Título Parte 1 (Blanco)' : 'Title Part 1 (White)'}
                  </label>
                  <input
                    type="text"
                    value={draftPrefix}
                    onChange={(e) => setDraftPrefix(e.target.value)}
                    className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1 uppercase">
                    {isEs ? 'Título Parte 2 (Dorado)' : 'Title Part 2 (Gold)'}
                  </label>
                  <input
                    type="text"
                    value={draftSuffix}
                    onChange={(e) => setDraftSuffix(e.target.value)}
                    className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1 uppercase">
                  {isEs ? 'Descripción del Panel' : 'Dashboard Description'}
                </label>
                <textarea
                  rows={4}
                  value={draftDescription}
                  onChange={(e) => setDraftDescription(e.target.value)}
                  className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#232d34]">
              <button
                type="button"
                onClick={handleResetHeroText}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-tactical text-gray-400 hover:text-white bg-[#141a1e] border border-[#2a353c] hover:border-gray-500 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEs ? 'RESTAURAR' : 'RESTORE DEFAULT'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsHeroEditOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono-tactical text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  {isEs ? 'Cancelar' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveHeroText}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-mono-tactical bg-[#e5b83b] hover:bg-[#f0c44c] text-black font-bold transition-all shadow-[0_0_12px_rgba(229,184,59,0.35)] cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{isEs ? 'Guardar Texto' : 'Save Text'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};



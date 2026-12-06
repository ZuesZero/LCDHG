import React, { useState, useEffect } from 'react';
import { CheckCircle2, ChevronRight, Users, Sliders, Sparkles, Edit3, Cloud, CloudUpload } from 'lucide-react';
import { Language, ImageCustomization } from '../types';
import { getT } from '../data/translations';
import { IrrigationSystemType } from './IrrigationConfigModal';
import { useAuth } from '../context/AuthContext';
import {
  computeImageStyle,
  getContainerAspectClass,
  computeContainerStyle,
  getSavedCustomization,
  saveCustomization,
  AUTHORIZED_USER_EMAIL,
} from '../utils/imageCustomization';
import {
  getSavedSectionTexts,
  SectionTextData,
} from '../utils/textCustomization';
import { ImageEditorModal } from './ImageEditorModal';
import { SectionTextEditorModal } from './SectionTextEditorModal';
import { CLOUD_SYNC_EVENT, countLocalSyncableEntries } from '../utils/cloudSync';

import residentialImg from '../assets/images/compas_hierro_post_de7oth4u2xl.jpg';
import commercialImg from '../assets/images/mma_box_kukulkan_hero_1795901800337.jpg';
import agriculturalImg from '../assets/images/staff_banner_default.png';

interface IrrigationDisplayTableProps {
  language: Language;
  onConfigure: (type: IrrigationSystemType) => void;
}

export const IrrigationDisplayTable: React.FC<IrrigationDisplayTableProps> = ({
  language,
  onConfigure,
}) => {
  const { isAuthorizedUser, isCloudAdmin, syncLocalToCloudWithAuth, setIsAuthModalOpen } = useAuth();
  const isEs = language === 'ES';
  const [isSyncingVercel, setIsSyncingVercel] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [localEntriesCount, setLocalEntriesCount] = useState<number>(() => countLocalSyncableEntries());

  // Customizable section sentences & texts (loaded from local storage / defaults)
  const [sectionTexts, setSectionTexts] = useState<SectionTextData>(() =>
    getSavedSectionTexts(language)
  );

  // Sync when language changes or cloud sync updates arrive
  useEffect(() => {
    setSectionTexts(getSavedSectionTexts(language));
  }, [language]);

  useEffect(() => {
    const handleSync = () => {
      setSectionTexts(getSavedSectionTexts(language));
      setCustomizations({
        residential: getSavedCustomization('residential'),
        commercial: getSavedCustomization('commercial'),
        agricultural: getSavedCustomization('agricultural'),
      });
      setLocalEntriesCount(countLocalSyncableEntries());
    };
    window.addEventListener(CLOUD_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(CLOUD_SYNC_EVENT, handleSync);
  }, [language]);

  // Customization state for each card's image
  const [customizations, setCustomizations] = useState<Record<string, ImageCustomization>>(() => ({
    residential: getSavedCustomization('residential'),
    commercial: getSavedCustomization('commercial'),
    agricultural: getSavedCustomization('agricultural'),
  }));

  // Active editing system for image modal
  const [editingSystem, setEditingSystem] = useState<{
    type: IrrigationSystemType;
    title: string;
    defaultImg: string;
  } | null>(null);

  // Active state for text/sentence editor modal
  const [isTextEditorOpen, setIsTextEditorOpen] = useState(false);
  const [textEditorTab, setTextEditorTab] = useState<'header' | 'residential' | 'commercial' | 'agricultural'>('header');

  const handleSaveCustomization = (config: ImageCustomization) => {
    if (!editingSystem) return;
    saveCustomization(editingSystem.type, config);
    setCustomizations((prev) => ({
      ...prev,
      [editingSystem.type]: config,
    }));
    setLocalEntriesCount(countLocalSyncableEntries());
  };

  const handleOneClickSyncToVercel = async () => {
    setIsSyncingVercel(true);
    setSyncNotice(null);
    try {
      const { syncedCount } = await syncLocalToCloudWithAuth();
      setSyncNotice({
        type: 'ok',
        text: isEs
          ? `${syncedCount} imágenes/textos sincronizados en la nube. Ya están disponibles en Vercel.`
          : `${syncedCount} images/texts synced to cloud. Now live on Vercel.`,
      });
    } catch (err) {
      setSyncNotice({
        type: 'err',
        text: err instanceof Error ? err.message : (isEs ? 'No se pudo sincronizar.' : 'Sync failed.'),
      });
    } finally {
      setIsSyncingVercel(false);
    }
  };

  const handleOpenTextEditor = (tab: 'header' | 'residential' | 'commercial' | 'agricultural' = 'header') => {
    if (!isAuthorizedUser) return;
    setTextEditorTab(tab);
    setIsTextEditorOpen(true);
  };

  const systems: Array<{
    type: IrrigationSystemType;
    defaultImage: string;
    title: string;
    description: string;
    features: string[];
    buttonText: string;
  }> = [
    {
      type: 'residential',
      defaultImage: residentialImg,
      title: sectionTexts.residential.title,
      description: sectionTexts.residential.description,
      features: sectionTexts.residential.features,
      buttonText: sectionTexts.residential.buttonText,
    },
    {
      type: 'commercial',
      defaultImage: commercialImg,
      title: sectionTexts.commercial.title,
      description: sectionTexts.commercial.description,
      features: sectionTexts.commercial.features,
      buttonText: sectionTexts.commercial.buttonText,
    },
    {
      type: 'agricultural',
      defaultImage: agriculturalImg,
      title: sectionTexts.agricultural.title,
      description: sectionTexts.agricultural.description,
      features: sectionTexts.agricultural.features,
      buttonText: sectionTexts.agricultural.buttonText,
    },
  ];

  return (
    <section 
      id="irrigation-display-table" 
      className="w-full rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-8 bg-black border border-[#232d34] shadow-[0_12px_40px_rgba(0,0,0,0.9)] relative transition-all duration-300"
    >
      {/* Subtle corner accents */}
      <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e5b83b]/50 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e5b83b]/50 pointer-events-none" />

      {/* Section Header with Subtitle & Edit Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="p-1.5 rounded-lg bg-[#e5b83b]/10 border border-[#e5b83b]/30 text-[#e5b83b]">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold tracking-widest uppercase font-mono-tactical text-[#e5b83b]">
              {sectionTexts.sectionTitle}
            </span>

            {/* Exclusive Authorized Badge & Section Edit Button for luis.delarosacosio@gmail.com */}
            {isAuthorizedUser && (
              <div className="flex items-center gap-2 flex-wrap ml-1">
                <span className="inline-flex items-center gap-1 bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] font-mono-tactical px-2.5 py-0.5 rounded-full uppercase">
                  <Sparkles className="w-3 h-3" />
                  {isEs ? 'Modo Editor' : 'Editor Mode'}
                </span>
                <button
                  id="btn-edit-section-sentences"
                  type="button"
                  onClick={() => handleOpenTextEditor('header')}
                  className="inline-flex items-center gap-1.5 bg-[#e5b83b] hover:bg-[#f3c64c] text-black text-[11px] font-mono-tactical font-bold px-3 py-1 rounded-md uppercase tracking-wider shadow-[0_0_12px_rgba(229,184,59,0.35)] transition-all cursor-pointer active:scale-95"
                  title={isEs ? `Editar frases y textos de la sección (${AUTHORIZED_USER_EMAIL})` : `Edit section sentences & phrases (${AUTHORIZED_USER_EMAIL})`}
                >
                  <Edit3 className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{isEs ? 'EDITAR FRASES' : 'EDIT SENTENCES'}</span>
                </button>
                <button
                  id="btn-table-sync-vercel"
                  type="button"
                  disabled={isSyncingVercel}
                  onClick={() => void handleOneClickSyncToVercel()}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-mono-tactical font-bold px-3 py-1 rounded-md uppercase tracking-wider transition-all cursor-pointer active:scale-95 disabled:opacity-60 ${
                    isCloudAdmin
                      ? 'bg-[#0f2419] hover:bg-[#143323] text-[#25D366] border border-[#25D366]/50'
                      : 'bg-[#17212b] hover:bg-[#1f2d3b] text-amber-300 border border-[#e5b83b]/60'
                  }`}
                  title={
                    isEs
                      ? 'Publicar imágenes y textos guardados localmente en Firebase para que aparezcan en Vercel'
                      : 'Publish locally saved images & texts to Firebase so they appear on Vercel'
                  }
                >
                  {isCloudAdmin ? (
                    <Cloud className="w-3.5 h-3.5" />
                  ) : (
                    <CloudUpload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSyncingVercel
                      ? isEs
                        ? 'SINCRONIZANDO...'
                        : 'SYNCING...'
                      : isCloudAdmin
                        ? isEs
                          ? 'NUBE ACTIVA · RE-SINCRONIZAR'
                          : 'CLOUD LIVE · RE-SYNC'
                        : isEs
                          ? `SINCRONIZAR CON VERCEL${localEntriesCount > 0 ? ` (${localEntriesCount})` : ''}`
                          : `SYNC TO VERCEL${localEntriesCount > 0 ? ` (${localEntriesCount})` : ''}`}
                  </span>
                </button>
              </div>
            )}
          </div>
          <p className="text-sm sm:text-base font-medium max-w-2xl text-gray-300">
            {sectionTexts.sectionSubtitle}
          </p>
          {isAuthorizedUser && syncNotice && (
            <div
              className={`mt-2 px-3 py-2 rounded-lg border text-xs font-sans flex items-center justify-between gap-2 ${
                syncNotice.type === 'ok'
                  ? 'bg-[#0e2016] border-[#25D366]/40 text-[#25D366]'
                  : 'bg-red-950/40 border-red-500/40 text-red-300'
              }`}
            >
              <span>{syncNotice.text}</span>
              {syncNotice.type === 'err' && (
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="underline font-bold text-amber-300 flex-shrink-0 cursor-pointer"
                >
                  {isEs ? 'Abrir respaldo JSON' : 'Open JSON backup'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3-Column Display Table Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {systems.map((system) => {
          const customConfig = customizations[system.type];
          const activeImage = customConfig?.imageUrl || system.defaultImage;
          const imageStyles = computeImageStyle(customConfig);
          const containerAspectClass = getContainerAspectClass(customConfig?.aspectRatio);
          const containerStyle = computeContainerStyle(customConfig);
          const showBlurBackdrop = customConfig?.objectFit === 'contain' && (customConfig?.blurBackdrop ?? true);

          return (
            <div
              key={system.type}
              id={`card-${system.type}`}
              className="flex flex-col rounded-3xl overflow-hidden bg-[#0c1014] border border-[#232f38] hover:border-[#e5b83b]/60 shadow-xl transition-all duration-300 hover:-translate-y-1.5 group"
            >
              {/* Card Image with Floating Category Pill Badge & Edit Button */}
              <div 
                className={`relative w-full overflow-hidden ${containerAspectClass} flex items-center justify-center isolate`}
                style={{
                  ...containerStyle,
                  transform: 'translateZ(0)',
                  WebkitTransform: 'translateZ(0)',
                  WebkitMaskImage: '-webkit-radial-gradient(white, black)',
                }}
              >
                {/* Optional ambient blurred backdrop for contain mode */}
                {showBlurBackdrop && (
                  <div
                    className="absolute inset-0 scale-125 opacity-30 blur-2xl pointer-events-none transition-opacity duration-300"
                    style={{
                      backgroundImage: `url(${activeImage})`,
                      backgroundPosition: 'center',
                      backgroundSize: 'cover',
                    }}
                  />
                )}

                {/* Image element with custom size, position, transparency and shadow */}
                <img
                  src={activeImage}
                  alt={system.title}
                  referrerPolicy="no-referrer"
                  style={{
                    ...imageStyles,
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                  className="block w-full h-full select-none relative z-[1]"
                />

                {/* Floating Upper-Right Controls (Edit Image & Edit Sentences) - Strictly visible ONLY to luis.delarosacosio@gmail.com */}
                {isAuthorizedUser && (
                  <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
                    <button
                      id={`edit-text-btn-${system.type}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenTextEditor(system.type);
                      }}
                      className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-200 cursor-pointer active:scale-95 group/btn"
                      title={isEs ? `Editar oraciones de esta tarjeta (${AUTHORIZED_USER_EMAIL})` : `Edit sentences of this card (${AUTHORIZED_USER_EMAIL})`}
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{isEs ? 'TEXTO' : 'TEXT'}</span>
                    </button>

                    <button
                      id={`edit-img-btn-${system.type}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingSystem({
                          type: system.type,
                          title: system.title,
                          defaultImg: system.defaultImage,
                        });
                      }}
                      className="inline-flex items-center gap-1 bg-[#0a0d10]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/70 hover:border-[#e5b83b] text-[10px] font-mono-tactical font-bold px-2.5 py-1.5 rounded-full uppercase tracking-wider shadow-[0_4px_16px_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-200 cursor-pointer active:scale-95 group/btn"
                      title={isEs ? `Editar imagen, tamaño, posición y sombra (${AUTHORIZED_USER_EMAIL})` : `Edit image, size, position & shadow (${AUTHORIZED_USER_EMAIL})`}
                    >
                      <Sliders className="w-3 h-3 group-hover/btn:rotate-90 transition-transform duration-300" />
                      <span>{isEs ? 'IMAGEN' : 'IMAGE'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-6 sm:p-7 flex flex-col flex-1 bg-[#0c1014] relative z-10 -mt-px">
                {/* System Title with quick edit indicator */}
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {system.title}
                  </h3>
                  {isAuthorizedUser && (
                    <button
                      onClick={() => handleOpenTextEditor(system.type)}
                      className="text-gray-500 hover:text-[#e5b83b] p-1 rounded transition-colors opacity-60 hover:opacity-100 cursor-pointer"
                      title={isEs ? 'Editar frases' : 'Edit sentences'}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm leading-relaxed mb-6 text-gray-300">
                  {system.description}
                </p>

                {/* Feature Checklist with Circled Checkmarks */}
                <ul className="space-y-3 mb-8">
                  {system.features.map((feature, idx) => (
                    <li 
                      key={idx} 
                      className="flex items-start gap-3 text-sm font-medium text-gray-200"
                    >
                      <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5 text-[#e5b83b]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Bottom Action Button */}
                <div className="mt-auto pt-2">
                  <button
                    id={`btn-configure-${system.type}`}
                    type="button"
                    onClick={() => onConfigure(system.type)}
                    className="w-full py-3 px-5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 group cursor-pointer border border-[#e5b83b]/60 text-[#e5b83b] bg-[#e5b83b]/10 hover:bg-[#e5b83b] hover:text-black shadow-lg font-mono-tactical tracking-wide"
                  >
                    <span>{system.buttonText}</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Image Calibration & Upload Modal */}
      {editingSystem && isAuthorizedUser && (
        <ImageEditorModal
          isOpen={!!editingSystem}
          onClose={() => setEditingSystem(null)}
          title={editingSystem.title}
          defaultImageUrl={editingSystem.defaultImg}
          currentCustomization={
            customizations[editingSystem.type] || getSavedCustomization(editingSystem.type)
          }
          onSave={handleSaveCustomization}
          language={language}
        />
      )}

      {/* Section Text & Sentence Editor Modal - Strictly authorized for luis.delarosacosio@gmail.com */}
      <SectionTextEditorModal
        isOpen={isTextEditorOpen}
        onClose={() => setIsTextEditorOpen(false)}
        language={language}
        currentData={sectionTexts}
        initialTab={textEditorTab}
        onSave={(newData) => setSectionTexts(newData)}
      />
    </section>
  );
};


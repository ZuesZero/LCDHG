import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  FileText,
  LayoutGrid,
  Home,
  Building2,
  TreePine,
  Plus,
  Trash2,
} from 'lucide-react';
import { Language } from '../types';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import {
  SectionTextData,
  saveSectionTexts,
  resetSavedSectionTexts,
  getDefaultSectionTexts,
} from '../utils/textCustomization';

interface SectionTextEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  currentData: SectionTextData;
  onSave: (newData: SectionTextData) => void;
  initialTab?: 'header' | 'residential' | 'commercial' | 'agricultural';
}

export const SectionTextEditorModal: React.FC<SectionTextEditorModalProps> = ({
  isOpen,
  onClose,
  language,
  currentData,
  onSave,
  initialTab = 'header',
}) => {
  const { isAuthorizedUser, currentUserEmail } = useAuth();
  const isEs = language === 'ES';

  const [activeTab, setActiveTab] = useState<'header' | 'residential' | 'commercial' | 'agricultural'>(initialTab);
  const [formData, setFormData] = useState<SectionTextData>(currentData);

  useEffect(() => {
    setFormData(currentData);
  }, [currentData, isOpen]);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  // Security guard check
  if (!isAuthorizedUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
        <div className="relative w-full max-w-md bg-[#0e1316] border border-red-500/60 rounded-2xl shadow-2xl p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/40 text-red-400 flex items-center justify-center mx-auto">
            <X className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold font-display-tactical text-white uppercase tracking-wider">
            {isEs ? 'ACCESO RESTRINGIDO' : 'RESTRICTED ACCESS'}
          </h3>
          <p className="text-xs text-gray-300 font-mono-tactical leading-relaxed">
            {isEs
              ? `Esta herramienta para editar frases y oraciones está estrictamente autorizada para el usuario: ${AUTHORIZED_USER_EMAIL}. Tu cuenta actual es: ${currentUserEmail}.`
              : `This sentence and phrase editor is strictly authorized for user: ${AUTHORIZED_USER_EMAIL}. Your current active identity is: ${currentUserEmail}.`}
          </p>
          <button
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold font-mono-tactical text-white bg-[#1e262c] hover:bg-[#28333b] border border-gray-700 transition-colors"
          >
            {isEs ? 'CERRAR' : 'CLOSE'}
          </button>
        </div>
      </div>
    );
  }

  const handleHeaderChange = (field: 'sectionTitle' | 'sectionSubtitle', val: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  const handleCardChange = (
    cardKey: 'residential' | 'commercial' | 'agricultural',
    field: 'title' | 'description' | 'buttonText',
    val: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [cardKey]: {
        ...prev[cardKey],
        [field]: val,
      },
    }));
  };

  const handleFeatureChange = (
    cardKey: 'residential' | 'commercial' | 'agricultural',
    index: number,
    val: string
  ) => {
    setFormData((prev) => {
      const updatedFeatures = [...prev[cardKey].features];
      updatedFeatures[index] = val;
      return {
        ...prev,
        [cardKey]: {
          ...prev[cardKey],
          features: updatedFeatures,
        },
      };
    });
  };

  const handleAddFeature = (cardKey: 'residential' | 'commercial' | 'agricultural') => {
    setFormData((prev) => ({
      ...prev,
      [cardKey]: {
        ...prev[cardKey],
        features: [...prev[cardKey].features, isEs ? 'Nueva Característica' : 'New Feature Sentence'],
      },
    }));
  };

  const handleRemoveFeature = (cardKey: 'residential' | 'commercial' | 'agricultural', index: number) => {
    setFormData((prev) => ({
      ...prev,
      [cardKey]: {
        ...prev[cardKey],
        features: prev[cardKey].features.filter((_, idx) => idx !== index),
      },
    }));
  };

  const handleSave = () => {
    saveSectionTexts(language, formData);
    onSave(formData);
    onClose();
  };

  const handleResetDefaults = () => {
    const defaults = resetSavedSectionTexts(language);
    setFormData(defaults);
  };

  const handleCopyFromDefault = () => {
    const defaults = getDefaultSectionTexts(language);
    setFormData(defaults);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-[#0c1014] border border-[#e5b83b]/60 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Tactical Corner Accents */}
        <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e5b83b] pointer-events-none" />
        <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#e5b83b] pointer-events-none" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#e5b83b] pointer-events-none" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e5b83b] pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#232d34] bg-[#0f1418]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#e5b83b]/10 border border-[#e5b83b]/30 text-[#e5b83b]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display-tactical font-bold text-base sm:text-lg text-white uppercase tracking-wider">
                  {isEs ? 'EDITAR FRASES Y ORACIONES' : 'EDIT SECTION SENTENCES & PHRASES'}
                </h3>
                <span className="inline-flex items-center gap-1 bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] font-mono-tactical px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  {AUTHORIZED_USER_EMAIL}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-mono-tactical">
                {isEs
                  ? 'Personaliza los títulos, descripciones y oraciones de cada tarjeta'
                  : 'Customize titles, descriptions, and feature bullet sentences for each card'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-[#1a2328] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-[#232d34] bg-[#0a0d10] px-4 pt-2 gap-2 overflow-x-auto text-xs font-mono-tactical">
          <button
            onClick={() => setActiveTab('header')}
            className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === 'header'
                ? 'border-[#e5b83b] text-[#e5b83b] bg-[#141a1e]'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{isEs ? 'Encabezado Sección' : 'Section Header'}</span>
          </button>
          <button
            onClick={() => setActiveTab('residential')}
            className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === 'residential'
                ? 'border-[#e5b83b] text-[#e5b83b] bg-[#141a1e]'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>{isEs ? 'Tarjeta 1: Residencial / Casa' : 'Card 1: House System'}</span>
          </button>
          <button
            onClick={() => setActiveTab('commercial')}
            className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === 'commercial'
                ? 'border-[#e5b83b] text-[#e5b83b] bg-[#141a1e]'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>{isEs ? 'Tarjeta 2: Comercial / Empresa' : 'Card 2: Company System'}</span>
          </button>
          <button
            onClick={() => setActiveTab('agricultural')}
            className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
              activeTab === 'agricultural'
                ? 'border-[#e5b83b] text-[#e5b83b] bg-[#141a1e]'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            }`}
          >
            <TreePine className="w-3.5 h-3.5" />
            <span>{isEs ? 'Tarjeta 3: Agrícola / Terreno' : 'Card 3: Land System'}</span>
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 text-xs font-mono-tactical">
          {/* Tab 1: Section Header */}
          {activeTab === 'header' && (
            <div className="space-y-4 animate-fade-in">
              <div className="bg-[#12181c] p-3.5 rounded-xl border border-[#232d34]">
                <span className="text-[#e5b83b] font-bold block mb-1 uppercase">
                  {isEs ? 'Vista previa del encabezado general' : 'General Header Overview'}
                </span>
                <p className="text-gray-400 text-[11px]">
                  {isEs
                    ? 'Define el título principal de la sección y la frase/subtítulo descriptivo.'
                    : 'Defines the main section title and the inspiring descriptive subtitle.'}
                </p>
              </div>

              <div>
                <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                  {isEs ? 'Título de la Sección' : 'Section Title'}
                </label>
                <input
                  type="text"
                  value={formData.sectionTitle}
                  onChange={(e) => handleHeaderChange('sectionTitle', e.target.value)}
                  className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3.5 py-2.5 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                  {isEs ? 'Subtítulo / Frase Principal' : 'Section Subtitle / Main Sentence'}
                </label>
                <textarea
                  rows={3}
                  value={formData.sectionSubtitle}
                  onChange={(e) => handleHeaderChange('sectionSubtitle', e.target.value)}
                  className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3.5 py-2.5 rounded-xl text-xs resize-none"
                />
              </div>
            </div>
          )}

          {/* Tab 2, 3, 4: Card Editors */}
          {(['residential', 'commercial', 'agricultural'] as const).includes(activeTab as any) && (
            <div className="space-y-4 animate-fade-in">
              {(() => {
                const cardKey = activeTab as 'residential' | 'commercial' | 'agricultural';
                const card = formData[cardKey];

                return (
                  <>
                    {/* Card Title */}
                    <div>
                      <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                        {isEs ? 'Título de la Tarjeta' : 'Card Title'}
                      </label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) => handleCardChange(cardKey, 'title', e.target.value)}
                        className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3.5 py-2.5 rounded-xl text-xs"
                      />
                    </div>

                    {/* Card Description / Main Sentence */}
                    <div>
                      <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                        {isEs ? 'Párrafo Descriptivo / Frase de la Tarjeta' : 'Description Paragraph / Card Sentence'}
                      </label>
                      <textarea
                        rows={3}
                        value={card.description}
                        onChange={(e) => handleCardChange(cardKey, 'description', e.target.value)}
                        className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3.5 py-2.5 rounded-xl text-xs resize-none"
                      />
                    </div>

                    {/* Feature Bullet Points (Sentences with Checkmark) */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-gray-300 font-bold uppercase tracking-wider">
                          {isEs ? 'Oraciones y Puntos Clave (Viñetas con Check)' : 'Bullet Sentences & Features (Checked Points)'}
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAddFeature(cardKey)}
                          className="flex items-center gap-1 text-[11px] text-[#e5b83b] hover:text-[#f3c64c] font-bold"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isEs ? 'Agregar Oración' : 'Add Sentence'}</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {card.features.map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-md bg-[#161d22] border border-[#2a353c] text-[#e5b83b] flex items-center justify-center font-bold text-[10px]">
                              {idx + 1}
                            </span>
                            <input
                              type="text"
                              value={feature}
                              onChange={(e) => handleFeatureChange(cardKey, idx, e.target.value)}
                              className="flex-1 bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3 py-2 rounded-xl text-xs"
                            />
                            {card.features.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveFeature(cardKey, idx)}
                                className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Button Text */}
                    <div>
                      <label className="block text-gray-300 font-bold mb-1 uppercase tracking-wider">
                        {isEs ? 'Texto del Botón de Acción' : 'Action Button Text'}
                      </label>
                      <input
                        type="text"
                        value={card.buttonText}
                        onChange={(e) => handleCardChange(cardKey, 'buttonText', e.target.value)}
                        className="w-full bg-[#141a1e] border border-[#2a353c] focus:border-[#e5b83b] focus:outline-hidden text-gray-100 px-3.5 py-2.5 rounded-xl text-xs"
                      />
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-[#232d34] bg-[#0f1418]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-tactical text-gray-400 hover:text-white bg-[#141a1e] border border-[#2a353c] hover:border-gray-500 transition-colors"
              title={isEs ? 'Restaurar todos los textos por defecto' : 'Restore all original default texts'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isEs ? 'RESTAURAR ORIGINAL' : 'RESET DEFAULTS'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-mono-tactical text-gray-400 hover:text-white bg-transparent border border-[#2a353c] hover:border-gray-500 transition-colors"
            >
              {isEs ? 'CANCELAR' : 'CANCEL'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-mono-tactical font-bold text-black bg-[#e5b83b] hover:bg-[#f3c64c] shadow-[0_0_15px_rgba(229,184,59,0.3)] transition-all cursor-pointer active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{isEs ? 'GUARDAR FRASES' : 'SAVE SENTENCES'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

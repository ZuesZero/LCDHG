import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  Trash2, 
  Image as ImageIcon, 
  X, 
  Check, 
  Pencil,
  RotateCcw,
  ShieldCheck
} from 'lucide-react';
import { Language, ShowcaseSlide } from '../types';
import { getT } from '../data/translations';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import { readAndOptimizeImageFile } from '../utils/imageOptimizer';
import { CLOUD_SYNC_EVENT, deleteCloudEntry, writeCloudEntry } from '../utils/cloudSync';
import codBlackOpsImg from '../assets/images/cod_black_ops_tactical_1787884789508.jpg';
import compasTrainingGymImg from '../assets/images/compas_training_gym_1787884700095.jpg';
import compasGdlSkylineImg from '../assets/images/compas_gdl_skyline_1787884716110.jpg';
import compasIronWeightsImg from '../assets/images/compas_iron_weights_1787884729992.jpg';

// Default built-in slides
const DEFAULT_SLIDES: ShowcaseSlide[] = [
  {
    id: 'slide-cod-ops',
    category: 'Home',
    badge: '$99.99',
    title: 'Call of Duty®: Black Ops 6',
    subtitle: "Don't miss out -- play it today",
    imageUrl: codBlackOpsImg,
    isCustom: false,
  },
  {
    id: 'slide-compas-training',
    category: 'Entrenamiento HQ',
    badge: 'GDL_ELITE',
    title: 'Los Compas de Hierro: Sala de Poder',
    subtitle: 'Fuerza, disciplina implacable y hermandad de acero en Guadalajara',
    imageUrl: compasTrainingGymImg,
    isCustom: false,
  },
  {
    id: 'slide-gdl-skyline',
    category: 'Base Central',
    badge: 'SECTOR_GDL',
    title: 'Sector Guadalajara Vanguardia',
    subtitle: 'Monitoreo territorial y despliegue estratégico 24/7',
    imageUrl: compasGdlSkylineImg,
    isCustom: false,
  },
  {
    id: 'slide-olympic-iron',
    category: 'Arsenal',
    badge: 'OLYMPIC_CAST',
    title: 'Carga Máxima de Hierro Fundido',
    subtitle: 'Calibre pesado y resistencia inquebrantable para el escuadrón',
    imageUrl: compasIronWeightsImg,
    isCustom: false,
  },
];

const LOCAL_STORAGE_KEY = 'compas_custom_showcase_slides_v1';
const SLIDE_OVERRIDE_PREFIX = 'compas_section_text_v2_slide_';

function loadSlideOverride(slideId: string): Partial<ShowcaseSlide> | null {
  try {
    const raw = localStorage.getItem(`${SLIDE_OVERRIDE_PREFIX}${slideId}`);
    if (raw) {
      return JSON.parse(raw) as Partial<ShowcaseSlide>;
    }
  } catch {
    // ignore
  }
  return null;
}

function buildMergedSlides(): ShowcaseSlide[] {
  const mergedDefaults = DEFAULT_SLIDES.map((base) => {
    const override = loadSlideOverride(base.id);
    if (!override) return base;
    return {
      ...base,
      ...override,
      id: base.id,
      isCustom: false,
    };
  });

  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return [...mergedDefaults, ...parsed];
      }
    }
  } catch {
    // Fallback
  }
  return mergedDefaults;
}

interface RotatingImageFrameProps {
  language: Language;
}

export const RotatingImageFrame: React.FC<RotatingImageFrameProps> = ({ language }) => {
  const t = getT(language);
  const { isAuthorizedUser } = useAuth();
  const [slides, setSlides] = useState<ShowcaseSlide[]>(() => buildMergedSlides());

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  
  // Upload modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [customBadge, setCustomBadge] = useState('');
  const [customSubtitle, setCustomSubtitle] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Edit existing slide modal state (Authorized User Only)
  const [editingSlide, setEditingSlide] = useState<ShowcaseSlide | null>(null);
  const [editCategory, setEditCategory] = useState('');
  const [editBadge, setEditBadge] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editActionText, setEditActionText] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  // Detail modal state
  const [selectedDetailSlide, setSelectedDetailSlide] = useState<ShowcaseSlide | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const quickInputRef = useRef<HTMLInputElement>(null);
  const editImageInputRef = useRef<HTMLInputElement>(null);
  const ROTATION_INTERVAL_MS = 5000;

  // Refresh slides whenever cloud sync hydrates localStorage
  useEffect(() => {
    const handleSync = () => {
      setSlides(buildMergedSlides());
    };
    window.addEventListener(CLOUD_SYNC_EVENT, handleSync);
    return () => window.removeEventListener(CLOUD_SYNC_EVENT, handleSync);
  }, []);

  // Auto change image every 5 seconds
  useEffect(() => {
    if ((isPaused && isAuthorizedUser) || isHovered || editingSlide || isUploadModalOpen || slides.length <= 1) {
      return;
    }

    const intervalStep = 50; // update progress every 50ms for smooth bar
    let elapsed = 0;

    const timer = setInterval(() => {
      elapsed += intervalStep;
      setProgress(Math.min((elapsed / ROTATION_INTERVAL_MS) * 100, 100));

      if (elapsed >= ROTATION_INTERVAL_MS) {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
        elapsed = 0;
        setProgress(0);
      }
    }, intervalStep);

    return () => {
      clearInterval(timer);
    };
  }, [slides.length, isPaused, isAuthorizedUser, isHovered, editingSlide, isUploadModalOpen, currentIndex]);

  // Reset progress when slide changes manually
  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setProgress(0);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
    setProgress(0);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setProgress(0);
  };

  // Handle file selection from quick upload or drag & drop
  const handleProcessFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError(language === 'ES' ? 'Por favor selecciona un archivo de imagen válido.' : 'Please select a valid image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError(language === 'ES' ? 'La imagen no debe superar 10MB.' : 'Image size must not exceed 10MB.');
      return;
    }

    void readAndOptimizeImageFile(file, 1000, 240000)
      .then((dataUrl) => {
        setUploadPreview(dataUrl);
        setUploadFile(file);
        setUploadError(null);
        const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
        setCustomTitle(baseName.charAt(0).toUpperCase() + baseName.slice(1));
        setCustomCategory('Personalizado');
        setCustomBadge('UPLOAD_NEW');
        setCustomSubtitle('Imagen incorporada a la rotación táctica de 5 segundos');
        setIsUploadModalOpen(true);
      })
      .catch(() => {
        setUploadError(
          language === 'ES'
            ? 'No se pudo procesar la imagen seleccionada.'
            : 'Failed to process the selected image.'
        );
      });
  };

  // Instant quick upload without modal
  const handleQuickUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAuthorizedUser) return;
    const file = e.target.files?.[0];
    if (!file) return;
    handleProcessFile(file);
    e.target.value = '';
  };

  // Drag and drop handlers on the frame
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isAuthorizedUser) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!isAuthorizedUser) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleProcessFile(file);
    }
  };

  // Save new custom slide
  const handleSaveUpload = () => {
    if (!isAuthorizedUser || !uploadPreview) return;

    const newSlide: ShowcaseSlide = {
      id: `custom-slide-${Date.now()}`,
      category: customCategory.trim() || 'Custom',
      badge: customBadge.trim() || 'NEW_SLIDE',
      title: customTitle.trim() || 'Nueva Imagen de Cuadro',
      subtitle: customSubtitle.trim() || 'Visual añadida al ciclo rotativo cada 5 segundos',
      actionText: language === 'ES' ? 'Ver detalles' : 'See details',
      imageUrl: uploadPreview,
      isCustom: true,
      createdAt: Date.now(),
    };

    const updatedSlides = [...slides, newSlide];
    setSlides(updatedSlides);

    // Save only custom slides to localStorage and sync new slide to Firestore
    const customOnly = updatedSlides.filter((s) => s.isCustom);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(customOnly));
    } catch {
      // quota or private mode
    }
    void writeCloudEntry('showcase_slide', `compas_showcase_slide_${newSlide.id}`, newSlide);

    // Immediately jump to the new slide
    setCurrentIndex(updatedSlides.length - 1);
    setProgress(0);
    setIsUploadModalOpen(false);
    setUploadFile(null);
    setUploadPreview(null);
  };

  // Delete custom slide
  const handleDeleteSlide = (slideId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthorizedUser) return;
    const updated = slides.filter((s) => s.id !== slideId);
    if (updated.length === 0) {
      setSlides(buildMergedSlides());
      setCurrentIndex(0);
    } else {
      setSlides(updated);
      setCurrentIndex((prev) => Math.min(prev, updated.length - 1));
    }

    const customOnly = updated.filter((s) => s.isCustom);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(customOnly));
    } catch {
      // ignore
    }
    void deleteCloudEntry(`compas_showcase_slide_${slideId}`);
  };

  // Open text/image editor for any slide (built-in or custom)
  const openEditSlideModal = (slide: ShowcaseSlide, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!isAuthorizedUser) return;
    setEditingSlide(slide);
    setEditCategory(slide.category);
    setEditBadge(slide.badge);
    setEditTitle(slide.title);
    setEditSubtitle(slide.subtitle);
    setEditActionText(slide.actionText || t.rotatingFrame.detailsBtn);
    setEditImageUrl(slide.imageUrl);
    setEditError(null);
  };

  const handleEditImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAuthorizedUser) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setEditError(language === 'ES' ? 'Por favor selecciona un archivo de imagen válido.' : 'Please select a valid image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setEditError(language === 'ES' ? 'La imagen no debe superar 10MB.' : 'Image size must not exceed 10MB.');
      return;
    }
    void readAndOptimizeImageFile(file, 1000, 240000)
      .then((dataUrl) => {
        setEditImageUrl(dataUrl);
        setEditError(null);
      })
      .catch(() => {
        setEditError(language === 'ES' ? 'No se pudo procesar la imagen seleccionada.' : 'Failed to process the selected image.');
      });
  };

  const handleSaveSlideEdit = () => {
    if (!isAuthorizedUser || !editingSlide) return;

    const cleanCategory = editCategory.trim() || editingSlide.category;
    const cleanBadge = editBadge.trim() || editingSlide.badge;
    const cleanTitle = editTitle.trim() || editingSlide.title;
    const cleanSubtitle = editSubtitle.trim() || editingSlide.subtitle;
    const cleanActionText = editActionText.trim();

    if (!editingSlide.isCustom) {
      const baseDefault = DEFAULT_SLIDES.find((d) => d.id === editingSlide.id);
      const overridePayload: Partial<ShowcaseSlide> = {
        category: cleanCategory,
        badge: cleanBadge,
        title: cleanTitle,
        subtitle: cleanSubtitle,
      };
      if (cleanActionText && cleanActionText !== t.rotatingFrame.detailsBtn) {
        overridePayload.actionText = cleanActionText;
      } else if (editingSlide.actionText && cleanActionText) {
        overridePayload.actionText = cleanActionText;
      }
      if (editImageUrl && baseDefault && editImageUrl !== baseDefault.imageUrl) {
        overridePayload.imageUrl = editImageUrl;
      }

      const key = `${SLIDE_OVERRIDE_PREFIX}${editingSlide.id}`;
      try {
        localStorage.setItem(key, JSON.stringify(overridePayload));
      } catch {
        // ignore
      }
      void writeCloudEntry('section_text', key, overridePayload);
      setSlides(buildMergedSlides());
    } else {
      const updatedSlide: ShowcaseSlide = {
        ...editingSlide,
        category: cleanCategory,
        badge: cleanBadge,
        title: cleanTitle,
        subtitle: cleanSubtitle,
        actionText: cleanActionText || t.rotatingFrame.detailsBtn,
        imageUrl: editImageUrl || editingSlide.imageUrl,
      };
      const updatedSlides = slides.map((s) => (s.id === editingSlide.id ? updatedSlide : s));
      setSlides(updatedSlides);
      const customOnly = updatedSlides.filter((s) => s.isCustom);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(customOnly));
      } catch {
        // ignore
      }
      void writeCloudEntry('showcase_slide', `compas_showcase_slide_${updatedSlide.id}`, updatedSlide);
    }

    setEditingSlide(null);
  };

  const handleRestoreDefaultSlide = () => {
    if (!isAuthorizedUser || !editingSlide || editingSlide.isCustom) return;
    const key = `${SLIDE_OVERRIDE_PREFIX}${editingSlide.id}`;
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
    void deleteCloudEntry(key);
    setSlides(buildMergedSlides());
    setEditingSlide(null);
  };

  const currentSlide = slides[currentIndex] || slides[0] || DEFAULT_SLIDES[0];

  return (
    <div className="w-full relative select-none">
      {/* Hidden file input for quick direct upload (authorized user only) */}
      {isAuthorizedUser && (
        <input 
          ref={quickInputRef} 
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={handleQuickUpload} 
        />
      )}

      {/* Frame Top Header & Tactical Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-[#141b22]/90 border border-[#2d3943] px-2.5 py-1 rounded-md">
            <span className="w-2 h-2 rounded-full bg-[#e5b83b] animate-ping" />
            <span className="font-mono-tactical text-xs text-[#e5b83b] uppercase tracking-wider font-semibold">
              {language === 'ES' ? 'MARCO ROTATIVO 5s' : '5s ROTATION FRAME'}
            </span>
          </div>
          <span className="font-mono-tactical text-xs text-gray-400">
            {currentIndex + 1} / {slides.length} {t.rotatingFrame.slidesCount}
          </span>
        </div>

        {/* Action Controls: Play/Pause, Upload Button (Authorized User Only) */}
        {isAuthorizedUser && (
          <div className="flex items-center gap-2">
            {/* Pause / Resume Button */}
            <button
              onClick={() => setIsPaused(!isPaused)}
              title={isPaused ? t.rotatingFrame.resumeRotation : t.rotatingFrame.pauseRotation}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-tactical border transition-all ${
                isPaused
                  ? 'bg-[#e5b83b]/10 border-[#e5b83b] text-[#e5b83b]'
                  : 'bg-[#161d24] border-[#2d3943] text-gray-300 hover:border-gray-500'
              }`}
            >
              {isPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
              <span className="hidden sm:inline">
                {isPaused ? t.rotatingFrame.resumeRotation : '5s AUTO'}
              </span>
            </button>

            {/* Edit Current Slide Text Button */}
            <button
              id="edit-dashboard-slide-text-btn"
              type="button"
              onClick={() => openEditSlideModal(currentSlide)}
              title={
                language === 'ES'
                  ? `Editar textos del tablero actual (${AUTHORIZED_USER_EMAIL})`
                  : `Edit current dashboard slide text (${AUTHORIZED_USER_EMAIL})`
              }
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-tactical bg-[#161d24] hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black border border-[#e5b83b]/60 font-bold tracking-wider uppercase transition-all cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{language === 'ES' ? 'Editar Texto' : 'Edit Text'}</span>
            </button>

            {/* Upload Button */}
            <button
              onClick={() => quickInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono-tactical bg-[#e5b83b] hover:bg-[#f0c44c] text-black font-bold tracking-wider uppercase transition-all shadow-[0_0_12px_rgba(229,184,59,0.3)] hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.rotatingFrame.uploadBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Image Frame Container (Styled faithfully to user screenshot) */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative w-full h-[280px] sm:h-[340px] md:h-[400px] lg:h-[430px] rounded-2xl md:rounded-3xl overflow-hidden border shadow-[0_12px_40px_rgba(0,0,0,0.85)] transition-all duration-300 group ${
          isDragOver 
            ? 'border-[#e5b83b] ring-4 ring-[#e5b83b]/30' 
            : 'border-[#3a2214]/80 hover:border-[#6a3b20]'
        }`}
        style={{
          background: 'linear-gradient(135deg, #1b0c05 0%, #0d0502 100%)',
        }}
      >
        {/* Background Rotating Images with Cross-Fade */}
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === currentIndex ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.imageUrl}
              alt={slide.title}
              className="w-full h-full object-cover object-center transform scale-100 group-hover:scale-105 transition-transform duration-1000 ease-out"
              referrerPolicy="no-referrer"
            />
          </div>
        ))}

        {/* Ambient Dark-Amber Warm Gradient Overlays (exact match to Call of Duty Black Ops reference screenshot) */}
        <div 
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, rgba(22, 9, 3, 0.96) 0%, rgba(22, 9, 3, 0.82) 35%, rgba(22, 9, 3, 0.45) 65%, rgba(18, 7, 2, 0.25) 100%)',
          }}
        />
        <div 
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background: 'linear-gradient(0deg, rgba(14, 5, 2, 0.95) 0%, rgba(14, 5, 2, 0.5) 40%, transparent 80%)',
          }}
        />

        {/* Drag & Drop Visual Overlay indicator */}
        {isDragOver && isAuthorizedUser && (
          <div className="absolute inset-0 z-30 bg-[#120702]/90 backdrop-blur-md flex flex-col items-center justify-center border-4 border-dashed border-[#e5b83b] p-6 text-center animate-pulse">
            <Upload className="w-16 h-16 text-[#e5b83b] mb-4" />
            <p className="font-display-tactical text-2xl font-bold text-white uppercase tracking-wider">
              {language === 'ES' ? 'Soltar para Cargar Imagen' : 'Drop to Upload Frame Image'}
            </p>
            <p className="font-mono-tactical text-sm text-gray-300 mt-2">
              {t.rotatingFrame.uploadModalDesc}
            </p>
          </div>
        )}

        {/* Tactical Corner Notch (like the bottom-left subtle triangle in user reference image) */}
        <div className="absolute bottom-3 left-3 z-20 w-3 h-3 border-b-2 border-l-2 border-[#e5b83b]/60 pointer-events-none" />
        <div className="absolute top-3 right-3 z-20 w-3 h-3 border-t-2 border-r-2 border-[#e5b83b]/40 pointer-events-none" />

        {/* Top-Right Badges: Edit Text, Custom Tag & Delete Action */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          {currentSlide.isCustom && (
            <span className="bg-[#e5b83b]/20 border border-[#e5b83b]/50 text-[#e5b83b] text-[11px] font-mono-tactical px-2.5 py-1 rounded-full uppercase">
              {t.rotatingFrame.customBadge}
            </span>
          )}
          {isAuthorizedUser && (
            <button
              type="button"
              onClick={(e) => openEditSlideModal(currentSlide, e)}
              title={language === 'ES' ? 'Editar texto de este cuadro' : 'Edit text for this slide'}
              className="bg-[#12181d]/90 hover:bg-[#e5b83b] text-[#e5b83b] hover:text-black px-2.5 py-1.5 rounded-lg border border-[#e5b83b]/50 transition-colors shadow-md flex items-center gap-1 text-[11px] font-mono-tactical font-bold uppercase cursor-pointer"
            >
              <Pencil className="w-3 h-3" />
              <span className="hidden sm:inline">{language === 'ES' ? 'Texto' : 'Text'}</span>
            </button>
          )}
          {currentSlide.isCustom && isAuthorizedUser && (
            <button
              onClick={(e) => handleDeleteSlide(currentSlide.id, e)}
              title={t.rotatingFrame.deleteSlide}
              className="bg-[#2a0e08]/90 hover:bg-[#85180f] text-red-300 hover:text-white p-1.5 rounded-lg border border-[#521710] transition-colors shadow-md cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Left-Aligned Information Overlay (matching user screenshot layout exactly) */}
        <div className="absolute inset-0 z-20 flex flex-col justify-between p-6 sm:p-8 md:p-10 lg:p-12 text-left max-w-xl md:max-w-2xl">
          {/* Top section: Category & Price/Status Tag */}
          <div className="space-y-2">
            <span className="block font-sans text-base sm:text-lg md:text-xl font-medium text-white/95 tracking-wide drop-shadow">
              {currentSlide.category}
            </span>
            <div className="inline-block">
              <span className="bg-[#241108]/90 hover:bg-[#341a0d] border border-[#522915] text-[#e0a84f] font-mono-tactical text-xs sm:text-sm font-semibold px-3 py-1 rounded-md shadow-sm">
                {currentSlide.badge}
              </span>
            </div>
          </div>

          {/* Middle & Bottom section: Title, Subtitle, & "> See details" Button */}
          <div className="space-y-3 sm:space-y-4 pt-4">
            <h2 className="font-sans font-bold text-2xl sm:text-3xl md:text-4xl lg:text-[42px] leading-tight text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              {currentSlide.title}
            </h2>

            <p className="text-gray-200/90 text-sm sm:text-base md:text-lg font-normal leading-relaxed drop-shadow max-w-lg">
              {currentSlide.subtitle}
            </p>

            {/* Pill Action Button: "> See details" (exact match to screenshot button style) */}
            <div className="pt-2">
              <button
                onClick={() => setSelectedDetailSlide(currentSlide)}
                className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-[#32170b]/90 hover:bg-[#482210] active:scale-[0.98] border border-[#623218] text-[#f7ede2] font-medium text-sm sm:text-base tracking-wide shadow-[0_4px_16px_rgba(0,0,0,0.6)] backdrop-blur-md transition-all hover:border-[#8f4a25] group/btn cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 text-[#e0a84f] transition-transform group-hover/btn:translate-x-1" />
                <span>{currentSlide.actionText || t.rotatingFrame.detailsBtn}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Navigation Arrows (fade in on hover) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            prevSlide();
          }}
          aria-label="Previous Slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#180a04]/80 hover:bg-[#34170a] border border-[#522915] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            nextSlide();
          }}
          aria-label="Next Slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#180a04]/80 hover:bg-[#34170a] border border-[#522915] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110 shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Smooth 5-second cycle progress indicator line at the bottom of the card */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#1a0c05] z-20 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#8f4a25] via-[#e5b83b] to-[#f59e0b] transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Pagination Dots (centered right below the card, exactly like the reference image `• • • •`) */}
      <div className="flex items-center justify-center gap-2.5 pt-3.5 pb-1">
        {slides.map((slide, index) => {
          const isActive = index === currentIndex;
          return (
            <button
              key={slide.id}
              onClick={() => goToSlide(index)}
              aria-label={`Jump to slide ${index + 1}`}
              className="group py-1 px-0.5 focus:outline-none"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-6 h-2 bg-[#e5b83b] shadow-[0_0_8px_rgba(229,184,59,0.7)]'
                    : 'w-2 h-2 bg-[#4a3224] hover:bg-[#7a553e]'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Modal 1: Upload Custom Image Form (Authorized User Only) */}
      {isUploadModalOpen && isAuthorizedUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#12181d] border border-[#2e3b46] rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#232d34] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#e5b83b]/10 border border-[#e5b83b]/40 text-[#e5b83b]">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display-tactical text-lg font-bold text-white">
                    {t.rotatingFrame.uploadModalTitle}
                  </h3>
                  <p className="font-mono-tactical text-xs text-gray-400">
                    {t.rotatingFrame.uploadModalDesc}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Preview Box */}
            {uploadPreview && (
              <div className="relative w-full h-44 rounded-xl overflow-hidden border border-[#2d3943] bg-black/40">
                <img
                  src={uploadPreview}
                  alt="Upload preview"
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2 right-2 bg-black/75 hover:bg-black text-xs font-mono-tactical text-white px-2.5 py-1.5 rounded-lg border border-white/20 backdrop-blur-sm transition-colors flex items-center gap-1.5"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#e5b83b]" />
                  {language === 'ES' ? 'Cambiar archivo' : 'Change file'}
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleProcessFile(file);
              }}
            />

            {uploadError && (
              <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-800 text-red-300 text-xs font-mono-tactical">
                {uploadError}
              </div>
            )}

            {/* Custom Metadata Inputs */}
            <div className="space-y-3 font-mono-tactical text-xs">
              <div>
                <label className="block text-gray-400 mb-1">
                  {language === 'ES' ? 'Título Principal' : 'Main Title'}
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={t.rotatingFrame.titlePlaceholder}
                  className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">
                    {language === 'ES' ? 'Categoría (Etiqueta superior)' : 'Category Tag'}
                  </label>
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value)}
                    placeholder={t.rotatingFrame.tagPlaceholder}
                    className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">
                    {language === 'ES' ? 'Insignia / Precio' : 'Price or Badge'}
                  </label>
                  <input
                    type="text"
                    value={customBadge}
                    onChange={(e) => setCustomBadge(e.target.value)}
                    placeholder={t.rotatingFrame.badgePlaceholder}
                    className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">
                  {language === 'ES' ? 'Subtítulo Descriptivo' : 'Subtitle Description'}
                </label>
                <input
                  type="text"
                  value={customSubtitle}
                  onChange={(e) => setCustomSubtitle(e.target.value)}
                  placeholder={t.rotatingFrame.subPlaceholder}
                  className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#232d34]">
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-mono-tactical text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                {language === 'ES' ? 'Cancelar' : 'Cancel'}
              </button>
              <button
                onClick={handleSaveUpload}
                disabled={!uploadPreview}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-mono-tactical bg-[#e5b83b] hover:bg-[#f0c44c] text-black font-bold disabled:opacity-50 transition-all shadow-[0_0_12px_rgba(229,184,59,0.35)]"
              >
                <Check className="w-4 h-4" />
                {t.rotatingFrame.addSlideBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Slide Text & Image (Authorized User Only) */}
      {editingSlide && isAuthorizedUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#12181d] border border-[#e5b83b]/60 rounded-2xl p-6 shadow-2xl space-y-5 my-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-[#232d34] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#e5b83b]/10 border border-[#e5b83b]/40 text-[#e5b83b]">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display-tactical text-lg font-bold text-white uppercase">
                      {language === 'ES' ? 'Editar Texto del Tablero' : 'Edit Dashboard Slide Text'}
                    </h3>
                    <span className="inline-flex items-center gap-1 bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] font-mono-tactical px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" />
                      {AUTHORIZED_USER_EMAIL}
                    </span>
                  </div>
                  <p className="font-mono-tactical text-xs text-gray-400">
                    {language === 'ES'
                      ? 'Modifica la etiqueta, insignia, título, descripción, botón e imagen de este cuadro'
                      : 'Modify the category tag, badge, title, description, button text, and image'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editImageUrl && (
              <div className="relative w-full h-36 rounded-xl overflow-hidden border border-[#2d3943] bg-black/40">
                <img
                  src={editImageUrl}
                  alt={editTitle || 'Slide preview'}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => editImageInputRef.current?.click()}
                  className="absolute bottom-2 right-2 bg-black/75 hover:bg-black text-xs font-mono-tactical text-white px-2.5 py-1.5 rounded-lg border border-white/20 backdrop-blur-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#e5b83b]" />
                  {language === 'ES' ? 'Cambiar imagen' : 'Change image'}
                </button>
              </div>
            )}

            <input
              ref={editImageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleEditImageFileChange}
            />

            {editError && (
              <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-800 text-red-300 text-xs font-mono-tactical">
                {editError}
              </div>
            )}

            <div className="space-y-3 font-mono-tactical text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-gray-400 mb-1">
                    {language === 'ES' ? 'Encabezado Superior (Categoría)' : 'Top Header (Category)'}
                  </label>
                  <input
                    type="text"
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">
                    {language === 'ES' ? 'Insignia / Etiqueta Dorada' : 'Gold Badge / Tag'}
                  </label>
                  <input
                    type="text"
                    value={editBadge}
                    onChange={(e) => setEditBadge(e.target.value)}
                    className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 mb-1">
                  {language === 'ES' ? 'Título Principal' : 'Main Title'}
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">
                  {language === 'ES' ? 'Subtítulo / Descripción' : 'Subtitle / Description'}
                </label>
                <textarea
                  rows={3}
                  value={editSubtitle}
                  onChange={(e) => setEditSubtitle(e.target.value)}
                  className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">
                  {language === 'ES' ? 'Texto del Botón' : 'Button Text'}
                </label>
                <input
                  type="text"
                  value={editActionText}
                  onChange={(e) => setEditActionText(e.target.value)}
                  className="w-full bg-[#182129] border border-[#2d3a46] focus:border-[#e5b83b] rounded-lg px-3 py-2 text-white outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#232d34]">
              {!editingSlide.isCustom ? (
                <button
                  type="button"
                  onClick={handleRestoreDefaultSlide}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono-tactical text-gray-400 hover:text-white bg-[#141a1e] border border-[#2a353c] hover:border-gray-500 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{language === 'ES' ? 'Restaurar' : 'Restore Default'}</span>
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSlide(null)}
                  className="px-4 py-2 rounded-xl text-xs font-mono-tactical text-gray-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  {language === 'ES' ? 'Cancelar' : 'Cancel'}
                </button>
                <button
                  id="save-dashboard-slide-edit-btn"
                  type="button"
                  onClick={handleSaveSlideEdit}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-mono-tactical bg-[#e5b83b] hover:bg-[#f0c44c] text-black font-bold transition-all shadow-[0_0_12px_rgba(229,184,59,0.35)] cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{language === 'ES' ? 'Guardar Cambios' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: "> See details" High-Res Showcase View */}
      {selectedDetailSlide && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#12181e] border border-[#2e3b46] rounded-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-black">
              <img
                src={selectedDetailSlide.imageUrl}
                alt={selectedDetailSlide.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#12181e] via-transparent to-black/60" />
              <button
                onClick={() => setSelectedDetailSlide(null)}
                className="absolute top-3 right-3 bg-black/60 hover:bg-black text-white p-2 rounded-full border border-white/20 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-6 right-6">
                <span className="inline-block bg-[#e5b83b]/20 border border-[#e5b83b] text-[#e5b83b] font-mono-tactical text-xs px-2.5 py-0.5 rounded-full mb-2">
                  {selectedDetailSlide.badge}
                </span>
                <h3 className="font-sans font-bold text-2xl sm:text-3xl text-white">
                  {selectedDetailSlide.title}
                </h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-xs font-mono-tactical text-[#e5b83b] uppercase tracking-wider">
                  {selectedDetailSlide.category}
                </span>
                <p className="text-gray-300 text-sm sm:text-base mt-1 leading-relaxed">
                  {selectedDetailSlide.subtitle}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#172027] border border-[#25323d] flex items-center justify-between text-xs font-mono-tactical text-gray-400">
                <span>
                  {language === 'ES' ? 'INTERVALO DE ROTACIÓN: 5.0 SEGUNDOS' : 'ROTATION INTERVAL: 5.0 SECONDS'}
                </span>
                <span className="text-[#84cc16] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] animate-pulse" />
                  {language === 'ES' ? 'ESTADO: EXHIBICIÓN_ACTIVA' : 'STATUS: ACTIVE_SHOWCASE'}
                </span>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                {isAuthorizedUser && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedDetailSlide;
                      setSelectedDetailSlide(null);
                      openEditSlideModal(target);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-mono-tactical bg-[#161d24] hover:bg-[#1f2933] text-[#e5b83b] border border-[#e5b83b]/50 font-bold transition-all cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>{language === 'ES' ? 'Editar Texto' : 'Edit Text'}</span>
                  </button>
                )}
                <button
                  onClick={() => setSelectedDetailSlide(null)}
                  className="px-5 py-2 rounded-xl text-xs font-mono-tactical bg-[#e5b83b] text-black font-bold hover:bg-[#f0c44c] transition-all cursor-pointer"
                >
                  {language === 'ES' ? 'Entendido' : 'Close Preview'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Sliders,
  Move,
  Eye,
  Sparkles,
  RotateCcw,
  Check,
  Image as ImageIcon,
  Link as LinkIcon,
  ShieldCheck,
  ZoomIn,
  Maximize2,
  Minimize2,
  Crop,
  Layers,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CloudUpload,
} from 'lucide-react';
import {
  ImageCustomization,
  DEFAULT_IMAGE_CUSTOMIZATION,
  ShadowPreset,
  ImageAspectRatio,
  Language,
} from '../types';
import { readAndOptimizeImageFile } from '../utils/imageOptimizer';
import {
  computeImageStyle,
  getContainerAspectClass,
  computeContainerStyle,
  AUTHORIZED_USER_EMAIL,
} from '../utils/imageCustomization';
import { useAuth } from '../context/AuthContext';

interface ImageEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  defaultImageUrl: string;
  currentCustomization: ImageCustomization;
  onSave: (config: ImageCustomization) => void;
  language: Language;
}

type TabType = 'upload' | 'size' | 'position' | 'transparency' | 'shadow';

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  isOpen,
  onClose,
  title,
  defaultImageUrl,
  currentCustomization,
  onSave,
  language,
}) => {
  const { isAuthorizedUser, isCloudAdmin, setIsAuthModalOpen } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('upload');
  const [config, setConfig] = useState<ImageCustomization>(currentCustomization);
  const [urlInput, setUrlInput] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<{ width: number; height: number; isPortrait: boolean } | null>(null);
  const [previewMode, setPreviewMode] = useState<'card' | 'full'>('card');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync state when opened or currentCustomization changes
  useEffect(() => {
    if (isOpen) {
      setConfig({
        ...DEFAULT_IMAGE_CUSTOMIZATION,
        ...currentCustomization,
      });
      setUrlInput(currentCustomization.imageUrl || '');
      setUploadError(null);
    }
  }, [isOpen, currentCustomization]);

  const displayImage = config.imageUrl || defaultImageUrl;

  // Measure natural dimensions of the current display image
  useEffect(() => {
    if (!displayImage) return;
    const img = new Image();
    img.onload = () => {
      setImageMeta({
        width: img.naturalWidth,
        height: img.naturalHeight,
        isPortrait: img.naturalHeight > img.naturalWidth,
      });
    };
    img.src = displayImage;
  }, [displayImage]);

  if (!isOpen) return null;

  const isEs = language === 'ES';

  // File upload handler
  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setUploadError(
        isEs
          ? 'El archivo debe ser una imagen válida (JPG, PNG, WebP, GIF, SVG)'
          : 'File must be a valid image (JPG, PNG, WebP, GIF, SVG)'
      );
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setUploadError(isEs ? 'La imagen excede el límite de 20MB' : 'Image exceeds 20MB limit');
      return;
    }

    setUploadError(null);
    void readAndOptimizeImageFile(file, 1000, 240000)
      .then((result) => {
        if (!result) return;
        const img = new Image();
        img.onload = () => {
          const isTall = img.naturalHeight > img.naturalWidth;
          setImageMeta({
            width: img.naturalWidth,
            height: img.naturalHeight,
            isPortrait: isTall,
          });

          setConfig((prev) => ({
            ...prev,
            imageUrl: result,
            objectFit: 'contain',
            scale: 100,
            aspectRatio: isTall ? 'auto' : prev.aspectRatio || '4/3',
            blurBackdrop: true,
            positionX: 50,
            positionY: 50,
            offsetX: 0,
            offsetY: 0,
          }));
        };
        img.src = result;
      })
      .catch(() => {
        setUploadError(isEs ? 'Error al procesar la imagen.' : 'Failed to process image.');
      });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleApplyUrl = () => {
    if (urlInput.trim()) {
      const targetUrl = urlInput.trim();
      const img = new Image();
      img.onload = () => {
        const isTall = img.naturalHeight > img.naturalWidth;
        setImageMeta({
          width: img.naturalWidth,
          height: img.naturalHeight,
          isPortrait: isTall,
        });
        setConfig((prev) => ({
          ...prev,
          imageUrl: targetUrl,
          objectFit: 'contain',
          scale: 100,
          aspectRatio: isTall ? 'auto' : prev.aspectRatio || '4/3',
          blurBackdrop: true,
        }));
        setUploadError(null);
      };
      img.onerror = () => {
        setUploadError(isEs ? 'No se pudo cargar la imagen desde la URL proporcionada.' : 'Could not load image from provided URL.');
      };
      img.src = targetUrl;
    }
  };

  const handleResetToDefault = () => {
    setConfig({
      ...DEFAULT_IMAGE_CUSTOMIZATION,
      imageUrl: undefined,
    });
    setUrlInput('');
    setUploadError(null);
  };

  // Quick 1-Click Preset: Fit Entire Image (No Crop)
  const handleFitEntireImage = () => {
    setConfig((prev) => ({
      ...prev,
      objectFit: 'contain',
      scale: 100,
      aspectRatio: 'auto',
      blurBackdrop: true,
      positionX: 50,
      positionY: 50,
      offsetX: 0,
      offsetY: 0,
    }));
  };

  // Quick Preset: Fill Frame (Cover)
  const handleFillFrameCover = () => {
    setConfig((prev) => ({
      ...prev,
      objectFit: 'cover',
      scale: 100,
      aspectRatio: '4/3',
      positionX: 50,
      positionY: 50,
      offsetX: 0,
      offsetY: 0,
    }));
  };

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  // Shadow preset applicator
  const applyShadowPreset = (preset: ShadowPreset) => {
    switch (preset) {
      case 'none':
        setConfig((p) => ({ ...p, shadowPreset: 'none' }));
        break;
      case 'subtle':
        setConfig((p) => ({
          ...p,
          shadowPreset: 'subtle',
          shadowBlur: 10,
          shadowOpacity: 55,
          shadowX: 0,
          shadowY: 4,
          shadowColor: '#000000',
        }));
        break;
      case 'deep':
        setConfig((p) => ({
          ...p,
          shadowPreset: 'deep',
          shadowBlur: 26,
          shadowOpacity: 95,
          shadowX: 0,
          shadowY: 12,
          shadowColor: '#000000',
        }));
        break;
      case 'gold_glow':
        setConfig((p) => ({
          ...p,
          shadowPreset: 'gold_glow',
          shadowBlur: 20,
          shadowOpacity: 75,
          shadowX: 0,
          shadowY: 0,
          shadowColor: '#e5b83b',
        }));
        break;
      case 'emerald_cyber':
        setConfig((p) => ({
          ...p,
          shadowPreset: 'emerald_cyber',
          shadowBlur: 18,
          shadowOpacity: 70,
          shadowX: 0,
          shadowY: 0,
          shadowColor: '#10b981',
        }));
        break;
      case 'custom':
        setConfig((p) => ({ ...p, shadowPreset: 'custom' }));
        break;
    }
  };

  // 9-point alignment grid
  const alignmentPoints = [
    { label: 'TL', x: 0, y: 0 },
    { label: 'TC', x: 50, y: 0 },
    { label: 'TR', x: 100, y: 0 },
    { label: 'ML', x: 0, y: 50 },
    { label: 'C', x: 50, y: 50 },
    { label: 'MR', x: 100, y: 50 },
    { label: 'BL', x: 0, y: 100 },
    { label: 'BC', x: 50, y: 100 },
    { label: 'BR', x: 100, y: 100 },
  ];

  if (!isAuthorizedUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <div className="max-w-md w-full bg-[#0c1014] border border-red-500/50 rounded-2xl p-6 text-center space-y-4 font-mono-tactical">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/40 text-red-400 mx-auto flex items-center justify-center">
            <X className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white uppercase">
            {isEs ? 'ACCESO DENEGADO // RESTRINGIDO' : 'ACCESS DENIED // RESTRICTED'}
          </h3>
          <p className="text-xs text-gray-300">
            {isEs
              ? `Esta herramienta de calibración y subida de imagen está autorizada únicamente para ${AUTHORIZED_USER_EMAIL}.`
              : `This image calibration and upload tool is strictly authorized for ${AUTHORIZED_USER_EMAIL}.`}
          </p>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#1b242a] hover:bg-[#25323a] text-white rounded-xl text-xs uppercase font-bold cursor-pointer"
          >
            {isEs ? 'Cerrar' : 'Close'}
          </button>
        </div>
      </div>
    );
  }

  const containerAspectClass = getContainerAspectClass(config.aspectRatio);
  const containerStyle = computeContainerStyle(config);
  const showBlurBackdrop = config.objectFit === 'contain' && (config.blurBackdrop ?? true);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[94vh] flex flex-col bg-[#0b0e12] border border-[#232d34] rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden font-mono-tactical">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#232d34] bg-[#10161b] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e5b83b]/15 border border-[#e5b83b]/40 text-[#e5b83b] flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white font-tech uppercase tracking-wider">
                  {isEs ? 'CALIBRACIÓN DE IMAGEN' : 'IMAGE CALIBRATION'} // {title}
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40 px-2 py-0.5 rounded font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  {AUTHORIZED_USER_EMAIL}
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans">
                {isEs
                  ? 'Ajuste interactivo para mostrar imagen completa o recortada, tamaño, marco, posición y sombras'
                  : 'Interactive adjustment to show complete image or cropped, size, frame, position and shadows'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1a2126] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Framing Banner: 1-Click Solution */}
        <div className="bg-[#141b22] px-4 py-2.5 border-b border-[#24303a] flex flex-wrap items-center justify-between gap-2.5 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#e5b83b]" />
              {isEs ? 'Ajustes Rápidos:' : 'Quick Presets:'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary One-Click Action: Show Entire Image */}
            <button
              type="button"
              onClick={handleFitEntireImage}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                config.objectFit === 'contain' && config.aspectRatio === 'auto'
                  ? 'bg-[#e5b83b] text-black shadow-[0_0_12px_rgba(229,184,59,0.5)] border border-[#e5b83b]'
                  : 'bg-[#1e2730] hover:bg-[#e5b83b] text-white hover:text-black border border-[#e5b83b]/60'
              }`}
              title={isEs ? 'Muestra el 100% de la imagen completa sin recortar bordes ni textos' : 'Shows 100% of entire image with no cropped edges or text'}
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>{isEs ? '🌟 Mostrar Imagen Completa (100%)' : '🌟 Show Entire Image (100%)'}</span>
            </button>

            {/* Standard Fill Card Cover */}
            <button
              type="button"
              onClick={handleFillFrameCover}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                config.objectFit === 'cover'
                  ? 'bg-[#293642] text-[#e5b83b] border border-[#e5b83b]/50'
                  : 'bg-[#182026] text-gray-300 hover:text-white border border-[#26333d]'
              }`}
            >
              <Crop className="w-3.5 h-3.5" />
              <span>{isEs ? 'Llenar Marco (Cover)' : 'Fill Frame (Cover)'}</span>
            </button>
          </div>
        </div>

        {/* Modal Body: Split view (Left: Live Preview, Right: Controls) */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 min-h-0">
          {/* Left: Interactive Preview Frame */}
          <div className="lg:col-span-5 p-4 sm:p-6 bg-[#080a0d] border-b lg:border-b-0 lg:border-r border-[#202930] flex flex-col items-center justify-start overflow-y-auto">
            <div className="w-full max-w-sm space-y-3">
              <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
                <span className="uppercase tracking-wider flex items-center gap-1.5 text-[#e5b83b]">
                  <Eye className="w-3.5 h-3.5" />
                  {isEs ? 'VISTA PREVIA EN VIVO' : 'LIVE CARD PREVIEW'}
                </span>
                
                {/* Preview View Mode Switcher */}
                <div className="flex rounded-lg bg-[#141b21] p-0.5 border border-[#27353f]">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('card')}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors cursor-pointer ${
                      previewMode === 'card' ? 'bg-[#e5b83b] text-black' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {isEs ? 'Tarjeta' : 'Card'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('full')}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors cursor-pointer ${
                      previewMode === 'full' ? 'bg-[#e5b83b] text-black' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {isEs ? 'Original' : 'Full'}
                  </button>
                </div>
              </div>

              {/* Preview Viewport */}
              {previewMode === 'card' ? (
                <div
                  className={`relative w-full rounded-2xl overflow-hidden border border-[#26343e] shadow-[0_10px_30px_rgba(0,0,0,0.8)] isolate flex items-center justify-center ${containerAspectClass}`}
                  style={{
                    ...containerStyle,
                    transform: 'translateZ(0)',
                    WebkitTransform: 'translateZ(0)',
                  }}
                >
                  {/* Ambient backdrop */}
                  {showBlurBackdrop && (
                    <div
                      className="absolute inset-0 scale-125 opacity-30 blur-2xl pointer-events-none transition-opacity duration-300"
                      style={{
                        backgroundImage: `url(${displayImage})`,
                        backgroundPosition: 'center',
                        backgroundSize: 'cover',
                      }}
                    />
                  )}

                  <img
                    src={displayImage}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    style={computeImageStyle(config)}
                    className="w-full h-full block relative z-[1]"
                  />

                  {/* Badge Overlay */}
                  <div className="absolute top-3 left-3 pointer-events-none z-10">
                    <span className="inline-block bg-[#1f1908]/90 text-[#e5b83b] border border-[#e5b83b]/40 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-sm">
                      {title}
                    </span>
                  </div>

                  {/* Status Pills Overlay */}
                  <div className="absolute bottom-2 right-2 pointer-events-none z-10 flex gap-1">
                    <span className="text-[9px] bg-black/80 text-[#e5b83b] px-2 py-0.5 rounded border border-[#e5b83b]/40 font-mono uppercase">
                      {config.objectFit} {config.aspectRatio ? `(${config.aspectRatio})` : ''}
                    </span>
                  </div>
                </div>
              ) : (
                /* Raw Full Image Inspector */
                <div className="relative w-full rounded-2xl overflow-hidden bg-[#0c1014] border border-[#26343e] p-2 flex flex-col items-center justify-center">
                  <img
                    src={displayImage}
                    alt="Original"
                    className="max-h-[340px] w-auto max-w-full rounded-lg object-contain shadow-md"
                  />
                  <div className="mt-2 text-[10px] text-gray-400 font-mono text-center">
                    {imageMeta ? `${imageMeta.width} x ${imageMeta.height} px (${imageMeta.isPortrait ? (isEs ? 'Vertical / Retrato' : 'Vertical / Portrait') : (isEs ? 'Horizontal / Paisaje' : 'Horizontal / Landscape')})` : 'Cargando dimensiones...'}
                  </div>
                </div>
              )}

              {/* Status and Dimensions Feedback */}
              {imageMeta && (
                <div className="p-3 bg-[#0d1216] rounded-xl border border-[#1e262d] text-[11px] font-mono space-y-1.5 text-gray-400">
                  <div className="flex justify-between items-center">
                    <span>{isEs ? 'Dimensiones Originales:' : 'Original Dimensions:'}</span>
                    <span className="text-white font-bold">
                      {imageMeta.width} × {imageMeta.height} px
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>{isEs ? 'Modo de Visualización:' : 'Fit Mode:'}</span>
                    <span className={`font-bold ${config.objectFit === 'contain' ? 'text-emerald-400' : 'text-[#e5b83b]'}`}>
                      {config.objectFit === 'contain'
                        ? (isEs ? 'Imagen Completa (Contain)' : 'Entire Image (Contain)')
                        : (isEs ? 'Recortar Marco (Cover)' : 'Crop Frame (Cover)')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>{isEs ? 'Marco / Proporción:' : 'Card Aspect Ratio:'}</span>
                    <span className="text-white uppercase font-bold">{config.aspectRatio || '4/3'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>{isEs ? 'Escala / Opacidad:' : 'Scale / Opacity:'}</span>
                    <span className="text-gray-200">{config.scale}% / {config.opacity}%</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Tabbed Controls */}
          <div className="lg:col-span-7 flex flex-col bg-[#0b0e12]">
            {/* Tab navigation */}
            <div className="flex items-center border-b border-[#232d34] bg-[#0e1318] px-2 sm:px-4 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`py-3 px-3 sm:px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'upload'
                    ? 'border-[#e5b83b] text-[#e5b83b] bg-[#161c22]'
                    : 'border-transparent text-gray-400 hover:text-gray-200'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isEs ? 'Subir Imagen' : 'Upload Image'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('size')}
                className={`py-3 px-3 sm:px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'size'
                    ? 'border-[#e5b83b] text-[#e5b83b] bg-[#161c22]'
                    : 'border-transparent text-gray-400 hover:text-gray-200'
                }`}
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>{isEs ? 'Tamaño y Marco' : 'Size & Frame'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('position')}
                className={`py-3 px-3 sm:px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'position'
                    ? 'border-[#e5b83b] text-[#e5b83b] bg-[#161c22]'
                    : 'border-transparent text-gray-400 hover:text-gray-200'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>{isEs ? 'Posición' : 'Position'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('transparency')}
                className={`py-3 px-3 sm:px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'transparency'
                    ? 'border-[#e5b83b] text-[#e5b83b] bg-[#161c22]'
                    : 'border-transparent text-gray-400 hover:text-gray-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isEs ? 'Transparencia' : 'Transparency'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('shadow')}
                className={`py-3 px-3 sm:px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'shadow'
                    ? 'border-[#e5b83b] text-[#e5b83b] bg-[#161c22]'
                    : 'border-transparent text-gray-400 hover:text-gray-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEs ? 'Sombra' : 'Shadow'}</span>
              </button>
            </div>

            {/* Tab Panes */}
            <div className="p-5 sm:p-6 space-y-6 flex-1 overflow-y-auto">
              {/* TAB 1: UPLOAD & IMAGE SOURCE */}
              {activeTab === 'upload' && (
                <div className="space-y-5">
                  <div>
                    <label className="text-xs uppercase tracking-wider text-gray-300 font-bold block mb-2">
                      {isEs ? 'Subir Archivo desde tu Dispositivo' : 'Upload Image File from Device'}
                    </label>
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOver(true);
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                        isDragOver
                          ? 'border-[#e5b83b] bg-[#e5b83b]/10'
                          : 'border-[#27353f] hover:border-[#e5b83b]/60 bg-[#0e1317]'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFile(e.target.files[0]);
                          }
                        }}
                      />
                      <Upload className="w-8 h-8 text-[#e5b83b] mx-auto mb-2" />
                      <div className="text-xs font-bold text-white uppercase tracking-wider">
                        {isEs
                          ? 'Haz clic para seleccionar o arrastra y suelta aquí'
                          : 'Click to select or drag & drop here'}
                      </div>
                      <div className="text-[11px] text-gray-400 mt-1 font-sans">
                        {isEs ? 'Compatible con JPG, PNG, WebP, GIF o SVG (hasta 20MB)' : 'Supports JPG, PNG, WebP, GIF or SVG (up to 20MB)'}
                      </div>
                    </div>
                  </div>

                  {uploadError && (
                    <div className="p-3 bg-red-950/40 border border-red-500/50 rounded-xl text-red-400 text-xs">
                      {uploadError}
                    </div>
                  )}

                  {/* Or paste URL */}
                  <div className="space-y-2 pt-2 border-t border-[#202930]">
                    <label className="text-xs uppercase tracking-wider text-gray-300 font-bold flex items-center gap-2">
                      <LinkIcon className="w-3.5 h-3.5 text-[#e5b83b]" />
                      {isEs ? 'O ingresar URL directa de la imagen:' : 'Or enter direct image URL:'}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="https://images.example.com/photo.jpg"
                        className="flex-1 bg-[#141b21] border border-[#27353f] focus:border-[#e5b83b] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleApplyUrl}
                        className="px-4 py-2 bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                      >
                        {isEs ? 'Cargar' : 'Load'}
                      </button>
                    </div>
                  </div>

                  {/* Restore Default */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleResetToDefault}
                      className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-[#e5b83b] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{isEs ? 'Restaurar imagen original predeterminada' : 'Restore original default image'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: SIZE & FRAME */}
              {activeTab === 'size' && (
                <div className="space-y-6">
                  {/* Visual Fit Mode Selection */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-200 font-bold flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 text-[#e5b83b]" />
                        {isEs ? 'Modo de Ajuste Visual (Fit Mode)' : 'Visual Fit Mode'}
                      </label>
                      <span className="text-[10px] text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                        {config.objectFit === 'contain' ? (isEs ? '✓ Imagen 100% Visible' : '✓ 100% Visible') : ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {[
                        {
                          id: 'contain',
                          label: isEs ? 'Completa (Contain)' : 'Entire (Contain)',
                          desc: isEs ? 'Muestra 100% de la imagen sin cortes' : 'Shows entire image with no cuts',
                        },
                        {
                          id: 'cover',
                          label: isEs ? 'Llenar (Cover)' : 'Fill (Cover)',
                          desc: isEs ? 'Llena todo el marco recortando bordes' : 'Fills frame by cropping edges',
                        },
                        {
                          id: 'fill',
                          label: isEs ? 'Estirar (Fill)' : 'Stretch (Fill)',
                          desc: isEs ? 'Estira a los bordes exactos' : 'Stretches to frame bounds',
                        },
                        {
                          id: 'scale-down',
                          label: isEs ? 'Auto Reducir' : 'Scale Down',
                          desc: isEs ? 'Reduce solo si sobrepasa' : 'Scales down if larger',
                        },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setConfig((p) => ({
                              ...p,
                              objectFit: item.id as any,
                            }))
                          }
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            config.objectFit === item.id
                              ? 'bg-[#e5b83b]/15 border-[#e5b83b] text-[#e5b83b] shadow-sm'
                              : 'bg-[#12181d] border-[#25323a] text-gray-400 hover:border-gray-500'
                          }`}
                        >
                          <div className="text-xs uppercase font-bold">{item.label}</div>
                          <div className="text-[10px] text-gray-400 mt-1 font-sans leading-tight">
                            {item.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Frame / Aspect Ratio Selector */}
                  <div className="space-y-3 pt-4 border-t border-[#202930]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-200 font-bold flex items-center gap-2">
                        <Crop className="w-3.5 h-3.5 text-[#e5b83b]" />
                        {isEs ? 'Proporción y Altura del Marco (Card Aspect Ratio)' : 'Card Frame Aspect Ratio'}
                      </label>
                      <span className="text-xs font-mono font-bold text-[#e5b83b]">
                        {config.aspectRatio || '4/3'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        {
                          id: 'auto',
                          label: isEs ? 'Auto / Natural' : 'Auto / Natural',
                          sub: isEs ? '100% Altura sin cortes' : 'Full height, no crop',
                        },
                        {
                          id: '4/5',
                          label: isEs ? '4:5 Afiche / Horario' : '4:5 Poster / Flyer',
                          sub: isEs ? 'Vertical estilizado' : 'Tall vertical',
                        },
                        {
                          id: '3/4',
                          label: isEs ? '3:4 Retrato' : '3:4 Portrait',
                          sub: isEs ? 'Vertical estándar' : 'Standard portrait',
                        },
                        {
                          id: '1/1',
                          label: isEs ? '1:1 Cuadrado' : '1:1 Square',
                          sub: isEs ? 'Proporción simétrica' : 'Balanced square',
                        },
                        {
                          id: '4/3',
                          label: isEs ? '4:3 Estándar' : '4:3 Standard',
                          sub: isEs ? 'Clásico tarjeta' : 'Classic card ratio',
                        },
                        {
                          id: '16/10',
                          label: isEs ? '16:10 Panorámico' : '16:10 Landscape',
                          sub: isEs ? 'Horizontal amplio' : 'Wide landscape',
                        },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setConfig((p) => ({
                              ...p,
                              aspectRatio: item.id as ImageAspectRatio,
                            }))
                          }
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            (config.aspectRatio || '4/3') === item.id
                              ? 'bg-[#e5b83b]/15 border-[#e5b83b] text-[#e5b83b]'
                              : 'bg-[#12181d] border-[#25323a] text-gray-300 hover:border-gray-500'
                          }`}
                        >
                          <div className="text-xs font-bold font-mono">{item.label}</div>
                          <div className="text-[10px] text-gray-400 mt-0.5">{item.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Scale Slider */}
                  <div className="space-y-3 pt-4 border-t border-[#202930]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-300 font-bold flex items-center gap-2">
                        <ZoomIn className="w-3.5 h-3.5 text-[#e5b83b]" />
                        {isEs ? 'Escala / Factor de Zoom' : 'Scale / Zoom Factor'}
                      </label>
                      <span className="text-xs font-mono font-bold text-[#e5b83b] bg-[#e5b83b]/10 px-2.5 py-0.5 rounded border border-[#e5b83b]/30">
                        {config.scale}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={300}
                      step={5}
                      value={config.scale}
                      onChange={(e) => setConfig((p) => ({ ...p, scale: parseInt(e.target.value) }))}
                      className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                    />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[50, 75, 100, 125, 150, 200].map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => setConfig((p) => ({ ...p, scale: sc }))}
                          className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                            config.scale === sc
                              ? 'bg-[#e5b83b] text-black border-[#e5b83b] font-bold'
                              : 'bg-[#141b21] border-[#25323a] text-gray-300 hover:text-white'
                          }`}
                        >
                          {sc}%
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Backdrop and Container Background */}
                  <div className="space-y-3 pt-4 border-t border-[#202930]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-300 font-bold block">
                        {isEs ? 'Fondo Difuminado Ambiental (Blur Backdrop)' : 'Ambient Blurred Backdrop'}
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setConfig((p) => ({
                            ...p,
                            blurBackdrop: !(p.blurBackdrop ?? true),
                          }))
                        }
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                          (config.blurBackdrop ?? true) ? 'bg-[#e5b83b]' : 'bg-gray-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-black transition-transform ${
                            (config.blurBackdrop ?? true) ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                    <p className="text-[11px] text-gray-400 font-sans">
                      {isEs
                        ? 'Crea un suave resplandor ambiental detrás de la imagen en modo completo.'
                        : 'Generates a soft ambient glow behind the image in entire-fit mode.'}
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 3: POSITION */}
              {activeTab === 'position' && (
                <div className="space-y-6">
                  {/* Position X Slider */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-300 font-bold">
                        {isEs ? 'Posición Horizontal (X %)' : 'Horizontal Anchor (X %)'}
                      </label>
                      <span className="text-xs font-mono font-bold text-white bg-[#1a2329] px-2.5 py-0.5 rounded border border-[#2e3e48]">
                        {config.positionX}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={config.positionX}
                      onChange={(e) => setConfig((p) => ({ ...p, positionX: parseInt(e.target.value) }))}
                      className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                    />
                  </div>

                  {/* Position Y Slider */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-300 font-bold">
                        {isEs ? 'Posición Vertical (Y %)' : 'Vertical Anchor (Y %)'}
                      </label>
                      <span className="text-xs font-mono font-bold text-white bg-[#1a2329] px-2.5 py-0.5 rounded border border-[#2e3e48]">
                        {config.positionY}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={config.positionY}
                      onChange={(e) => setConfig((p) => ({ ...p, positionY: parseInt(e.target.value) }))}
                      className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                    />
                  </div>

                  {/* Fine Offset Controls (Pixels) */}
                  <div className="space-y-3 pt-3 border-t border-[#202930]">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-300 font-bold block">
                        {isEs ? 'Desplazamiento Fino en Píxeles' : 'Fine Pixel Offsets'}
                      </label>
                      <span className="text-xs font-mono text-[#e5b83b]">
                        X: {config.offsetX ?? 0}px | Y: {config.offsetY ?? 0}px
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 space-y-1">
                        <label className="text-[10px] text-gray-400">Offset X (px)</label>
                        <input
                          type="range"
                          min={-200}
                          max={200}
                          value={config.offsetX ?? 0}
                          onChange={(e) => setConfig((p) => ({ ...p, offsetX: parseInt(e.target.value) }))}
                          className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                        />
                      </div>
                      <div className="flex-1 space-y-1">
                        <label className="text-[10px] text-gray-400">Offset Y (px)</label>
                        <input
                          type="range"
                          min={-200}
                          max={200}
                          value={config.offsetY ?? 0}
                          onChange={(e) => setConfig((p) => ({ ...p, offsetY: parseInt(e.target.value) }))}
                          className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                        />
                      </div>
                    </div>

                    {/* Quick Nudge Arrows */}
                    <div className="flex items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, offsetX: (p.offsetX ?? 0) - 10 }))}
                        className="p-2 bg-[#141b21] hover:bg-[#1f2933] text-gray-300 hover:text-white rounded-lg border border-[#27353f] cursor-pointer"
                        title="Nudge Left"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, offsetY: (p.offsetY ?? 0) - 10 }))}
                        className="p-2 bg-[#141b21] hover:bg-[#1f2933] text-gray-300 hover:text-white rounded-lg border border-[#27353f] cursor-pointer"
                        title="Nudge Up"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, offsetX: 0, offsetY: 0, positionX: 50, positionY: 50 }))}
                        className="px-3 py-2 bg-[#141b21] hover:bg-[#1f2933] text-[#e5b83b] text-xs font-bold rounded-lg border border-[#27353f] cursor-pointer uppercase"
                      >
                        {isEs ? 'Centrar' : 'Center'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, offsetY: (p.offsetY ?? 0) + 10 }))}
                        className="p-2 bg-[#141b21] hover:bg-[#1f2933] text-gray-300 hover:text-white rounded-lg border border-[#27353f] cursor-pointer"
                        title="Nudge Down"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, offsetX: (p.offsetX ?? 0) + 10 }))}
                        className="p-2 bg-[#141b21] hover:bg-[#1f2933] text-gray-300 hover:text-white rounded-lg border border-[#27353f] cursor-pointer"
                        title="Nudge Right"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 3x3 Alignment Matrix */}
                  <div className="space-y-3 pt-3 border-t border-[#202930]">
                    <label className="text-xs uppercase tracking-wider text-gray-300 font-bold block">
                      {isEs ? 'Puntos Rápidos de Anclaje' : 'Quick Anchor Points'}
                    </label>
                    <div className="grid grid-cols-3 gap-2 max-w-xs">
                      {alignmentPoints.map((pt) => {
                        const isSelected = config.positionX === pt.x && config.positionY === pt.y;
                        return (
                          <button
                            key={pt.label}
                            type="button"
                            onClick={() =>
                              setConfig((p) => ({
                                ...p,
                                positionX: pt.x,
                                positionY: pt.y,
                                offsetX: 0,
                                offsetY: 0,
                              }))
                            }
                            className={`p-2 rounded-lg border text-xs font-mono font-bold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#e5b83b] text-black border-[#e5b83b]'
                                : 'bg-[#141b21] border-[#27353f] text-gray-400 hover:text-white'
                            }`}
                          >
                            {pt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: TRANSPARENCY */}
              {activeTab === 'transparency' && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs uppercase tracking-wider text-gray-300 font-bold flex items-center gap-2">
                        <Eye className="w-3.5 h-3.5 text-[#e5b83b]" />
                        {isEs ? 'Nivel de Opacidad' : 'Opacity Level'}
                      </label>
                      <span className="text-xs font-mono font-bold text-[#e5b83b] bg-[#e5b83b]/10 px-2.5 py-0.5 rounded border border-[#e5b83b]/30">
                        {config.opacity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={1}
                      value={config.opacity}
                      onChange={(e) => setConfig((p) => ({ ...p, opacity: parseInt(e.target.value) }))}
                      className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                    />
                    <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                      <span>10% ({isEs ? 'Casi Invisible' : 'Ghost / Semi-transparent'})</span>
                      <span>50%</span>
                      <span>100% ({isEs ? 'Sólido Completo' : 'Fully Opaque'})</span>
                    </div>
                  </div>

                  {/* Preset Quick Opacities */}
                  <div className="space-y-2 pt-4 border-t border-[#202930]">
                    <label className="text-xs uppercase tracking-wider text-gray-400 block">
                      {isEs ? 'Accesos Rápidos:' : 'Quick Presets:'}
                    </label>
                    <div className="flex gap-2">
                      {[100, 90, 75, 50, 25].map((op) => (
                        <button
                          key={op}
                          type="button"
                          onClick={() => setConfig((p) => ({ ...p, opacity: op }))}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all cursor-pointer ${
                            config.opacity === op
                              ? 'bg-[#e5b83b] text-black border-[#e5b83b] font-bold'
                              : 'bg-[#141b21] border-[#25323a] text-gray-300 hover:text-white'
                          }`}
                        >
                          {op}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: SHADOW & GLOW */}
              {activeTab === 'shadow' && (
                <div className="space-y-6">
                  {/* Presets */}
                  <div className="space-y-3">
                    <label className="text-xs uppercase tracking-wider text-gray-300 font-bold block">
                      {isEs ? 'Estilos Predefinidos de Sombra' : 'Shadow & Glow Presets'}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {[
                        { id: 'none', label: isEs ? 'Sin Sombra' : 'None' },
                        { id: 'subtle', label: isEs ? 'Sombra Suave' : 'Subtle Dark' },
                        { id: 'deep', label: isEs ? 'Obsidiana Profunda' : 'Deep Obsidian' },
                        { id: 'gold_glow', label: isEs ? 'Brillo Dorado' : 'Gold Glow' },
                        { id: 'emerald_cyber', label: isEs ? 'Cyber Esmeralda' : 'Emerald Cyber' },
                        { id: 'custom', label: isEs ? 'Personalizada' : 'Custom' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => applyShadowPreset(item.id as ShadowPreset)}
                          className={`p-2.5 rounded-xl border text-xs font-bold uppercase transition-all cursor-pointer ${
                            config.shadowPreset === item.id
                              ? 'bg-[#e5b83b]/15 border-[#e5b83b] text-[#e5b83b] shadow-sm'
                              : 'bg-[#12181d] border-[#25323a] text-gray-400 hover:border-gray-500'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Detailed controls when custom or preset active */}
                  {config.shadowPreset !== 'none' && (
                    <div className="space-y-4 pt-4 border-t border-[#202930]">
                      {/* Shadow Blur */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs uppercase text-gray-400">
                            {isEs ? 'Difuminado (Blur)' : 'Shadow Blur Radius'}
                          </label>
                          <span className="text-xs font-mono text-[#e5b83b]">{config.shadowBlur}px</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={50}
                          value={config.shadowBlur}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              shadowPreset: 'custom',
                              shadowBlur: parseInt(e.target.value),
                            }))
                          }
                          className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                        />
                      </div>

                      {/* Shadow Opacity */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs uppercase text-gray-400">
                            {isEs ? 'Intensidad de Sombra' : 'Shadow Intensity / Opacity'}
                          </label>
                          <span className="text-xs font-mono text-[#e5b83b]">{config.shadowOpacity}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={config.shadowOpacity}
                          onChange={(e) =>
                            setConfig((p) => ({
                              ...p,
                              shadowPreset: 'custom',
                              shadowOpacity: parseInt(e.target.value),
                            }))
                          }
                          className="w-full h-2 bg-[#1b242a] rounded-lg appearance-none cursor-pointer accent-[#e5b83b]"
                        />
                      </div>

                      {/* Shadow Color Selector */}
                      <div className="space-y-2">
                        <label className="text-xs uppercase text-gray-400 block">
                          {isEs ? 'Color de Sombra / Brillo' : 'Shadow / Glow Tint'}
                        </label>
                        <div className="flex items-center gap-2">
                          {[
                            { name: 'Obsidian', hex: '#000000' },
                            { name: 'Tactical Gold', hex: '#e5b83b' },
                            { name: 'Emerald', hex: '#10b981' },
                            { name: 'Cyan Sky', hex: '#38bdf8' },
                            { name: 'Pure White', hex: '#ffffff' },
                          ].map((col) => (
                            <button
                              key={col.hex}
                              type="button"
                              onClick={() =>
                                setConfig((p) => ({
                                  ...p,
                                  shadowPreset: 'custom',
                                  shadowColor: col.hex,
                                }))
                              }
                              title={col.name}
                              className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                                config.shadowColor === col.hex
                                  ? 'scale-110 border-white shadow-md'
                                  : 'border-transparent hover:scale-105'
                              }`}
                              style={{ backgroundColor: col.hex }}
                            />
                          ))}
                          <input
                            type="color"
                            value={config.shadowColor}
                            onChange={(e) =>
                              setConfig((p) => ({
                                ...p,
                                shadowPreset: 'custom',
                                shadowColor: e.target.value,
                              }))
                            }
                            className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                            title="Custom Color"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions Bar */}
            <div className="p-4 sm:p-5 border-t border-[#232d34] bg-[#10161b] flex items-center justify-between gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={handleResetToDefault}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-white hover:bg-[#1c242b] transition-colors flex items-center gap-1.5 cursor-pointer uppercase"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEs ? 'Restablecer' : 'Reset All'}</span>
              </button>

              <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                {isAuthorizedUser && !isCloudAdmin && (
                  <button
                    type="button"
                    onClick={() => setIsAuthModalOpen(true)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#e5b83b]/40 bg-[#171c22] hover:border-[#e5b83b] text-amber-300 text-[10px] font-mono inline-flex items-center gap-1.5 cursor-pointer"
                    title={
                      isEs
                        ? 'Los cambios locales requieren conectar Google para verse en Vercel'
                        : 'Local edits require Google sign-in to appear on Vercel'
                    }
                  >
                    <CloudUpload className="w-3 h-3" />
                    <span>{isEs ? 'Solo local · Sincronizar Vercel' : 'Local only · Sync Vercel'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-300 hover:text-white hover:bg-[#1a2228] transition-colors cursor-pointer uppercase"
                >
                  {isEs ? 'Cancelar' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-6 py-2.5 rounded-xl bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(229,184,59,0.3)] flex items-center gap-2 cursor-pointer font-tech"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{isEs ? 'GUARDAR Y APLICAR' : 'SAVE & APPLY'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

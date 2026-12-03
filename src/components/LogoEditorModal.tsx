import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Code2,
  ShieldAlert,
  Image as ImageIcon,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Language } from '../types';
import logoGdl from '../assets/images/compas_gdl_logo_1787532989343.jpg';
import logoHierro from '../assets/images/compas_hierro_logo_1787460577926.jpg';
import logoCompas from '../assets/images/los_compas_logo_1787460803535.jpg';
import { readAndOptimizeImageFile } from '../utils/imageOptimizer';

interface LogoEditorModalProps {
  language: Language;
}

export const LogoEditorModal: React.FC<LogoEditorModalProps> = ({ language }) => {
  const {
    brandLogoUrl,
    setBrandLogoUrl,
    resetBrandLogoUrl,
    defaultLogoImg,
    isAuthorizedUser,
    isLogoModalOpen,
    setIsLogoModalOpen,
  } = useAuth();

  const isEs = language === 'ES';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [showCodeGuide, setShowCodeGuide] = useState(false);

  if (!isLogoModalOpen) return null;

  const presetLogos = [
    {
      id: 'gdl-official',
      title: isEs ? 'Logo Oficial GDL' : 'GDL Official Logo',
      subtitle: isEs ? 'Escudo con laureles' : 'Crest with laurels',
      url: logoGdl,
    },
    {
      id: 'hierro-emblem',
      title: isEs ? 'Compas de Hierro' : 'Compas de Hierro',
      subtitle: isEs ? 'Emblema Táctico' : 'Tactical Emblem',
      url: logoHierro,
    },
    {
      id: 'los-compas-seal',
      title: isEs ? 'Sello Los Compas' : 'Los Compas Seal',
      subtitle: isEs ? 'Ícono circular' : 'Circular Icon',
      url: logoCompas,
    },
  ];

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage(isEs ? 'Por favor sube un archivo de imagen válido.' : 'Please upload a valid image file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage(isEs ? 'La imagen no debe exceder 8MB.' : 'Image size cannot exceed 8MB.');
      return;
    }

    void readAndOptimizeImageFile(file, 512, 180000)
      .then((result) => {
        if (result) {
          setBrandLogoUrl(result);
          setErrorMessage(null);
          triggerToast(isEs ? '¡Logo actualizado exitosamente!' : 'Logo updated successfully!');
        }
      })
      .catch(() => {
        setErrorMessage(isEs ? 'Error al leer el archivo.' : 'Failed to read image file.');
      });
  };

  const handleApplyUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = urlInput.trim();
    if (!clean) return;

    if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('data:image/')) {
      setErrorMessage(isEs ? 'Ingresa una URL válida que empiece con https://' : 'Enter a valid URL starting with https://');
      return;
    }

    setBrandLogoUrl(clean);
    setUrlInput('');
    setErrorMessage(null);
    triggerToast(isEs ? '¡Logo actualizado desde URL!' : 'Logo updated from URL!');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const isCustomActive = brandLogoUrl !== defaultLogoImg;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-3xl my-auto flex flex-col bg-[#0c1014] border border-[#232d34] rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden font-mono-tactical">
        {/* Tactical Corner Accents */}
        <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e5b83b]/60 pointer-events-none" />
        <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#e5b83b]/60 pointer-events-none" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#e5b83b]/60 pointer-events-none" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e5b83b]/60 pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#232d34] bg-[#11181c] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-[#e5b83b]/60 bg-[#19150a] text-[#e5b83b]">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-wide uppercase font-tech">
                  {isEs ? 'MODIFICAR LOGO DE LA MARCA' : 'MODIFY BRAND LOGO'}
                </h2>
                <span
                  className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded border ${
                    isCustomActive
                      ? 'border-[#e5b83b]/40 text-[#e5b83b] bg-[#e5b83b]/10'
                      : 'border-gray-700 text-gray-400 bg-gray-900/50'
                  }`}
                >
                  {isCustomActive ? (isEs ? 'Personalizado' : 'Custom') : (isEs ? 'Predeterminado' : 'Default')}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                {isEs
                  ? 'Cambia el escudo circular del encabezado, inicio y pie de página'
                  : 'Update circular emblem in header, hero, and footer sections'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsLogoModalOpen(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#1a2329] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[78vh]">
          {/* Success Toast */}
          {successToast && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-500/60 rounded-xl text-emerald-300 text-xs font-mono flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{successToast}</span>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 bg-red-950/60 border border-red-500/60 rounded-xl text-red-300 text-xs font-mono flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Section: Live Preview & Upload Area */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-4 rounded-2xl bg-[#11171c] border border-[#222e37]">
            {/* Live Circular Preview */}
            <div className="md:col-span-4 flex flex-col items-center justify-center p-3 border-b md:border-b-0 md:border-r border-[#222e37] gap-3">
              <span className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">
                {isEs ? 'VISTA PREVIA EN VIVO' : 'LIVE EMBLEM PREVIEW'}
              </span>
              <div className="relative w-28 h-28 rounded-full overflow-hidden border-2 border-[#e5b83b] shadow-[0_0_25px_rgba(229,184,59,0.4)] bg-[#0b0e11] flex items-center justify-center p-1">
                <img
                  src={brandLogoUrl}
                  alt="Logo Preview"
                  className="w-full h-full object-contain rounded-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = defaultLogoImg;
                  }}
                />
              </div>
              <span className="text-[11px] text-gray-300 font-bold text-center">
                Los Compas De Hierro GDL
              </span>

              {isCustomActive && (
                <button
                  type="button"
                  onClick={() => {
                    resetBrandLogoUrl();
                    triggerToast(isEs ? 'Restaurado al logo original' : 'Restored to original logo');
                  }}
                  className="mt-1 flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-gray-400 hover:text-white bg-[#192228] hover:bg-[#202c34] border border-[#2c3d49] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 text-[#e5b83b]" />
                  <span>{isEs ? 'Restaurar Original' : 'Restore Default'}</span>
                </button>
              )}
            </div>

            {/* Upload Zone & URL */}
            <div className="md:col-span-8 flex flex-col justify-between space-y-3.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />

              {/* Drag & Drop Box */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                  isDragOver
                    ? 'border-[#e5b83b] bg-[#e5b83b]/15'
                    : 'border-[#2c3b47] hover:border-[#e5b83b]/70 bg-[#0e1317]'
                }`}
              >
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-white uppercase tracking-wide">
                  <Upload className="w-4 h-4 text-[#e5b83b]" />
                  <span>{isEs ? 'Subir nueva imagen desde tu equipo' : 'Upload new logo from device'}</span>
                </div>
                <p className="text-[11px] text-gray-400 mt-1 font-sans">
                  {isEs
                    ? 'PNG, JPG, SVG o WebP (Formato cuadrado o circular recomendado)'
                    : 'PNG, JPG, SVG or WebP (Square or circular aspect ratio recommended)'}
                </p>
                <span className="inline-block mt-2 px-3 py-1 bg-[#1a2329] hover:bg-[#222f37] border border-[#2e3e4a] text-gray-200 text-[10px] font-mono font-bold rounded-lg uppercase">
                  {isEs ? 'SELECCIONAR ARCHIVO' : 'BROWSE FILE'}
                </span>
              </div>

              {/* Paste URL */}
              <form onSubmit={handleApplyUrl} className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-gray-400 flex items-center gap-1.5 font-mono">
                  <LinkIcon className="w-3 h-3 text-[#e5b83b]" />
                  {isEs ? 'O ingresar enlace directo de imagen (URL):' : 'Or paste direct image URL:'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/logo.png"
                    className="flex-1 bg-[#151c22] border border-[#27353f] focus:border-[#e5b83b] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none font-mono"
                  />
                  <button
                    type="submit"
                    disabled={!urlInput.trim()}
                    className="px-3.5 py-1.5 bg-[#e5b83b] hover:bg-[#f59e0b] disabled:opacity-50 text-black font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {isEs ? 'Aplicar' : 'Apply'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Section: Bundled Tactical Presets */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider text-gray-400 flex items-center gap-1.5 font-mono">
              <Sparkles className="w-3.5 h-3.5 text-[#e5b83b]" />
              {isEs ? 'Elegir entre Logos del Proyecto:' : 'Choose from Project Logos:'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {presetLogos.map((preset) => {
                const isSelected = brandLogoUrl === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setBrandLogoUrl(preset.url);
                      triggerToast(isEs ? `Logo cambiado a: ${preset.title}` : `Logo changed to: ${preset.title}`);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      isSelected
                        ? 'bg-[#e5b83b]/15 border-[#e5b83b] shadow-md'
                        : 'bg-[#11171c] border-[#222e37] hover:border-gray-500'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full border border-[#e5b83b]/60 overflow-hidden flex-shrink-0 bg-black flex items-center justify-center p-0.5">
                      <img src={preset.url} alt={preset.title} className="w-full h-full object-contain rounded-full" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white truncate font-tech">{preset.title}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#e5b83b] flex-shrink-0" />}
                      </div>
                      <p className="text-[10px] text-gray-400 font-sans truncate">{preset.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Manual Code Instructions Accordion */}
          <div className="rounded-xl border border-[#232d34] bg-[#0e1317] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowCodeGuide(!showCodeGuide)}
              className="w-full px-4 py-2.5 flex items-center justify-between text-xs text-gray-300 hover:text-white font-mono transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#e5b83b]" />
                <span className="font-bold">
                  {isEs ? '¿CÓMO MODIFICARLO DIRECTAMENTE EN EL CÓDIGO FUENTE?' : 'HOW TO MODIFY IT DIRECTLY IN SOURCE CODE?'}
                </span>
              </div>
              <span className="text-[#e5b83b] text-xs underline">
                {showCodeGuide ? (isEs ? 'Ocultar Guía' : 'Hide Guide') : (isEs ? 'Ver Archivos & Rutas' : 'View Files & Paths')}
              </span>
            </button>

            {showCodeGuide && (
              <div className="p-4 pt-1 border-t border-[#232d34] space-y-3 text-xs text-gray-300 font-sans leading-relaxed">
                <div>
                  <p className="font-bold text-white mb-1 font-mono text-[11px] text-[#e5b83b]">
                    1. {isEs ? 'Reemplazar el archivo de imagen directamente:' : 'Replace the image file directly:'}
                  </p>
                  <code className="block p-2 rounded bg-black/60 border border-[#242f37] text-[11px] font-mono text-amber-200">
                    src/assets/images/compas_gdl_logo_1787532989343.jpg
                  </code>
                  <p className="text-[11px] text-gray-400 mt-1">
                    {isEs
                      ? 'Reemplaza o sobrescribe este archivo JPG con tu nuevo logo manteniendo o actualizando el nombre.'
                      : 'Overwrite this JPG file with your new logo keeping or updating the filename.'}
                  </p>
                </div>

                <div>
                  <p className="font-bold text-white mb-1 font-mono text-[11px] text-[#e5b83b]">
                    2. {isEs ? 'Archivos de componentes donde se muestra el logo:' : 'Component files where the logo is rendered:'}
                  </p>
                  <ul className="list-disc pl-5 space-y-1 font-mono text-[11px] text-gray-300">
                    <li><strong className="text-white">src/components/Header.tsx</strong> (Línea ~36: Encabezado superior)</li>
                    <li><strong className="text-white">src/components/HeroSection.tsx</strong> (Línea ~26: Emblema principal)</li>
                    <li><strong className="text-white">src/components/Footer.tsx</strong> (Línea ~31: Pie de página)</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#232d34] bg-[#0c1014] flex justify-between items-center flex-shrink-0">
          <div className="text-[10px] text-gray-500 font-mono">
            {isAuthorizedUser
              ? (isEs ? 'Permisos de Operador: luis.delarosacosio@gmail.com' : 'Authorized Operator: luis.delarosacosio@gmail.com')
              : (isEs ? 'Modo de visualización' : 'View mode')}
          </div>
          <button
            onClick={() => setIsLogoModalOpen(false)}
            className="px-5 py-2 bg-[#e5b83b] hover:bg-[#f59e0b] text-black rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer font-tech"
          >
            {isEs ? 'GUARDAR Y CERRAR' : 'SAVE & CLOSE'}
          </button>
        </div>
      </div>
    </div>
  );
};

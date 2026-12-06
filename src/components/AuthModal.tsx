import React, { useState, useRef } from 'react';
import {
  X,
  ShieldCheck,
  ShieldAlert,
  User,
  ArrowRight,
  CheckCircle2,
  Lock,
  Upload,
  Camera,
  Image as ImageIcon,
  Link as LinkIcon,
  Trash2,
  Sparkles,
  Check,
  Cloud,
  CloudUpload,
  LogOut,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import { Language } from '../types';
import logoGdl from '../assets/images/compas_gdl_emblem_clean.png';
import { readAndOptimizeImageFile } from '../utils/imageOptimizer';
import {
  exportLocalCustomizationsJson,
  importLocalCustomizationsJson,
  pushAllLocalToCloud,
} from '../utils/cloudSync';

interface AuthModalProps {
  language: Language;
}

export const AuthModal: React.FC<AuthModalProps> = ({ language }) => {
  const {
    currentUserEmail,
    userName,
    userAvatarUrl,
    isAuthorizedUser,
    isCloudAdmin,
    firebaseUser,
    signInWithGoogle,
    signOutGoogle,
    syncLocalToCloudWithAuth,
    setCurrentUserEmail,
    setUserName,
    setUserAvatarUrl,
    loginAsAuthorizedUser,
    logoutToGuest,
    isAuthModalOpen,
    setIsAuthModalOpen,
    setIsLogoModalOpen,
  } = useAuth();

  const [inputEmail, setInputEmail] = useState(currentUserEmail);
  const [inputName, setInputName] = useState(userName || '');
  const [urlInput, setUrlInput] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState<string | null>(null);
  const [cloudErrorMsg, setCloudErrorMsg] = useState<string | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  if (!isAuthModalOpen) return null;

  const isEs = language === 'ES';

  const handleApplyEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputEmail.trim()) {
      setCurrentUserEmail(inputEmail.trim());
    }
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputName.trim()) {
      setUserName(inputName.trim());
      setIsEditingName(false);
    }
  };

  // Avatar file handler
  const handleAvatarFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setAvatarError(
        isEs
          ? 'El archivo debe ser una imagen válida (JPG, PNG, WebP, GIF, SVG)'
          : 'File must be a valid image (JPG, PNG, WebP, GIF, SVG)'
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setAvatarError(isEs ? 'La imagen excede el límite de 10MB' : 'Image exceeds 10MB limit');
      return;
    }

    setAvatarError(null);
    void readAndOptimizeImageFile(file, 512, 180000)
      .then((result) => {
        if (result) setUserAvatarUrl(result);
      })
      .catch(() => {
        setAvatarError(isEs ? 'Error al procesar la imagen.' : 'Failed to process image.');
      });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAvatarFile(e.dataTransfer.files[0]);
    }
  };

  const handleApplyUrl = () => {
    if (urlInput.trim()) {
      setUserAvatarUrl(urlInput.trim());
      setUrlInput('');
      setAvatarError(null);
    }
  };

  const handleRemoveAvatar = () => {
    setUserAvatarUrl(undefined);
    setUrlInput('');
    setAvatarError(null);
  };

  const handleGoogleSyncSignIn = async () => {
    setIsSyncingCloud(true);
    setCloudErrorMsg(null);
    setCloudStatusMsg(null);
    try {
      const { syncedCount } = await syncLocalToCloudWithAuth();
      setCloudStatusMsg(
        isEs
          ? `Sesión de Google conectada y ${syncedCount} elementos sincronizados en la nube para Vercel.`
          : `Google connected and ${syncedCount} items synced to the cloud for Vercel.`
      );
    } catch (err) {
      setCloudErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handlePushLocalToCloud = async () => {
    setIsSyncingCloud(true);
    setCloudErrorMsg(null);
    setCloudStatusMsg(null);
    try {
      const { syncedCount } = await pushAllLocalToCloud();
      setCloudStatusMsg(
        isEs
          ? `${syncedCount} elementos sincronizados en la nube. Ahora aparecerán en Vercel y en todos los dispositivos.`
          : `${syncedCount} items synced to cloud. They will now appear on Vercel and all devices.`
      );
    } catch (err) {
      setCloudErrorMsg(err instanceof Error ? err.message : 'Cloud sync failed.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const handleDownloadBackup = () => {
    const json = exportLocalCustomizationsJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'compas-gdl-customizations.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        const count = importLocalCustomizationsJson(text);
        setCloudStatusMsg(
          isEs
            ? `${count} elementos importados correctamente.`
            : `${count} items imported successfully.`
        );
      } catch {
        setCloudErrorMsg(isEs ? 'Archivo de respaldo inválido.' : 'Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  // Tactical preset avatars
  const avatarPresets = [
    {
      id: 'emblem',
      label: 'Compas GDL',
      url: logoGdl,
    },
    {
      id: 'mma',
      label: 'MMA Fighter',
      url: 'https://images.unsplash.com/photo-1549476464-37392f717541?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'tactical',
      label: 'Tactical Ops',
      url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=300&auto=format&fit=crop',
    },
    {
      id: 'warrior',
      label: 'Commander',
      url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-4xl lg:max-w-5xl my-auto flex flex-col bg-[#0c1014] border border-[#232d34] rounded-2xl shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden font-mono-tactical">
        {/* Tactical Corner Accents */}
        <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e5b83b]/60 pointer-events-none" />
        <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#e5b83b]/60 pointer-events-none" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#e5b83b]/60 pointer-events-none" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e5b83b]/60 pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#232d34] bg-[#11181c] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isAuthorizedUser
                  ? 'bg-[#e5b83b]/15 border-[#e5b83b]/40 text-[#e5b83b]'
                  : 'bg-[#1e262c] border-gray-700 text-gray-400'
              }`}
            >
              {isAuthorizedUser ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-tech font-bold text-base sm:text-lg text-white uppercase tracking-wider">
                  {isEs ? 'PERFIL E IDENTIDAD DE OPERADOR' : 'OPERATOR PROFILE & IDENTITY'}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    isAuthorizedUser
                      ? 'bg-[#1f1908] text-[#e5b83b] border border-[#e5b83b]/40'
                      : 'bg-[#1a2126] text-gray-400 border border-gray-700'
                  }`}
                >
                  {isAuthorizedUser ? 'LEVEL 5 ADMIN' : 'STANDARD'}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-sans">
                {isEs
                  ? 'Foto de usuario, credenciales y validación de permisos'
                  : 'User profile picture, clearance & authentication validation'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1a2126] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content: 2-Column Side-by-Side Body for Full 1-Shot Visibility */}
        <div className="p-4 sm:p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 overflow-y-auto max-h-[80vh] lg:max-h-none">
          {/* LEFT COLUMN: USER PROFILE PICTURE & AVATARS (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-3.5">
            <div className="p-4 sm:p-4.5 rounded-2xl bg-[#11171c] border border-[#222e37] space-y-3.5 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <label className="text-xs uppercase tracking-wider text-white font-bold flex items-center gap-2 font-tech">
                  <Camera className="w-4 h-4 text-[#e5b83b]" />
                  {isEs ? 'FOTO DE PERFIL DEL USUARIO' : 'USER PROFILE PICTURE'}
                </label>
                {userAvatarUrl && (
                  <span className="text-[10px] font-mono text-[#e5b83b] bg-[#e5b83b]/10 border border-[#e5b83b]/30 px-2 py-0.5 rounded">
                    {isEs ? 'Foto Personalizada Activa' : 'Custom Photo Active'}
                  </span>
                )}
              </div>

              {/* Profile Avatar Card with Upload Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-0.5">
                {/* Avatar Preview */}
                <div className="relative group flex-shrink-0">
                  <div
                    className={`w-24 h-24 sm:w-24 sm:h-24 rounded-full border-2 overflow-hidden flex items-center justify-center p-1 transition-all ${
                      isAuthorizedUser
                        ? 'border-[#e5b83b] shadow-[0_0_20px_rgba(229,184,59,0.35)] bg-[#181409]'
                        : 'border-gray-600 bg-[#161c20]'
                    }`}
                  >
                    {userAvatarUrl ? (
                      <img
                        src={userAvatarUrl}
                        alt="User Profile"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-[#1b2329] flex items-center justify-center text-gray-300">
                        <User className="w-10 h-10 text-[#e5b83b]" />
                      </div>
                    )}
                  </div>

                  {/* Quick overlay upload icon */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity cursor-pointer border border-[#e5b83b]"
                    title={isEs ? 'Cambiar foto' : 'Change picture'}
                  >
                    <Upload className="w-5 h-5 text-[#e5b83b] mb-0.5" />
                    <span className="text-[9px] font-bold uppercase">{isEs ? 'Subir' : 'Upload'}</span>
                  </button>
                </div>

                {/* Upload Actions and Dropzone */}
                <div className="flex-1 w-full space-y-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleAvatarFile(e.target.files[0]);
                      }
                    }}
                  />

                  {/* Drag and drop button */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border border-dashed rounded-xl p-2.5 text-center cursor-pointer transition-all ${
                      isDragOver
                        ? 'border-[#e5b83b] bg-[#e5b83b]/15'
                        : 'border-[#2c3b47] hover:border-[#e5b83b]/70 bg-[#0e1317]'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2 text-xs font-bold text-white uppercase tracking-wide">
                      <Upload className="w-3.5 h-3.5 text-[#e5b83b]" />
                      <span>{isEs ? 'Subir foto desde dispositivo' : 'Upload photo from device'}</span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5 font-sans">
                      {isEs ? 'JPG, PNG, WebP, GIF o SVG (Arrastra o haz clic)' : 'JPG, PNG, WebP, GIF or SVG (Drag or click)'}
                    </p>
                  </div>

                  {/* Actions row */}
                  {userAvatarUrl && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="px-2.5 py-1 rounded-lg border border-red-500/40 bg-red-950/20 hover:bg-red-900/40 text-red-400 text-[11px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{isEs ? 'Eliminar Foto' : 'Remove Photo'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {avatarError && (
                <div className="p-2 bg-red-950/40 border border-red-500/50 rounded-xl text-red-400 text-xs font-mono">
                  {avatarError}
                </div>
              )}

              {/* Direct Image URL Input */}
              <div className="pt-2.5 border-t border-[#1d272f] space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-gray-400 flex items-center gap-1.5 font-mono">
                  <LinkIcon className="w-3 h-3 text-[#e5b83b]" />
                  {isEs ? 'O pegar enlace directo de imagen (URL):' : 'Or paste direct image link (URL):'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/my-photo.jpg"
                    className="flex-1 bg-[#151c22] border border-[#27353f] focus:border-[#e5b83b] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleApplyUrl}
                    disabled={!urlInput.trim()}
                    className="px-3.5 py-1.5 bg-[#e5b83b] hover:bg-[#f59e0b] disabled:opacity-50 text-black font-bold rounded-xl text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {isEs ? 'Aplicar' : 'Apply'}
                  </button>
                </div>
              </div>

              {/* Preset Avatars */}
              <div className="pt-2.5 border-t border-[#1d272f] space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-gray-400 flex items-center gap-1.5 font-mono">
                  <Sparkles className="w-3 h-3 text-[#e5b83b]" />
                  {isEs ? 'Avatares Tácticos Predeterminados:' : 'Tactical Preset Avatars:'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {avatarPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setUserAvatarUrl(preset.url);
                        setAvatarError(null);
                      }}
                      className={`p-1.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                        userAvatarUrl === preset.url
                          ? 'bg-[#e5b83b]/15 border-[#e5b83b] text-white shadow-sm'
                          : 'bg-[#0e1317] border-[#222d35] text-gray-400 hover:border-gray-500'
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-6 h-6 rounded-full object-cover border border-[#e5b83b]/40 flex-shrink-0"
                      />
                      <span className="text-[10px] font-mono truncate">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand Logo Shortcut (Authorized User Only) */}
              {isAuthorizedUser && (
                <div className="pt-2 border-t border-[#1d272f]">
                  <button
                    type="button"
                    onClick={() => setIsLogoModalOpen(true)}
                    className="w-full py-2 px-3 bg-[#131b22] hover:bg-[#1a252e] border border-[#273744] hover:border-[#e5b83b] rounded-xl text-xs text-gray-200 flex items-center justify-center gap-2 transition-all cursor-pointer font-tech uppercase"
                  >
                    <img src={logoGdl} alt="Logo" className="w-4 h-4 rounded-full object-cover border border-[#e5b83b]" />
                    <span>{isEs ? 'Configurar / Cambiar Logo de la Marca' : 'Configure / Change Brand Logo'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: CURRENT USER, CLEARANCE, SWITCH BUTTONS & MANUAL INPUT (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
            {/* STATUS & CLEARANCE BOX */}
            <div
              className={`p-3.5 sm:p-4 rounded-xl border ${
                isAuthorizedUser
                  ? 'bg-[#16140c] border-[#e5b83b]/40 shadow-[0_0_20px_rgba(229,184,59,0.1)]'
                  : 'bg-[#13191d] border-[#222d35]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {isAuthorizedUser ? (
                  <CheckCircle2 className="w-4 h-4 text-[#e5b83b] flex-shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <div className="text-[10px] text-gray-400 uppercase tracking-wider font-mono">
                    {isEs ? 'Usuario Actualmente Activo:' : 'Current Active User:'}
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white break-all font-mono">
                    {currentUserEmail}
                  </div>
                  <div className="text-[11px] font-sans mt-1.5 leading-relaxed">
                    {isAuthorizedUser ? (
                      <span className="text-[#e5b83b] font-medium flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#e5b83b] animate-ping" />
                        {isEs
                          ? 'Acceso Completo: Edición de frases, oraciones, imágenes y actividades ACTIVADOS.'
                          : 'Full Access: Sentences, phrases, image calibration & activity tools UNLOCKED.'}
                      </span>
                    ) : (
                      <span className="text-gray-400">
                        {isEs
                          ? `Modo de Solo Lectura: Las opciones de edición están reservadas exclusivamente para ${AUTHORIZED_USER_EMAIL}.`
                          : `Read-Only Mode: Editing controls are strictly reserved for ${AUTHORIZED_USER_EMAIL}.`}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* CLOUD SYNC (AI STUDIO <-> VERCEL) */}
            <div className="p-3.5 rounded-xl border border-[#25D366]/35 bg-[#0c1411] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Cloud className="w-4 h-4 text-[#25D366]" />
                  {isEs ? 'Sincronización Nube (Vercel)' : 'Cloud Sync (Vercel & Devices)'}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    isCloudAdmin
                      ? 'bg-[#25D366]/15 text-[#25D366] border border-[#25D366]/40'
                      : 'bg-[#1a2126] text-gray-400 border border-gray-700'
                  }`}
                >
                  {isCloudAdmin
                    ? isEs
                      ? 'Conectado'
                      : 'Connected'
                    : isEs
                      ? 'Solo Local'
                      : 'Local Only'}
                </span>
              </div>

              <p className="text-[11px] font-sans text-gray-300 leading-relaxed">
                {isEs
                  ? 'Conecta tu cuenta de Google (luis.delarosacosio@gmail.com) para guardar las imágenes subidas en Firebase y que aparezcan automáticamente en Vercel y para todos los visitantes.'
                  : 'Sign in with Google (luis.delarosacosio@gmail.com) to save uploaded images in Firebase so they appear automatically on Vercel and for all visitors.'}
              </p>

              <div className="flex flex-wrap gap-2">
                {!isCloudAdmin ? (
                  <button
                    id="btn-google-cloud-signin"
                    type="button"
                    disabled={isSyncingCloud}
                    onClick={handleGoogleSyncSignIn}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#e5b83b] hover:bg-[#f3c64c] disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CloudUpload className="w-3.5 h-3.5" />
                    <span>
                      {isSyncingCloud
                        ? isEs
                          ? 'Conectando y subiendo...'
                          : 'Connecting & syncing...'
                        : isEs
                          ? 'Conectar Google y Subir a Vercel'
                          : 'Sign in & Sync to Vercel'}
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      id="btn-sync-local-to-cloud"
                      type="button"
                      disabled={isSyncingCloud}
                      onClick={handlePushLocalToCloud}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#2ee574] disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>
                        {isSyncingCloud
                          ? isEs
                            ? 'Sincronizando...'
                            : 'Syncing...'
                          : isEs
                            ? 'Subir Imágenes Locales a Nube'
                            : 'Sync Local Images to Cloud'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void signOutGoogle()}
                      title={isEs ? 'Cerrar sesión de Google' : 'Sign out Google'}
                      className="p-2 rounded-xl border border-[#2a3740] bg-[#131a20] text-gray-300 hover:text-white cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>

              {firebaseUser?.email && !isCloudAdmin && (
                <p className="text-[10px] text-amber-300">
                  {isEs
                    ? `Conectado como ${firebaseUser.email}. Inicia sesión con ${AUTHORIZED_USER_EMAIL} para publicar cambios en la nube.`
                    : `Signed in as ${firebaseUser.email}. Sign in with ${AUTHORIZED_USER_EMAIL} to publish cloud changes.`}
                </p>
              )}

              {cloudStatusMsg && (
                <p className="text-[11px] text-[#25D366] font-sans">{cloudStatusMsg}</p>
              )}
              {cloudErrorMsg && (
                <p className="text-[11px] text-red-400 font-sans">{cloudErrorMsg}</p>
              )}

              <div className="flex items-center gap-2 pt-1 border-t border-[#1c2824]">
                <input
                  ref={backupInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImportBackup(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="text-[10px] text-gray-300 hover:text-[#e5b83b] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>{isEs ? 'Exportar respaldo JSON' : 'Export JSON backup'}</span>
                </button>
                <span className="text-gray-600">•</span>
                <button
                  type="button"
                  onClick={() => backupInputRef.current?.click()}
                  className="text-[10px] text-gray-300 hover:text-[#e5b83b] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>{isEs ? 'Importar respaldo JSON' : 'Import JSON backup'}</span>
                </button>
              </div>
            </div>

            {/* QUICK SWITCH BUTTONS */}
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-gray-400 block font-mono">
                {isEs ? 'Cambio Rápido de Cuenta:' : 'Quick Clearance Switch:'}
              </label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    loginAsAuthorizedUser();
                    setInputEmail(AUTHORIZED_USER_EMAIL);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isAuthorizedUser
                      ? 'bg-[#221c0c] border-[#e5b83b] text-white shadow-md'
                      : 'bg-[#12191d] border-[#222d35] text-gray-300 hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[11px] font-bold text-[#e5b83b] uppercase tracking-wider">
                      {isEs ? 'ADMINISTRADOR' : 'AUTHORIZED ADMIN'}
                    </span>
                    {isAuthorizedUser && <CheckCircle2 className="w-3.5 h-3.5 text-[#e5b83b]" />}
                  </div>
                  <div className="text-[11px] text-white font-mono truncate">{AUTHORIZED_USER_EMAIL}</div>
                  <div className="text-[10px] text-gray-400 font-sans mt-0.5">
                    {isEs ? 'Edición & Subida Habilitados' : 'Full Edit & Creation Enabled'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    logoutToGuest();
                    setInputEmail('guest.operator@command.ops');
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    !isAuthorizedUser
                      ? 'bg-[#182026] border-gray-500 text-white shadow-md'
                      : 'bg-[#12191d] border-[#222d35] text-gray-400 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      {isEs ? 'INVITADO / VISITANTE' : 'GUEST OPERATOR'}
                    </span>
                    {!isAuthorizedUser && <CheckCircle2 className="w-3.5 h-3.5 text-gray-400" />}
                  </div>
                  <div className="text-[11px] text-gray-300 font-mono truncate">guest.operator@command.ops</div>
                  <div className="text-[10px] text-gray-400 font-sans mt-0.5">
                    {isEs ? 'Solo Lectura (Opciones Ocultas)' : 'Read-Only (Controls Hidden)'}
                  </div>
                </button>
              </div>
            </div>

            {/* MANUAL EMAIL INPUT */}
            <form onSubmit={handleApplyEmail} className="space-y-1.5 pt-2 border-t border-[#232d34]">
              <label className="text-[10px] uppercase tracking-wider text-gray-400 flex items-center gap-1.5 font-mono">
                <User className="w-3 h-3 text-[#e5b83b]" />
                {isEs ? 'O ingresar correo manual:' : 'Or enter custom operator email:'}
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  value={inputEmail}
                  onChange={(e) => setInputEmail(e.target.value)}
                  placeholder="user@example.com"
                  className="flex-1 bg-[#151c22] border border-[#27353f] focus:border-[#e5b83b] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none font-mono"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-[#e5b83b] hover:bg-[#f59e0b] text-black font-bold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer font-tech"
                >
                  <span>{isEs ? 'VERIFICAR' : 'SET'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#232d34] bg-[#0c1014] flex justify-end flex-shrink-0">
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="px-5 py-2 bg-[#1b242a] hover:bg-[#25323a] text-gray-200 hover:text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            {isEs ? 'CERRAR' : 'CLOSE'}
          </button>
        </div>
      </div>
    </div>
  );
};

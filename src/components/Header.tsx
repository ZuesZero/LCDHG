import React from 'react';
import { Bell, Settings, User, ShieldCheck, Camera, Cloud } from 'lucide-react';
import { Language, NavTab } from '../types';
import { getT } from '../data/translations';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/images/compas_gdl_emblem_clean.png';

interface HeaderProps {
  currentTab?: NavTab;
  onSelectTab?: (tab: NavTab) => void;
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  onOpenDeploy?: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onNavigateHome?: () => void;
  unreadCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onToggleLanguage,
  onOpenDeploy,
  onOpenNotifications,
  onOpenSettings,
  onNavigateHome,
  unreadCount = 2,
}) => {
  const t = getT(language);
  const {
    currentUserEmail,
    userName,
    userAvatarUrl,
    isAuthorizedUser,
    isCloudAdmin,
    setIsAuthModalOpen,
    brandLogoUrl,
    defaultLogoImg,
    setIsLogoModalOpen,
  } = useAuth();
  const isEs = language === 'ES';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0b0e11]/95 backdrop-blur-md border-b border-[#232d34] px-1 sm:px-2 md:px-3 py-2.5 transition-colors">
      <div className="w-full max-w-none flex items-center justify-between gap-4">
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            className={`relative w-11 h-11 sm:w-13 sm:h-13 rounded-full overflow-hidden border-2 border-[#e5b83b] shadow-[0_0_15px_rgba(229,184,59,0.35)] bg-[#0b0e11] flex-shrink-0 flex items-center justify-center p-0.5 group ${
              isAuthorizedUser ? 'cursor-pointer hover:border-white hover:scale-105' : ''
            } transition-all duration-200`}
            onClick={() => {
              if (isAuthorizedUser) {
                setIsLogoModalOpen(true);
              }
            }}
            title={isAuthorizedUser ? (isEs ? 'Haz clic para modificar el logo' : 'Click to modify brand logo') : undefined}
          >
            <img 
              src={brandLogoUrl || logoImg} 
              alt="Los Compas de Hierro GDL Emblem" 
              className="w-full h-full object-cover rounded-full"
              onError={(e) => {
                (e.target as HTMLImageElement).src = logoImg || defaultLogoImg;
              }}
            />
            {isAuthorizedUser && (
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded-full">
                <Camera className="w-4 h-4 text-[#e5b83b]" />
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onNavigateHome}
            className="font-display-tactical font-bold text-lg sm:text-xl lg:text-2xl tracking-wide uppercase text-left cursor-pointer hover:opacity-90 transition-opacity"
          >
            <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              LOS COMPAS DE{' '}
            </span>
            <span className="text-[#e5b83b] drop-shadow-[0_0_12px_rgba(229,184,59,0.35)]">
              HIERRO GDL
            </span>
          </button>
        </div>

        {/* Right: Actions & Tools */}
        <div className="flex items-center gap-3 lg:gap-5">
          {/* Mobile Profile & Cloud Sync button */}
          <button
            id="sign-in-btn-mobile"
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            title={isEs ? 'Perfil y Sincronización Nube' : 'Profile & Cloud Sync'}
            className={`md:hidden p-2 rounded transition-colors focus:outline-none relative ${
              isCloudAdmin
                ? 'text-[#25D366] hover:bg-[#161c20]'
                : isAuthorizedUser
                  ? 'text-[#e5b83b] hover:bg-[#161c20]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-[#161c20]'
            }`}
          >
            <Cloud className="w-4 h-4" />
          </button>

          {/* Sign In / Active Commander Profile button */}
          <button
            id="sign-in-btn"
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className={`hidden md:flex items-center gap-2 text-xs lg:text-sm font-tech font-semibold transition-all py-1 px-2.5 rounded-lg border cursor-pointer ${
              isAuthorizedUser
                ? 'bg-[#181409] border-[#e5b83b]/60 text-white hover:border-[#e5b83b]'
                : 'bg-[#12181c] border-gray-700 text-gray-300 hover:text-white hover:border-gray-500'
            }`}
            title={
              isEs
                ? `Operador: ${currentUserEmail} - Haz clic para gestionar perfil y acceso`
                : `Operator: ${currentUserEmail} - Click to manage profile picture & clearance`
            }
          >
            <div className="flex flex-col text-left">
              <span className="tracking-wide text-white leading-tight font-bold flex items-center gap-1">
                {isAuthorizedUser ? (userName || 'LUIS DE LA ROSA') : (userName || 'OPERATOR')}
                {isAuthorizedUser && <ShieldCheck className="w-3.5 h-3.5 text-[#e5b83b]" />}
              </span>
              <span className={`text-[10px] font-mono leading-none ${isAuthorizedUser ? 'text-[#e5b83b]' : 'text-gray-400'}`}>
                {isAuthorizedUser ? 'luis.delarosacosio@gmail.com' : currentUserEmail}
              </span>
            </div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center border overflow-hidden flex-shrink-0 ${
              isAuthorizedUser
                ? 'bg-[#e5b83b] text-black border-[#e5b83b] shadow-[0_0_10px_rgba(229,184,59,0.5)]'
                : 'bg-[#161c20] border-gray-600 text-gray-300'
            }`}>
              {userAvatarUrl ? (
                <img
                  src={userAvatarUrl}
                  alt="User Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-4 h-4" />
              )}
            </div>
          </button>

          {/* Settings icon */}
          <button
            id="settings-btn"
            onClick={onOpenSettings}
            title={isEs ? 'Configuración del Sistema' : 'System Settings'}
            className="p-2 text-gray-400 hover:text-gray-200 hover:bg-[#161c20] rounded transition-colors focus:outline-none"
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Notification bell */}
          <button
            id="notifications-btn"
            onClick={onOpenNotifications}
            title={isEs ? 'Alertas' : 'Alerts'}
            className="relative p-2 text-gray-400 hover:text-gray-200 hover:bg-[#161c20] rounded transition-colors focus:outline-none"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#e5b83b] shadow-[0_0_6px_#e5b83b] animate-pulse" />
            )}
          </button>

          {/* Language Switcher (EN / ES) */}
          <div className="flex items-center bg-[#13191c] border border-[#232d34] rounded p-0.5 text-xs font-tech font-bold">
            <button
              id="lang-btn-en"
              onClick={() => onToggleLanguage('EN')}
              className={`px-2 py-1 rounded transition-colors ${
                language === 'EN'
                  ? 'bg-[#e5b83b] text-black shadow'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              EN
            </button>
            <button
              id="lang-btn-es"
              onClick={() => onToggleLanguage('ES')}
              className={`px-2 py-1 rounded transition-colors ${
                language === 'ES'
                  ? 'bg-[#e5b83b] text-black shadow'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              ES
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

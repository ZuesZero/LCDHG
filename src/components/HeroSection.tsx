import React from 'react';
import { Camera } from 'lucide-react';
import { Language } from '../types';
import { getT } from '../data/translations';
import { RotatingImageFrame } from './RotatingImageFrame';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/images/compas_gdl_logo_1787532989343.jpg';

interface HeroSectionProps {
  language: Language;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ language }) => {
  const t = getT(language);
  const { brandLogoUrl, defaultLogoImg, isAuthorizedUser, setIsLogoModalOpen } = useAuth();
  const isEs = language === 'ES';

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
              className="w-full h-full object-contain rounded-full"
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
          <h1 className="font-display-tactical font-bold text-3xl sm:text-4xl lg:text-5xl tracking-wide uppercase">
            <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              {t.hero.titlePrefix}{' '}
            </span>
            <span className="text-[#e5b83b] drop-shadow-[0_0_15px_rgba(229,184,59,0.4)]">
              {t.hero.titleSuffix}
            </span>
          </h1>

          <p className="font-mono-tactical text-sm sm:text-base text-gray-300/90 max-w-none leading-relaxed">
            {t.hero.description}
          </p>
        </div>
      </div>

      {/* Frame below header logo: changes every 5 seconds, uploadable, as in example */}
      <div className="mt-8 pt-6 border-t border-[#232d34]/70">
        <RotatingImageFrame language={language} />
      </div>
    </section>
  );
};


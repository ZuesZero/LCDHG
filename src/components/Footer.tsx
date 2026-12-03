import React from 'react';
import { 
  Instagram, 
  Send, 
  HelpCircle, 
  Globe, 
  Terminal, 
  Code2,
  Facebook,
  Twitter,
  Youtube
} from 'lucide-react';
import { Language } from '../types';
import logoImg from '../assets/images/compas_gdl_logo_1787532989343.jpg';
import { useAuth } from '../context/AuthContext';

interface FooterProps {
  language?: Language;
  onOpenEncryption?: () => void;
  onOpenSupport?: () => void;
  onOpenIntel?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  language = 'ES',
  onOpenEncryption,
  onOpenSupport,
  onOpenIntel,
}) => {
  const { brandLogoUrl, defaultLogoImg } = useAuth();
  const isEs = language === 'ES';

  return (
    <footer className="w-full border-t border-[#1e262c] bg-[#070a0d] text-gray-400 pt-12 pb-20 sm:pb-24 px-1 sm:px-2 md:px-3 mt-16">
      <div className="w-full max-w-none">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#1e262c]/80">
          {/* Left Column: Brand & Company Info */}
          <div className="md:col-span-6 flex flex-col space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#e5b83b]/70 shadow-[0_0_12px_rgba(229,184,59,0.25)] bg-[#0b0e11] flex-shrink-0 flex items-center justify-center p-0.5 mt-0.5">
                <img 
                  src={brandLogoUrl || logoImg} 
                  alt="Los Compas de Hierro GDL Emblem" 
                  className="w-full h-full object-contain rounded-full"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = logoImg || defaultLogoImg;
                  }}
                />
              </div>
              <div>
                <h3 className="text-white font-bold text-lg leading-tight tracking-wide">
                  Los Compas De Hierro GDL
                </h3>
                <p className="text-[#e5b83b] font-semibold text-sm mt-0.5">
                  {isEs ? 'Diseñador de Página Luis De La Rosa' : 'Page Designer Luis De La Rosa'}
                </p>
              </div>
            </div>

            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              {isEs
                ? 'Construyendo el futuro de las nuevas generaciones a través de los valores masculinos de nuestros antepasados.'
                : 'Building the future of new generations through the masculine values of our ancestors.'}
            </p>

            {/* Social Connect */}
            <div className="pt-3">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3 font-tech">
                {isEs ? 'CONECTA CON NOSOTROS' : 'CONNECT WITH US'}
              </p>
              <div className="flex items-center gap-2.5">
                <a
                  href="#facebook"
                  id="footer-social-facebook"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-[#131c24] hover:bg-[#2563eb]/20 text-gray-300 hover:text-[#3b82f6] flex items-center justify-center transition-all border border-[#232d34]"
                >
                  <Facebook className="w-4 h-4" />
                </a>
                <a
                  href="#instagram"
                  id="footer-social-instagram"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full bg-[#131c24] hover:bg-[#2563eb]/20 text-gray-300 hover:text-[#3b82f6] flex items-center justify-center transition-all border border-[#232d34]"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="#twitter"
                  id="footer-social-twitter"
                  aria-label="Twitter"
                  className="w-8 h-8 rounded-full bg-[#131c24] hover:bg-[#2563eb]/20 text-gray-300 hover:text-[#3b82f6] flex items-center justify-center transition-all border border-[#232d34]"
                >
                  <Twitter className="w-4 h-4" />
                </a>
                <a
                  href="#telegram"
                  id="footer-social-telegram"
                  aria-label="Telegram"
                  className="w-8 h-8 rounded-full bg-[#131c24] hover:bg-[#2563eb]/20 text-gray-300 hover:text-[#3b82f6] flex items-center justify-center transition-all border border-[#232d34]"
                >
                  <Send className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#youtube"
                  id="footer-social-youtube"
                  aria-label="YouTube"
                  className="w-8 h-8 rounded-full bg-[#131c24] hover:bg-[#ef4444]/20 text-gray-300 hover:text-[#ef4444] flex items-center justify-center transition-all border border-[#232d34]"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Columns: Links Grid */}
          <div className="md:col-span-6 flex justify-start md:justify-end">
            <div className="grid grid-cols-2 gap-10 sm:gap-14">
              {/* COMPANY */}
              <div>
                <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4 font-tech">
                  {isEs ? 'EMPRESA' : 'COMPANY'}
                </h4>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <a href="#about" className="text-gray-400 hover:text-white transition-colors">
                      {isEs ? 'Sobre Nosotros' : 'About Us'}
                    </a>
                  </li>
                  <li>
                    <a href="#contact" className="text-gray-400 hover:text-white transition-colors">
                      {isEs ? 'Contáctanos' : 'Contact Us'}
                    </a>
                  </li>
                  <li>
                    <a href="#careers" className="text-gray-400 hover:text-white transition-colors">
                      {isEs ? 'Carreras' : 'Careers'}
                    </a>
                  </li>
                </ul>
              </div>

              {/* LEGAL */}
              <div>
                <h4 className="text-white text-xs font-bold uppercase tracking-wider mb-4 font-tech">
                  {isEs ? 'LEGAL' : 'LEGAL'}
                </h4>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <a href="#privacy" className="text-gray-400 hover:text-white transition-colors">
                      {isEs ? 'Política de Privacidad' : 'Privacy Policy'}
                    </a>
                  </li>
                  <li>
                    <a href="#terms" className="text-gray-400 hover:text-white transition-colors">
                      {isEs ? 'Términos de Servicio' : 'Terms of Service'}
                    </a>
                  </li>
                  <li>
                    <a href="#security" className="text-gray-400 hover:text-white transition-colors">
                      {isEs ? 'Política de Seguridad' : 'Security Policy'}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar / Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            {isEs
              ? '© 2026 Los Compas De Hierro GDL | Diseñador de Página Luis De La Rosa. Todos los derechos reservados.'
              : '© 2026 Los Compas De Hierro GDL | Page Designer Luis De La Rosa. All rights reserved.'}
          </p>

          <div className="flex items-center gap-4">
            {/* Quick mini social icons */}
            <div className="flex items-center gap-2">
              <a href="#facebook" className="w-6 h-6 rounded-full bg-[#131c24] hover:text-white flex items-center justify-center border border-[#1e262c]">
                <Facebook className="w-3 h-3" />
              </a>
              <a href="#instagram" className="w-6 h-6 rounded-full bg-[#131c24] hover:text-white flex items-center justify-center border border-[#1e262c]">
                <Instagram className="w-3 h-3" />
              </a>
              <a href="#twitter" className="w-6 h-6 rounded-full bg-[#131c24] hover:text-white flex items-center justify-center border border-[#1e262c]">
                <Twitter className="w-3 h-3" />
              </a>
              <a href="#telegram" className="w-6 h-6 rounded-full bg-[#131c24] hover:text-white flex items-center justify-center border border-[#1e262c]">
                <Send className="w-3 h-3" />
              </a>
              <a href="#youtube" aria-label="YouTube" className="w-6 h-6 rounded-full bg-[#131c24] hover:text-white flex items-center justify-center border border-[#1e262c]">
                <Youtube className="w-3 h-3" />
              </a>
            </div>

            <span className="h-4 w-[1px] bg-[#1e262c]" />

            {/* Utility icons */}
            <div className="flex items-center gap-3 text-gray-400">
              <button
                type="button"
                onClick={onOpenSupport}
                aria-label={isEs ? 'Ayuda' : 'Help'}
                className="hover:text-white transition-colors cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenIntel}
                aria-label={isEs ? 'Idioma y Región' : 'Language & Region'}
                className="hover:text-white transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenEncryption}
                aria-label={isEs ? 'CLI y Terminal' : 'CLI & Terminal'}
                className="hover:text-white transition-colors cursor-pointer"
              >
                <Terminal className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenIntel}
                aria-label={isEs ? 'Código API' : 'API Code'}
                className="hover:text-white transition-colors cursor-pointer"
              >
                <Code2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};


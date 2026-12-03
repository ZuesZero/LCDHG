/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { TacticalActivityLog } from './components/TacticalActivityLog';
import { Footer } from './components/Footer';
import { DeployModal } from './components/DeployModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { SecurityModal } from './components/SecurityModal';
import { IrrigationDisplayTable } from './components/IrrigationDisplayTable';
import { IrrigationConfigModal, IrrigationSystemType } from './components/IrrigationConfigModal';
import { BosqueColomosPage } from './components/BosqueColomosPage';
import { MmaBoxPage } from './components/MmaBoxPage';
import { StaffPage } from './components/StaffPage';
import { AuthProvider } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { LogoEditorModal } from './components/LogoEditorModal';
import { RightChatBotWidget } from './components/RightChatBotWidget';
import { Language, NavTab, ActivityLogItem } from './types';

type ActivePage = 'HOME' | 'BOSQUE_COLOMOS' | 'MMA_BOX' | 'STAFF';

const getPageFromHash = (): ActivePage => {
  if (typeof window === 'undefined') return 'HOME';
  if (window.location.hash === '#bosque-colomos') return 'BOSQUE_COLOMOS';
  if (window.location.hash === '#mma-box') return 'MMA_BOX';
  if (window.location.hash === '#staff') return 'STAFF';
  return 'HOME';
};

export default function App() {
  const [language, setLanguage] = useState<Language>('ES');
  const [currentTab, setCurrentTab] = useState<NavTab>('TACTICAL');
  const [activePage, setActivePage] = useState<ActivePage>(getPageFromHash);
  const [isMapsQuotaExceeded, setIsMapsQuotaExceeded] = useState(false);

  // Modals state
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [securityModalType, setSecurityModalType] = useState<'ENCRYPTION' | 'SUPPORT' | 'INTEL' | 'SETTINGS' | null>(null);
  const [selectedIrrigationSystem, setSelectedIrrigationSystem] = useState<IrrigationSystemType | null>(null);
  const [isIrrigationModalOpen, setIsIrrigationModalOpen] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setIsMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  const navigateToPage = useCallback((page: ActivePage) => {
    setActivePage(page);
    const targetHash =
      page === 'BOSQUE_COLOMOS'
        ? '#bosque-colomos'
        : page === 'MMA_BOX'
        ? '#mma-box'
        : page === 'STAFF'
        ? '#staff'
        : '';
    if (targetHash) {
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
    } else if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleConfigureIrrigation = (type: IrrigationSystemType) => {
    if (type === 'residential') {
      navigateToPage('BOSQUE_COLOMOS');
      return;
    }
    if (type === 'commercial') {
      navigateToPage('MMA_BOX');
      return;
    }
    if (type === 'agricultural') {
      navigateToPage('STAFF');
      return;
    }
    setSelectedIrrigationSystem(type);
    setIsIrrigationModalOpen(true);
  };

  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#0b0e11] text-gray-100 flex flex-col justify-between selection:bg-[#e5b83b]/30 selection:text-white relative">
        {isMapsQuotaExceeded && (
          <div className="sticky top-0 z-50 w-full bg-amber-950/95 border-b border-amber-500/50 px-4 py-2 text-xs sm:text-sm text-amber-100 flex items-center justify-center gap-2 text-center backdrop-blur-md">
            <span>
              {language === 'ES'
                ? 'Se alcanzó el límite de cuota de Google Maps.'
                : 'Google Maps demo quota exceeded.'}{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-300 hover:text-white"
              >
                maps developer site
              </a>
            </span>
          </div>
        )}

        {/* Top Navbar */}
        <Header
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          language={language}
          onToggleLanguage={setLanguage}
          onOpenDeploy={() => setIsDeployModalOpen(true)}
          onOpenNotifications={() => setIsNotificationOpen(true)}
          onOpenSettings={() => setSecurityModalType('SETTINGS')}
          onNavigateHome={() => navigateToPage('HOME')}
        />

        {/* Main View */}
        <main className="flex-1 w-full max-w-none px-1 sm:px-2 md:px-3 py-4 sm:py-6 space-y-6 sm:space-y-8">
          {activePage === 'BOSQUE_COLOMOS' ? (
            <BosqueColomosPage
              language={language}
              onBack={() => navigateToPage('HOME')}
            />
          ) : activePage === 'MMA_BOX' ? (
            <MmaBoxPage
              language={language}
              onBack={() => navigateToPage('HOME')}
            />
          ) : activePage === 'STAFF' ? (
            <StaffPage
              language={language}
              onBack={() => navigateToPage('HOME')}
            />
          ) : (
            <>
              {/* Hero Section with Emblem Seal and Title */}
              <HeroSection language={language} />

              {/* Section 1: Intelligent Hydration & Irrigation Systems Display Table */}
              <IrrigationDisplayTable
                language={language}
                onConfigure={handleConfigureIrrigation}
              />

              {/* Section 2: Tactical Activity Log */}
              <TacticalActivityLog
                language={language}
                onSelectOperation={(op: ActivityLogItem) => {
                  console.log('Selected operation:', op);
                }}
              />
            </>
          )}
        </main>

        {/* Bottom Footer */}
        <Footer
          language={language}
          onOpenEncryption={() => setSecurityModalType('ENCRYPTION')}
          onOpenSupport={() => setSecurityModalType('SUPPORT')}
          onOpenIntel={() => setSecurityModalType('INTEL')}
        />

        {/* Modals & Drawers */}
        <IrrigationConfigModal
          isOpen={isIrrigationModalOpen}
          onClose={() => {
            setIsIrrigationModalOpen(false);
            setSelectedIrrigationSystem(null);
          }}
          systemType={selectedIrrigationSystem}
          language={language}
        />

        <DeployModal
          isOpen={isDeployModalOpen}
          onClose={() => setIsDeployModalOpen(false)}
          language={language}
        />

        <NotificationDrawer
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
          language={language}
        />

        <SecurityModal
          type={securityModalType}
          onClose={() => setSecurityModalType(null)}
          language={language}
        />

        {/* Authentication & Clearance Control Modal */}
        <AuthModal language={language} />

        {/* Brand Logo Customization Modal */}
        <LogoEditorModal language={language} />

        {/* Right-side Chatbot & WhatsApp Support Widget */}
        <RightChatBotWidget language={language} activePage={activePage} />
      </div>
    </AuthProvider>
  );
}


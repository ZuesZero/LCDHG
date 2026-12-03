import React, { createContext, useContext, useState } from 'react';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import defaultLogoImg from '../assets/images/compas_gdl_logo_1787532989343.jpg';

interface AuthContextType {
  currentUserEmail: string;
  userName: string;
  userAvatarUrl?: string;
  brandLogoUrl: string;
  defaultLogoImg: string;
  isAuthorizedUser: boolean;
  setCurrentUserEmail: (email: string) => void;
  setUserName: (name: string) => void;
  setUserAvatarUrl: (url: string | undefined) => void;
  setBrandLogoUrl: (url: string) => void;
  resetBrandLogoUrl: () => void;
  loginAsAuthorizedUser: () => void;
  logoutToGuest: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isLogoModalOpen: boolean;
  setIsLogoModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_USER_KEY = 'compas_current_user_email';
const LOCAL_STORAGE_USER_NAME_KEY = 'compas_current_user_name';
const LOCAL_STORAGE_USER_AVATAR_KEY = 'compas_current_user_avatar';
const LOCAL_STORAGE_BRAND_LOGO_KEY = 'compas_brand_logo_url';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUserEmail, setCurrentUserEmailState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
      if (stored && stored.trim().length > 0) {
        return stored.trim();
      }
    } catch {
      // ignore
    }
    return AUTHORIZED_USER_EMAIL;
  });

  const [userName, setUserNameState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_USER_NAME_KEY);
      if (stored && stored.trim().length > 0) {
        return stored.trim();
      }
    } catch {
      // ignore
    }
    return 'LUIS DE LA ROSA';
  });

  const [userAvatarUrl, setUserAvatarUrlState] = useState<string | undefined>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_USER_AVATAR_KEY);
      if (stored && stored.trim().length > 0) {
        return stored.trim();
      }
    } catch {
      // ignore
    }
    return undefined;
  });

  const [brandLogoUrl, setBrandLogoUrlState] = useState<string>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_BRAND_LOGO_KEY);
      if (stored && stored.trim().length > 0) {
        return stored.trim();
      }
    } catch {
      // ignore
    }
    return defaultLogoImg;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);

  const setCurrentUserEmail = (email: string) => {
    const clean = email.trim();
    setCurrentUserEmailState(clean);
    try {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, clean);
    } catch {
      // ignore
    }
  };

  const setUserName = (name: string) => {
    const clean = name.trim();
    setUserNameState(clean);
    try {
      localStorage.setItem(LOCAL_STORAGE_USER_NAME_KEY, clean);
    } catch {
      // ignore
    }
  };

  const setUserAvatarUrl = (url: string | undefined) => {
    setUserAvatarUrlState(url);
    try {
      if (url) {
        localStorage.setItem(LOCAL_STORAGE_USER_KEY ? `${LOCAL_STORAGE_USER_AVATAR_KEY}_${currentUserEmail}` : LOCAL_STORAGE_USER_AVATAR_KEY, url);
        localStorage.setItem(LOCAL_STORAGE_USER_AVATAR_KEY, url);
      } else {
        localStorage.removeItem(LOCAL_STORAGE_USER_AVATAR_KEY);
      }
    } catch {
      // ignore
    }
  };

  const setBrandLogoUrl = (url: string) => {
    setBrandLogoUrlState(url);
    try {
      localStorage.setItem(LOCAL_STORAGE_BRAND_LOGO_KEY, url);
    } catch {
      // ignore
    }
  };

  const resetBrandLogoUrl = () => {
    setBrandLogoUrlState(defaultLogoImg);
    try {
      localStorage.removeItem(LOCAL_STORAGE_BRAND_LOGO_KEY);
    } catch {
      // ignore
    }
  };

  const loginAsAuthorizedUser = () => {
    setCurrentUserEmail(AUTHORIZED_USER_EMAIL);
    setUserName('LUIS DE LA ROSA');
  };

  const logoutToGuest = () => {
    setCurrentUserEmail('guest.operator@command.ops');
    setUserName('GUEST OPERATOR');
  };

  const isAuthorizedUser =
    currentUserEmail.trim().toLowerCase() === AUTHORIZED_USER_EMAIL.toLowerCase();

  return (
    <AuthContext.Provider
      value={{
        currentUserEmail,
        userName,
        userAvatarUrl,
        brandLogoUrl,
        defaultLogoImg,
        isAuthorizedUser,
        setCurrentUserEmail,
        setUserName,
        setUserAvatarUrl,
        setBrandLogoUrl,
        resetBrandLogoUrl,
        loginAsAuthorizedUser,
        logoutToGuest,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isLogoModalOpen,
        setIsLogoModalOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


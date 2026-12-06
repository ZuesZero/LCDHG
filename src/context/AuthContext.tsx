import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { AUTHORIZED_USER_EMAIL } from '../utils/imageCustomization';
import defaultLogoImg from '../assets/images/compas_gdl_emblem_clean.png';
import { auth, googleProvider } from '../lib/firebase';
import {
  ADMIN_EMAIL,
  CLOUD_SYNC_EVENT,
  deleteCloudEntry,
  pushAllLocalToCloud,
  subscribeToCloudEntries,
  writeCloudEntry,
} from '../utils/cloudSync';
import { optimizeImageDataUrl } from '../utils/imageOptimizer';

interface AuthContextType {
  currentUserEmail: string;
  userName: string;
  userAvatarUrl?: string;
  brandLogoUrl: string;
  defaultLogoImg: string;
  isAuthorizedUser: boolean;
  firebaseUser: FirebaseUser | null;
  isCloudAdmin: boolean;
  isAuthReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => Promise<void>;
  syncLocalToCloudWithAuth: () => Promise<{ syncedCount: number }>;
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
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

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
      if (
        stored &&
        stored.trim().length > 0 &&
        !stored.includes('compas_gdl_logo_ref') &&
        !stored.includes('compas_gdl_logo_1787532989343')
      ) {
        return stored.trim();
      }
    } catch {
      // ignore
    }
    return defaultLogoImg;
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);

  // Subscribe to Firebase Auth & real-time Firestore site entries (for public read + cross-deployment sync)
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setIsAuthReady(true);
      if (user?.email) {
        setCurrentUserEmailState(user.email);
        try {
          localStorage.setItem(LOCAL_STORAGE_USER_KEY, user.email);
        } catch {
          // ignore
        }
        if (user.displayName) {
          setUserNameState(user.displayName.toUpperCase());
          try {
            localStorage.setItem(LOCAL_STORAGE_USER_NAME_KEY, user.displayName.toUpperCase());
          } catch {
            // ignore
          }
        }
      }
    });

    const unsubscribeCloud = subscribeToCloudEntries();

    const handleCloudSync = () => {
      try {
        const storedLogo = localStorage.getItem(LOCAL_STORAGE_BRAND_LOGO_KEY);
        const isValidStoredLogo =
          storedLogo &&
          storedLogo.trim().length > 0 &&
          !storedLogo.includes('compas_gdl_logo_ref') &&
          !storedLogo.includes('compas_gdl_logo_1787532989343');
        setBrandLogoUrlState(isValidStoredLogo ? storedLogo.trim() : defaultLogoImg);
        const storedAvatar = localStorage.getItem(LOCAL_STORAGE_USER_AVATAR_KEY);
        setUserAvatarUrlState(storedAvatar && storedAvatar.trim().length > 0 ? storedAvatar.trim() : undefined);
      } catch {
        // ignore
      }
    };

    window.addEventListener(CLOUD_SYNC_EVENT, handleCloudSync);

    return () => {
      unsubscribeAuth();
      unsubscribeCloud();
      window.removeEventListener(CLOUD_SYNC_EVENT, handleCloudSync);
    };
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        throw new Error(
          `Dominio no autorizado en Firebase (${host}). Agrégalo en Firebase Console -> Authentication -> Authorized domains, o usa Exportar/Importar JSON.`
        );
      }
      if (code === 'auth/popup-blocked') {
        throw new Error(
          'El navegador bloqueó la ventana emergente de Google. Permite pop-ups para este sitio o ábrelo en una pestaña nueva.'
        );
      }
      throw err;
    }
  };

  const signOutGoogle = async () => {
    await signOut(auth);
  };

  const syncLocalToCloudWithAuth = async (): Promise<{ syncedCount: number }> => {
    let user = auth.currentUser;
    if (!user || !user.email || user.email.trim().toLowerCase() !== ADMIN_EMAIL || !user.emailVerified) {
      const cred = await signInWithPopup(auth, googleProvider).catch((err: unknown) => {
        const code = (err as { code?: string })?.code || '';
        if (code === 'auth/unauthorized-domain') {
          const host = window.location.hostname;
          throw new Error(
            `Dominio no autorizado en Firebase (${host}). Agrégalo en Firebase Console -> Authentication -> Authorized domains, o usa Exportar/Importar JSON.`
          );
        }
        if (code === 'auth/popup-blocked') {
          throw new Error(
            'El navegador bloqueó la ventana emergente de Google. Permite pop-ups para este sitio o ábrelo en una pestaña nueva.'
          );
        }
        throw err;
      });
      user = cred.user;
    }
    if (!user?.email || user.email.trim().toLowerCase() !== ADMIN_EMAIL) {
      await signOut(auth);
      throw new Error(`Inicia sesión con la cuenta de administrador (${ADMIN_EMAIL}).`);
    }
    return pushAllLocalToCloud();
  };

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
        localStorage.setItem(
          LOCAL_STORAGE_USER_KEY ? `${LOCAL_STORAGE_USER_AVATAR_KEY}_${currentUserEmail}` : LOCAL_STORAGE_USER_AVATAR_KEY,
          url
        );
        localStorage.setItem(LOCAL_STORAGE_USER_AVATAR_KEY, url);
        void optimizeImageDataUrl(url, 512, 180000).then((optimized) => {
          void writeCloudEntry('user_avatar', LOCAL_STORAGE_USER_AVATAR_KEY, optimized);
        });
      } else {
        localStorage.removeItem(LOCAL_STORAGE_USER_AVATAR_KEY);
        void deleteCloudEntry(LOCAL_STORAGE_USER_AVATAR_KEY);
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
    void optimizeImageDataUrl(url, 512, 180000).then((optimized) => {
      void writeCloudEntry('brand_logo', LOCAL_STORAGE_BRAND_LOGO_KEY, optimized);
    });
  };

  const resetBrandLogoUrl = () => {
    setBrandLogoUrlState(defaultLogoImg);
    try {
      localStorage.removeItem(LOCAL_STORAGE_BRAND_LOGO_KEY);
    } catch {
      // ignore
    }
    void deleteCloudEntry(LOCAL_STORAGE_BRAND_LOGO_KEY);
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

  const isCloudAdmin = Boolean(
    firebaseUser?.email &&
      firebaseUser.email.trim().toLowerCase() === ADMIN_EMAIL &&
      firebaseUser.emailVerified
  );

  return (
    <AuthContext.Provider
      value={{
        currentUserEmail,
        userName,
        userAvatarUrl,
        brandLogoUrl,
        defaultLogoImg,
        isAuthorizedUser,
        firebaseUser,
        isCloudAdmin,
        isAuthReady,
        signInWithGoogle,
        signOutGoogle,
        syncLocalToCloudWithAuth,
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

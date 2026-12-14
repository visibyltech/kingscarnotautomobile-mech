import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  DEFAULT_CMS_PAGES,
  DEFAULT_FAQS,
  DEFAULT_MEDIA,
  DEFAULT_NEWS_OFFERS,
  DEFAULT_RESOURCES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SLIDES,
  DEFAULT_SPARE_PARTS,
} from '../data/defaultData';
import type {
  CmsPage,
  FaqItem,
  MediaItem,
  NewsOffer,
  ServiceItem,
  SiteSettings,
  SlideshowSlide,
  SparePart,
  TechnicalResource,
} from '../types';

interface AppContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  loadingCatalog: boolean;
  siteSettings: SiteSettings;
  cmsPages: Record<string, CmsPage>;
  slides: SlideshowSlide[];
  services: ServiceItem[];
  spareParts: SparePart[];
  resources: TechnicalResource[];
  newsOffers: NewsOffer[];
  mediaItems: MediaItem[];
  faqs: FaqItem[];
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshPublicData: () => Promise<void>;
  seedDefaultCatalog: () => Promise<void>;
  getBearerHeaders: () => Promise<Record<string, string>>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function formatQr(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `QR ${safe.toLocaleString('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function buildWhatsAppHref(phone: string, text?: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function buildTelHref(phone: string): string {
  const cleaned = phone.replace(/[^0-9+]/g, '');
  return `tel:${cleaned}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [cmsPages, setCmsPages] = useState<Record<string, CmsPage>>(DEFAULT_CMS_PAGES);
  const [slides, setSlides] = useState<SlideshowSlide[]>(DEFAULT_SLIDES);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [spareParts, setSpareParts] = useState<SparePart[]>(DEFAULT_SPARE_PARTS);
  const [resources, setResources] = useState<TechnicalResource[]>(DEFAULT_RESOURCES);
  const [newsOffers, setNewsOffers] = useState<NewsOffer[]>(DEFAULT_NEWS_OFFERS);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(DEFAULT_MEDIA);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);

  const refreshPublicData = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const [
        settingsSnap,
        pagesSnap,
        slidesSnap,
        servicesSnap,
        partsSnap,
        resourcesSnap,
        newsSnap,
        mediaSnap,
        faqsSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'site_settings', 'main')).catch(() => null),
        getDocs(query(collection(db, 'cms_pages'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'slideshow_slides'), orderBy('sortOrder'), limit(30))).catch(() => null),
        getDocs(query(collection(db, 'services'), orderBy('sortOrder'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'spare_parts'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'technical_resources'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'news_offers'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'media_items'), limit(50))).catch(() => null),
        getDocs(query(collection(db, 'faqs'), orderBy('sortOrder'), limit(50))).catch(() => null),
      ]);

      if (settingsSnap && settingsSnap.exists()) {
        setSiteSettings(settingsSnap.data() as SiteSettings);
      }

      if (pagesSnap && !pagesSnap.empty) {
        const merged = { ...DEFAULT_CMS_PAGES };
        pagesSnap.docs.forEach((d) => {
          merged[d.id] = { ...(d.data() as Omit<CmsPage, 'id'>), id: d.id };
        });
        setCmsPages(merged);
      }

      if (slidesSnap && !slidesSnap.empty) {
        setSlides(
          slidesSnap.docs.map((d) => ({ ...(d.data() as Omit<SlideshowSlide, 'id'>), id: d.id }))
        );
      }

      if (servicesSnap && !servicesSnap.empty) {
        setServices(
          servicesSnap.docs.map((d) => ({ ...(d.data() as Omit<ServiceItem, 'id'>), id: d.id }))
        );
      }

      if (partsSnap && !partsSnap.empty) {
        setSpareParts(
          partsSnap.docs.map((d) => ({ ...(d.data() as Omit<SparePart, 'id'>), id: d.id }))
        );
      }

      if (resourcesSnap && !resourcesSnap.empty) {
        setResources(
          resourcesSnap.docs.map((d) => ({ ...(d.data() as Omit<TechnicalResource, 'id'>), id: d.id }))
        );
      }

      if (newsSnap && !newsSnap.empty) {
        setNewsOffers(
          newsSnap.docs.map((d) => ({ ...(d.data() as Omit<NewsOffer, 'id'>), id: d.id }))
        );
      }

      if (mediaSnap && !mediaSnap.empty) {
        setMediaItems(
          mediaSnap.docs.map((d) => ({ ...(d.data() as Omit<MediaItem, 'id'>), id: d.id }))
        );
      }

      if (faqsSnap && !faqsSnap.empty) {
        setFaqs(
          faqsSnap.docs.map((d) => ({ ...(d.data() as Omit<FaqItem, 'id'>), id: d.id }))
        );
      }
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      let adminFlag =
        Boolean(nextUser.emailVerified) &&
        nextUser.email?.toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();

      if (!adminFlag && nextUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          if (adminDoc.exists()) {
            adminFlag = true;
          }
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);

      // Sync verified user profile cleanly
      if (nextUser.emailVerified && nextUser.email) {
        try {
          const userRef = doc(db, 'users', nextUser.uid);
          const existingSnap = await getDoc(userRef);
          if (!existingSnap.exists()) {
            await setDoc(userRef, {
              uid: nextUser.uid,
              displayName: (nextUser.displayName || nextUser.email.split('@')[0]).slice(0, 120),
              email: nextUser.email.slice(0, 200),
              phone: '',
              country: '',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch {
          // Non-fatal profile sync error
        }
      }

      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const getBearerHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const current = auth.currentUser;
    if (!current) return {};
    const token = await current.getIdToken();
    return { Authorization: `Bearer ${token}` };
  }, []);

  const seedDefaultCatalog = useCallback(async () => {
    if (!isAdmin) {
      throw new Error('Administrator authorization required to initialize Firestore catalog.');
    }
    try {
      await setDoc(doc(db, 'site_settings', 'main'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });

      for (const page of Object.values(DEFAULT_CMS_PAGES)) {
        const { id, ...rest } = page;
        await setDoc(doc(db, 'cms_pages', id), { ...rest, updatedAt: serverTimestamp() });
      }
      for (const slide of DEFAULT_SLIDES) {
        const { id, ...rest } = slide;
        await setDoc(doc(db, 'slideshow_slides', id), { ...rest, updatedAt: serverTimestamp() });
      }
      for (const svc of DEFAULT_SERVICES) {
        const { id, ...rest } = svc;
        await setDoc(doc(db, 'services', id), { ...rest, updatedAt: serverTimestamp() });
      }
      for (const part of DEFAULT_SPARE_PARTS) {
        const { id, ...rest } = part;
        await setDoc(doc(db, 'spare_parts', id), { ...rest, updatedAt: serverTimestamp() });
      }
      for (const resItem of DEFAULT_RESOURCES) {
        const { id, ...rest } = resItem;
        await setDoc(doc(db, 'technical_resources', id), { ...rest, updatedAt: serverTimestamp() });
      }
      for (const item of DEFAULT_NEWS_OFFERS) {
        const { id, ...rest } = item;
        await setDoc(doc(db, 'news_offers', id), { ...rest, updatedAt: serverTimestamp() });
      }
      for (const media of DEFAULT_MEDIA) {
        const { id, ...rest } = media;
        await setDoc(doc(db, 'media_items', id), { ...rest, updatedAt: serverTimestamp() });
      }
      for (const faq of DEFAULT_FAQS) {
        const { id, ...rest } = faq;
        await setDoc(doc(db, 'faqs', id), { ...rest, updatedAt: serverTimestamp() });
      }

      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'catalog_seed');
    }
  }, [isAdmin, refreshPublicData]);

  return (
    <AppContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        loadingCatalog,
        siteSettings,
        cmsPages,
        slides,
        services,
        spareParts,
        resources,
        newsOffers,
        mediaItems,
        faqs,
        signInWithGoogle,
        signOutUser,
        refreshPublicData,
        seedDefaultCatalog,
        getBearerHeaders,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

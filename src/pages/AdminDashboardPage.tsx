import React, { useCallback, useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Database,
  FileText,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  Package,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Wrench,
} from 'lucide-react';
import { AdminFileUpload } from '../components/AdminImageUpload';
import { PageHeader } from '../components/PageHeader';
import { formatQr, useApp } from '../context/AppContext';
import { GENERATED_IMAGES } from '../data/defaultData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  EnquiryRecord,
  FaqItem,
  MaintenanceSubscription,
  MediaItem,
  NewsOffer,
  PaystackCapabilities,
  ServiceCategory,
  ServiceItem,
  SiteSettings,
  SlideshowSlide,
  SparePart,
  SubscriptionPayment,
  TechnicalResource,
} from '../types';

type AdminTab =
  | 'overview'
  | 'services'
  | 'parts'
  | 'slideshow'
  | 'pages'
  | 'resources'
  | 'news_offers'
  | 'media'
  | 'faqs'
  | 'subscriptions'
  | 'payments'
  | 'enquiries'
  | 'settings';

interface WebhookLogItem {
  id: string;
  event: string;
  reference: string;
  currency: string;
  amount: number;
  status: string;
  customerEmail: string;
  receivedAt: string;
}

const TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview & Sync', icon: LayoutDashboard },
  { id: 'services', label: 'Services & QAR Prices', icon: Wrench },
  { id: 'parts', label: 'Spare Parts', icon: Package },
  { id: 'slideshow', label: 'Homepage Slideshow', icon: Layers },
  { id: 'pages', label: 'Website Pages (CMS)', icon: FileText },
  { id: 'resources', label: 'Technical Resources', icon: Database },
  { id: 'news_offers', label: 'News & Special Offers', icon: Newspaper },
  { id: 'media', label: 'Media Gallery', icon: ImageIcon },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'subscriptions', label: 'Subscriptions & Renewals', icon: Calendar },
  { id: 'payments', label: 'Payments & Paystack', icon: CreditCard },
  { id: 'enquiries', label: 'Customer Enquiries', icon: MessageSquare },
  { id: 'settings', label: 'Locations & Settings', icon: Building2 },
];

export const AdminDashboardPage: React.FC = () => {
  const {
    authReady,
    user,
    isAdmin,
    signInWithGoogle,
    siteSettings,
    cmsPages,
    slides,
    services,
    spareParts,
    resources,
    newsOffers,
    mediaItems,
    faqs,
    refreshPublicData,
    seedDefaultCatalog,
    getBearerHeaders,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [banner, setBanner] = useState('');
  const [busy, setBusy] = useState(false);

  // Admin-only collections
  const [subscriptions, setSubscriptions] = useState<MaintenanceSubscription[]>([]);
  const [payments, setPayments] = useState<SubscriptionPayment[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [paystackCaps, setPaystackCaps] = useState<PaystackCapabilities | null>(null);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLogItem[]>([]);

  // Local editable settings state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  // Forms for adding/editing entities
  const [editingService, setEditingService] = useState<Partial<ServiceItem>>({
    title: '',
    category: 'maintenance',
    description: '',
    priceQar: 150,
    isProvisionalDemoPrice: true,
    billingCadence: 'monthly_quarterly',
    quarterlyDiscountPct: 10,
    features: [],
    imageUrl: GENERATED_IMAGES.maintenanceBay,
    featured: true,
    active: true,
    sortOrder: 10,
  });
  const [serviceFeaturesText, setServiceFeaturesText] = useState('');

  const [editingPart, setEditingPart] = useState<Partial<SparePart>>({
    name: '',
    partNumber: '',
    brandCompatibility: '',
    category: 'Electronic Modules & Keys',
    description: '',
    priceQar: 350,
    inStock: true,
    imageUrl: GENERATED_IMAGES.spareParts,
    active: true,
  });

  const [editingSlide, setEditingSlide] = useState<Partial<SlideshowSlide>>({
    title: '',
    subtitle: '',
    category: 'Luxury Vehicles',
    imageUrl: GENERATED_IMAGES.workshop,
    ctaLabel: 'Explore Services',
    ctaPath: '/services',
    sortOrder: 1,
    active: true,
  });

  const [selectedCmsSlug, setSelectedCmsSlug] = useState('about');
  const [cmsDraft, setCmsDraft] = useState({
    title: '',
    subtitle: '',
    body: '',
    highlightsText: '',
  });

  useEffect(() => {
    const page = cmsPages[selectedCmsSlug];
    if (page) {
      setCmsDraft({
        title: page.title,
        subtitle: page.subtitle,
        body: page.body,
        highlightsText: (page.highlights || []).join('\n'),
      });
    }
  }, [selectedCmsSlug, cmsPages]);

  const [editingResource, setEditingResource] = useState<Partial<TechnicalResource>>({
    title: '',
    category: 'Diagnostics & ECU Coding',
    version: 'v1.0',
    fileType: 'PDF',
    fileSizeLabel: '120 KB',
    summary: '',
    downloadUrl: '/api/resources/doc/xentry-scn-coding-checklist',
    requiresAuth: false,
    publishedDate: new Date().toISOString().slice(0, 10),
    active: true,
  });

  const [editingNewsOffer, setEditingNewsOffer] = useState<Partial<NewsOffer>>({
    kind: 'news',
    title: '',
    summary: '',
    body: '',
    category: 'Workshop News',
    discountBadge: '',
    validUntil: '',
    priceQar: 0,
    imageUrl: GENERATED_IMAGES.workshop,
    publishedAt: new Date().toISOString().slice(0, 10),
    active: true,
  });

  const [editingMedia, setEditingMedia] = useState<Partial<MediaItem>>({
    title: '',
    mediaType: 'photo',
    category: 'Workshops',
    caption: '',
    imageUrl: GENERATED_IMAGES.workshop,
    videoUrl: '',
    publishedAt: new Date().toISOString().slice(0, 10),
    active: true,
  });

  const [editingFaq, setEditingFaq] = useState<Partial<FaqItem>>({
    question: '',
    answer: '',
    category: 'General & Vehicles',
    sortOrder: 10,
    active: true,
  });

  const loadAdminRecords = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [subSnap, paySnap, enqSnap] = await Promise.all([
        getDocs(query(collection(db, 'subscriptions'), orderBy('createdAt', 'desc'), limit(60))).catch(() =>
          getDocs(query(collection(db, 'subscriptions'), limit(60)))
        ),
        getDocs(query(collection(db, 'payments'), orderBy('createdAt', 'desc'), limit(60))).catch(() =>
          getDocs(query(collection(db, 'payments'), limit(60)))
        ),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(60))).catch(() =>
          getDocs(query(collection(db, 'enquiries'), limit(60)))
        ),
      ]);

      setSubscriptions(
        subSnap.docs.map((d) => ({
          ...(d.data() as Omit<MaintenanceSubscription, 'id'>),
          id: d.id,
        }))
      );
      setPayments(
        paySnap.docs.map((d) => ({
          ...(d.data() as Omit<SubscriptionPayment, 'id'>),
          id: d.id,
        }))
      );
      setEnquiries(
        enqSnap.docs.map((d) => ({
          ...(d.data() as Omit<EnquiryRecord, 'id'>),
          id: d.id,
        }))
      );

      const headers = await getBearerHeaders();
      const [capsRes, hooksRes] = await Promise.all([
        fetch('/api/paystack/capabilities'),
        fetch('/api/paystack/webhooks', { headers }),
      ]);
      if (capsRes.ok) {
        setPaystackCaps((await capsRes.json()) as PaystackCapabilities);
      }
      if (hooksRes.ok) {
        const hookJson = (await hooksRes.json()) as { events?: WebhookLogItem[] };
        setWebhookLogs(hookJson.events || []);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_records');
    }
  }, [isAdmin, getBearerHeaders]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminRecords();
    }
  }, [authReady, isAdmin, loadAdminRecords]);

  const notifyAction = (msg: string) => {
    setBanner(msg);
  };

  const handleSeedCatalog = async () => {
    setBusy(true);
    try {
      await seedDefaultCatalog();
      notifyAction('Default catalog, slideshow, QAR services, spare parts, FAQs, and locations synced to Firestore.');
    } finally {
      setBusy(false);
    }
  };

  // --- Save Handlers ---
  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const features = serviceFeaturesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
      const payload = {
        title: (editingService.title || '').trim().slice(0, 160),
        category: (editingService.category || 'maintenance') as ServiceCategory,
        description: (editingService.description || '').trim().slice(0, 2000),
        priceQar: Number(editingService.priceQar || 0),
        isProvisionalDemoPrice: Boolean(editingService.isProvisionalDemoPrice),
        billingCadence: editingService.billingCadence || 'one_time',
        quarterlyDiscountPct: Number(editingService.quarterlyDiscountPct || 10),
        features,
        imageUrl: (editingService.imageUrl || '').trim().slice(0, 800),
        featured: Boolean(editingService.featured),
        active: editingService.active !== false,
        sortOrder: Number(editingService.sortOrder || 1),
        updatedAt: serverTimestamp(),
      };
      if (editingService.id) {
        await setDoc(doc(db, 'services', editingService.id), payload);
        notifyAction(`Updated service "${payload.title}" (${formatQr(payload.priceQar)}).`);
      } else {
        await addDoc(collection(db, 'services'), payload);
        notifyAction(`Added new service "${payload.title}" (${formatQr(payload.priceQar)}).`);
      }
      setEditingService({
        title: '',
        category: 'maintenance',
        description: '',
        priceQar: 150,
        isProvisionalDemoPrice: true,
        billingCadence: 'monthly_quarterly',
        quarterlyDiscountPct: 10,
        imageUrl: GENERATED_IMAGES.maintenanceBay,
        featured: true,
        active: true,
        sortOrder: 10,
      });
      setServiceFeaturesText('');
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'services');
    } finally {
      setBusy(false);
    }
  };

  const deleteDocItem = async (colName: string, id: string, label: string) => {
    setBusy(true);
    try {
      await deleteDoc(doc(db, colName, id));
      notifyAction(`Deleted ${label}.`);
      await refreshPublicData();
      await loadAdminRecords();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
    } finally {
      setBusy(false);
    }
  };

  const savePart = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        name: (editingPart.name || '').trim().slice(0, 160),
        partNumber: (editingPart.partNumber || '').trim().slice(0, 80),
        brandCompatibility: (editingPart.brandCompatibility || '').trim().slice(0, 160),
        category: (editingPart.category || 'Spare Parts').trim().slice(0, 80),
        description: (editingPart.description || '').trim().slice(0, 1500),
        priceQar: Number(editingPart.priceQar || 0),
        inStock: Boolean(editingPart.inStock),
        imageUrl: (editingPart.imageUrl || '').trim().slice(0, 800),
        active: editingPart.active !== false,
        updatedAt: serverTimestamp(),
      };
      if (editingPart.id) {
        await setDoc(doc(db, 'spare_parts', editingPart.id), payload);
        notifyAction(`Updated spare part "${payload.name}".`);
      } else {
        await addDoc(collection(db, 'spare_parts'), payload);
        notifyAction(`Added spare part "${payload.name}".`);
      }
      setEditingPart({
        name: '',
        partNumber: '',
        brandCompatibility: '',
        category: 'Electronic Modules & Keys',
        description: '',
        priceQar: 350,
        inStock: true,
        imageUrl: GENERATED_IMAGES.spareParts,
        active: true,
      });
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'spare_parts');
    } finally {
      setBusy(false);
    }
  };

  const saveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title: (editingSlide.title || '').trim().slice(0, 140),
        subtitle: (editingSlide.subtitle || '').trim().slice(0, 320),
        category: (editingSlide.category || 'Automotive').trim().slice(0, 80),
        imageUrl: (editingSlide.imageUrl || '').trim().slice(0, 800),
        ctaLabel: (editingSlide.ctaLabel || '').trim().slice(0, 80),
        ctaPath: (editingSlide.ctaPath || '/services').trim().slice(0, 160),
        sortOrder: Number(editingSlide.sortOrder || 1),
        active: editingSlide.active !== false,
        updatedAt: serverTimestamp(),
      };
      if (editingSlide.id) {
        await setDoc(doc(db, 'slideshow_slides', editingSlide.id), payload);
        notifyAction(`Updated slide "${payload.title}".`);
      } else {
        await addDoc(collection(db, 'slideshow_slides'), payload);
        notifyAction(`Added slideshow slide "${payload.title}".`);
      }
      setEditingSlide({
        title: '',
        subtitle: '',
        category: 'Luxury Vehicles',
        imageUrl: GENERATED_IMAGES.workshop,
        ctaLabel: 'Explore Services',
        ctaPath: '/services',
        sortOrder: 1,
        active: true,
      });
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'slideshow_slides');
    } finally {
      setBusy(false);
    }
  };

  const saveCmsPage = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const highlights = cmsDraft.highlightsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);
      await setDoc(doc(db, 'cms_pages', selectedCmsSlug), {
        slug: selectedCmsSlug,
        title: cmsDraft.title.trim().slice(0, 160),
        subtitle: cmsDraft.subtitle.trim().slice(0, 400),
        body: cmsDraft.body.trim().slice(0, 12000),
        highlights,
        updatedAt: serverTimestamp(),
      });
      notifyAction(`Saved website page "${selectedCmsSlug}".`);
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `cms_pages/${selectedCmsSlug}`);
    } finally {
      setBusy(false);
    }
  };

  const saveResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title: (editingResource.title || '').trim().slice(0, 180),
        category: (editingResource.category || 'Technical').trim().slice(0, 80),
        version: (editingResource.version || 'v1.0').trim().slice(0, 40),
        fileType: (editingResource.fileType || 'PDF').trim().slice(0, 24),
        fileSizeLabel: (editingResource.fileSizeLabel || '100 KB').trim().slice(0, 32),
        summary: (editingResource.summary || '').trim().slice(0, 1500),
        downloadUrl: (editingResource.downloadUrl || '').trim().slice(0, 800),
        requiresAuth: Boolean(editingResource.requiresAuth),
        publishedDate: (editingResource.publishedDate || new Date().toISOString().slice(0, 10)).slice(0, 40),
        active: editingResource.active !== false,
        updatedAt: serverTimestamp(),
      };
      if (editingResource.id) {
        await setDoc(doc(db, 'technical_resources', editingResource.id), payload);
      } else {
        await addDoc(collection(db, 'technical_resources'), payload);
      }
      notifyAction(`Saved technical resource "${payload.title}".`);
      setEditingResource({
        title: '',
        category: 'Diagnostics & ECU Coding',
        version: 'v1.0',
        fileType: 'PDF',
        fileSizeLabel: '120 KB',
        summary: '',
        downloadUrl: '/api/resources/doc/xentry-scn-coding-checklist',
        requiresAuth: false,
        publishedDate: new Date().toISOString().slice(0, 10),
        active: true,
      });
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'technical_resources');
    } finally {
      setBusy(false);
    }
  };

  const saveNewsOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        kind: editingNewsOffer.kind || 'news',
        title: (editingNewsOffer.title || '').trim().slice(0, 180),
        summary: (editingNewsOffer.summary || '').trim().slice(0, 400),
        body: (editingNewsOffer.body || '').trim().slice(0, 6000),
        category: (editingNewsOffer.category || 'Updates').trim().slice(0, 60),
        discountBadge: (editingNewsOffer.discountBadge || '').trim().slice(0, 60),
        validUntil: (editingNewsOffer.validUntil || '').trim().slice(0, 40),
        priceQar: Number(editingNewsOffer.priceQar || 0),
        imageUrl: (editingNewsOffer.imageUrl || '').trim().slice(0, 800),
        publishedAt: (editingNewsOffer.publishedAt || new Date().toISOString().slice(0, 10)).slice(0, 40),
        active: editingNewsOffer.active !== false,
        updatedAt: serverTimestamp(),
      };
      if (editingNewsOffer.id) {
        await setDoc(doc(db, 'news_offers', editingNewsOffer.id), payload);
      } else {
        await addDoc(collection(db, 'news_offers'), payload);
      }
      notifyAction(`Saved ${payload.kind === 'offer' ? 'special offer' : 'news article'}.`);
      setEditingNewsOffer({
        kind: 'news',
        title: '',
        summary: '',
        body: '',
        category: 'Workshop News',
        discountBadge: '',
        validUntil: '',
        priceQar: 0,
        imageUrl: GENERATED_IMAGES.workshop,
        publishedAt: new Date().toISOString().slice(0, 10),
        active: true,
      });
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'news_offers');
    } finally {
      setBusy(false);
    }
  };

  const saveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        title: (editingMedia.title || '').trim().slice(0, 160),
        mediaType: editingMedia.mediaType || 'photo',
        category: (editingMedia.category || 'Workshops').trim().slice(0, 60),
        caption: (editingMedia.caption || '').trim().slice(0, 400),
        imageUrl: (editingMedia.imageUrl || '').trim().slice(0, 800),
        videoUrl: (editingMedia.videoUrl || '').trim().slice(0, 800),
        publishedAt: (editingMedia.publishedAt || new Date().toISOString().slice(0, 10)).slice(0, 40),
        active: editingMedia.active !== false,
        updatedAt: serverTimestamp(),
      };
      if (editingMedia.id) {
        await setDoc(doc(db, 'media_items', editingMedia.id), payload);
      } else {
        await addDoc(collection(db, 'media_items'), payload);
      }
      notifyAction(`Saved media item "${payload.title}".`);
      setEditingMedia({
        title: '',
        mediaType: 'photo',
        category: 'Workshops',
        caption: '',
        imageUrl: GENERATED_IMAGES.workshop,
        videoUrl: '',
        publishedAt: new Date().toISOString().slice(0, 10),
        active: true,
      });
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'media_items');
    } finally {
      setBusy(false);
    }
  };

  const saveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        question: (editingFaq.question || '').trim().slice(0, 300),
        answer: (editingFaq.answer || '').trim().slice(0, 3000),
        category: (editingFaq.category || 'General').trim().slice(0, 80),
        sortOrder: Number(editingFaq.sortOrder || 1),
        active: editingFaq.active !== false,
        updatedAt: serverTimestamp(),
      };
      if (editingFaq.id) {
        await setDoc(doc(db, 'faqs', editingFaq.id), payload);
      } else {
        await addDoc(collection(db, 'faqs'), payload);
      }
      notifyAction('Saved FAQ item.');
      setEditingFaq({
        question: '',
        answer: '',
        category: 'General & Vehicles',
        sortOrder: 10,
        active: true,
      });
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'faqs');
    } finally {
      setBusy(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await setDoc(doc(db, 'site_settings', 'main'), {
        ...settingsDraft,
        updatedAt: serverTimestamp(),
      });
      notifyAction('Updated locations, telephone numbers, hero messaging, and payment configuration.');
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
    } finally {
      setBusy(false);
    }
  };

  const updateSubscriptionStatus = async (
    sub: MaintenanceSubscription,
    status: MaintenanceSubscription['status'],
    nextRenewalDate?: string
  ) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'subscriptions', sub.id), {
        status,
        nextRenewalDate: nextRenewalDate || sub.nextRenewalDate,
        updatedAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'notifications'), {
        userId: sub.userId,
        title: `Subscription Status: ${status.replace('_', ' ').toUpperCase()}`,
        message: `Admin updated ${sub.planTitle} (${sub.registrationNumber}) to ${status.replace('_', ' ')}. Next renewal: ${nextRenewalDate || sub.nextRenewalDate}.`,
        type: status === 'active' ? 'payment_success' : status === 'cancelled' ? 'subscription_cancelled' : 'info',
        read: false,
        createdAt: serverTimestamp(),
      });
      notifyAction(`Updated subscription ${sub.registrationNumber} -> ${status}.`);
      await loadAdminRecords();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `subscriptions/${sub.id}`);
    } finally {
      setBusy(false);
    }
  };

  const verifyPendingBankPayment = async (payment: SubscriptionPayment) => {
    setBusy(true);
    try {
      const paidAt = new Date().toISOString();
      await updateDoc(doc(db, 'payments', payment.id), {
        status: 'verified',
        paidAt,
        failureReason: '',
        updatedAt: serverTimestamp(),
      });
      const renewalDate = new Date();
      renewalDate.setMonth(renewalDate.getMonth() + (payment.billingCycle === 'quarterly' ? 3 : 1));
      const nextIso = renewalDate.toISOString().slice(0, 10);

      await updateDoc(doc(db, 'subscriptions', payment.subscriptionId), {
        status: 'active',
        lastPaymentRef: payment.reference,
        nextRenewalDate: nextIso,
        updatedAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'notifications'), {
        userId: payment.userId,
        title: 'QAR Payment Verified & Subscription Active',
        message: `Your payment (${payment.reference}) of ${formatQr(payment.displayAmountQar)} has been verified. Next renewal: ${nextIso}.`,
        type: 'payment_success',
        read: false,
        createdAt: serverTimestamp(),
      });
      notifyAction(`Verified payment ${payment.reference} and activated subscription.`);
      await loadAdminRecords();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `payments/${payment.id}`);
    } finally {
      setBusy(false);
    }
  };

  const updateEnquiryStatus = async (
    eq: EnquiryRecord,
    status: EnquiryRecord['status'],
    adminNotes: string
  ) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'enquiries', eq.id), {
        status,
        adminNotes: adminNotes.slice(0, 1500),
        updatedAt: serverTimestamp(),
      });
      notifyAction(`Updated enquiry from ${eq.name} to ${status}.`);
      await loadAdminRecords();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `enquiries/${eq.id}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        sectionLabel="KINGCARNOT Control Console"
        title="Admin Dashboard"
        subtitle="Manage website content, QAR service prices, spare parts, slideshow, technical downloads, subscriptions, Paystack payments, and Qatar/Nigeria locations."
        breadcrumbCurrent="Admin Dashboard"
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
        {!authReady ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
            Verifying administrator credentials...
          </div>
        ) : !user ? (
          <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
            <ShieldAlert className="w-10 h-10 text-[#0B2A4A] mx-auto" />
            <h2 className="text-xl font-bold text-[#0B2A4A]">Administrator Sign-In Required</h2>
            <p className="text-sm text-slate-600">
              Sign in with the verified administrator Google account to manage content, QAR pricing, subscriptions, and payments.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-6 py-3 rounded-lg bg-[#0B2A4A] text-white text-sm font-bold hover:bg-[#133C68]"
            >
              Sign In as Administrator
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="max-w-lg mx-auto bg-white border border-red-200 rounded-xl p-8 text-center space-y-4">
            <ShieldAlert className="w-10 h-10 text-red-600 mx-auto" />
            <h2 className="text-xl font-bold text-[#0B2A4A]">Administrator Access Restricted</h2>
            <p className="text-sm text-slate-600">
              Signed in as <span className="font-semibold">{user.email}</span>. Only authorized administrators can access the management console.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sidebar Navigation */}
            <aside className="lg:col-span-3">
              <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1 sticky top-20">
                {TABS.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors text-left ${
                        active
                          ? 'bg-[#0B2A4A] text-white'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B2A4A]'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Main Workspace */}
            <div className="lg:col-span-9 space-y-6">
              {banner && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-950 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                    {banner}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBanner('')}
                    className="text-emerald-800 underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* OVERVIEW */}
              {tab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Active Services', value: services.length },
                      { label: 'Spare Parts', value: spareParts.length },
                      { label: 'Subscriptions', value: subscriptions.length },
                      { label: 'Customer Enquiries', value: enquiries.length },
                    ].map((kpi) => (
                      <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-5">
                        <div className="text-xs text-slate-500">{kpi.label}</div>
                        <div className="text-2xl font-extrabold font-mono-num text-[#0B2A4A] mt-1">
                          {kpi.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">
                      Firestore Catalog Initialization &amp; Refresh
                    </h2>
                    <p className="text-sm text-slate-600">
                      Push the complete default KINGCARNOT AUTOMOBILE catalog (Qatar &amp; Nigeria contacts, QR demo service rates, spare parts, slideshow, FAQs, news, and technical resources) into Firestore so every item can be edited live.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSeedCatalog()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#16A34A] disabled:opacity-60"
                      >
                        <Database className="w-4 h-4" />
                        Sync Default Catalog to Firestore
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          void refreshPublicData();
                          void loadAdminRecords();
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 text-[#0B2A4A] text-xs font-bold hover:bg-slate-50"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Refresh Live Data
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* SERVICES & QAR PRICES */}
              {tab === 'services' && (
                <div className="space-y-6">
                  <form onSubmit={saveService} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">
                      {editingService.id ? 'Edit Service / Plan' : 'Add New Service / Maintenance Plan'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
                        <input
                          required
                          value={editingService.title || ''}
                          onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                        <select
                          value={editingService.category || 'maintenance'}
                          onChange={(e) =>
                            setEditingService({ ...editingService, category: e.target.value as ServiceCategory })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="maintenance">Maintenance</option>
                          <option value="diagnostics">Diagnostics</option>
                          <option value="mercedes_keys">Mercedes-Benz Keys</option>
                          <option value="ecu_programming">ECU Programming</option>
                          <option value="mechanical">Mechanical</option>
                          <option value="electrical">Electrical</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Price (QAR / QR)
                        </label>
                        <input
                          required
                          type="number"
                          min={0}
                          step="1"
                          value={editingService.priceQar ?? 0}
                          onChange={(e) =>
                            setEditingService({ ...editingService, priceQar: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Billing Cadence
                        </label>
                        <select
                          value={editingService.billingCadence || 'one_time'}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              billingCadence: e.target.value as 'one_time' | 'monthly_quarterly',
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="monthly_quarterly">Monthly / Quarterly Subscription</option>
                          <option value="one_time">One-Time Workshop Service</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Quarterly Discount (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={editingService.quarterlyDiscountPct ?? 10}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              quarterlyDiscountPct: Number(e.target.value),
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Sort Order</label>
                        <input
                          type="number"
                          value={editingService.sortOrder ?? 1}
                          onChange={(e) =>
                            setEditingService({ ...editingService, sortOrder: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                      <textarea
                        required
                        rows={2}
                        value={editingService.description || ''}
                        onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Included Features (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={serviceFeaturesText}
                        onChange={(e) => setServiceFeaturesText(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="flex-1">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL</label>
                        <input
                          value={editingService.imageUrl || ''}
                          onChange={(e) => setEditingService({ ...editingService, imageUrl: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div className="pt-4">
                        <AdminFileUpload
                          label="Upload Photo"
                          accept="image/jpeg,image/png,image/webp"
                          onUploaded={(url) => setEditingService({ ...editingService, imageUrl: url })}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-5 text-xs">
                      <label className="inline-flex items-center gap-2 font-medium">
                        <input
                          type="checkbox"
                          checked={Boolean(editingService.isProvisionalDemoPrice)}
                          onChange={(e) =>
                            setEditingService({ ...editingService, isProvisionalDemoPrice: e.target.checked })
                          }
                        />
                        Mark as Provisional Demo QAR Price
                      </label>
                      <label className="inline-flex items-center gap-2 font-medium">
                        <input
                          type="checkbox"
                          checked={editingService.active !== false}
                          onChange={(e) => setEditingService({ ...editingService, active: e.target.checked })}
                        />
                        Active on Website
                      </label>
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#16A34A]"
                      >
                        <Plus className="w-4 h-4" />
                        {editingService.id ? 'Update Service' : 'Save Service'}
                      </button>
                      {editingService.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingService({
                              title: '',
                              category: 'maintenance',
                              description: '',
                              priceQar: 150,
                              isProvisionalDemoPrice: true,
                              billingCadence: 'monthly_quarterly',
                              quarterlyDiscountPct: 10,
                              imageUrl: GENERATED_IMAGES.maintenanceBay,
                              featured: true,
                              active: true,
                              sortOrder: 10,
                            });
                            setServiceFeaturesText('');
                          }}
                          className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-3 px-4">Service</th>
                          <th className="py-3 px-4">Category</th>
                          <th className="py-3 px-4">Billing</th>
                          <th className="py-3 px-4 text-right">QAR Price</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {services.map((svc) => (
                          <tr key={svc.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-semibold text-[#0B2A4A]">{svc.title}</td>
                            <td className="py-3 px-4">{svc.category}</td>
                            <td className="py-3 px-4">{svc.billingCadence}</td>
                            <td className="py-3 px-4 text-right font-mono-num font-bold">
                              {formatQr(svc.priceQar)}
                            </td>
                            <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingService(svc);
                                  setServiceFeaturesText((svc.features || []).join('\n'));
                                }}
                                className="text-[#15803D] font-semibold hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteDocItem('services', svc.id, svc.title)}
                                className="text-red-600 font-semibold hover:underline"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SPARE PARTS */}
              {tab === 'parts' && (
                <div className="space-y-6">
                  <form onSubmit={savePart} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">
                      {editingPart.id ? 'Edit Spare Part' : 'Add Spare Part'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Part Name</label>
                        <input
                          required
                          value={editingPart.name || ''}
                          onChange={(e) => setEditingPart({ ...editingPart, name: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">OEM Part Number</label>
                        <input
                          required
                          value={editingPart.partNumber || ''}
                          onChange={(e) => setEditingPart({ ...editingPart, partNumber: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Vehicle Compatibility</label>
                        <input
                          required
                          value={editingPart.brandCompatibility || ''}
                          onChange={(e) =>
                            setEditingPart({ ...editingPart, brandCompatibility: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Category</label>
                        <input
                          required
                          value={editingPart.category || ''}
                          onChange={(e) => setEditingPart({ ...editingPart, category: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Price (QAR)</label>
                        <input
                          required
                          type="number"
                          min={0}
                          value={editingPart.priceQar ?? 0}
                          onChange={(e) =>
                            setEditingPart({ ...editingPart, priceQar: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-semibold mb-1">Product Photo URL</label>
                          <input
                            value={editingPart.imageUrl || ''}
                            onChange={(e) => setEditingPart({ ...editingPart, imageUrl: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        </div>
                        <AdminFileUpload
                          label="Upload"
                          accept="image/jpeg,image/png,image/webp"
                          onUploaded={(url) => setEditingPart({ ...editingPart, imageUrl: url })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Description</label>
                      <textarea
                        rows={2}
                        value={editingPart.description || ''}
                        onChange={(e) => setEditingPart({ ...editingPart, description: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={Boolean(editingPart.inStock)}
                        onChange={(e) => setEditingPart({ ...editingPart, inStock: e.target.checked })}
                      />
                      In Stock
                    </label>
                    <div>
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#16A34A]"
                      >
                        {editingPart.id ? 'Update Spare Part' : 'Save Spare Part'}
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">Part</th>
                          <th className="py-3 px-4">Part #</th>
                          <th className="py-3 px-4 text-right">Price</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {spareParts.map((part) => (
                          <tr key={part.id}>
                            <td className="py-3 px-4 font-semibold text-[#0B2A4A]">{part.name}</td>
                            <td className="py-3 px-4 font-mono-num">{part.partNumber}</td>
                            <td className="py-3 px-4 text-right font-mono-num font-bold">
                              {formatQr(part.priceQar)}
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => setEditingPart(part)}
                                className="text-[#15803D] font-semibold hover:underline"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void deleteDocItem('spare_parts', part.id, part.name)}
                                className="text-red-600 font-semibold hover:underline"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* HOMEPAGE SLIDESHOW */}
              {tab === 'slideshow' && (
                <div className="space-y-6">
                  <form onSubmit={saveSlide} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">
                      {editingSlide.id ? 'Edit Slideshow Slide' : 'Add Slideshow Slide'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Slide Title</label>
                        <input
                          required
                          value={editingSlide.title || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, title: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Category Label</label>
                        <input
                          required
                          value={editingSlide.category || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, category: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold mb-1">Subtitle</label>
                        <input
                          required
                          value={editingSlide.subtitle || ''}
                          onChange={(e) => setEditingSlide({ ...editingSlide, subtitle: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-semibold mb-1">Slide Image URL</label>
                          <input
                            required
                            value={editingSlide.imageUrl || ''}
                            onChange={(e) => setEditingSlide({ ...editingSlide, imageUrl: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        </div>
                        <AdminFileUpload
                          label="Upload Slide"
                          accept="image/jpeg,image/png,image/webp"
                          onUploaded={(url) => setEditingSlide({ ...editingSlide, imageUrl: url })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Sort Order</label>
                        <input
                          type="number"
                          value={editingSlide.sortOrder ?? 1}
                          onChange={(e) =>
                            setEditingSlide({ ...editingSlide, sortOrder: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#16A34A]"
                    >
                      {editingSlide.id ? 'Update Slide' : 'Save Slide'}
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {slides.map((s) => (
                      <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                        <img
                          src={s.imageUrl}
                          alt={s.title}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <div className="text-xs text-[#15803D] font-semibold">
                          #{s.sortOrder} · {s.category}
                        </div>
                        <div className="font-bold text-sm text-[#0B2A4A]">{s.title}</div>
                        <div className="flex gap-3 pt-1 text-xs">
                          <button
                            type="button"
                            onClick={() => setEditingSlide(s)}
                            className="text-[#15803D] font-semibold hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDocItem('slideshow_slides', s.id, s.title)}
                            className="text-red-600 font-semibold hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CMS PAGES */}
              {tab === 'pages' && (
                <form onSubmit={saveCmsPage} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">Edit Website Page Content</h2>
                    <select
                      value={selectedCmsSlug}
                      onChange={(e) => setSelectedCmsSlug(e.target.value)}
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                    >
                      {Object.keys(cmsPages).map((slug) => (
                        <option key={slug} value={slug}>
                          {slug}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Page Title</label>
                    <input
                      required
                      value={cmsDraft.title}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, title: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Subtitle</label>
                    <input
                      required
                      value={cmsDraft.subtitle}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, subtitle: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Body Content</label>
                    <textarea
                      required
                      rows={6}
                      value={cmsDraft.body}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, body: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Highlights (one per line)</label>
                    <textarea
                      rows={3}
                      value={cmsDraft.highlightsText}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, highlightsText: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold hover:bg-[#16A34A]"
                  >
                    Save Page Copy
                  </button>
                </form>
              )}

              {/* TECHNICAL RESOURCES */}
              {tab === 'resources' && (
                <div className="space-y-6">
                  <form onSubmit={saveResource} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">
                      {editingResource.id ? 'Edit Technical Resource' : 'Add Technical Resource / Download'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Title</label>
                        <input
                          required
                          value={editingResource.title || ''}
                          onChange={(e) => setEditingResource({ ...editingResource, title: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Category</label>
                        <input
                          required
                          value={editingResource.category || ''}
                          onChange={(e) =>
                            setEditingResource({ ...editingResource, category: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Version</label>
                        <input
                          required
                          value={editingResource.version || ''}
                          onChange={(e) => setEditingResource({ ...editingResource, version: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">File Type</label>
                        <input
                          required
                          value={editingResource.fileType || ''}
                          onChange={(e) => setEditingResource({ ...editingResource, fileType: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div className="sm:col-span-2 flex items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-semibold mb-1">Download URL</label>
                          <input
                            required
                            value={editingResource.downloadUrl || ''}
                            onChange={(e) =>
                              setEditingResource({ ...editingResource, downloadUrl: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        </div>
                        <AdminFileUpload
                          label="Upload File (PDF/TXT)"
                          accept="application/pdf,text/plain,image/jpeg,image/png"
                          onUploaded={(url, meta) =>
                            setEditingResource({
                              ...editingResource,
                              downloadUrl: url,
                              fileSizeLabel: meta ? `${Math.max(1, Math.round(meta.sizeBytes / 1024))} KB` : 'File',
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Summary</label>
                      <textarea
                        rows={2}
                        value={editingResource.summary || ''}
                        onChange={(e) => setEditingResource({ ...editingResource, summary: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={Boolean(editingResource.requiresAuth)}
                        onChange={(e) =>
                          setEditingResource({ ...editingResource, requiresAuth: e.target.checked })
                        }
                      />
                      Require Customer Sign-In Before Downloading
                    </label>
                    <div>
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold"
                      >
                        Save Technical Resource
                      </button>
                    </div>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {resources.map((r) => (
                      <div key={r.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                        <div>
                          <div className="font-bold text-[#0B2A4A]">{r.title}</div>
                          <div className="text-slate-500">
                            {r.category} · {r.version} · {r.downloadUrl}
                          </div>
                        </div>
                        <div className="space-x-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingResource(r)}
                            className="text-[#15803D] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDocItem('technical_resources', r.id, r.title)}
                            className="text-red-600 font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NEWS & SPECIAL OFFERS */}
              {tab === 'news_offers' && (
                <div className="space-y-6">
                  <form onSubmit={saveNewsOffer} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">
                      {editingNewsOffer.id ? 'Edit News / Offer' : 'Add News or Special Offer'}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Type</label>
                        <select
                          value={editingNewsOffer.kind || 'news'}
                          onChange={(e) =>
                            setEditingNewsOffer({
                              ...editingNewsOffer,
                              kind: e.target.value as 'news' | 'offer',
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="news">News &amp; Update</option>
                          <option value="offer">Special Offer</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Title</label>
                        <input
                          required
                          value={editingNewsOffer.title || ''}
                          onChange={(e) => setEditingNewsOffer({ ...editingNewsOffer, title: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Category</label>
                        <input
                          required
                          value={editingNewsOffer.category || ''}
                          onChange={(e) =>
                            setEditingNewsOffer({ ...editingNewsOffer, category: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Offer Price (QAR, if offer)</label>
                        <input
                          type="number"
                          min={0}
                          value={editingNewsOffer.priceQar ?? 0}
                          onChange={(e) =>
                            setEditingNewsOffer({ ...editingNewsOffer, priceQar: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Discount Label</label>
                        <input
                          value={editingNewsOffer.discountBadge || ''}
                          onChange={(e) =>
                            setEditingNewsOffer({ ...editingNewsOffer, discountBadge: e.target.value })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-semibold mb-1">Image URL</label>
                          <input
                            value={editingNewsOffer.imageUrl || ''}
                            onChange={(e) =>
                              setEditingNewsOffer({ ...editingNewsOffer, imageUrl: e.target.value })
                            }
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        </div>
                        <AdminFileUpload
                          label="Upload"
                          accept="image/jpeg,image/png,image/webp"
                          onUploaded={(url) => setEditingNewsOffer({ ...editingNewsOffer, imageUrl: url })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Summary</label>
                      <input
                        required
                        value={editingNewsOffer.summary || ''}
                        onChange={(e) => setEditingNewsOffer({ ...editingNewsOffer, summary: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Full Body</label>
                      <textarea
                        required
                        rows={3}
                        value={editingNewsOffer.body || ''}
                        onChange={(e) => setEditingNewsOffer({ ...editingNewsOffer, body: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold"
                    >
                      Save Item
                    </button>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {newsOffers.map((item) => (
                      <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                        <div>
                          <div className="font-bold text-[#0B2A4A]">
                            [{item.kind.toUpperCase()}] {item.title}
                          </div>
                          <div className="text-slate-500">{item.summary}</div>
                        </div>
                        <div className="space-x-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingNewsOffer(item)}
                            className="text-[#15803D] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDocItem('news_offers', item.id, item.title)}
                            className="text-red-600 font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MEDIA GALLERY */}
              {tab === 'media' && (
                <div className="space-y-6">
                  <form onSubmit={saveMedia} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">Add / Edit Media Item</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Title</label>
                        <input
                          required
                          value={editingMedia.title || ''}
                          onChange={(e) => setEditingMedia({ ...editingMedia, title: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Category</label>
                        <input
                          required
                          value={editingMedia.category || ''}
                          onChange={(e) => setEditingMedia({ ...editingMedia, category: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div className="flex items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs font-semibold mb-1">Image URL</label>
                          <input
                            required
                            value={editingMedia.imageUrl || ''}
                            onChange={(e) => setEditingMedia({ ...editingMedia, imageUrl: e.target.value })}
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                          />
                        </div>
                        <AdminFileUpload
                          label="Upload"
                          accept="image/jpeg,image/png,image/webp"
                          onUploaded={(url) => setEditingMedia({ ...editingMedia, imageUrl: url })}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Caption</label>
                        <input
                          required
                          value={editingMedia.caption || ''}
                          onChange={(e) => setEditingMedia({ ...editingMedia, caption: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold"
                    >
                      Save Media Item
                    </button>
                  </form>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {mediaItems.map((m) => (
                      <div key={m.id} className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
                        <img src={m.imageUrl} alt={m.title} className="w-full h-28 object-cover rounded-lg" />
                        <div className="text-xs font-bold text-[#0B2A4A]">{m.title}</div>
                        <div className="flex gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => setEditingMedia(m)}
                            className="text-[#15803D] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDocItem('media_items', m.id, m.title)}
                            className="text-red-600 font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FAQS */}
              {tab === 'faqs' && (
                <div className="space-y-6">
                  <form onSubmit={saveFaq} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">Add / Edit FAQ</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Category</label>
                        <input
                          required
                          value={editingFaq.category || ''}
                          onChange={(e) => setEditingFaq({ ...editingFaq, category: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Sort Order</label>
                        <input
                          type="number"
                          value={editingFaq.sortOrder ?? 1}
                          onChange={(e) => setEditingFaq({ ...editingFaq, sortOrder: Number(e.target.value) })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Question</label>
                      <input
                        required
                        value={editingFaq.question || ''}
                        onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Answer</label>
                      <textarea
                        required
                        rows={3}
                        value={editingFaq.answer || ''}
                        onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-bold"
                    >
                      Save FAQ
                    </button>
                  </form>

                  <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                    {faqs.map((f) => (
                      <div key={f.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                        <div>
                          <div className="font-bold text-[#0B2A4A]">{f.question}</div>
                          <div className="text-slate-500 mt-0.5">{f.category}</div>
                        </div>
                        <div className="space-x-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingFaq(f)}
                            className="text-[#15803D] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDocItem('faqs', f.id, f.question)}
                            className="text-red-600 font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SUBSCRIPTIONS & RENEWALS */}
              {tab === 'subscriptions' && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="text-lg font-bold text-[#0B2A4A]">
                    Maintenance Subscriptions &amp; Renewal Records
                  </h2>
                  {subscriptions.length === 0 ? (
                    <p className="text-sm text-slate-500">No customer subscriptions recorded yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="py-2.5 px-3">Customer</th>
                            <th className="py-2.5 px-3">Vehicle</th>
                            <th className="py-2.5 px-3">Plan / Cycle</th>
                            <th className="py-2.5 px-3 text-right">QAR</th>
                            <th className="py-2.5 px-3">Renewal</th>
                            <th className="py-2.5 px-3">Status</th>
                            <th className="py-2.5 px-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {subscriptions.map((sub) => (
                            <tr key={sub.id}>
                              <td className="py-3 px-3">
                                <div className="font-bold text-[#0B2A4A]">{sub.customerName}</div>
                                <div className="text-slate-500">{sub.customerPhone}</div>
                              </td>
                              <td className="py-3 px-3">
                                {sub.vehicleYear} {sub.vehicleMake} {sub.vehicleModel}
                                <div className="font-mono-num text-slate-500">{sub.registrationNumber}</div>
                              </td>
                              <td className="py-3 px-3">
                                {sub.planTitle}
                                <div className="text-slate-500 capitalize">
                                  {sub.billingCycle} · {sub.preferredLocation}
                                </div>
                              </td>
                              <td className="py-3 px-3 text-right font-mono-num font-bold">
                                {formatQr(sub.amountQar)}
                              </td>
                              <td className="py-3 px-3 font-mono-num">{sub.nextRenewalDate}</td>
                              <td className="py-3 px-3 font-bold uppercase">{sub.status}</td>
                              <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                                {sub.status !== 'active' && (
                                  <button
                                    type="button"
                                    onClick={() => void updateSubscriptionStatus(sub, 'active')}
                                    className="text-[#15803D] font-semibold hover:underline"
                                  >
                                    Activate
                                  </button>
                                )}
                                {sub.status !== 'cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() => void updateSubscriptionStatus(sub, 'cancelled')}
                                    className="text-red-600 font-semibold hover:underline"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* PAYMENTS & PAYSTACK MONITORING */}
              {tab === 'payments' && (
                <div className="space-y-6">
                  {paystackCaps && (
                    <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                      <h2 className="text-base font-bold text-[#0B2A4A]">
                        Live Paystack Gateway &amp; QAR Verification Status
                      </h2>
                      <p className="text-xs text-slate-700">{paystackCaps.message}</p>
                      <div className="text-xs text-slate-500 flex flex-wrap gap-4 pt-1">
                        <span>Key Configured: {paystackCaps.configured ? 'Yes' : 'No'}</span>
                        <span>Direct QAR: {paystackCaps.supportsQAR ? 'Supported' : 'Unavailable'}</span>
                        <span>
                          International USD: {paystackCaps.internationalUsdEnabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-lg font-bold text-[#0B2A4A]">Subscription Payment Ledger</h2>
                    {payments.length === 0 ? (
                      <p className="text-sm text-slate-500">No payment records yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                              <th className="py-2.5 px-3">Reference</th>
                              <th className="py-2.5 px-3">Customer</th>
                              <th className="py-2.5 px-3">Gateway</th>
                              <th className="py-2.5 px-3 text-right">QAR Rate</th>
                              <th className="py-2.5 px-3 text-right">Charged</th>
                              <th className="py-2.5 px-3">Status</th>
                              <th className="py-2.5 px-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {payments.map((p) => (
                              <tr key={p.id}>
                                <td className="py-3 px-3 font-mono-num font-semibold text-[#0B2A4A]">
                                  {p.reference}
                                </td>
                                <td className="py-3 px-3">{p.customerEmail}</td>
                                <td className="py-3 px-3">{p.gateway.replace(/_/g, ' ')}</td>
                                <td className="py-3 px-3 text-right font-mono-num">
                                  {formatQr(p.displayAmountQar)}
                                </td>
                                <td className="py-3 px-3 text-right font-mono-num">
                                  {p.chargedCurrency} {p.chargedAmount}
                                </td>
                                <td className="py-3 px-3 font-bold uppercase">{p.status}</td>
                                <td className="py-3 px-3 text-right whitespace-nowrap">
                                  {p.status === 'pending' && (
                                    <button
                                      type="button"
                                      onClick={() => void verifyPendingBankPayment(p)}
                                      className="px-3 py-1.5 rounded bg-[#15803D] text-white font-semibold"
                                    >
                                      Verify &amp; Activate
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-base font-bold text-[#0B2A4A] flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#15803D]" />
                      Verified Paystack Webhook Log
                    </h3>
                    {webhookLogs.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        No Paystack webhook deliveries recorded yet. Endpoint:{' '}
                        <code className="font-mono-num">/api/paystack/webhook</code>
                      </p>
                    ) : (
                      <div className="space-y-2 text-xs">
                        {webhookLogs.map((w) => (
                          <div key={w.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between">
                            <span>
                              <strong className="text-[#0B2A4A]">{w.event}</strong> · {w.reference} · {w.customerEmail}
                            </span>
                            <span className="font-mono-num">
                              {w.currency} {w.amount} ({w.receivedAt})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CUSTOMER ENQUIRIES */}
              {tab === 'enquiries' && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="text-lg font-bold text-[#0B2A4A]">Customer Enquiries</h2>
                  {enquiries.length === 0 ? (
                    <p className="text-sm text-slate-500">No enquiries submitted yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {enquiries.map((eq) => (
                        <div key={eq.id} className="border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-bold text-sm text-[#0B2A4A]">{eq.subject}</span>
                              <span className="ml-2 text-slate-500">
                                ({eq.location}) · {eq.name} · {eq.phone} · {eq.email}
                              </span>
                            </div>
                            <span className="font-bold uppercase text-[#15803D]">
                              {eq.status.replace('_', ' ')}
                            </span>
                          </div>
                          {eq.vehicleInfo && (
                            <div className="text-slate-600 font-mono-num">Vehicle: {eq.vehicleInfo}</div>
                          )}
                          <p className="text-slate-700 text-sm">{eq.message}</p>
                          <div className="flex flex-wrap gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => void updateEnquiryStatus(eq, 'in_progress', eq.adminNotes || '')}
                              className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 font-semibold text-[#0B2A4A]"
                            >
                              Mark In Progress
                            </button>
                            <button
                              type="button"
                              onClick={() => void updateEnquiryStatus(eq, 'resolved', eq.adminNotes || '')}
                              className="px-3 py-1.5 rounded bg-[#15803D] text-white font-semibold"
                            >
                              Mark Resolved
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteDocItem('enquiries', eq.id, eq.subject)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-red-600 hover:bg-red-50 font-semibold"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* BUSINESS LOCATIONS, TELEPHONES & PAYMENT SETTINGS */}
              {tab === 'settings' && (
                <form onSubmit={saveSettings} className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                  <h2 className="text-lg font-bold text-[#0B2A4A]">
                    Business Locations, Telephone Numbers &amp; Payment Settings
                  </h2>

                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#15803D]">Homepage Hero Copy</h3>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Hero Headline</label>
                      <input
                        required
                        value={settingsDraft.heroHeadline}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Hero Supporting Text</label>
                      <textarea
                        required
                        rows={2}
                        value={settingsDraft.heroSubtext}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, heroSubtext: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                    <div className="space-y-3">
                      <h3 className="text-sm font-bold text-[#0B2A4A]">Qatar Location</h3>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Label</label>
                        <input
                          value={settingsDraft.qatarLocation.label}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              qatarLocation: { ...settingsDraft.qatarLocation, label: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Telephone</label>
                        <input
                          value={settingsDraft.qatarLocation.phone}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              qatarLocation: { ...settingsDraft.qatarLocation, phone: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">WhatsApp Digits</label>
                        <input
                          value={settingsDraft.qatarLocation.whatsapp}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              qatarLocation: { ...settingsDraft.qatarLocation, whatsapp: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Address</label>
                        <input
                          value={settingsDraft.qatarLocation.address}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              qatarLocation: { ...settingsDraft.qatarLocation, address: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Google Maps URL</label>
                        <input
                          value={settingsDraft.qatarLocation.mapsUrl}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              qatarLocation: { ...settingsDraft.qatarLocation, mapsUrl: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-sm font-bold text-[#0B2A4A]">Nigeria Location (Editable)</h3>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Label</label>
                        <input
                          value={settingsDraft.nigeriaLocation.label}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              nigeriaLocation: { ...settingsDraft.nigeriaLocation, label: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Telephone</label>
                        <input
                          value={settingsDraft.nigeriaLocation.phone}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              nigeriaLocation: { ...settingsDraft.nigeriaLocation, phone: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">WhatsApp Digits</label>
                        <input
                          value={settingsDraft.nigeriaLocation.whatsapp}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              nigeriaLocation: { ...settingsDraft.nigeriaLocation, whatsapp: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Nigeria Workshop Address</label>
                        <input
                          value={settingsDraft.nigeriaLocation.address}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              nigeriaLocation: { ...settingsDraft.nigeriaLocation, address: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Google Business Profile / Maps URL
                        </label>
                        <input
                          value={settingsDraft.nigeriaLocation.googleBusinessProfileUrl || ''}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              nigeriaLocation: {
                                ...settingsDraft.nigeriaLocation,
                                googleBusinessProfileUrl: e.target.value,
                              },
                            })
                          }
                          placeholder="Paste Google Business Profile URL when ready"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <h3 className="text-sm font-bold text-[#15803D]">
                      QAR Fallback Payment &amp; Bank Transfer Configuration
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1">QAR → USD Rate</label>
                        <input
                          type="number"
                          step="0.0001"
                          value={settingsDraft.paymentConfig.qarToUsdRate}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              paymentConfig: {
                                ...settingsDraft.paymentConfig,
                                qarToUsdRate: Number(e.target.value),
                              },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Bank Name</label>
                        <input
                          value={settingsDraft.paymentConfig.bankName}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              paymentConfig: {
                                ...settingsDraft.paymentConfig,
                                bankName: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">IBAN / Account Number</label>
                        <input
                          value={settingsDraft.paymentConfig.bankIbanOrNumber}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              paymentConfig: {
                                ...settingsDraft.paymentConfig,
                                bankIbanOrNumber: e.target.value,
                              },
                            })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono-num"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="px-6 py-3 rounded-lg bg-[#15803D] text-white text-sm font-bold hover:bg-[#16A34A]"
                  >
                    Save All Location &amp; Payment Settings
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

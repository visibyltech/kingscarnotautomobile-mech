import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { formatQr, useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { PaystackCapabilities, ServiceItem } from '../types';

function computeRenewalDateIso(cycle: 'monthly' | 'quarterly'): string {
  const d = new Date();
  d.setMonth(d.getMonth() + (cycle === 'quarterly' ? 3 : 1));
  return d.toISOString().slice(0, 10);
}

export const SubscriptionsPage: React.FC = () => {
  const {
    services,
    siteSettings,
    user,
    authReady,
    signInWithGoogle,
    getBearerHeaders,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const subscriptionPlans = useMemo(
    () => services.filter((s) => s.active && s.billingCadence === 'monthly_quarterly'),
    [services]
  );

  const initialPlanId = searchParams.get('plan') || subscriptionPlans[0]?.id || '';
  const [selectedPlanId, setSelectedPlanId] = useState<string>(initialPlanId);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly'>('monthly');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [country, setCountry] = useState('Qatar');
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('2022');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [preferredLocation, setPreferredLocation] = useState<'qatar' | 'nigeria'>('qatar');

  const [capabilities, setCapabilities] = useState<PaystackCapabilities | null>(null);
  const [paymentMode, setPaymentMode] = useState<
    'paystack_qar' | 'paystack_usd' | 'qatar_bank_transfer'
  >('qatar_bank_transfer');
  const [confirmUsdConversion, setConfirmUsdConversion] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [invoiceSuccess, setInvoiceSuccess] = useState<{
    reference: string;
    planTitle: string;
    amountQar: number;
    billingCycle: 'monthly' | 'quarterly';
    statusText: string;
  } | null>(null);

  const [verifyingCallback, setVerifyingCallback] = useState(false);
  const [callbackBanner, setCallbackBanner] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      if (!customerName && user.displayName) setCustomerName(user.displayName);
      if (!customerEmail && user.email) setCustomerEmail(user.email);
    }
  }, [user, customerName, customerEmail]);

  useEffect(() => {
    if (subscriptionPlans.length > 0 && !subscriptionPlans.some((p) => p.id === selectedPlanId)) {
      setSelectedPlanId(subscriptionPlans[0].id);
    }
  }, [subscriptionPlans, selectedPlanId]);

  useEffect(() => {
    fetch('/api/paystack/capabilities')
      .then((r) => r.json())
      .then((data: PaystackCapabilities) => {
        setCapabilities(data);
        if (data.supportsQAR) {
          setPaymentMode('paystack_qar');
        } else if (
          data.internationalUsdEnabled &&
          siteSettings.paymentConfig.defaultFallbackMode === 'paystack_usd'
        ) {
          setPaymentMode('paystack_usd');
        } else {
          setPaymentMode('qatar_bank_transfer');
        }
      })
      .catch(() => {
        setCapabilities({
          configured: false,
          supportsQAR: false,
          internationalUsdEnabled: false,
          supportedCurrencies: [],
          accountCurrency: null,
          publicKeyConfigured: false,
          message:
            'Paystack status unavailable. Verified QAR Bank Transfer / Workshop Invoice is active.',
        });
      });
  }, [siteSettings.paymentConfig.defaultFallbackMode]);

  // Verify Paystack callback when redirected back with ?verifyRef=... or ?reference=...
  useEffect(() => {
    const ref = searchParams.get('verifyRef') || searchParams.get('reference');
    if (!ref || !authReady || !user) return;

    let cancelled = false;
    const verifyPayment = async () => {
      setVerifyingCallback(true);
      try {
        const headers = await getBearerHeaders();
        const res = await fetch('/api/paystack/verify', {
          method: 'POST',
          headers: { ...headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference: ref }),
        });
        const result = (await res.json()) as {
          verified?: boolean;
          status?: string;
          currency?: string;
          amount?: number;
          paidAt?: string;
          failureReason?: string;
        };

        if (cancelled) return;

        // Locate matching payment doc belonging to current user
        const paySnap = await getDocs(
          query(
            collection(db, 'payments'),
            where('userId', '==', user.uid),
            where('reference', '==', ref),
            limit(1)
          )
        );

        if (!paySnap.empty) {
          const payDoc = paySnap.docs[0];
          const payData = payDoc.data() as {
            subscriptionId: string;
            billingCycle: 'monthly' | 'quarterly';
            planTitle: string;
            displayAmountQar: number;
          };

          if (result.verified) {
            await updateDoc(doc(db, 'payments', payDoc.id), {
              status: 'verified',
              paidAt: result.paidAt || new Date().toISOString(),
              failureReason: '',
              updatedAt: serverTimestamp(),
            });

            await updateDoc(doc(db, 'subscriptions', payData.subscriptionId), {
              status: 'active',
              lastPaymentRef: ref,
              nextRenewalDate: computeRenewalDateIso(payData.billingCycle),
              updatedAt: serverTimestamp(),
            });

            await addDoc(collection(db, 'notifications'), {
              userId: user.uid,
              title: 'Maintenance Subscription Activated',
              message: `Payment verified (${ref}) for ${payData.planTitle} (${formatQr(payData.displayAmountQar)}).`,
              type: 'payment_success',
              read: false,
              createdAt: serverTimestamp(),
            });

            setCallbackBanner({
              ok: true,
              message: `Payment verified (${ref}). Your ${payData.planTitle} subscription is now active.`,
            });
          } else {
            const reason = result.failureReason || 'Payment verification failed at Paystack.';
            await updateDoc(doc(db, 'payments', payDoc.id), {
              status: 'failed',
              failureReason: reason.slice(0, 400),
              updatedAt: serverTimestamp(),
            });

            await updateDoc(doc(db, 'subscriptions', payData.subscriptionId), {
              status: 'past_due',
              lastPaymentRef: ref,
              updatedAt: serverTimestamp(),
            });

            await addDoc(collection(db, 'notifications'), {
              userId: user.uid,
              title: 'Subscription Payment Failed',
              message: `Payment ${ref} failed verification: ${reason}. Please retry in your Customer Portal.`,
              type: 'payment_failed',
              read: false,
              createdAt: serverTimestamp(),
            });

            setCallbackBanner({
              ok: false,
              message: `Payment verification failed (${reason}). You can retry from your Customer Portal.`,
            });
          }
        } else {
          setCallbackBanner({
            ok: Boolean(result.verified),
            message: result.verified
              ? `Paystack verified reference ${ref}.`
              : `Paystack verification did not succeed: ${result.failureReason || 'Unknown error'}`,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setCallbackBanner({
            ok: false,
            message: err instanceof Error ? err.message : 'Unable to verify Paystack payment.',
          });
        }
      } finally {
        if (!cancelled) {
          setVerifyingCallback(false);
          searchParams.delete('verifyRef');
          searchParams.delete('reference');
          searchParams.delete('trxref');
          setSearchParams(searchParams, { replace: true });
        }
      }
    };

    void verifyPayment();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, searchParams, setSearchParams, getBearerHeaders]);

  const selectedPlan: ServiceItem | undefined =
    subscriptionPlans.find((p) => p.id === selectedPlanId) || subscriptionPlans[0];

  const calculatePlanQar = (plan: ServiceItem | undefined, cycle: 'monthly' | 'quarterly'): number => {
    if (!plan) return 0;
    if (cycle === 'monthly') return plan.priceQar;
    const discount = plan.quarterlyDiscountPct ?? 10;
    return Math.round(plan.priceQar * 3 * (1 - discount / 100));
  };

  const totalQar = calculatePlanQar(selectedPlan, billingCycle);
  const usdRate = siteSettings.paymentConfig.qarToUsdRate || 0.2747;
  const totalUsd = Number((totalQar * usdRate).toFixed(2));

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedPlan) return;

    if (!user) {
      setErrorMsg('Please sign in with Google below so your subscription, invoices, and renewal dates are saved to your account.');
      return;
    }

    if (paymentMode === 'paystack_usd' && !confirmUsdConversion) {
      setErrorMsg('Please confirm the explicit QAR-to-USD conversion before proceeding to Paystack.');
      return;
    }

    setSubmitting(true);
    try {
      const paymentCurrency = paymentMode === 'paystack_usd' ? 'USD' : 'QAR';
      const paymentAmount = paymentMode === 'paystack_usd' ? totalUsd : totalQar;
      const renewalDate = computeRenewalDateIso(billingCycle);

      const subDocRef = await addDoc(collection(db, 'subscriptions'), {
        userId: user.uid,
        customerName: customerName.trim().slice(0, 120),
        customerEmail: customerEmail.trim().slice(0, 200),
        customerPhone: customerPhone.trim().slice(0, 40),
        country: country.trim().slice(0, 80),
        vehicleMake: vehicleMake.trim().slice(0, 80),
        vehicleModel: vehicleModel.trim().slice(0, 80),
        vehicleYear: vehicleYear.trim().slice(0, 10),
        registrationNumber: registrationNumber.trim().toUpperCase().slice(0, 40),
        preferredLocation,
        planId: selectedPlan.id,
        planTitle: selectedPlan.title.slice(0, 160),
        billingCycle,
        amountQar: totalQar,
        currency: 'QAR',
        paymentMethod: paymentMode,
        paymentCurrency,
        paymentAmount,
        status: 'pending_payment',
        nextRenewalDate: renewalDate,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (paymentMode === 'qatar_bank_transfer') {
        const ref = `KC-QAR-${Date.now().toString().slice(-8)}`;
        await addDoc(collection(db, 'payments'), {
          userId: user.uid,
          subscriptionId: subDocRef.id,
          reference: ref,
          gateway: 'qatar_bank_transfer',
          displayAmountQar: totalQar,
          chargedCurrency: 'QAR',
          chargedAmount: totalQar,
          status: 'pending',
          customerEmail: customerEmail.trim().slice(0, 200),
          planTitle: selectedPlan.title.slice(0, 160),
          billingCycle,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await updateDoc(doc(db, 'subscriptions', subDocRef.id), {
          lastPaymentRef: ref,
          updatedAt: serverTimestamp(),
        });

        await addDoc(collection(db, 'notifications'), {
          userId: user.uid,
          title: 'QAR Subscription Invoice Created',
          message: `Reference ${ref} created for ${selectedPlan.title} (${formatQr(totalQar)} / ${billingCycle}). Complete transfer or workshop payment for activation.`,
          type: 'info',
          read: false,
          createdAt: serverTimestamp(),
        });

        setInvoiceSuccess({
          reference: ref,
          planTitle: selectedPlan.title,
          amountQar: totalQar,
          billingCycle,
          statusText: 'Pending QAR Bank Transfer / Workshop Verification',
        });
        return;
      }

      // Initialize Paystack (QAR if supported, or explicitly confirmed USD)
      const headers = await getBearerHeaders();
      const initRes = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId: subDocRef.id,
          email: customerEmail.trim(),
          amountQar: totalQar,
          billingCycle,
          planTitle: selectedPlan.title,
          paymentMode,
          qarToUsdRate: usdRate,
          confirmUsdConversion,
          callbackUrl: `${window.location.origin}/subscriptions`,
        }),
      });

      const initData = (await initRes.json()) as {
        error?: string;
        authorizationUrl?: string;
        reference?: string;
        chargedCurrency?: string;
        chargedAmount?: number;
      };

      if (!initRes.ok || !initData.authorizationUrl || !initData.reference) {
        await updateDoc(doc(db, 'subscriptions', subDocRef.id), {
          status: 'past_due',
          updatedAt: serverTimestamp(),
        });
        throw new Error(initData.error || 'Could not initialize Paystack checkout.');
      }

      await addDoc(collection(db, 'payments'), {
        userId: user.uid,
        subscriptionId: subDocRef.id,
        reference: initData.reference,
        gateway: paymentMode,
        displayAmountQar: totalQar,
        chargedCurrency: initData.chargedCurrency || paymentCurrency,
        chargedAmount: initData.chargedAmount || paymentAmount,
        status: 'pending',
        customerEmail: customerEmail.trim().slice(0, 200),
        planTitle: selectedPlan.title.slice(0, 160),
        billingCycle,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'subscriptions', subDocRef.id), {
        lastPaymentRef: initData.reference,
        updatedAt: serverTimestamp(),
      });

      window.location.assign(initData.authorizationUrl);
    } catch (err) {
      if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(err, OperationType.WRITE, 'subscriptions');
      }
      setErrorMsg(err instanceof Error ? err.message : 'Subscription request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        sectionLabel="Scheduled Preventative Vehicle Care (QAR)"
        title="Monthly & Quarterly Maintenance Subscriptions"
        subtitle="Select your maintenance tier, choose monthly or quarterly billing in Qatari Riyal (QR), and connect your Qatar or Nigeria workshop hub."
        breadcrumbCurrent="Maintenance Subscriptions"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 space-y-10">
        {verifyingCallback && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-[#0B2A4A] font-medium">
            Verifying Paystack payment with server...
          </div>
        )}

        {callbackBanner && (
          <div
            className={`p-4 rounded-xl border text-sm flex items-center justify-between gap-4 ${
              callbackBanner.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <span>{callbackBanner.message}</span>
            <Link to="/portal" className="font-semibold underline whitespace-nowrap">
              Open Customer Portal
            </Link>
          </div>
        )}

        {/* Billing Cycle Toggle (Strictly Monthly & Quarterly — no Weekly option) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5">
          <div>
            <h2 className="text-lg font-bold text-[#0B2A4A]">1. Choose Maintenance Plan &amp; Cycle</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              All rates displayed in Qatari Riyal (QAR / QR). Quarterly plans include multi-month savings.
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-md text-xs font-bold transition-colors ${
                billingCycle === 'monthly'
                  ? 'bg-[#0B2A4A] text-white shadow-sm'
                  : 'text-slate-700 hover:text-[#0B2A4A]'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('quarterly')}
              className={`px-4 py-2 rounded-md text-xs font-bold transition-colors ${
                billingCycle === 'quarterly'
                  ? 'bg-[#15803D] text-white shadow-sm'
                  : 'text-slate-700 hover:text-[#0B2A4A]'
              }`}
            >
              Quarterly Billing (Save)
            </button>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {subscriptionPlans.map((plan) => {
            const selected = selectedPlan?.id === plan.id;
            const computed = calculatePlanQar(plan, billingCycle);
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlanId(plan.id)}
                className={`text-left rounded-xl border p-5 flex flex-col justify-between transition-all ${
                  selected
                    ? 'bg-[#0B2A4A] text-white border-[#0B2A4A] shadow-md'
                    : 'bg-white text-slate-900 border-slate-200 hover:border-[#15803D]'
                }`}
              >
                <div>
                  <div
                    className={`text-xs font-semibold mb-1.5 ${
                      selected ? 'text-emerald-400' : 'text-[#15803D]'
                    }`}
                  >
                    {billingCycle === 'monthly' ? 'Monthly Plan' : 'Quarterly Plan (3 Months)'}
                  </div>
                  <h3 className="text-base font-bold leading-snug">{plan.title}</h3>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-2xl font-extrabold font-mono-num">
                      {formatQr(computed)}
                    </span>
                    <span className={`text-xs ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                      / {billingCycle === 'monthly' ? 'mo' : 'qtr'}
                    </span>
                  </div>
                  {plan.isProvisionalDemoPrice && (
                    <div className={`text-[11px] mt-1 ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                      Provisional QAR demo price
                    </div>
                  )}
                  <ul className="mt-4 space-y-1.5 text-xs">
                    {(plan.features || []).slice(0, 3).map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <ShieldCheck
                          className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            selected ? 'text-emerald-400' : 'text-[#15803D]'
                          }`}
                        />
                        <span className={selected ? 'text-slate-200' : 'text-slate-600'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className={`mt-5 pt-3 border-t text-xs font-bold ${
                    selected ? 'border-white/15 text-emerald-400' : 'border-slate-100 text-[#0B2A4A]'
                  }`}
                >
                  {selected ? 'Selected Plan' : 'Select This Plan →'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Enrollment & Payment Form */}
        {invoiceSuccess ? (
          <div className="bg-white border border-emerald-200 rounded-xl p-8 max-w-2xl mx-auto space-y-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-9 h-9 text-[#15803D] shrink-0" />
              <div>
                <h2 className="text-xl font-bold text-[#0B2A4A]">Subscription Invoice Reserved</h2>
                <p className="text-xs text-slate-600">{invoiceSuccess.statusText}</p>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Invoice Reference:</span>
                <span className="font-mono-num font-bold text-[#0B2A4A]">{invoiceSuccess.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Plan &amp; Cycle:</span>
                <span className="font-semibold text-[#0B2A4A]">
                  {invoiceSuccess.planTitle} ({invoiceSuccess.billingCycle})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Amount Due (QAR):</span>
                <span className="font-mono-num font-bold text-[#15803D]">
                  {formatQr(invoiceSuccess.amountQar)}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-xs text-slate-700 space-y-1.5">
              <div className="font-bold text-[#0B2A4A]">QAR Settlement Details:</div>
              <div>Bank: {siteSettings.paymentConfig.bankName}</div>
              <div>Account Name: {siteSettings.paymentConfig.bankAccountName}</div>
              <div className="font-mono-num">IBAN / Account: {siteSettings.paymentConfig.bankIbanOrNumber}</div>
              <p className="pt-1 text-slate-600">{siteSettings.paymentConfig.paymentInstructions}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/portal"
                className="px-5 py-2.5 rounded-lg bg-[#0B2A4A] text-white text-sm font-semibold hover:bg-[#133C68]"
              >
                Manage in Customer Portal
              </Link>
              <button
                type="button"
                onClick={() => setInvoiceSuccess(null)}
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-[#0B2A4A]"
              >
                Enroll Another Vehicle
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <form
              onSubmit={handleSubscribe}
              className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-[#0B2A4A]">
                    2. Customer &amp; Vehicle Details
                  </h2>
                  <p className="text-xs text-slate-600">
                    Required to register your vehicle in Qatar or Nigeria maintenance records.
                  </p>
                </div>
                {!user && (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68] whitespace-nowrap"
                  >
                    Sign In with Google First
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Customer Full Name
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    required
                    type="email"
                    maxLength={200}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    required
                    minLength={5}
                    maxLength={40}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+974 / +234 ..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vehicle Make
                  </label>
                  <input
                    required
                    maxLength={80}
                    value={vehicleMake}
                    onChange={(e) => setVehicleMake(e.target.value)}
                    placeholder="e.g. Mercedes-Benz, BMW"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vehicle Model
                  </label>
                  <input
                    required
                    maxLength={80}
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="e.g. S500, X5, Land Cruiser"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Year</label>
                  <input
                    required
                    minLength={4}
                    maxLength={10}
                    value={vehicleYear}
                    onChange={(e) => setVehicleYear(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registration Number
                  </label>
                  <input
                    required
                    minLength={2}
                    maxLength={40}
                    value={registrationNumber}
                    onChange={(e) => setRegistrationNumber(e.target.value)}
                    placeholder="Plate / Reg No."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm font-mono-num uppercase"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Preferred Servicing Location
                  </label>
                  <select
                    value={preferredLocation}
                    onChange={(e) => setPreferredLocation(e.target.value as 'qatar' | 'nigeria')}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="qatar">
                      Qatar — {siteSettings.qatarLocation.label} ({siteSettings.qatarLocation.phone})
                    </option>
                    <option value="nigeria">
                      Nigeria — {siteSettings.nigeriaLocation.label} ({siteSettings.nigeriaLocation.phone})
                    </option>
                  </select>
                </div>
              </div>

              {/* Payment Method & Paystack QAR Capability Guard */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <h3 className="text-base font-bold text-[#0B2A4A]">3. Payment Configuration</h3>

                {capabilities && !capabilities.supportsQAR && (
                  <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">Paystack QAR Settlement Verification</div>
                      <p className="mt-1 leading-relaxed">{capabilities.message}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  {capabilities?.supportsQAR && (
                    <label className="flex items-start gap-3 p-4 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="paymentMode"
                        checked={paymentMode === 'paystack_qar'}
                        onChange={() => setPaymentMode('paystack_qar')}
                        className="mt-1"
                      />
                      <div>
                        <div className="text-sm font-bold text-[#0B2A4A] flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-[#15803D]" />
                          Pay Direct in QAR via Paystack ({formatQr(totalQar)})
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Verified QAR settlement on connected Paystack business account.
                        </p>
                      </div>
                    </label>
                  )}

                  {capabilities?.internationalUsdEnabled && (
                    <label className="flex items-start gap-3 p-4 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                      <input
                        type="radio"
                        name="paymentMode"
                        checked={paymentMode === 'paystack_usd'}
                        onChange={() => setPaymentMode('paystack_usd')}
                        className="mt-1"
                      />
                      <div className="space-y-2">
                        <div className="text-sm font-bold text-[#0B2A4A] flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-[#15803D]" />
                          Paystack International Card (Explicit USD Equivalent: USD ${totalUsd})
                        </div>
                        <p className="text-xs text-slate-600">
                          Charged transparently in USD (1 QAR = {usdRate} USD) instead of NGN.
                        </p>
                        {paymentMode === 'paystack_usd' && (
                          <label className="flex items-center gap-2 text-xs font-medium text-[#0B2A4A]">
                            <input
                              type="checkbox"
                              checked={confirmUsdConversion}
                              onChange={(e) => setConfirmUsdConversion(e.target.checked)}
                            />
                            I confirm paying USD ${totalUsd} via Paystack for this {formatQr(totalQar)} plan.
                          </label>
                        )}
                      </div>
                    </label>
                  )}

                  <label className="flex items-start gap-3 p-4 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                    <input
                      type="radio"
                      name="paymentMode"
                      checked={paymentMode === 'qatar_bank_transfer'}
                      onChange={() => setPaymentMode('qatar_bank_transfer')}
                      className="mt-1"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#0B2A4A] flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#15803D]" />
                        Verified QAR Bank Transfer / Workshop Invoice ({formatQr(totalQar)})
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Reserve your monthly/quarterly maintenance plan in QAR now and settle via bank transfer or at the Qatar/Nigeria workshop desk. Zero NGN conversion.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !selectedPlan}
                className="w-full py-3.5 rounded-lg bg-[#15803D] text-white text-sm font-bold hover:bg-[#16A34A] transition-colors disabled:opacity-60"
              >
                {submitting
                  ? 'Processing Subscription...'
                  : paymentMode === 'qatar_bank_transfer'
                  ? `Reserve QAR Maintenance Plan (${formatQr(totalQar)})`
                  : `Continue to Paystack (${formatQr(totalQar)})`}
              </button>
            </form>

            {/* Summary Sidebar */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="bg-[#0B2A4A] text-white rounded-xl p-6 space-y-4">
                <div className="text-xs font-semibold text-emerald-400">Subscription Summary</div>
                <div className="text-lg font-bold">{selectedPlan?.title}</div>
                <div className="space-y-2 pt-3 border-t border-white/15 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Billing Cycle</span>
                    <span className="font-semibold capitalize">{billingCycle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Currency</span>
                    <span className="font-mono-num">QAR (QR)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Preferred Hub</span>
                    <span className="capitalize">{preferredLocation}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-white/15 text-base font-bold">
                    <span>Total Plan Rate</span>
                    <span className="font-mono-num text-emerald-400">{formatQr(totalQar)}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Includes renewal tracking, customer payment history, cancellation controls, and email/portal alerts.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

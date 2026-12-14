import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  addDoc,
} from 'firebase/firestore';
import { Bell, Calendar, CreditCard, LogOut, ShieldCheck, XCircle } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { formatQr, useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CustomerNotification,
  EnquiryRecord,
  MaintenanceSubscription,
  SubscriptionPayment,
} from '../types';

export const CustomerPortalPage: React.FC = () => {
  const { authReady, user, isAdmin, signInWithGoogle, signOutUser, getBearerHeaders } = useApp();
  const [loading, setLoading] = useState(false);
  const [subscriptions, setSubscriptions] = useState<MaintenanceSubscription[]>([]);
  const [payments, setPayments] = useState<SubscriptionPayment[]>([]);
  const [notifications, setNotifications] = useState<CustomerNotification[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [actionMsg, setActionMsg] = useState('');

  const loadCustomerData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [subSnap, paySnap, notifSnap, enqSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, 'subscriptions'),
            where('userId', '==', user.uid),
            limit(30)
          )
        ),
        getDocs(
          query(collection(db, 'payments'), where('userId', '==', user.uid), limit(50))
        ),
        getDocs(
          query(
            collection(db, 'notifications'),
            where('userId', '==', user.uid),
            limit(30)
          )
        ),
        getDocs(
          query(
            collection(db, 'enquiries'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc'),
            limit(20)
          )
        ).catch(() =>
          getDocs(
            query(collection(db, 'enquiries'), where('userId', '==', user.uid), limit(20))
          )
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
      setNotifications(
        notifSnap.docs.map((d) => ({
          ...(d.data() as Omit<CustomerNotification, 'id'>),
          id: d.id,
        }))
      );
      setEnquiries(
        enqSnap.docs.map((d) => ({
          ...(d.data() as Omit<EnquiryRecord, 'id'>),
          id: d.id,
        }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'customer_portal');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authReady && user) {
      void loadCustomerData();
    }
  }, [authReady, user, loadCustomerData]);

  const handleCancelSubscription = async (sub: MaintenanceSubscription) => {
    if (!user || sub.status === 'cancelled') return;
    try {
      await updateDoc(doc(db, 'subscriptions', sub.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      await addDoc(collection(db, 'notifications'), {
        userId: user.uid,
        title: 'Subscription Cancelled',
        message: `Your ${sub.planTitle} plan for ${sub.vehicleMake} ${sub.vehicleModel} (${sub.registrationNumber}) has been cancelled.`,
        type: 'subscription_cancelled',
        read: false,
        createdAt: serverTimestamp(),
      });
      setActionMsg(`Subscription for ${sub.registrationNumber} has been cancelled.`);
      await loadCustomerData();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `subscriptions/${sub.id}`);
    }
  };

  const handleRetryPaystack = async (sub: MaintenanceSubscription) => {
    if (!user) return;
    setActionMsg('');
    try {
      const headers = await getBearerHeaders();
      const res = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId: sub.id,
          email: sub.customerEmail,
          amountQar: sub.amountQar,
          billingCycle: sub.billingCycle,
          planTitle: sub.planTitle,
          paymentMode: sub.paymentMethod === 'paystack_qar' ? 'paystack_qar' : 'paystack_usd',
          qarToUsdRate: 0.2747,
          confirmUsdConversion: true,
          callbackUrl: `${window.location.origin}/subscriptions`,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        authorizationUrl?: string;
        reference?: string;
        chargedCurrency?: string;
        chargedAmount?: number;
      };
      if (!res.ok || !data.authorizationUrl || !data.reference) {
        setActionMsg(
          data.error ||
            'Paystack retry is unavailable for this currency. Please contact our workshop desk with your invoice reference.'
        );
        return;
      }

      await addDoc(collection(db, 'payments'), {
        userId: user.uid,
        subscriptionId: sub.id,
        reference: data.reference,
        gateway: sub.paymentMethod,
        displayAmountQar: sub.amountQar,
        chargedCurrency: data.chargedCurrency || sub.paymentCurrency,
        chargedAmount: data.chargedAmount || sub.paymentAmount,
        status: 'pending',
        customerEmail: sub.customerEmail,
        planTitle: sub.planTitle,
        billingCycle: sub.billingCycle,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      window.location.assign(data.authorizationUrl);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Unable to retry payment.');
    }
  };

  const markNotificationRead = async (notifId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notifId), { read: true });
      setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
    } catch {
      // Ignore read toggle error
    }
  };

  return (
    <div>
      <PageHeader
        sectionLabel="Client Account & Maintenance Portal"
        title="Customer Portal"
        subtitle="Manage your monthly and quarterly maintenance subscriptions, view QAR payment history, track renewal dates, and check notifications."
        breadcrumbCurrent="Customer Portal"
      />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
        {!authReady ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
            Checking authentication status...
          </div>
        ) : !user ? (
          <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center space-y-5">
            <ShieldCheck className="w-10 h-10 text-[#15803D] mx-auto" />
            <h2 className="text-xl font-bold text-[#0B2A4A]">Sign In to Access Your Portal</h2>
            <p className="text-sm text-slate-600">
              Authenticate with Google to view your vehicle maintenance subscriptions, payment history, and renewal notifications.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-6 py-3 rounded-lg bg-[#0B2A4A] text-white text-sm font-bold hover:bg-[#133C68]"
            >
              Sign In with Google
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Account Bar */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#15803D] font-semibold">Signed In Customer</div>
                <div className="text-lg font-bold text-[#0B2A4A]">
                  {user.displayName || user.email}
                </div>
                <div className="text-xs text-slate-500">{user.email}</div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/subscriptions"
                  className="px-4 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A]"
                >
                  New Maintenance Plan
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="px-4 py-2 rounded-lg bg-[#0B2A4A] text-white text-xs font-semibold hover:bg-[#133C68]"
                  >
                    Open Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>

            {actionMsg && (
              <div className="p-4 rounded-lg bg-slate-100 border border-slate-300 text-sm text-[#0B2A4A]">
                {actionMsg}
              </div>
            )}

            {/* Subscriptions */}
            <section className="space-y-4">
              <h2 className="font-display text-xl font-bold text-[#0B2A4A] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#15803D]" />
                Maintenance Subscriptions
              </h2>
              {loading ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">
                  Loading subscriptions...
                </div>
              ) : subscriptions.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                  <div className="text-sm text-slate-600">
                    You do not have any vehicle maintenance subscriptions yet.
                  </div>
                  <Link
                    to="/subscriptions"
                    className="inline-block px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
                  >
                    Enroll a Vehicle
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {subscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs mb-2">
                          <span className="font-semibold text-[#15803D] uppercase">
                            {sub.billingCycle} · {sub.preferredLocation}
                          </span>
                          <span
                            className={`font-bold ${
                              sub.status === 'active'
                                ? 'text-emerald-700'
                                : sub.status === 'past_due'
                                ? 'text-red-700'
                                : sub.status === 'cancelled'
                                ? 'text-slate-500'
                                : 'text-amber-700'
                            }`}
                          >
                            {sub.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-[#0B2A4A]">{sub.planTitle}</h3>
                        <div className="text-sm text-slate-700 mt-1">
                          {sub.vehicleYear} {sub.vehicleMake} {sub.vehicleModel} ·{' '}
                          <span className="font-mono-num font-semibold">{sub.registrationNumber}</span>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">
                          <div>
                            Rate:{' '}
                            <span className="font-mono-num font-bold text-[#0B2A4A]">
                              {formatQr(sub.amountQar)}
                            </span>
                          </div>
                          <div>
                            Renewal:{' '}
                            <span className="font-mono-num font-semibold text-[#0B2A4A]">
                              {sub.nextRenewalDate}
                            </span>
                          </div>
                        </div>
                      </div>

                      {sub.status !== 'cancelled' && (
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                          {(sub.status === 'past_due' || sub.status === 'pending_payment') &&
                            sub.paymentMethod !== 'qatar_bank_transfer' && (
                              <button
                                type="button"
                                onClick={() => void handleRetryPaystack(sub)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#16A34A]"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                Retry Payment
                              </button>
                            )}
                          <button
                            type="button"
                            onClick={() => void handleCancelSubscription(sub)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel Subscription
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Payment History & Notifications */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#0B2A4A]">Payment History</h2>
                {payments.length === 0 ? (
                  <p className="text-sm text-slate-500">No payment records yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-3">Reference</th>
                          <th className="py-2 pr-3">Plan</th>
                          <th className="py-2 pr-3 text-right">QAR Rate</th>
                          <th className="py-2 pr-3">Gateway</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments.map((p) => (
                          <tr key={p.id}>
                            <td className="py-2.5 pr-3 font-mono-num text-[#0B2A4A]">{p.reference}</td>
                            <td className="py-2.5 pr-3">{p.planTitle}</td>
                            <td className="py-2.5 pr-3 text-right font-mono-num font-bold">
                              {formatQr(p.displayAmountQar)}
                            </td>
                            <td className="py-2.5 pr-3">{p.gateway.replace(/_/g, ' ')}</td>
                            <td className="py-2.5 font-semibold uppercase">{p.status}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#0B2A4A] flex items-center gap-2">
                  <Bell className="w-4 h-4 text-[#15803D]" />
                  Notifications
                </h2>
                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-500">No notifications yet.</p>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3.5 rounded-lg border text-xs ${
                          n.read ? 'bg-slate-50 border-slate-200' : 'bg-emerald-50/70 border-emerald-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#0B2A4A]">{n.title}</span>
                          {!n.read && (
                            <button
                              type="button"
                              onClick={() => void markNotificationRead(n.id)}
                              className="text-[11px] font-semibold text-[#15803D] hover:underline"
                            >
                              Mark Read
                            </button>
                          )}
                        </div>
                        <p className="text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {enquiries.length > 0 && (
              <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h2 className="text-lg font-bold text-[#0B2A4A]">Your Service Enquiries</h2>
                <div className="divide-y divide-slate-100">
                  {enquiries.map((eq) => (
                    <div key={eq.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                      <div>
                        <div className="font-semibold text-[#0B2A4A]">{eq.subject}</div>
                        <div className="text-xs text-slate-500">{eq.message}</div>
                      </div>
                      <span className="text-xs font-bold uppercase text-[#15803D] shrink-0">
                        {eq.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

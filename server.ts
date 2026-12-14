import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const ADMIN_EMAIL = 'usitakatelvin@gmail.com';
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const DATA_DIR = path.resolve(__dirname, 'data');
const WEBHOOK_LOG_FILE = path.resolve(DATA_DIR, 'paystack-webhooks.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

interface FirebaseAppletConfig {
  apiKey?: string;
  projectId?: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as FirebaseAppletConfig;
    }
  } catch {
    // Fallback if config is unavailable
  }
  return {};
}

const firebaseConfig = loadFirebaseConfig();

interface VerifiedCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseBearer(req: Request): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || !firebaseConfig.apiKey) {
    return null;
  }

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = payload.users?.[0];
    if (!user?.localId || !user.email) return null;
    return {
      uid: user.localId,
      email: user.email,
      emailVerified: Boolean(user.emailVerified),
    };
  } catch {
    return null;
  }
}

function isAdminCaller(caller: VerifiedCaller | null): boolean {
  return Boolean(caller && caller.emailVerified && caller.email.toLowerCase() === ADMIN_EMAIL);
}

interface PaystackWebhookRecord {
  id: string;
  event: string;
  reference: string;
  currency: string;
  amount: number;
  status: string;
  customerEmail: string;
  receivedAt: string;
}

function readWebhookLogs(): PaystackWebhookRecord[] {
  try {
    if (!fs.existsSync(WEBHOOK_LOG_FILE)) return [];
    const raw = fs.readFileSync(WEBHOOK_LOG_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PaystackWebhookRecord[]) : [];
  } catch {
    return [];
  }
}

function appendWebhookLog(entry: PaystackWebhookRecord): void {
  const existing = readWebhookLogs();
  const next = [entry, ...existing].slice(0, 100);
  fs.writeFileSync(WEBHOOK_LOG_FILE, JSON.stringify(next, null, 2), 'utf-8');
}

interface PaystackCapabilities {
  configured: boolean;
  supportsQAR: boolean;
  internationalUsdEnabled: boolean;
  supportedCurrencies: string[];
  accountCurrency: string | null;
  publicKeyConfigured: boolean;
  message: string;
}

async function checkPaystackCapabilities(): Promise<PaystackCapabilities> {
  const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
  const publicKey = (process.env.PAYSTACK_PUBLIC_KEY || '').trim();

  if (!secretKey) {
    return {
      configured: false,
      supportsQAR: false,
      internationalUsdEnabled: false,
      supportedCurrencies: [],
      accountCurrency: null,
      publicKeyConfigured: Boolean(publicKey),
      message:
        'Paystack secret key is not configured yet. QAR direct processing via Paystack is unavailable; customers can reserve subscriptions via Verified QAR Bank Transfer / Workshop Invoice without being charged in NGN.',
    };
  }

  try {
    const balanceRes = await fetch('https://api.paystack.co/balance', {
      headers: { Authorization: `Bearer ${secretKey}` },
    });
    const balanceJson = (await balanceRes.json()) as {
      status?: boolean;
      message?: string;
      data?: Array<{ currency?: string; balance?: number }>;
    };

    if (!balanceRes.ok || !balanceJson.status || !Array.isArray(balanceJson.data)) {
      return {
        configured: true,
        supportsQAR: false,
        internationalUsdEnabled: false,
        supportedCurrencies: [],
        accountCurrency: null,
        publicKeyConfigured: Boolean(publicKey),
        message:
          balanceJson.message ||
          'Unable to confirm QAR settlement on connected Paystack business account. Direct QAR card checkout is blocked to prevent silent NGN charging.',
      };
    }

    const currencies = balanceJson.data
      .map((b) => (b.currency || '').toUpperCase())
      .filter(Boolean);
    const supportsQAR = currencies.includes('QAR');
    const internationalUsdEnabled = currencies.includes('USD');
    const accountCurrency = currencies[0] || null;

    let message = '';
    if (supportsQAR) {
      message = 'Connected Paystack business account supports direct QAR processing and settlement.';
    } else if (internationalUsdEnabled) {
      message =
        'Connected Paystack account does not natively settle QAR (active currencies: ' +
        currencies.join(', ') +
        '). Customers will NOT be silently charged in NGN; explicit USD equivalent checkout or Verified QAR Bank Transfer is available.';
    } else {
      message =
        'Connected Paystack account settles in ' +
        (currencies.join(', ') || 'local African currency') +
        ' and does not support QAR or USD processing. NGN silent charging is blocked; Verified QAR Bank Transfer / Workshop Invoice is active.';
    }

    return {
      configured: true,
      supportsQAR,
      internationalUsdEnabled,
      supportedCurrencies: currencies,
      accountCurrency,
      publicKeyConfigured: Boolean(publicKey),
      message,
    };
  } catch {
    return {
      configured: true,
      supportsQAR: false,
      internationalUsdEnabled: false,
      supportedCurrencies: [],
      accountCurrency: null,
      publicKeyConfigured: Boolean(publicKey),
      message:
        'Could not reach Paystack API to confirm QAR settlement support. Direct QAR checkout is paused; Verified QAR Bank Transfer remains available.',
    };
  }
}

const MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
  'text/plain': '.txt',
};

const TECHNICAL_DOCS: Record<string, { title: string; filename: string; content: string }> = {
  'mb-fbs3-fbs4-key-guide': {
    title: 'KINGCARNOT Technical Bulletin — Mercedes-Benz FBS3 & FBS4 Key / EIS Architecture',
    filename: 'KINGCARNOT-MB-FBS3-FBS4-Technical-Guide.txt',
    content: [
      'KINGCARNOT AUTOMOBILE — TECHNICAL ENGINEERING BULLETIN',
      'Document ID: KC-TB-2026-01 | Division: Mercedes-Benz Security & Immobilizer Systems',
      'Locations: Doha, Qatar (+974 6697 3199) | Nigeria (+234 810 223 6065)',
      '========================================================================',
      '',
      '1. OVERVIEW OF MERCEDES-BENZ DRIVE AUTHORIZATION SYSTEMS (DAS / FBS)',
      '- FBS3 (DAS-3): Supports infrared/RF smart keys, EIS/EZS password calculation, ESL/ELV emulation and motor replacement, and virginization of ECU/TCU/ISM modules.',
      '- FBS4 (DAS-4): Server-authenticated FBS4 architecture (MY 2014+). Requires authorized dealer/workshop diagnostic alignment, genuine replacement order workflows, and certified module coding.',
      '',
      '2. COMMON EIS / ELV FAILURE SYMPTOMS (W204, W207, W212, W164, W221)',
      '- Key turns in ignition but dashboard stays dark or steering remains locked.',
      '- Intermittent starting in hot ambient temperatures (Qatar / Nigeria climate stress).',
      '- Recommended Action: Full bench EIS diagnostic read, ELV motor/NEC inspection, and voltage stability test.',
      '',
      '3. WORKSHOP BOOKING & AUTHORIZATION',
      'Contact our Doha or Nigeria diagnostics desk with VIN and vehicle registration prior to module bench testing.',
    ].join('\n'),
  },
  'xentry-scn-coding-checklist': {
    title: 'KINGCARNOT Diagnostic Protocol — Xentry, Vediamo & SCN Online Coding Checklist',
    filename: 'KINGCARNOT-Xentry-SCN-Coding-Checklist.txt',
    content: [
      'KINGCARNOT AUTOMOBILE — DIAGNOSTIC & CODING PROTOCOL',
      'Document ID: KC-TB-2026-02 | Division: OEM Vehicle Diagnostics & ECU Programming',
      '========================================================================',
      '',
      'PRE-CODING SAFETY REQUIREMENTS:',
      '1. Connect stabilized 13.8V–14.2V workshop battery support unit (minimum 70A continuous).',
      '2. Perform full Quick Test fault snapshot and backup original Variant Coding (.aed / .html).',
      '3. Verify ZGW / Central Gateway communication integrity before flashing ECU, 7G-Tronic / 9G-Tronic TCU, or ISM.',
      '4. For used control units: perform renew/virginize sequence prior to SCN coding and Drive Authorization personalization.',
      '',
      'SUPPORTED PLATFORMS:',
      '- Mercedes-Benz Xentry Diagnostics, DTS Monaco, Vediamo, SD Flash.',
      '- BMW ISTA+ / E-Sys coding & battery/injector registration.',
      '- Toyota/Lexus Techstream & international multi-brand OEM OBD-II telemetry.',
    ].join('\n'),
  },
  'preventative-maintenance-matrix': {
    title: 'KINGCARNOT Preventative Maintenance Schedule (Hot Climate Specification)',
    filename: 'KINGCARNOT-Hot-Climate-Maintenance-Matrix.txt',
    content: [
      'KINGCARNOT AUTOMOBILE — PREVENTATIVE MAINTENANCE SCHEDULE',
      'Optimized for High-Temperature Operating Conditions (Qatar & Nigeria)',
      '========================================================================',
      '',
      'MONTHLY / 5,000 KM CHECKLIST (Covered in Routine Servicing Plan - QR 150 Demo):',
      '- Full synthetic MB 229.5 / 229.52 or BMW LL-01 / LL-04 engine oil & OEM filter replacement.',
      '- Coolant concentration, radiator fan clutch/PWM module, and hose pressure check.',
      '- A/C condenser airflow inspection and cabin microfilter status.',
      '- Battery health CCA test & alternator ripple verification.',
      '',
      'QUARTERLY / 15,000 KM COMPREHENSIVE CHECKLIST (QR 300 Demo):',
      '- Full OBD-II fault memory scan & live fuel trim / misfire analysis.',
      '- Brake rotor runout, pad thickness, and DOT 4 LV brake fluid moisture test.',
      '- Suspension control arms, airmatic struts, and transmission pan seal inspection.',
    ].join('\n'),
  },
  'spare-parts-verification-sheet': {
    title: 'KINGCARNOT Genuine OEM Parts Verification & VIN Matching Guide',
    filename: 'KINGCARNOT-Genuine-Parts-VIN-Guide.txt',
    content: [
      'KINGCARNOT AUTOMOBILE — GENUINE SPARE PARTS VERIFICATION',
      '========================================================================',
      '',
      '1. Always supply full 17-character VIN / Chassis Number before ordering.',
      '2. Cross-check EPC / PartsLink24 supersession numbers for Mercedes-Benz & BMW.',
      '3. Inspect tamper-evident OEM hologram seals on filters, ignition coils, sensors, and control units.',
      '4. Electronic modules (ME9.7, MED17, VGS2/3, EIS, SAM) require matched hardware/software HW/SW numbers.',
    ].join('\n'),
  },
};

async function createServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);

  // Paystack webhook MUST read raw body BEFORE express.json parses it
  app.post(
    '/api/paystack/webhook',
    express.raw({ type: 'application/json' }),
    (req: Request, res: Response) => {
      const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
      const signature = req.headers['x-paystack-signature'];
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from('');

      if (!secretKey) {
        res.status(503).json({ received: false, message: 'Paystack secret key not configured.' });
        return;
      }

      if (typeof signature !== 'string' || !signature) {
        res.status(401).json({ received: false, message: 'Missing Paystack signature.' });
        return;
      }

      const expectedSig = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex');
      const sigBuf = Buffer.from(signature, 'utf8');
      const expBuf = Buffer.from(expectedSig, 'utf8');

      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        res.status(401).json({ received: false, message: 'Invalid webhook signature.' });
        return;
      }

      try {
        const parsed = JSON.parse(rawBody.toString('utf-8')) as {
          event?: string;
          data?: {
            reference?: string;
            currency?: string;
            amount?: number;
            status?: string;
            customer?: { email?: string };
          };
        };

        appendWebhookLog({
          id: crypto.randomUUID(),
          event: parsed.event || 'unknown',
          reference: parsed.data?.reference || 'none',
          currency: (parsed.data?.currency || 'UNKNOWN').toUpperCase(),
          amount: typeof parsed.data?.amount === 'number' ? parsed.data.amount / 100 : 0,
          status: parsed.data?.status || 'unknown',
          customerEmail: parsed.data?.customer?.email || '',
          receivedAt: new Date().toISOString(),
        });

        res.status(200).json({ received: true });
      } catch {
        res.status(400).json({ received: false, message: 'Malformed webhook payload.' });
      }
    }
  );

  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'KINGCARNOT AUTOMOBILE API' });
  });

  app.get('/api/paystack/capabilities', async (_req: Request, res: Response) => {
    const capabilities = await checkPaystackCapabilities();
    res.json(capabilities);
  });

  app.get('/api/paystack/webhooks', async (req: Request, res: Response) => {
    const caller = await verifyFirebaseBearer(req);
    if (!isAdminCaller(caller)) {
      res.status(403).json({ error: 'Administrator authentication required.' });
      return;
    }
    res.json({ events: readWebhookLogs() });
  });

  app.post('/api/paystack/initialize', async (req: Request, res: Response) => {
    const caller = await verifyFirebaseBearer(req);
    if (!caller || !caller.emailVerified) {
      res.status(401).json({ error: 'Verified customer sign-in required.' });
      return;
    }

    const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
    if (!secretKey) {
      res.status(400).json({
        error: 'Paystack secret key is not configured. Use Verified QAR Bank Transfer instead.',
      });
      return;
    }

    const body = req.body as {
      subscriptionId?: string;
      email?: string;
      amountQar?: number;
      billingCycle?: string;
      planTitle?: string;
      paymentMode?: string;
      qarToUsdRate?: number;
      confirmUsdConversion?: boolean;
      callbackUrl?: string;
    };

    const amountQar = Number(body.amountQar);
    if (
      !body.subscriptionId ||
      !body.email ||
      !Number.isFinite(amountQar) ||
      amountQar <= 0 ||
      amountQar > 500000
    ) {
      res.status(400).json({ error: 'Invalid subscription payment parameters.' });
      return;
    }

    if (body.billingCycle !== 'monthly' && body.billingCycle !== 'quarterly') {
      res.status(400).json({ error: 'Only monthly and quarterly billing cycles are supported.' });
      return;
    }

    const capabilities = await checkPaystackCapabilities();
    let chargeCurrency = 'QAR';
    let chargeAmount = amountQar;

    if (body.paymentMode === 'paystack_qar') {
      if (!capabilities.supportsQAR) {
        res.status(400).json({
          error:
            'QAR processing is unavailable on the connected Paystack business account. Silent NGN charging is blocked; choose International USD conversion or Verified QAR Bank Transfer.',
        });
        return;
      }
    } else if (body.paymentMode === 'paystack_usd') {
      if (!capabilities.internationalUsdEnabled) {
        res.status(400).json({
          error:
            'USD international processing is not enabled on the connected Paystack account. Please use Verified QAR Bank Transfer.',
        });
        return;
      }
      if (!body.confirmUsdConversion) {
        res.status(400).json({
          error: 'Explicit customer confirmation of the QAR-to-USD conversion rate is required.',
        });
        return;
      }
      const rate = Number(body.qarToUsdRate || 0.2747);
      if (!Number.isFinite(rate) || rate <= 0.1 || rate >= 1) {
        res.status(400).json({ error: 'Invalid QAR to USD conversion rate.' });
        return;
      }
      chargeCurrency = 'USD';
      chargeAmount = Number((amountQar * rate).toFixed(2));
    } else {
      res.status(400).json({ error: 'Unsupported Paystack payment mode.' });
      return;
    }

    const reference = `KC_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const amountMinorUnits = Math.round(chargeAmount * 100);

    let safeCallback = `${req.protocol}://${req.get('host')}/subscriptions?verifyRef=${reference}`;
    if (body.callbackUrl && /^https?:\/\//i.test(body.callbackUrl)) {
      safeCallback = body.callbackUrl;
    }

    try {
      const initRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: body.email,
          amount: amountMinorUnits,
          currency: chargeCurrency,
          reference,
          callback_url: safeCallback,
          metadata: {
            subscriptionId: body.subscriptionId,
            userId: caller.uid,
            planTitle: body.planTitle || 'Maintenance Subscription',
            billingCycle: body.billingCycle,
            displayAmountQar: amountQar,
            displayCurrency: 'QAR',
          },
        }),
      });

      const initJson = (await initRes.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; access_code?: string; reference?: string };
      };

      if (!initRes.ok || !initJson.status || !initJson.data?.authorization_url) {
        res.status(400).json({
          error: initJson.message || 'Paystack refused transaction initialization.',
        });
        return;
      }

      res.json({
        authorizationUrl: initJson.data.authorization_url,
        reference: initJson.data.reference || reference,
        chargedCurrency: chargeCurrency,
        chargedAmount: chargeAmount,
      });
    } catch {
      res.status(502).json({ error: 'Network error communicating with Paystack.' });
    }
  });

  app.post('/api/paystack/verify', async (req: Request, res: Response) => {
    const caller = await verifyFirebaseBearer(req);
    if (!caller || !caller.emailVerified) {
      res.status(401).json({ error: 'Verified customer sign-in required.' });
      return;
    }

    const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim();
    if (!secretKey) {
      res.status(400).json({ error: 'Paystack secret key is not configured.' });
      return;
    }

    const { reference } = req.body as { reference?: string };
    if (!reference || !/^[a-zA-Z0-9_-]{3,128}$/.test(reference)) {
      res.status(400).json({ error: 'Invalid transaction reference.' });
      return;
    }

    try {
      const verifyRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: { Authorization: `Bearer ${secretKey}` },
        }
      );

      const verifyJson = (await verifyRes.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          status?: string;
          reference?: string;
          amount?: number;
          currency?: string;
          paid_at?: string;
          channel?: string;
          gateway_response?: string;
          metadata?: Record<string, unknown>;
        };
      };

      if (!verifyRes.ok || !verifyJson.status || !verifyJson.data) {
        res.status(400).json({
          verified: false,
          status: 'failed',
          failureReason: verifyJson.message || 'Unable to verify Paystack transaction.',
        });
        return;
      }

      const data = verifyJson.data;
      const currency = (data.currency || '').toUpperCase();

      if (currency !== 'QAR' && currency !== 'USD') {
        res.status(400).json({
          verified: false,
          status: 'failed',
          failureReason: `Rejected unsupported settlement currency (${currency}). Silent NGN conversion is prohibited.`,
        });
        return;
      }

      const isSuccess = data.status === 'success';
      res.json({
        verified: isSuccess,
        status: isSuccess ? 'verified' : 'failed',
        reference: data.reference || reference,
        currency,
        amount: typeof data.amount === 'number' ? data.amount / 100 : 0,
        paidAt: data.paid_at || new Date().toISOString(),
        channel: data.channel || 'card',
        failureReason: isSuccess ? '' : data.gateway_response || `Gateway status: ${data.status}`,
      });
    } catch {
      res.status(502).json({ error: 'Failed to reach Paystack verification endpoint.' });
    }
  });

  // Authorized admin file & image upload endpoint
  app.post('/api/uploads', async (req: Request, res: Response) => {
    const caller = await verifyFirebaseBearer(req);
    if (!isAdminCaller(caller)) {
      res.status(403).json({ error: 'Only verified administrators can upload files.' });
      return;
    }

    const { filename, mimeType, base64Data } = req.body as {
      filename?: string;
      mimeType?: string;
      base64Data?: string;
    };

    if (!filename || !mimeType || !base64Data) {
      res.status(400).json({ error: 'Missing file payload.' });
      return;
    }

    const ext = MIME_EXT[mimeType];
    if (!ext) {
      res.status(400).json({
        error: 'Unsupported file type. Allowed: JPG, PNG, WEBP, PDF, TXT.',
      });
      return;
    }

    const cleanedBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const fileBuffer = Buffer.from(cleanedBase64, 'base64');
    if (!fileBuffer.length || fileBuffer.length > 8 * 1024 * 1024) {
      res.status(400).json({ error: 'File must be between 1 byte and 8 MB.' });
      return;
    }

    const safeStem = filename
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48);
    const storedName = `${safeStem || 'asset'}_${Date.now()}_${crypto.randomBytes(3).toString('hex')}${ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, storedName);

    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target path.' });
      return;
    }

    fs.writeFileSync(targetPath, fileBuffer);
    res.json({
      url: `/uploads/${storedName}`,
      filename: storedName,
      sizeBytes: fileBuffer.length,
      mimeType,
    });
  });

  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const rawName = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9_.-]+$/.test(rawName)) {
      res.status(400).send('Invalid filename');
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).send('File not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // Built-in technical specification downloads
  app.get('/api/resources/doc/:slug', (req: Request, res: Response) => {
    const slug = String(req.params.slug || '');
    const doc = TECHNICAL_DOCS[slug];
    if (!doc) {
      res.status(404).json({ error: 'Technical document not found.' });
      return;
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${doc.filename}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(doc.content);
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KINGCARNOT AUTOMOBILE server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

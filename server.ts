import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Simple sliding-window rate limiter per IP for public inquiry submissions
const inquiryRateLimitMap = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = inquiryRateLimitMap.get(ip) ?? [];
  const recent = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    inquiryRateLimitMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  inquiryRateLimitMap.set(ip, recent);
  return false;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendInquiryNotificationEmail(
  payload: {
    fullName: string;
    email: string;
    projectType: string;
    budgetRange: string;
    description: string;
    preferredDeadline: string;
  },
  originHeader?: string,
): Promise<{ emailSent: boolean; needsActivation: boolean }> {
  const rawNotify = process.env.CONTACT_NOTIFY_EMAIL || 'itzmahinbabu@gmail.com';
  const toEmail = EMAIL_REGEX.test(rawNotify.trim())
    ? rawNotify.trim()
    : 'itzmahinbabu@gmail.com';

  const subject = `New Video Editing Inquiry: ${payload.projectType} — ${payload.fullName}`;
  const textBody = [
    `New Project Inquiry via MAHIN Portfolio`,
    ``,
    `Name: ${payload.fullName}`,
    `Email: ${payload.email}`,
    `Project Type: ${payload.projectType}`,
    `Budget Range: ${payload.budgetRange || 'Not specified'}`,
    `Preferred Deadline: ${payload.preferredDeadline || 'Flexible'}`,
    ``,
    `Project Description:`,
    payload.description,
  ].join('\n');

  // 1. Primary path: configured SMTP (e.g., Gmail App Password)
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const fromEmail = process.env.SMTP_FROM || user || 'noreply@mahin-portfolio.local';

  if (host && user && pass) {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: fromEmail,
      to: toEmail,
      replyTo: payload.email,
      subject,
      text: textBody,
    });

    return { emailSent: true, needsActivation: false };
  }

  // 2. Secondary server-side path: optional Resend API key
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.SMTP_FROM || 'MAHIN Portfolio <onboarding@resend.dev>',
        to: [toEmail],
        reply_to: payload.email,
        subject,
        text: textBody,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      return { emailSent: true, needsActivation: false };
    }
  }

  // 3. Zero-config HTTPS relay fallback via FormSubmit (destination strictly pinned to toEmail)
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (originHeader && /^https?:\/\//i.test(originHeader)) {
      headers.Origin = originHeader;
      headers.Referer = `${originHeader.replace(/\/$/, '')}/`;
    }

    const fsRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(toEmail)}`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name: payload.fullName,
          email: payload.email,
          _replyto: payload.email,
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          'Project Type': payload.projectType,
          'Budget Range': payload.budgetRange || 'Not specified',
          'Preferred Deadline': payload.preferredDeadline || 'Flexible',
          Message: payload.description,
        }),
        signal: AbortSignal.timeout(6000),
      },
    );

    const data = (await fsRes.json().catch(() => ({}))) as {
      success?: boolean | string;
      message?: string;
    };

    if (fsRes.ok && (data.success === true || data.success === 'true')) {
      return { emailSent: true, needsActivation: false };
    }
    if (typeof data.message === 'string' && /activat/i.test(data.message)) {
      return { emailSent: false, needsActivation: true };
    }
  } catch (relayErr) {
    console.warn('FormSubmit relay attempt failed:', relayErr);
  }

  return { emailSent: false, needsActivation: false };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/inquiries', async (req, res) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
      if (isRateLimited(clientIp)) {
        res.status(429).json({
          ok: false,
          error: 'Too many requests. Please wait a few minutes before submitting again.',
        });
        return;
      }

      const body = req.body as Record<string, unknown>;
      // Honeypot bot trap
      if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
        res.status(400).json({ ok: false, error: 'Invalid submission.' });
        return;
      }

      const fullName = sanitizeText(body.fullName, 120);
      const email = sanitizeText(body.email, 160);
      const projectType = sanitizeText(body.projectType, 80);
      const budgetRange = sanitizeText(body.budgetRange, 80);
      const description = sanitizeText(body.description, 3000);
      const preferredDeadline = sanitizeText(body.preferredDeadline, 60);

      if (fullName.length < 2) {
        res.status(400).json({ ok: false, error: 'Please enter your full name.' });
        return;
      }
      if (!EMAIL_REGEX.test(email)) {
        res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
        return;
      }
      if (projectType.length < 2) {
        res.status(400).json({ ok: false, error: 'Please select a project type.' });
        return;
      }
      if (description.length < 10) {
        res.status(400).json({
          ok: false,
          error: 'Please share at least 10 characters describing your project.',
        });
        return;
      }

      const originHeader =
        process.env.APP_URL ||
        (typeof req.headers.origin === 'string'
          ? req.headers.origin
          : `${req.protocol}://${req.get('host')}`);

      let emailSent = false;
      let needsActivation = false;
      try {
        const result = await sendInquiryNotificationEmail(
          {
            fullName,
            email,
            projectType,
            budgetRange,
            description,
            preferredDeadline,
          },
          originHeader,
        );
        emailSent = result.emailSent;
        needsActivation = result.needsActivation;
      } catch (mailError) {
        console.error('Inquiry email notification error:', mailError);
      }

      res.json({
        ok: true,
        emailSent,
        needsActivation,
        sanitized: {
          fullName,
          email,
          projectType,
          budgetRange,
          description,
          preferredDeadline,
        },
      });
    } catch (err) {
      console.error('Error processing inquiry:', err);
      res.status(500).json({ ok: false, error: 'Unable to process inquiry right now.' });
    }
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        `Sitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml`,
      ].join('\n'),
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(
      /\/$/,
      '',
    );
    const today = new Date().toISOString().split('T')[0];
    res.type('application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

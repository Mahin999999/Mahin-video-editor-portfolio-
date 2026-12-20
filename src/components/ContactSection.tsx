import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Instagram,
  Mail,
  MessageCircle,
  Send,
  Youtube,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { submitInquiryToFirestore } from '../lib/firestoreData';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  EMAIL_REGEX,
} from '../lib/validation';
import type { SiteSettings } from '../types/portfolio';

interface ContactSectionProps {
  settings: SiteSettings;
}

export function ContactSection({ settings }: ContactSectionProps) {
  const { t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [preferredDeadline, setPreferredDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // Honeypot trap

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [deliveryState, setDeliveryState] = useState<
    'idle' | 'sent' | 'needs_activation' | 'saved_only'
  >('idle');
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [lastBrief, setLastBrief] = useState<{
    fullName: string;
    email: string;
    projectType: string;
    budgetRange: string;
    preferredDeadline: string;
    description: string;
  } | null>(null);

  const notifyEmail = EMAIL_REGEX.test(settings.contactEmail.trim())
    ? settings.contactEmail.trim()
    : 'itzmahinbabu@gmail.com';

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    lastBrief
      ? `Hi Mahin, I'm ${lastBrief.fullName} (${lastBrief.email}). Project: ${lastBrief.projectType}. ${lastBrief.description}`
      : 'Hi Mahin, I want to discuss a video editing project.',
  );
  const formattedBriefText = lastBrief
    ? [
        `Name: ${lastBrief.fullName}`,
        `Email: ${lastBrief.email}`,
        `Project Type: ${lastBrief.projectType}`,
        `Budget Range: ${lastBrief.budgetRange || 'Not specified'}`,
        `Preferred Deadline: ${lastBrief.preferredDeadline || 'Flexible'}`,
        ``,
        `Project Description:`,
        lastBrief.description,
      ].join('\n')
    : '';

  const mailtoHref = lastBrief
    ? buildMailtoUrl(
        notifyEmail,
        `New Video Editing Inquiry: ${lastBrief.projectType} — ${lastBrief.fullName}`,
        formattedBriefText,
      )
    : buildMailtoUrl(notifyEmail);

  const handleCopyBrief = async () => {
    if (!formattedBriefText) return;
    try {
      await navigator.clipboard.writeText(formattedBriefText);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2500);
    } catch {
      // Clipboard API unavailable
    }
  };

  const sendViaFormSubmitBrowser = async (brief: {
    fullName: string;
    email: string;
    projectType: string;
    budgetRange: string;
    preferredDeadline: string;
    description: string;
  }): Promise<{ emailSent: boolean; needsActivation: boolean }> => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(notifyEmail)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          signal: controller.signal,
          body: JSON.stringify({
            name: brief.fullName,
            email: brief.email,
            _replyto: brief.email,
            _subject: `New Video Editing Inquiry: ${brief.projectType} — ${brief.fullName}`,
            _template: 'table',
            _captcha: 'false',
            'Project Type': brief.projectType,
            'Budget Range': brief.budgetRange || 'Not specified',
            'Preferred Deadline': brief.preferredDeadline || 'Flexible',
            Message: brief.description,
          }),
        },
      );
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean | string;
        message?: string;
      };
      if (res.ok && (data.success === true || data.success === 'true')) {
        return { emailSent: true, needsActivation: false };
      }
      if (typeof data.message === 'string' && /activat/i.test(data.message)) {
        return { emailSent: false, needsActivation: true };
      }
    } catch {
      // Ignore network/abort errors; handled by caller
    } finally {
      window.clearTimeout(timeoutId);
    }
    return { emailSent: false, needsActivation: false };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitFailed(false);
    setDeliveryState('idle');

    const draft = {
      fullName: fullName.trim(),
      email: email.trim(),
      projectType: projectType.trim(),
      budgetRange: budgetRange.trim(),
      preferredDeadline: preferredDeadline.trim(),
      description: description.trim(),
    };

    if (draft.fullName.length < 2) {
      setErrorMsg(t.contact.form.validationName);
      return;
    }
    if (!EMAIL_REGEX.test(draft.email)) {
      setErrorMsg(t.contact.form.validationEmail);
      return;
    }
    if (!draft.projectType) {
      setErrorMsg(t.contact.form.validationType);
      return;
    }
    if (draft.description.length < 10) {
      setErrorMsg(t.contact.form.validationDescription);
      return;
    }

    setLastBrief(draft);
    setCopiedBrief(false);
    setSubmitting(true);
    try {
      let emailSent = false;
      let needsActivation = false;
      let serverHandled = false;
      let savedToFirestore = false;

      // 1. Optional Express backend endpoint (SMTP / Resend / Web3Forms / Formspree / FormSubmit)
      try {
        const apiRes = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...draft,
            companyWebsite,
          }),
        });

        const contentType = apiRes.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const apiJson = (await apiRes.json()) as {
            ok?: boolean;
            serverHandled?: boolean;
            emailSent?: boolean;
            needsActivation?: boolean;
            error?: string;
          };
          if (!apiRes.ok || !apiJson.ok) {
            throw new Error(apiJson.error || 'Could not validate inquiry.');
          }
          serverHandled = Boolean(apiJson.serverHandled);
          emailSent = Boolean(apiJson.emailSent);
          needsActivation = Boolean(apiJson.needsActivation);
        }
      } catch (apiErr) {
        if (
          apiErr instanceof Error &&
          apiErr.message &&
          !apiErr.message.includes('Failed to fetch') &&
          !apiErr.message.includes('JSON')
        ) {
          throw apiErr;
        }
      }

      // 2. Save inquiry in Firestore studio dashboard
      try {
        await submitInquiryToFirestore(draft);
        savedToFirestore = true;
      } catch (firestoreErr) {
        console.warn('Firestore inquiry save error:', firestoreErr);
      }

      // 3. Static-host browser relay fallback ONLY when no Express backend handled email delivery
      if (!serverHandled && !emailSent && !needsActivation) {
        const browserRelay = await sendViaFormSubmitBrowser(draft);
        emailSent = browserRelay.emailSent;
        needsActivation = browserRelay.needsActivation;
      }

      if (!emailSent && !needsActivation && !savedToFirestore) {
        throw new Error(
          'Could not send your message right now. Please contact me directly via email or WhatsApp below.',
        );
      }

      if (emailSent) {
        setDeliveryState('sent');
      } else if (needsActivation) {
        setDeliveryState('needs_activation');
      } else {
        setDeliveryState('saved_only');
      }

      setFullName('');
      setEmail('');
      setProjectType('');
      setBudgetRange('');
      setPreferredDeadline('');
      setDescription('');
    } catch (err) {
      setSubmitFailed(true);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not send your message right now. Please contact me directly via email or WhatsApp below.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left Conversion Column */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8 min-w-0">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#D4FF58] mb-2">
              {t.contact.kicker}
            </p>
            <h2
              style={{ textWrap: 'balance' }}
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.1]"
            >
              {t.contact.headline}
            </h2>
            <p className="mt-4 text-base text-[#C9C5D8] leading-relaxed">
              {t.contact.subtext}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-12 px-4 sm:px-5 py-2.5 rounded-xl bg-[#D4FF58] text-[#171525] font-bold text-sm flex flex-wrap items-center justify-between gap-x-3 gap-y-1 hover:brightness-95 transition"
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>{t.contact.whatsappBtn}</span>
              </span>
              <span className="text-[11px] sm:text-xs font-mono opacity-80 shrink-0">
                {settings.whatsappNumber}
              </span>
            </a>

            <a
              href={mailtoHref}
              className="min-h-12 px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-sm flex flex-wrap items-center justify-between gap-x-3 gap-y-1 hover:border-[#9D70FF] transition"
            >
              <span className="inline-flex items-center gap-2.5 shrink-0">
                <Mail className="w-5 h-5 text-[#9D70FF]" />
                <span>{t.contact.emailBtn}</span>
              </span>
              <span className="text-[11px] sm:text-xs text-[#A49FB8] break-all sm:truncate min-w-0">
                {settings.contactEmail}
              </span>
            </a>

            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-12 px-4 sm:px-5 py-2.5 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-sm flex flex-wrap items-center justify-between gap-x-3 gap-y-1 hover:border-[#38BDF8] transition"
              >
                <span className="inline-flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5 text-[#38BDF8] shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                  </svg>
                  <span>{t.contact.facebookBtn}</span>
                </span>
                <span className="text-[11px] sm:text-xs text-[#A49FB8]">Facebook</span>
              </a>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {settings.youtubeUrl && (
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-4 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-between gap-2 hover:border-[#FF704D] transition"
                >
                  <span className="inline-flex items-center gap-2">
                    <Youtube className="w-4 h-4 text-[#FF704D]" />
                    <span>YouTube</span>
                  </span>
                  <span className="text-xs text-[#A49FB8]">Channel</span>
                </a>
              )}

              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-4 rounded-xl bg-[#1E1B30] border border-white/15 text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-between gap-2 hover:border-[#9D70FF] transition"
                >
                  <span className="inline-flex items-center gap-2">
                    <Instagram className="w-4 h-4 text-[#9D70FF]" />
                    <span>Instagram</span>
                  </span>
                  <span className="text-xs text-[#A49FB8]">Profile</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Inquiry Form */}
        <div className="lg:col-span-7 min-w-0">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl bg-[#1E1B30] border border-white/10 p-5 sm:p-8 space-y-5"
          >
            {/* Hidden honeypot field for spam bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="companyWebsite">Company Website</label>
              <input
                id="companyWebsite"
                name="companyWebsite"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={companyWebsite}
                onChange={(e) => setCompanyWebsite(e.target.value)}
              />
            </div>

            {deliveryState === 'sent' && (
              <div
                role="status"
                className="rounded-xl bg-[#D4FF58]/10 border border-[#D4FF58]/40 p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-[#D4FF58] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#D4FF58]">
                    {t.contact.form.successTitle}
                  </p>
                  <p className="text-xs text-[#E5E2F0] mt-1">
                    {t.contact.form.successBody}
                  </p>
                </div>
              </div>
            )}

            {(deliveryState === 'needs_activation' || deliveryState === 'saved_only') && (
              <div
                role="status"
                className="rounded-xl bg-[#9D70FF]/15 border border-[#9D70FF]/45 p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#D4FF58] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-white">
                      {deliveryState === 'needs_activation'
                        ? t.contact.form.activationTitle
                        : t.contact.form.savedFallbackTitle}
                    </p>
                    <p className="text-xs text-[#E5E2F0] mt-1 leading-relaxed">
                      {deliveryState === 'needs_activation'
                        ? t.contact.form.activationBody
                        : t.contact.form.savedFallbackBody}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 sm:pl-8">
                  <a
                    href={mailtoHref}
                    className="h-9 px-4 rounded-lg bg-[#171525] border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 hover:border-[#9D70FF] transition"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#9D70FF]" />
                    <span>{t.contact.form.openEmailApp}</span>
                  </a>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-4 rounded-lg bg-[#D4FF58] text-[#171525] text-xs font-bold inline-flex items-center gap-2 hover:brightness-95 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{t.contact.whatsappBtn}</span>
                  </a>
                  {formattedBriefText && (
                    <button
                      type="button"
                      onClick={() => void handleCopyBrief()}
                      className="h-9 px-3.5 rounded-lg bg-white/5 border border-white/15 text-[#E5E2F0] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-white/35 transition cursor-pointer"
                    >
                      {copiedBrief ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#D4FF58]" />
                          <span>{t.contact.form.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#9D70FF]" />
                          <span>{t.contact.form.copyMessage}</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-[#FF704D]/15 border border-[#FF704D]/50 p-4 text-sm text-[#FFD2C6] space-y-3"
              >
                <p>{errorMsg}</p>
                {submitFailed && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={mailtoHref}
                      className="h-9 px-4 rounded-lg bg-[#171525] border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-2 hover:border-[#9D70FF] transition"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#9D70FF]" />
                      <span>{t.contact.emailBtn}</span>
                    </a>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 px-4 rounded-lg bg-[#D4FF58] text-[#171525] text-xs font-bold inline-flex items-center gap-2 hover:brightness-95 transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{t.contact.whatsappBtn}</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="inquiry-name"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.fullName} *
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.contact.form.fullNamePlaceholder}
                  className="w-full h-11 px-4 rounded-lg bg-[#141221] border border-white/15 text-sm text-white placeholder:text-[#787290] focus:outline-none focus:border-[#D4FF58]"
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-email"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.email} *
                </label>
                <input
                  id="inquiry-email"
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.contact.form.emailPlaceholder}
                  className="w-full h-11 px-4 rounded-lg bg-[#141221] border border-white/15 text-sm text-white placeholder:text-[#787290] focus:outline-none focus:border-[#D4FF58]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label
                  htmlFor="inquiry-type"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.projectType} *
                </label>
                <select
                  id="inquiry-type"
                  required
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-[#141221] border border-white/15 text-sm text-white focus:outline-none focus:border-[#D4FF58]"
                >
                  <option value="">{t.contact.form.selectProjectType}</option>
                  <option value={t.contact.projectTypes.youtube}>
                    {t.contact.projectTypes.youtube}
                  </option>
                  <option value={t.contact.projectTypes.reels}>
                    {t.contact.projectTypes.reels}
                  </option>
                  <option value={t.contact.projectTypes.cinematic}>
                    {t.contact.projectTypes.cinematic}
                  </option>
                  <option value={t.contact.projectTypes.motion}>
                    {t.contact.projectTypes.motion}
                  </option>
                  <option value={t.contact.projectTypes.commercial}>
                    {t.contact.projectTypes.commercial}
                  </option>
                  <option value={t.contact.projectTypes.other}>
                    {t.contact.projectTypes.other}
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="inquiry-budget"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.budgetRange}
                </label>
                <input
                  id="inquiry-budget"
                  type="text"
                  maxLength={80}
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  placeholder={t.contact.form.budgetPlaceholder}
                  className="w-full h-11 px-4 rounded-lg bg-[#141221] border border-white/15 text-sm text-white placeholder:text-[#787290] focus:outline-none focus:border-[#D4FF58]"
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-deadline"
                  className="block text-xs font-semibold text-[#C9C5D8] mb-2"
                >
                  {t.contact.form.preferredDeadline}
                </label>
                <input
                  id="inquiry-deadline"
                  type="text"
                  maxLength={60}
                  value={preferredDeadline}
                  onChange={(e) => setPreferredDeadline(e.target.value)}
                  placeholder={t.contact.form.deadlinePlaceholder}
                  className="w-full h-11 px-4 rounded-lg bg-[#141221] border border-white/15 text-sm text-white placeholder:text-[#787290] focus:outline-none focus:border-[#D4FF58]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inquiry-description"
                className="block text-xs font-semibold text-[#C9C5D8] mb-2"
              >
                {t.contact.form.description} *
              </label>
              <textarea
                id="inquiry-description"
                required
                rows={4}
                maxLength={3000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.contact.form.descriptionPlaceholder}
                className="w-full p-4 rounded-lg bg-[#141221] border border-white/15 text-sm text-white placeholder:text-[#787290] focus:outline-none focus:border-[#D4FF58] resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto h-12 px-7 rounded-lg bg-[#D4FF58] text-[#171525] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-95 disabled:opacity-60 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting ? t.contact.form.sending : t.contact.form.submit}
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

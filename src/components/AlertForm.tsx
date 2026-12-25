import { Mail } from 'lucide-react';
import { alerts } from '../config';
import { lang } from '../i18n';
import { tx } from '../i18n/extra';

/** Sign-up form for email alerts. Plain HTML form (no JavaScript); the Worker handles POST /api/alerts/subscribe. */
export function AlertForm({ topic, title }: { topic: string; title: string }) {
  if (!alerts.enabled) return null;
  const a = tx().alerts;
  return (
    <form method="post" action="/api/alerts/subscribe" className="mt-10 border-2 border-line bg-tar2 p-4 sm:p-5">
      <p className="flex items-center gap-2 font-cond text-2xl font-black uppercase italic leading-tight">
        <Mail className="h-5 w-5 shrink-0 text-flag" aria-hidden />
        {title}
      </p>
      <p className="mt-2 text-sm text-muted">
        {a.body}{' '}
        <a href="/privacy" className="tap underline underline-offset-4 hover:text-paint">
          {a.privacy}
        </a>
      </p>
      <input type="hidden" name="topic" value={topic} />
      <input type="hidden" name="lang" value={lang()} />
      {/* Honeypot: people never see or fill this field. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">{a.emailLabel}</span>
          <input
            type="email"
            name="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder={a.emailLabel}
            className="w-full border-2 border-edge bg-tar px-3 py-2.5 text-base text-paint placeholder:text-muted focus:border-flag focus:outline-none"
          />
        </label>
        <button type="submit" className="bg-flag px-4 py-3 font-semibold text-tar hover:opacity-90">
          {a.button}
        </button>
      </div>
    </form>
  );
}

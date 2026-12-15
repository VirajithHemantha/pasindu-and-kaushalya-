import React, { useState } from 'react';
import { Toaster, toast } from 'sonner';
import { Link2, Copy, MessageSquareHeart, Heart } from 'lucide-react';
import {
  PREFIXES,
  type Prefix,
  COUPLE_NAMES,
  buildDisplayName,
  buildGuestSlug,
  buildInvitationMessage,
} from '../config/wedding';

const getBaseUrl = () => {
  const configured = import.meta.env.VITE_SITE_URL as string | undefined;
  return (configured || window.location.origin).replace(/\/+$/, '');
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for older browsers / non-secure contexts
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
}

export const AdminPage: React.FC = () => {
  const [prefix, setPrefix] = useState<Prefix>('Mr.');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<{ displayName: string; link: string; message: string } | null>(null);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = buildDisplayName(prefix, guestName);
    if (!displayName) {
      toast.error('Please enter a guest name.');
      return;
    }
    const link = `${getBaseUrl()}/${buildGuestSlug(prefix, guestName)}`;
    setGenerated({ displayName, link, message: buildInvitationMessage(displayName, link) });
  };

  const copyLink = async () => {
    if (!generated) return;
    await copyText(generated.link);
    toast.success('Link copied!');
  };

  const copyMessage = async () => {
    if (!generated) return;
    await copyText(generated.message);
    toast.success('Message copied!');
  };

  const inputClass =
    'w-full bg-white px-5 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-brand-gold/40 focus:border-brand-gold outline-none text-brand-mocha';
  const btnBase =
    'flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs uppercase tracking-[0.15em] font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="min-h-screen bg-brand-champagne font-sans text-brand-mocha py-10 px-4">
      <Toaster position="top-center" />
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Heart className="w-6 h-6 mx-auto mb-3 text-brand-gold fill-brand-gold/20" />
          <h1 className="font-display text-4xl sm:text-5xl">{COUPLE_NAMES}</h1>
          <p className="text-[11px] uppercase tracking-[0.3em] text-brand-sand mt-2">Invitation Link Generator</p>
        </div>

        <form onSubmit={handleGenerate} className="bg-white/80 rounded-2xl border border-brand-gold/30 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="grid sm:grid-cols-[180px_1fr] gap-4">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">Select Prefix</label>
              <select className={inputClass} value={prefix} onChange={(e) => setPrefix(e.target.value as Prefix)}>
                {PREFIXES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">Guest Name</label>
              <input
                className={inputClass}
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="submit" className={`${btnBase} bg-brand-mocha text-brand-champagne hover:bg-brand-mocha/90`}>
              <Link2 className="w-4 h-4" /> Generate Link
            </button>
            <button type="button" onClick={copyLink} disabled={!generated} className={`${btnBase} border border-brand-gold/50 hover:bg-brand-gold/10`}>
              <Copy className="w-4 h-4" /> Copy Link Only
            </button>
            <button type="button" onClick={copyMessage} disabled={!generated} className={`${btnBase} border border-brand-gold/50 hover:bg-brand-gold/10`}>
              <MessageSquareHeart className="w-4 h-4" /> Copy Full Message
            </button>
          </div>
        </form>

        {generated && (
          <div className="mt-6 space-y-4">
            <div className="bg-white/80 rounded-2xl border border-brand-gold/30 p-6">
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">Generated Link</p>
              <a href={generated.link} target="_blank" rel="noopener noreferrer" className="break-all text-brand-mocha underline decoration-brand-gold/50 underline-offset-4">
                {generated.link}
              </a>
            </div>
            <div className="bg-white/80 rounded-2xl border border-brand-gold/30 p-6">
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-brand-sand mb-2">Message Preview</p>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-brand-mocha/90">{generated.message}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

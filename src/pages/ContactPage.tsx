import { useState, type FormEvent } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Mail,
  AlertCircle,
  User,
  MessageSquare,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { createDemande } from '../api/client';
import type { ParametresSite } from '../types';
import {
  buildTelHref,
  buildWhatsAppUrl,
  validatePhoneNumber,
} from '../utils/format';
import SeoHead from '../components/SeoHead';
import WhatsAppIcon from '../components/WhatsAppIcon';

interface ContactPageProps {
  parametres: ParametresSite;
}

export default function ContactPage({ parametres }: ContactPageProps) {
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const waHref = buildWhatsAppUrl(
    parametres.whatsapp,
    `Bonjour ${parametres.nom_entreprise}, j'ai une question concernant une location de véhicule à Dakar.`
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (nom.trim().length < 2) {
      setError('Veuillez indiquer votre nom.');
      return;
    }

    const phoneCheck = validatePhoneNumber(telephone);
    if (!phoneCheck.valid) {
      setError(phoneCheck.error || 'Numéro de téléphone invalide.');
      return;
    }

    if (message.trim().length < 5) {
      setError('Veuillez saisir votre message.');
      return;
    }

    setSubmitting(true);
    try {
      await createDemande({
        vehicule: null,
        nom: nom.trim(),
        telephone: phoneCheck.normalized || telephone.trim(),
        message: message.trim(),
      });
      setSent(true);
      setNom('');
      setTelephone('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Impossible d’envoyer votre message pour le moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <SeoHead
        title={`Contact — ${parametres.nom_entreprise}`}
        description={`Contactez ${parametres.nom_entreprise} à Dakar : adresse, horaires, téléphone, WhatsApp et plan d'accès.`}
      />

      {/* En-tête de page */}
      <header className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
                Agence · Dakar, Sénégal
              </p>
            </div>
            <h1 className="mt-2.5 font-times text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Contact &amp; Accès à l’agence
            </h1>
            <p className="mt-3 text-[15px] leading-[1.7] text-slate-600">
              Appelez-nous, écrivez sur WhatsApp ou laissez-nous un message : le gérant vous
              rappelle dans les meilleurs délais.
            </p>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4 lg:w-64">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Disponibilité 7j/7
            </p>
            <a
              href={buildTelHref(parametres.telephone)}
              className="mt-1 block font-times text-2xl font-bold text-[var(--color-accent)] hover:underline tabular-nums"
            >
              {parametres.telephone}
            </a>
            <p className="mt-1 text-xs text-slate-600">Accueil téléphonique &amp; WhatsApp</p>
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Coordonnées + Carte */}
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="font-times text-xl font-bold text-[#0F172A]">
                Coordonnées directes
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Retrouvez l’agence à Dakar ou joignez directement le gérant.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 sm:col-span-2">
                <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[var(--color-accent)]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Adresse
                  </p>
                  <p className="mt-0.5 text-sm font-semibold leading-relaxed text-[#0F172A]">
                    {parametres.adresse}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5 sm:col-span-2">
                <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[var(--color-accent)]">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Horaires d’ouverture
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#0F172A] tabular-nums">
                    {parametres.horaires}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
                <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[var(--color-accent)]">
                  <Phone className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Téléphone
                  </p>
                  <a
                    href={buildTelHref(parametres.telephone)}
                    className="mt-0.5 block font-times text-[15px] font-bold text-[var(--color-accent)] hover:underline tabular-nums"
                  >
                    {parametres.telephone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
                <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[var(--color-accent)]">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    E-mail
                  </p>
                  <a
                    href={`mailto:${parametres.email}`}
                    className="mt-0.5 block text-xs font-semibold text-[#0F172A] hover:text-[var(--color-accent)] hover:underline break-all"
                  >
                    {parametres.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#16A34A] px-5 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#16A34A] hover:to-[#15803D]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Contacter sur WhatsApp</span>
              </a>
              <a
                href={buildTelHref(parametres.telephone)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-slate-50"
              >
                <Phone className="h-4 w-4 text-[var(--color-accent)]" />
                <span>Appeler</span>
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <h3 className="font-times text-base font-bold text-[#0F172A]">
                Plan d’accès à l’agence
              </h3>
              <span className="text-xs font-medium text-slate-500">Patte d’Oie · Keur Yoff</span>
            </div>
            <iframe
              title="Localisation Am business Automobile Dakar"
              src="https://maps.google.com/maps?q=Patte%20d%27Oie,%20Keur%20Yoff,%20Dakar,%20Senegal&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="h-72 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Formulaire simple de message */}
        <div className="min-w-0 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="font-times text-xl font-bold text-[#0F172A]">
                Envoyer un message
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Indiquez votre besoin (transfert AIBD, location longue durée, devis entreprise...).
              </p>
            </div>

            {sent ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Message transmis</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
                  Merci pour votre message. Le gérant vous recontactera par téléphone ou WhatsApp
                  très prochainement.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-3 inline-flex h-8 items-center rounded-lg border border-emerald-300 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/60"
                >
                  Envoyer un autre message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"
                noValidate
              >
                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact-nom"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Nom complet <span className="text-[var(--color-accent)]">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="contact-nom"
                      type="text"
                      required
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      placeholder="Votre nom complet"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 shadow-2xs transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-tel"
                    className="block text-xs font-semibold text-[#0F172A]"
                  >
                    Téléphone / WhatsApp <span className="text-[var(--color-accent)]">*</span>
                  </label>
                  <div className="relative mt-1.5">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="contact-tel"
                      type="tel"
                      required
                      value={telephone}
                      onChange={(e) => setTelephone(e.target.value)}
                      placeholder="Ex. +221 77 123 45 67"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 shadow-2xs tabular-nums transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-msg"
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                    <span>Message *</span>
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Précisez la catégorie souhaitée, vos dates ou vos questions..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 shadow-2xs transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#C25E0A] to-[#9A4206] px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#B45309] hover:to-[#7C2D12] disabled:opacity-60"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>{submitting ? 'Envoi en cours...' : 'Envoyer le message'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

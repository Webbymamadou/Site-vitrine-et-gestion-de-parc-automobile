import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  AlertCircle,
  User,
  Calendar,
  MessageSquare,
  Send,
} from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { createDemande, getVehiculeById } from '../api/client';
import type { ParametresSite, Vehicule } from '../types';
import {
  buildTelHref,
  buildWhatsAppUrl,
  formatFCFA,
  validatePhoneNumber,
} from '../utils/format';
import SeoHead from '../components/SeoHead';
import VehicleImage from '../components/VehicleImage';

interface VehicleDetailPageProps {
  parametres: ParametresSite;
}

export default function VehicleDetailPage({ parametres }: VehicleDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const [vehicule, setVehicule] = useState<Vehicule | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  // Formulaire de demande
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setNotFound(false);
      setActivePhotoIndex(0);
      try {
        if (!id) throw new Error('ID manquant');
        const data = await getVehiculeById(id);
        if (active) setVehicule(data);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const todayIso = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!vehicule) return;
    setFormError(null);

    if (nom.trim().length < 2) {
      setFormError('Veuillez renseigner votre nom complet.');
      return;
    }

    const phoneCheck = validatePhoneNumber(telephone);
    if (!phoneCheck.valid) {
      setFormError(phoneCheck.error || 'Numéro de téléphone invalide.');
      return;
    }

    if (!dateDebut || !dateFin) {
      setFormError('Veuillez choisir une date de début et une date de fin.');
      return;
    }

    if (new Date(dateFin) <= new Date(dateDebut)) {
      setFormError('La date de fin doit être postérieure à la date de début.');
      return;
    }

    setSubmitting(true);
    try {
      await createDemande({
        vehicule: vehicule.id,
        nom: nom.trim(),
        telephone: phoneCheck.normalized || telephone.trim(),
        date_debut: dateDebut,
        date_fin: dateFin,
        message: message.trim(),
      });
      setSubmittedSuccess(true);
      setNom('');
      setTelephone('');
      setDateDebut('');
      setDateFin('');
      setMessage('');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Une erreur est survenue lors de l’envoi de votre demande.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="h-96 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]" />
      </div>
    );
  }

  if (notFound || !vehicule) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <SeoHead
          title={`Véhicule introuvable — ${parametres.nom_entreprise}`}
          description="Ce véhicule n'est plus disponible au catalogue."
          noIndex
        />
        <h1 className="font-display text-2xl font-bold text-[var(--color-ink)]">
          Véhicule introuvable
        </h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          Ce véhicule a peut-être été retiré du catalogue public.
        </p>
        <Link
          to="/catalogue"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--color-accent)] px-5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour au catalogue</span>
        </Link>
      </div>
    );
  }

  const fullName = `${vehicule.marque} ${vehicule.modele}`;
  const isAvailable = vehicule.statut === 'disponible';
  const activePhoto = vehicule.photos[activePhotoIndex] || vehicule.photos[0];
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const waMessage = `Bonjour ${parametres.nom_entreprise}, je souhaite demander la location du véhicule : ${fullName} (${vehicule.annee}) — ${formatFCFA(vehicule.prix_par_jour)}/jour. Lien : ${currentUrl}`;
  const waHref = buildWhatsAppUrl(parametres.whatsapp, waMessage);
  const telHref = buildTelHref(parametres.telephone);

  const specs = [
    { label: 'Marque', value: vehicule.marque },
    { label: 'Modèle', value: vehicule.modele },
    { label: 'Année', value: String(vehicule.annee) },
    { label: 'Nombre de places', value: `${vehicule.places} places` },
    {
      label: 'Boîte de vitesses',
      value: vehicule.boite === 'automatique' ? 'Automatique' : 'Manuelle',
    },
    { label: 'Carburant', value: vehicule.carburant },
    { label: 'Climatisation', value: vehicule.climatisation ? 'Oui' : 'Non' },
    { label: 'Catégorie', value: vehicule.categorie_nom },
  ];

  return (
    <div className="pb-20 md:pb-12">
      <SeoHead
        title={`${fullName} (${vehicule.annee}) — ${parametres.nom_entreprise}`}
        description={`Location ${fullName} à Dakar : ${formatFCFA(vehicule.prix_par_jour)} par jour. ${vehicule.boite}, ${vehicule.carburant}, ${vehicule.places} places.`}
        image={activePhoto?.image}
      />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-10">
        <Link
          to="/catalogue"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour au catalogue</span>
        </Link>

        <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Colonne gauche : Galerie + description + caractéristiques */}
          <div className="min-w-0 lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
              <div className="aspect-[4/3] w-full bg-slate-100">
                <VehicleImage
                  src={activePhoto?.image}
                  alt={fullName}
                  eager
                  className="h-full w-full object-cover"
                />
              </div>

              {vehicule.photos.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto border-t border-[var(--color-border)] p-3">
                  {vehicule.photos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setActivePhotoIndex(index)}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-opacity ${
                        index === activePhotoIndex
                          ? 'border-[var(--color-accent)] opacity-100'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <VehicleImage
                        src={photo.image}
                        alt={`${fullName} — vue ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="mt-7 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-times text-xl font-bold tracking-tight text-[#0F172A]">
                  Présentation du véhicule
                </h2>
                <span className="text-xs font-semibold text-[var(--color-accent)]">
                  {vehicule.categorie_nom} · {vehicule.annee}
                </span>
              </div>
              <p className="mt-4 font-times text-[17px] leading-[1.8] text-slate-800">
                {vehicule.description}
              </p>
            </div>

            {/* Caractéristiques techniques */}
            <div className="mt-8">
              <h2 className="font-times text-xl font-bold tracking-tight text-[var(--color-ink)]">
                Caractéristiques techniques
              </h2>
              <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-border)] sm:grid-cols-4">
                {specs.map((item) => {
                  const isAccentSpec = item.label === 'Catégorie';
                  const isClimOui = item.label === 'Climatisation' && item.value === 'Oui';
                  return (
                    <div key={item.label} className="bg-[var(--color-surface)] p-4">
                      <dt className="text-[11px] font-semibold tracking-wide text-slate-500">
                        {item.label}
                      </dt>
                      <dd
                        className={`mt-1.5 text-sm font-semibold tabular-nums ${
                          isAccentSpec
                            ? 'text-[var(--color-accent)]'
                            : isClimOui
                              ? 'text-emerald-700'
                              : 'text-[var(--color-ink)]'
                        }`}
                      >
                        {item.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            {/* Conditions spécifiques du véhicule */}
            <div className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-times text-lg font-bold text-[var(--color-ink)]">
                <ShieldCheck className="h-5 w-5 text-[var(--color-accent)]" />
                <span>Conditions de location</span>
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-700">
                <li>
                  <strong className="font-semibold text-[var(--color-ink)]">Âge minimum :</strong>{' '}
                  {vehicule.age_minimum} ans révolus
                </li>
                <li>
                  <strong className="font-semibold text-[var(--color-ink)]">Permis exigé :</strong>{' '}
                  {vehicule.permis_exige}
                </li>
                <li>
                  <strong className="font-semibold text-[var(--color-ink)]">Kilométrage :</strong>{' '}
                  {vehicule.kilometrage}
                </li>
                <li>
                  <strong className="font-semibold text-[var(--color-ink)]">
                    Caution remboursable :
                  </strong>{' '}
                  <span className="font-times font-bold text-[var(--color-accent)] tabular-nums">
                    {formatFCFA(vehicule.caution)}
                  </span>{' '}
                  <span className="text-slate-600">(exigée à la remise des clés)</span>
                </li>
              </ul>
              <p className="mt-4 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-ink-subtle)]">
                Voir aussi les{' '}
                <Link to="/a-propos" className="font-semibold text-[var(--color-accent)] hover:underline">
                  conditions générales de location
                </Link>
                .
              </p>
            </div>
          </div>

          {/* Colonne droite : Prix, Actions directes & Formulaire de demande */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--color-accent)]">
                  {vehicule.categorie_nom}
                  <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
                  <span className="text-slate-600 tabular-nums">{vehicule.annee}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isAvailable ? 'text-emerald-700' : 'text-[var(--color-warning)]'
                  }`}
                >
                  {isAvailable ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Disponible</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4" />
                      <span>Loué actuellement</span>
                    </>
                  )}
                </span>
              </div>

              <h1 className="mt-2.5 font-times text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-[1.85rem]">
                {fullName}
              </h1>

              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-y border-[var(--color-border)] py-4">
                <div>
                  <span className="font-times text-3xl font-bold tracking-tight text-[var(--color-accent)] tabular-nums sm:text-[2rem]">
                    {formatFCFA(vehicule.prix_par_jour)}
                  </span>
                  <span className="font-times text-sm font-medium text-slate-600"> / jour</span>
                </div>
                <span className="text-xs font-medium text-slate-600 tabular-nums">
                  Caution :{' '}
                  <strong className="font-times font-bold text-[var(--color-ink)]">
                    {formatFCFA(vehicule.caution)}
                  </strong>
                </span>
              </div>

              {!isAvailable && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                  Ce véhicule est actuellement loué. Vous pouvez néanmoins envoyer une demande
                  pour vos prochaines dates ; le gérant vous confirmera son retour.
                </div>
              )}

              {/* Voie 1 : WhatsApp & Téléphone */}
              <div className="mt-5 hidden grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-[#22C55E] to-[#16A34A] px-4 text-xs font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#16A34A] hover:to-[#15803D]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Réserver sur WhatsApp</span>
                </a>
                <a
                  href={telHref}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-semibold text-[var(--color-ink)] whitespace-nowrap transition-colors hover:bg-[var(--color-surface-alt)]"
                >
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>Appeler</span>
                </a>
              </div>

              {/* Voie 2 : Formulaire de demande */}
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
                <h2 className="font-times text-lg font-bold text-[#0F172A]">
                  Envoyer une demande de réservation
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Aucun paiement en ligne : le gérant vous rappelle pour confirmer la disponibilité.
                </p>

                {submittedSuccess ? (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                      <span>Demande enregistrée avec succès</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-emerald-800">
                      Merci. Le gérant d’{parametres.nom_entreprise} a bien reçu votre demande pour
                      le véhicule <strong>{fullName}</strong> et vous recontactera très rapidement
                      au numéro indiqué.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedSuccess(false)}
                      className="mt-3 inline-flex h-8 items-center rounded-lg border border-emerald-300 bg-white px-3 text-xs font-semibold text-emerald-800 hover:bg-emerald-100/60"
                    >
                      Envoyer une autre demande
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
                    {formError && (
                      <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="req-nom"
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        Nom complet <span className="text-[var(--color-accent)]">*</span>
                      </label>
                      <div className="relative mt-1.5">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="req-nom"
                          type="text"
                          required
                          value={nom}
                          onChange={(e) => setNom(e.target.value)}
                          placeholder="Ex. Ibrahima Fall"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 shadow-2xs transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="req-tel"
                        className="block text-xs font-semibold text-[#0F172A]"
                      >
                        Téléphone / WhatsApp <span className="text-[var(--color-accent)]">*</span>
                      </label>
                      <div className="relative mt-1.5">
                        <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="req-tel"
                          type="tel"
                          required
                          value={telephone}
                          onChange={(e) => setTelephone(e.target.value)}
                          placeholder="Ex. +221 77 123 45 67"
                          className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 shadow-2xs tabular-nums transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="min-w-0">
                        <label
                          htmlFor="req-debut"
                          className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]"
                        >
                          <Calendar className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                          <span>Date de début *</span>
                        </label>
                        <input
                          id="req-debut"
                          type="date"
                          required
                          min={todayIso}
                          value={dateDebut}
                          onChange={(e) => setDateDebut(e.target.value)}
                          className="mt-1.5 h-11 w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A] shadow-2xs tabular-nums transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                        />
                      </div>
                      <div className="min-w-0">
                        <label
                          htmlFor="req-fin"
                          className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]"
                        >
                          <Calendar className="h-3.5 w-3.5 text-[var(--color-accent)]" />
                          <span>Date de fin *</span>
                        </label>
                        <input
                          id="req-fin"
                          type="date"
                          required
                          min={dateDebut || todayIso}
                          value={dateFin}
                          onChange={(e) => setDateFin(e.target.value)}
                          className="mt-1.5 h-11 w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#0F172A] shadow-2xs tabular-nums transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="req-msg"
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                        <span>Précisions (optionnel)</span>
                      </label>
                      <textarea
                        id="req-msg"
                        rows={2}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Lieu de prise en charge, heure d’arrivée AIBD, besoin de chauffeur..."
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-[#0F172A] placeholder:text-slate-400 shadow-2xs transition-all focus:border-[var(--color-accent)] focus:ring-2 focus:ring-amber-500/15 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#C25E0A] to-[#9A4206] px-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#B45309] hover:to-[#7C2D12] disabled:opacity-60"
                    >
                      <Send className="h-4 w-4 shrink-0" />
                      <span>{submitting ? 'Envoi en cours...' : 'Envoyer la demande'}</span>
                    </button>

                    <p className="text-center text-[11px] leading-relaxed text-slate-500">
                      Vos données servent uniquement à traiter votre demande.{' '}
                      <Link to="/mentions-legales" className="font-medium text-slate-700 underline">
                        Confidentialité
                      </Link>
                      .
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barre fixe mobile en bas (<= 15% hauteur viewport) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border)] bg-[var(--color-surface)]/95 px-3 py-2 backdrop-blur-sm md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-[1.45fr_1fr] gap-2">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-b from-[#22C55E] to-[#16A34A] px-2.5 text-xs font-semibold text-white shadow-sm"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">Réserver sur WhatsApp</span>
          </a>
          <a
            href={telHref}
            className="inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-ink)] px-2.5 text-xs font-semibold text-white"
          >
            <Phone className="h-4 w-4 shrink-0" />
            <span className="truncate">Appeler</span>
          </a>
        </div>
      </div>
    </div>
  );
}

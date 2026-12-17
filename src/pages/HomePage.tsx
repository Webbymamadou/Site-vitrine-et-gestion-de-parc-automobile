import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Clock } from 'lucide-react';
import { getVehicules } from '../api/client';
import type { ParametresSite, Vehicule } from '../types';
import { buildTelHref, buildWhatsAppUrl } from '../utils/format';
import SeoHead from '../components/SeoHead';
import VehicleCard from '../components/VehicleCard';
import WhatsAppIcon from '../components/WhatsAppIcon';

interface HomePageProps {
  parametres: ParametresSite;
}

const ATOUTS = [
  {
    num: '01.',
    title: 'Parc récent et suivi',
    text: 'Chaque véhicule est inspecté avant remise : climatisation contrôlée, freinage, pneumatiques et propreté intérieure.',
  },
  {
    num: '02.',
    title: 'Tarifs clairs en FCFA',
    text: 'Le prix journalier et la caution sont affichés sans frais cachés. Devis adapté pour les locations longue durée.',
  },
  {
    num: '03.',
    title: 'Confirmation humaine rapide',
    text: 'Pas d’attente ni de robot : le gérant vous rappelle directement pour confirmer la disponibilité et organiser la remise.',
  },
  {
    num: '04.',
    title: 'Dakar, AIBD et régions',
    text: 'Citadines pour la ville, SUV pour vos rendez-vous ou 4x4 et minibus pour vos trajets vers Saly, Saint-Louis ou les régions.',
  },
];

export default function HomePage({ parametres }: HomePageProps) {
  const [featured, setFeatured] = useState<Vehicule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await getVehicules({ mis_en_avant: true, page_size: 6 });
        if (active) {
          setFeatured(res.results);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const waUrl = buildWhatsAppUrl(
    parametres.whatsapp,
    `Bonjour ${parametres.nom_entreprise}, je souhaite réserver un véhicule à Dakar.`
  );

  return (
    <div>
      <SeoHead
        title={`${parametres.nom_entreprise} — Location de voitures à Dakar, Sénégal`}
        description="Louez votre citadine, berline, SUV, 4x4 ou minibus à Dakar avec Am business Automobile. Demande rapide par WhatsApp, téléphone ou formulaire."
      />

      {/* Bannière principale (Hero) */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="flex min-w-0 flex-col justify-center lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-[var(--color-accent)]">
                Dakar · Patte d’Oie · AIBD · Sénégal
              </p>
              <h1 className="mt-3 font-times text-3xl font-bold leading-[1.15] tracking-tight text-[var(--color-ink)] text-balance sm:text-4xl lg:text-[2.65rem]">
                {parametres.slogan}
              </h1>

              <p className="mt-4 text-xs font-semibold tracking-wide text-[var(--color-ink)]/85 sm:text-sm">
                Citadines
                <span className="mx-2 text-[var(--color-accent)]" aria-hidden="true">·</span>
                Berlines
                <span className="mx-2 text-[var(--color-accent)]" aria-hidden="true">·</span>
                SUV
                <span className="mx-2 text-[var(--color-accent)]" aria-hidden="true">·</span>
                4x4
                <span className="mx-2 text-[var(--color-accent)]" aria-hidden="true">·</span>
                Minibus
              </p>

              <p className="mt-3 max-w-lg text-[15px] leading-[1.7] text-[var(--color-ink-muted)]">
                Des véhicules entretenus pour la route sénégalaise — Dakar, aéroport AIBD,
                Petite-Côte et régions — à tarifs transparents en FCFA. Envoyez votre demande
                en un instant : notre gérant vous rappelle personnellement pour confirmer.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/catalogue"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-6 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-sm transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
                >
                  <span>Réserver</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-lg border border-emerald-600/25 bg-emerald-50/90 px-4 text-sm font-semibold text-emerald-950 whitespace-nowrap shrink-0 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-600/40 hover:bg-emerald-100/90 hover:shadow-sm"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                  </span>
                  <span>WhatsApp direct</span>
                </a>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7 lg:pt-6">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-slate-100 shadow-sm lg:min-h-[380px]">
                <img
                  src="/assets/images/hero_senegal_sunset_road_1797520302373.jpg"
                  alt="Deux véhicules circulant sur la Corniche Ouest à Dakar, Sénégal, au coucher du soleil"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sélection de véhicules mis en avant */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              Véhicules mis en avant
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
              Une sélection prête pour vos déplacements professionnels et personnels à Dakar.
            </p>
          </div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>Voir tout le catalogue</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
              />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
            <p className="text-sm text-[var(--color-ink-muted)]">
              Consultez l’ensemble de notre parc disponible dans le catalogue.
            </p>
            <Link
              to="/catalogue"
              className="mt-4 inline-flex h-10 items-center rounded-lg bg-[var(--color-accent)] px-5 text-sm font-semibold text-white"
            >
              Ouvrir le catalogue
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((vehicule) => (
              <VehicleCard key={vehicule.id} vehicule={vehicule} />
            ))}
          </div>
        )}
      </section>

      {/* Atouts principaux du loueur */}
      <section className="border-y border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              Les engagements {parametres.nom_entreprise}
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Un service de location simple, fiable et transparent adapté aux réalités de Dakar.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {ATOUTS.map((atout) => (
              <div key={atout.num} className="border-t border-[var(--color-border)] pt-4">
                <span className="font-display text-sm font-bold text-[var(--color-accent)] tabular-nums">
                  {atout.num}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-[var(--color-ink)]">
                  {atout.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {atout.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coordonnées & accès direct WhatsApp */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <p className="text-xs font-semibold tracking-wide text-[var(--color-accent)]">
                Agence Am business Automobile · Dakar
              </p>
              <h2 className="mt-2 font-times text-2xl font-bold tracking-tight text-[#0F172A] sm:text-[1.85rem]">
                Besoin d’un véhicule rapidement à Dakar ?
              </h2>
              <p className="mt-2.5 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Contactez directement le gérant par téléphone ou WhatsApp pour vérifier la
                disponibilité immédiate ou préparer votre arrivée.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100/90 text-[var(--color-accent)]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold tracking-wide text-slate-500">
                      Adresse de l’agence
                    </span>
                    <p className="mt-0.5 text-sm font-semibold leading-snug text-[#0F172A]">
                      {parametres.adresse}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100/90 text-[var(--color-accent)]">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold tracking-wide text-slate-500">
                      Horaires d’ouverture
                    </span>
                    <p className="mt-0.5 text-sm font-semibold leading-snug text-[#0F172A]">
                      {parametres.horaires}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-5 sm:p-6">
                <p className="text-xs font-semibold tracking-wide text-slate-500">
                  Joindre le gérant directement
                </p>
                <div className="mt-3.5 flex flex-col gap-3">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-gradient-to-b from-[#22C55E] to-[#16A34A] px-5 text-sm font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#16A34A] hover:to-[#15803D] hover:shadow-md"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    <span>Réserver sur WhatsApp</span>
                  </a>
                  <a
                    href={buildTelHref(parametres.telephone)}
                    className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-5 font-times text-base font-bold text-[#0F172A] whitespace-nowrap shadow-2xs transition-colors hover:border-slate-400 hover:bg-slate-100/70 tabular-nums"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                    <span>{parametres.telephone}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

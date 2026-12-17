import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Banknote,
  Wrench,
  UserCheck,
  MapPin,
  Clock,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import type { ParametresSite } from '../types';
import { buildTelHref, buildWhatsAppUrl } from '../utils/format';
import SeoHead from '../components/SeoHead';
import WhatsAppIcon from '../components/WhatsAppIcon';

interface AboutPageProps {
  parametres: ParametresSite;
}

const ENGAGEMENTS = [
  {
    icon: Banknote,
    title: 'Transparence tarifaire en FCFA',
    description:
      'Chaque fiche indique clairement le tarif journalier en FCFA, le kilométrage inclus et le montant de la caution dès le départ, sans surprise.',
  },
  {
    icon: Wrench,
    title: 'Véhicules contrôlés et fiables',
    description:
      'Révisions mécaniques régulières, climatisation vérifiée et contrôle technique à jour pour rouler sereinement à Dakar comme en régions.',
  },
  {
    icon: UserCheck,
    title: 'Suivi humain et réactif',
    description:
      'Le gérant traite personnellement chaque demande par téléphone ou WhatsApp pour confirmer la disponibilité et organiser la remise des clés.',
  },
];

const ETAPES = [
  {
    numero: '01',
    titre: 'Choisissez votre véhicule',
    texte:
      'Parcourez le catalogue selon vos besoins (citadine, berline, SUV, 4x4 ou minibus) et consultez les photos ainsi que les conditions du véhicule.',
  },
  {
    numero: '02',
    titre: 'Envoyez votre demande',
    texte:
      'Contactez-nous en un clic sur WhatsApp, par téléphone ou via le formulaire de la fiche. Aucun paiement en ligne n’est exigé à cette étape.',
  },
  {
    numero: '03',
    titre: 'Confirmation par le gérant',
    texte:
      'Nous vous rappelons rapidement pour valider vos dates, vérifier les pièces requises et convenir du retrait à l’agence ou du lieu de prise en charge.',
  },
];

export default function AboutPage({ parametres }: AboutPageProps) {
  const sections = parametres.conditions_generales
    .split('\n\n')
    .map((block) => block.trim())
    .filter(Boolean);

  const waHref = buildWhatsAppUrl(
    parametres.whatsapp,
    `Bonjour ${parametres.nom_entreprise}, je souhaite avoir des informations sur vos conditions de location.`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <SeoHead
        title={`À propos & Conditions de location — ${parametres.nom_entreprise}`}
        description="Présentation d'Am business Automobile à Dakar et conditions générales de location de véhicules au Sénégal."
      />

      {/* En-tête éditorial */}
      <header className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
        <div className="flex items-center gap-3">
          <span className="h-0.5 w-8 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
            L’agence · Dakar, Sénégal
          </p>
        </div>

        <h1 className="mt-3 font-times text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          À propos d’{parametres.nom_entreprise}
        </h1>

        <p className="mt-4 max-w-3xl text-[15.5px] leading-[1.8] text-slate-700">
          Implantée à Dakar, l’agence{' '}
          <strong className="font-semibold text-[#0F172A]">{parametres.nom_entreprise}</strong>{' '}
          accompagne au quotidien les particuliers, voyageurs, membres de la diaspora, ONG et
          entreprises dans leurs déplacements. Nous mettons à votre disposition des véhicules
          propres, entretenus et adaptés aussi bien aux trajets urbains qu’aux voyages vers
          l’AIBD et les régions du Sénégal.
        </p>

        {/* Bandeau infos pratiques de l'agence */}
        <div className="mt-7 grid grid-cols-1 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Adresse
              </p>
              <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#0F172A]">
                {parametres.adresse}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Horaires d’ouverture
              </p>
              <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#0F172A]">
                {parametres.horaires}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-3.5">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Ligne directe
              </p>
              <a
                href={buildTelHref(parametres.telephone)}
                className="mt-0.5 block font-times text-sm font-bold text-[var(--color-accent)] hover:underline tabular-nums"
              >
                {parametres.telephone}
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Nos engagements */}
      <section className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {ENGAGEMENTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
            >
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[var(--color-accent)]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-times text-lg font-bold text-[#0F172A]">{item.title}</h2>
              <p className="mt-2 text-sm leading-[1.7] text-slate-600">{item.description}</p>
            </div>
          );
        })}
      </section>

      {/* Comment réserver en 3 étapes */}
      <section className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
            Fonctionnement simple
          </p>
          <h2 className="mt-1 font-times text-2xl font-bold text-[#0F172A]">
            Comment louer un véhicule ?
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {ETAPES.map((etape) => (
            <div
              key={etape.numero}
              className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-5"
            >
              <span className="font-times text-2xl font-bold text-[var(--color-accent)] tabular-nums">
                {etape.numero}
              </span>
              <h3 className="mt-2 font-times text-lg font-bold text-[#0F172A]">{etape.titre}</h3>
              <p className="mt-2 text-sm leading-[1.7] text-slate-600">{etape.texte}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Conditions générales de location */}
      <section className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 shrink-0 text-[var(--color-accent)]" />
            <h2 className="font-times text-2xl font-bold text-[#0F172A]">
              Conditions générales de location
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Règles claires avant la remise des clés
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4">
          {sections.map((block, index) => {
            const lines = block.split('\n');
            const title = lines[0];
            const body = lines.slice(1).join(' ');
            return (
              <div
                key={index}
                className="rounded-xl border border-slate-200/80 bg-[#F8FAFC]/80 p-5"
              >
                <h3 className="font-times text-[17px] font-bold text-[#0F172A]">{title}</h3>
                {body && (
                  <p className="mt-2 text-[14.5px] leading-[1.75] text-slate-700">{body}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Appel à l'action final */}
      <section className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-times text-xl font-bold text-[#0F172A]">
              Une question sur nos conditions ou nos disponibilités ?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Parcourez nos véhicules ou échangez directement avec le gérant.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/catalogue"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-[#C25E0A] to-[#9A4206] px-5 text-sm font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#B45309] hover:to-[#7C2D12]"
            >
              <span>Consulter le catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-[#22C55E] to-[#16A34A] px-5 text-sm font-semibold text-white whitespace-nowrap shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:from-[#16A34A] hover:to-[#15803D]"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              <span>WhatsApp</span>
            </a>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] whitespace-nowrap transition-colors hover:bg-slate-50"
            >
              Nous contacter
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

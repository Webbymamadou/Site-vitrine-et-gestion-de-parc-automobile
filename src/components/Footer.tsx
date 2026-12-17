import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Mail } from 'lucide-react';
import type { ParametresSite } from '../types';
import { buildTelHref, buildWhatsAppUrl } from '../utils/format';
import BrandLogo from './BrandLogo';
import WhatsAppIcon from './WhatsAppIcon';

interface FooterProps {
  parametres: ParametresSite;
}

export default function Footer({ parametres }: FooterProps) {
  const waHref = buildWhatsAppUrl(
    parametres.whatsapp,
    `Bonjour ${parametres.nom_entreprise}, je souhaite obtenir des renseignements sur vos véhicules en location.`
  );

  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] text-slate-200">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Colonne 1 : Marque, slogan & contact immédiat */}
          <div className="md:col-span-5">
            <BrandLogo brandName={parametres.nom_entreprise} variant="dark" />
            <p className="mt-4 max-w-sm font-times text-[15px] leading-relaxed text-slate-200">
              {parametres.slogan}
            </p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-300">
              Location de citadines, SUV, 4x4 et minibus entretenus à Dakar. Confirmation rapide
              directement avec le gérant.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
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
                href={buildTelHref(parametres.telephone)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800/60 px-4 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:border-slate-500 hover:bg-slate-800 tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                <span>{parametres.telephone}</span>
              </a>
            </div>
          </div>

          {/* Colonne 2 : Liens du site */}
          <div className="md:col-span-3">
            <h2 className="border-b border-slate-800 pb-2.5 font-times text-base font-bold tracking-wide text-white">
              Navigation
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li>
                <Link to="/" className="hover:text-white hover:underline underline-offset-4 transition-colors">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogue"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  Catalogue des véhicules
                </Link>
              </li>
              <li>
                <Link
                  to="/a-propos"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  À propos &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  Contact &amp; Localisation
                </Link>
              </li>
              <li>
                <Link
                  to="/mentions-legales"
                  className="hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  Mentions légales
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Coordonnées claires et lisibles */}
          <div className="md:col-span-4">
            <h2 className="border-b border-slate-800 pb-2.5 font-times text-base font-bold tracking-wide text-white">
              Coordonnées &amp; Horaires
            </h2>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <div>
                  <span className="block text-[11px] font-semibold tracking-wide text-slate-400">
                    Adresse
                  </span>
                  <span className="text-slate-100">{parametres.adresse}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <div>
                  <span className="block text-[11px] font-semibold tracking-wide text-slate-400">
                    Téléphone &amp; WhatsApp
                  </span>
                  <a
                    href={buildTelHref(parametres.telephone)}
                    className="font-semibold text-white hover:text-[#F59E0B] transition-colors tabular-nums"
                  >
                    {parametres.telephone}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <div>
                  <span className="block text-[11px] font-semibold tracking-wide text-slate-400">
                    Horaires d’ouverture
                  </span>
                  <span className="text-slate-100">{parametres.horaires}</span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
                <div>
                  <span className="block text-[11px] font-semibold tracking-wide text-slate-400">
                    E-mail
                  </span>
                  <a
                    href={`mailto:${parametres.email}`}
                    className="text-slate-200 hover:text-white transition-colors break-all"
                  >
                    {parametres.email}
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {parametres.nom_entreprise} — Dakar, Sénégal. Tous
            droits réservés.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/mentions-legales" className="hover:text-white transition-colors">
              Confidentialité &amp; Mentions légales
            </Link>
            <Link to="/admin" className="hover:text-white transition-colors">
              Espace gérant
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

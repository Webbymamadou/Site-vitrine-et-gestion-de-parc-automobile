import type { ParametresSite } from '../types';
import SeoHead from '../components/SeoHead';

interface LegalPageProps {
  parametres: ParametresSite;
}

export default function LegalPage({ parametres }: LegalPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <SeoHead
        title={`Mentions légales & Confidentialité — ${parametres.nom_entreprise}`}
        description="Mentions légales et politique de confidentialité conforme à la loi sénégalaise n° 2008-12 sur la protection des données personnelles."
      />

      <header className="border-b border-[var(--color-border)] pb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--color-ink)]">
          Mentions légales &amp; Politique de confidentialité
        </h1>
      </header>

      <div className="mt-8 space-y-8 text-sm leading-relaxed text-[var(--color-ink-muted)]">
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            1. Éditeur du site
          </h2>
          <p className="mt-3">
            Le présent site vitrine est édité par l’entreprise{' '}
            <strong className="font-semibold text-[var(--color-ink)]">
              {parametres.nom_entreprise}
            </strong>
            , spécialisée dans la location de véhicules au Sénégal.
          </p>
          <ul className="mt-3 space-y-1.5">
            <li>Adresse : {parametres.adresse}</li>
            <li>Téléphone : {parametres.telephone}</li>
            <li>E-mail : {parametres.email}</li>
          </ul>
        </section>

        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            2. Nature des demandes envoyées sur le site
          </h2>
          <p className="mt-3">
            Ce site présente le parc de véhicules disponibles à la location et permet d’envoyer une
            demande de prise de contact (par formulaire, téléphone ou WhatsApp). Aucune demande
            envoyée sur le site ne constitue une réservation ferme ou un paiement en ligne : la
            confirmation définitive est réalisée par le gérant lors de l’échange téléphonique ou en
            agence.
          </p>
        </section>

        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <h2 className="font-display text-xl font-bold text-[var(--color-ink)]">
            3. Protection des données personnelles (Loi sénégalaise n° 2008-12)
          </h2>
          <p className="mt-3">
            Conformément à la loi n° 2008-12 du 25 janvier 2008 portant sur la protection des
            données à caractère personnel au Sénégal et aux recommandations de la Commission de
            Protection des Données Personnelles (CDP), {parametres.nom_entreprise} s’engage à
            protéger la vie privée des visiteurs :
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-[var(--color-ink)]">
                Finalité unique :
              </strong>{' '}
              les informations recueillies dans les formulaires (nom, numéro de téléphone, dates
              souhaitées et message éventuel) servent exclusivement à traiter votre demande de
              location et à vous rappeler.
            </li>
            <li>
              <strong className="font-semibold text-[var(--color-ink)]">
                Confidentialité :
              </strong>{' '}
              vos coordonnées ne sont jamais vendues, louées ou cédées à des tiers ni utilisées à
              des fins de prospection commerciale non sollicitée.
            </li>
            <li>
              <strong className="font-semibold text-[var(--color-ink)]">
                Durée de conservation :
              </strong>{' '}
              les demandes sont conservées uniquement le temps nécessaire au suivi commercial et
              administratif des locations.
            </li>
            <li>
              <strong className="font-semibold text-[var(--color-ink)]">
                Vos droits :
              </strong>{' '}
              vous disposez d’un droit d’accès, de rectification et de suppression de vos données
              personnelles en écrivant à{' '}
              <a
                href={`mailto:${parametres.email}`}
                className="font-medium text-[var(--color-accent)] underline"
              >
                {parametres.email}
              </a>{' '}
              ou en appelant le {parametres.telephone}.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

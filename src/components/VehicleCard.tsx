import { Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import type { Vehicule } from '../types';
import { formatFCFA } from '../utils/format';
import VehicleImage from './VehicleImage';

interface VehicleCardProps {
  vehicule: Vehicule;
}

export default function VehicleCard({ vehicule }: VehicleCardProps) {
  const mainPhoto =
    vehicule.photos.find((p) => p.principale) || vehicule.photos[0];
  const fullName = `${vehicule.marque} ${vehicule.modele}`;
  const isAvailable = vehicule.statut === 'disponible';

  return (
    <Link
      to={`/vehicules/${vehicule.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <VehicleImage
          src={mainPhoto?.image}
          alt={fullName}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              isAvailable ? 'text-emerald-700' : 'text-[var(--color-warning)]'
            }`}
          >
            {isAvailable ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Disponible</span>
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>Loué actuellement</span>
              </>
            )}
          </span>

          <h3 className="mt-2 font-times text-lg font-bold tracking-tight text-[#0F172A] group-hover:text-[var(--color-accent)] transition-colors">
            {fullName}
          </h3>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-[var(--color-border)] pt-3.5">
          <div>
            <span className="font-times text-xl font-bold text-[var(--color-accent)] tabular-nums">
              {formatFCFA(vehicule.prix_par_jour)}
            </span>
            <span className="font-times text-xs font-medium text-slate-600"> / jour</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] whitespace-nowrap group-hover:text-[var(--color-accent)] transition-colors">
            <span>Voir la fiche</span>
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}

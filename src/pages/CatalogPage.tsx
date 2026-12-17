import { useEffect, useState } from 'react';
import { RotateCcw, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { getCategories, getVehicules } from '../api/client';
import type { Categorie, ParametresSite, Vehicule } from '../types';
import SeoHead from '../components/SeoHead';
import VehicleCard from '../components/VehicleCard';

interface CatalogPageProps {
  parametres: ParametresSite;
}

const PRICE_RANGES = [
  { id: 'all', label: 'Tous les tarifs', min: undefined, max: undefined },
  { id: 'under30', label: 'Moins de 30 000 FCFA', min: undefined, max: 29999 },
  { id: '30to50', label: '30 000 – 50 000 FCFA', min: 30000, max: 50000 },
  { id: '50to80', label: '50 000 – 80 000 FCFA', min: 50001, max: 80000 },
  { id: 'over80', label: 'Plus de 80 000 FCFA', min: 80001, max: undefined },
];

export default function CatalogPage({ parametres }: CatalogPageProps) {
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCat, setSelectedCat] = useState<string>('toutes');
  const [selectedPrice, setSelectedPrice] = useState<string>('all');
  const [selectedBoite, setSelectedBoite] = useState<string>('toutes');
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const range = PRICE_RANGES.find((r) => r.id === selectedPrice) || PRICE_RANGES[0];
        const res = await getVehicules({
          search: searchQuery,
          categorie: selectedCat,
          prix_min: range.min,
          prix_max: range.max,
          boite: selectedBoite,
          page,
          page_size: 9,
        });
        if (active) {
          setVehicules(res.results);
          setTotalCount(res.count);
          setTotalPages(res.total_pages);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [searchQuery, selectedCat, selectedPrice, selectedBoite, page]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCat('toutes');
    setSelectedPrice('all');
    setSelectedBoite('toutes');
    setPage(1);
  };

  const hasActiveFilter =
    searchQuery.trim() !== '' ||
    selectedCat !== 'toutes' ||
    selectedPrice !== 'all' ||
    selectedBoite !== 'toutes';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <SeoHead
        title={`Catalogue des véhicules — ${parametres.nom_entreprise}`}
        description="Parcourez le parc automobile d'Am business Automobile à Dakar : citadines, berlines, SUV, 4x4 et minibus avec tarifs en FCFA par jour."
      />

      {/* En-tête du catalogue */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-0.5 w-8 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent)]">
                Parc automobile · Dakar
              </p>
            </div>

            <h1 className="mt-2.5 font-times text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
              Catalogue des véhicules
            </h1>

            <p className="mt-3 text-[15px] leading-[1.7] text-slate-600">
              Tarifs journaliers transparents en FCFA. Les véhicules affichés{' '}
              <span className="font-semibold text-[var(--color-accent)]">« Loué actuellement »</span>{' '}
              restent consultables pour préparer vos demandes à des dates ultérieures.
            </p>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200/80 bg-[#F8FAFC] px-5 py-4 lg:w-64">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Sélection affichée
            </p>
            <p className="mt-1 font-times text-2xl font-bold text-[#0F172A] tabular-nums">
              {totalCount} véhicule{totalCount > 1 ? 's' : ''}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Demande sans engagement · rappel rapide du gérant
            </p>
          </div>
        </div>
      </div>

      {/* Barre de recherche et filtres immédiats */}
      <div className="mt-6 space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 shadow-sm">
        {/* Barre de recherche */}
        <div>
          <label htmlFor="catalog-search" className="sr-only">
            Rechercher un véhicule
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher un véhicule par marque, modèle ou type (ex. Prado, Sportage, Hilux…)"
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] pl-10 pr-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[var(--color-accent)] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPage(1);
                }}
                aria-label="Effacer la recherche"
                className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/70 hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-[var(--color-border)] pt-4 lg:flex-row lg:items-end lg:justify-between">
          {/* Filtre par catégorie */}
          <div className="flex-1">
            <span className="block text-xs font-semibold text-[var(--color-ink-muted)]">
              Catégorie
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedCat('toutes');
                  setPage(1);
                }}
                className={`h-10 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCat === 'toutes'
                    ? 'bg-[var(--color-ink)] text-white'
                    : 'bg-[var(--color-surface-alt)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                Toutes
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCat(cat.slug);
                    setPage(1);
                  }}
                  className={`h-10 rounded-lg px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCat === cat.slug
                      ? 'bg-[var(--color-ink)] text-white'
                      : 'bg-[var(--color-surface-alt)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {cat.nom}
                </button>
              ))}
            </div>
          </div>

          {/* Tranche de prix + Boîte */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:items-end lg:gap-4">
            <div>
              <label
                htmlFor="filter-price"
                className="block text-xs font-semibold text-[var(--color-ink-muted)]"
              >
                Tranche de prix / jour
              </label>
              <select
                id="filter-price"
                value={selectedPrice}
                onChange={(e) => {
                  setSelectedPrice(e.target.value);
                  setPage(1);
                }}
                className="mt-2 h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
              >
                {PRICE_RANGES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-boite"
                className="block text-xs font-semibold text-[var(--color-ink-muted)]"
              >
                Boîte de vitesses
              </label>
              <select
                id="filter-boite"
                value={selectedBoite}
                onChange={(e) => {
                  setSelectedBoite(e.target.value);
                  setPage(1);
                }}
                className="mt-2 h-10 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
              >
                <option value="toutes">Toutes</option>
                <option value="automatique">Automatique</option>
                <option value="manuelle">Manuelle</option>
              </select>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] px-3.5 text-xs font-medium text-[var(--color-ink-muted)] whitespace-nowrap hover:bg-[var(--color-surface-alt)] hover:text-[var(--color-ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Réinitialiser</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Résultats */}
      <div className="mt-6 flex items-center justify-between text-xs text-[var(--color-ink-subtle)]">
        <span className="tabular-nums">
          {totalCount} véhicule{totalCount > 1 ? 's' : ''} affiché{totalCount > 1 ? 's' : ''}
        </span>
        {totalPages > 1 && (
          <span className="tabular-nums">
            Page {page} sur {totalPages}
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
            />
          ))}
        </div>
      ) : vehicules.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[var(--color-ink)]">
            Aucun véhicule ne correspond à ces critères
          </p>
          <p className="mt-1.5 text-sm text-[var(--color-ink-muted)]">
            Essayez d’élargir la tranche de prix ou de réinitialiser les filtres.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-[var(--color-accent)] px-5 text-sm font-semibold text-white hover:bg-[var(--color-accent-hover)]"
          >
            Voir tous les véhicules
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {vehicules.map((vehicule) => (
            <VehicleCard key={vehicule.id} vehicule={vehicule} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-medium text-[var(--color-ink)] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Précédent</span>
          </button>
          <span className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 text-xs font-medium text-[var(--color-ink)] disabled:opacity-40"
          >
            <span>Suivant</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

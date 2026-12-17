import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Eye,
  EyeOff,
  Trash2,
  LogOut,
  CheckCircle2,
  Clock,
  Phone,
  Lock,
  Car,
  Inbox,
  Settings,
  AlertCircle,
  ArrowLeft,
  Search,
  X,
} from 'lucide-react';
import {
  adminDeleteVehicule,
  adminGetDemandes,
  adminGetVehicules,
  adminLogin,
  adminLogout,
  adminToggleDemandeTraitee,
  adminToggleStatut,
  adminToggleVisible,
  adminUpdateParametres,
  getCategories,
  isAdminAuthenticated,
  isRemoteApiEnabled,
  touchAdminActivity,
} from '../../api/client';
import type {
  Categorie,
  DemandeReservation,
  ParametresSite,
  Vehicule,
} from '../../types';
import {
  buildTelHref,
  buildWhatsAppUrl,
  formatDateFr,
  formatDateTimeFr,
  formatFCFA,
} from '../../utils/format';
import SeoHead from '../../components/SeoHead';
import VehicleImage from '../../components/VehicleImage';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import AdminVehicleModal from './AdminVehicleModal';

interface AdminPageProps {
  parametres: ParametresSite;
  onParametresUpdated: (next: ParametresSite) => void;
}

type AdminTab = 'vehicules' | 'demandes' | 'parametres';

export default function AdminPage({ parametres, onParametresUpdated }: AdminPageProps) {
  const [authenticated, setAuthenticated] = useState<boolean>(() =>
    isAdminAuthenticated()
  );
  const [sessionExpiredMsg, setSessionExpiredMsg] = useState<string | null>(null);

  // Formulaire de connexion
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Données espace gérant
  const [activeTab, setActiveTab] = useState<AdminTab>('vehicules');
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [demandes, setDemandes] = useState<DemandeReservation[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [demandeFilter, setDemandeFilter] = useState<'toutes' | 'a_traiter' | 'traitees'>('toutes');

  // Modales
  const [editingVehicle, setEditingVehicle] = useState<Vehicule | null | undefined>(
    undefined
  );
  const [confirmDeleteVehicle, setConfirmDeleteVehicle] = useState<Vehicule | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Formulaire paramètres
  const [paramsForm, setParamsForm] = useState<ParametresSite>(parametres);
  const [savingParams, setSavingParams] = useState(false);
  const [paramsSavedToast, setParamsSavedToast] = useState(false);
  const [paramsError, setParamsError] = useState<string | null>(null);

  useEffect(() => {
    setParamsForm(parametres);
  }, [parametres]);

  const loadAll = useCallback(async () => {
    if (!isAdminAuthenticated()) {
      setAuthenticated(false);
      return;
    }
    setLoadingData(true);
    try {
      const [vList, cList, dList] = await Promise.all([
        adminGetVehicules(),
        getCategories(),
        adminGetDemandes(),
      ]);
      setVehicules(vList);
      setCategories(cList);
      setDemandes(dList);
    } catch {
      setAuthenticated(false);
      setSessionExpiredMsg('Session expirée après inactivité. Veuillez vous reconnecter.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadAll();
    }
  }, [authenticated, loadAll]);

  // Déconnexion automatique après inactivité
  useEffect(() => {
    if (!authenticated) return;

    const handleActivity = () => {
      const ok = touchAdminActivity();
      if (!ok) {
        setAuthenticated(false);
        setSessionExpiredMsg('Vous avez été déconnecté automatiquement après inactivité.');
      }
    };

    const events: (keyof WindowEventMap)[] = [
      'mousedown',
      'keydown',
      'touchstart',
      'scroll',
    ];
    events.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));

    const timer = window.setInterval(() => {
      if (!isAdminAuthenticated()) {
        setAuthenticated(false);
        setSessionExpiredMsg('Déconnexion automatique après 15 minutes d’inactivité.');
      }
    }, 15000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handleActivity));
      window.clearInterval(timer);
    };
  }, [authenticated]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setSessionExpiredMsg(null);
    setLoggingIn(true);
    try {
      await adminLogin(username, password);
      setAuthenticated(true);
      setUsername('');
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Identifiants invalides.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    adminLogout();
    setAuthenticated(false);
    setSessionExpiredMsg(null);
  };

  const handleToggleStatut = async (v: Vehicule) => {
    setActionError(null);
    try {
      const updated = await adminToggleStatut(v.id);
      setVehicules((prev) => prev.map((item) => (item.id === v.id ? updated : item)));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Action impossible pour le moment.');
      loadAll();
    }
  };

  const handleToggleVisible = async (v: Vehicule) => {
    setActionError(null);
    try {
      const updated = await adminToggleVisible(v.id);
      setVehicules((prev) => prev.map((item) => (item.id === v.id ? updated : item)));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Action impossible pour le moment.');
      loadAll();
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteVehicle) return;
    setActionError(null);
    setDeleting(true);
    try {
      await adminDeleteVehicule(confirmDeleteVehicle.id);
      setConfirmDeleteVehicle(null);
      await loadAll();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Impossible de supprimer ce véhicule.');
      setConfirmDeleteVehicle(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleToggleDemande = async (d: DemandeReservation) => {
    setActionError(null);
    try {
      const updated = await adminToggleDemandeTraitee(d.id);
      setDemandes((prev) => prev.map((item) => (item.id === d.id ? updated : item)));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Impossible de mettre à jour cette demande.');
      loadAll();
    }
  };

  const handleSaveParams = async (e: FormEvent) => {
    e.preventDefault();
    setSavingParams(true);
    setParamsSavedToast(false);
    setParamsError(null);
    try {
      const updated = await adminUpdateParametres(paramsForm);
      onParametresUpdated(updated);
      setParamsSavedToast(true);
      window.setTimeout(() => setParamsSavedToast(false), 3500);
    } catch (err) {
      setParamsError(
        err instanceof Error ? err.message : 'Impossible d’enregistrer les paramètres.'
      );
    } finally {
      setSavingParams(false);
    }
  };

  // Écran de connexion
  if (!authenticated) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
        <SeoHead
          title={`Administration — ${parametres.nom_entreprise}`}
          description="Espace de gestion réservé au gérant."
          noIndex
        />
        <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-sm">
          <div className="mb-5">
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-alt)] px-3.5 text-xs font-semibold text-[var(--color-ink)] transition-colors hover:border-slate-300 hover:bg-slate-200/70"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Retour au site</span>
            </Link>
          </div>

          <div className="flex items-center gap-2.5 text-[var(--color-ink)]">
            <Lock className="h-5 w-5 text-[var(--color-accent)]" />
            <h1 className="font-times text-2xl font-bold">Espace d’administration</h1>
          </div>
          <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
            Connectez-vous pour gérer le parc de véhicules, les demandes et les paramètres de{' '}
            {parametres.nom_entreprise}.
          </p>

          {sessionExpiredMsg && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{sessionExpiredMsg}</span>
            </div>
          )}

          {loginError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-user"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                Identifiant
              </label>
              <input
                id="admin-user"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                Mot de passe
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="h-11 w-full rounded-lg bg-[var(--color-accent)] text-sm font-semibold text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
            >
              {loggingIn ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-5 rounded-lg bg-[var(--color-surface-alt)] p-3 text-xs text-[var(--color-ink-muted)]">
            <p className="font-semibold text-[var(--color-ink)]">Accès démonstration</p>
            <p className="mt-1">
              Identifiant : <span className="font-mono">gerant</span> · Mot de passe :{' '}
              <span className="font-mono">Dakar2026!</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = demandes.filter((d) => !d.traitee).length;
  const filteredVehicules = vehicleSearch.trim()
    ? vehicules.filter((v) =>
        `${v.marque} ${v.modele} ${v.categorie_nom} ${v.annee}`
          .toLowerCase()
          .includes(vehicleSearch.trim().toLowerCase())
      )
    : vehicules;
  const filteredDemandes = demandes.filter((d) => {
    if (demandeFilter === 'a_traiter') return !d.traitee;
    if (demandeFilter === 'traitees') return d.traitee;
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <SeoHead
        title={`Gestion du parc — ${parametres.nom_entreprise}`}
        description="Interface d'administration du parc automobile."
        noIndex
      />

      {/* En-tête admin */}
      <div className="flex flex-col gap-4 border-b border-[var(--color-border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-times text-[clamp(14px,4.05vw,30px)] font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
            Administration — {parametres.nom_entreprise}
          </h1>
          <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
            Déconnexion automatique après 15 minutes d’inactivité.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-alt)]"
          >
            Voir le site public
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Onglets */}
      <div className="mt-5 grid grid-cols-3 gap-1.5 border-b border-[var(--color-border)] pb-4 sm:flex sm:flex-nowrap sm:items-center sm:gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('vehicules')}
          className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-xs ${
            activeTab === 'vehicules'
              ? 'bg-[var(--color-ink)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-ink-muted)] border border-[var(--color-border)] hover:text-[var(--color-ink)]'
          }`}
        >
          <Car className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="truncate">Véhicules ({vehicules.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('demandes')}
          className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-xs ${
            activeTab === 'demandes'
              ? 'bg-[var(--color-ink)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-ink-muted)] border border-[var(--color-border)] hover:text-[var(--color-ink)]'
          }`}
        >
          <Inbox className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="truncate sm:hidden">Demandes ({demandes.length})</span>
          <span className="hidden sm:inline">
            Demandes reçues ({demandes.length}
            {pendingCount > 0 ? ` · ${pendingCount} à traiter` : ''})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('parametres')}
          className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-semibold whitespace-nowrap transition-colors sm:px-4 sm:text-xs ${
            activeTab === 'parametres'
              ? 'bg-[var(--color-ink)] text-white'
              : 'bg-[var(--color-surface)] text-[var(--color-ink-muted)] border border-[var(--color-border)] hover:text-[var(--color-ink)]'
          }`}
        >
          <Settings className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
          <span className="truncate sm:hidden">Paramètres</span>
          <span className="hidden sm:inline">Paramètres du site</span>
        </button>
      </div>

      {actionError && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Fermer l’alerte"
            className="rounded p-1 hover:bg-red-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Onglet Véhicules */}
      {activeTab === 'vehicules' && (
        <div className="mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={vehicleSearch}
                onChange={(e) => setVehicleSearch(e.target.value)}
                placeholder="Filtrer le parc (marque, modèle, catégorie…)"
                className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-white pl-9 pr-9 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)] focus:outline-none"
              />
              {vehicleSearch && (
                <button
                  type="button"
                  onClick={() => setVehicleSearch('')}
                  aria-label="Effacer le filtre"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setEditingVehicle(null)}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--color-accent)] px-5 text-xs font-semibold text-white hover:bg-[var(--color-accent-hover)] whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>Ajouter un véhicule</span>
            </button>
          </div>

          {loadingData ? (
            <div className="mt-6 space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-24 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                />
              ))}
            </div>
          ) : filteredVehicules.length === 0 ? (
            <div className="mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-ink-muted)]">
              Aucun véhicule ne correspond à votre recherche.
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {filteredVehicules.map((v) => {
                const mainPhoto = v.photos.find((p) => p.principale) || v.photos[0];
                const isAvailable = v.statut === 'disponible';

                return (
                  <div
                    key={v.id}
                    className={`flex flex-col gap-3.5 rounded-xl border bg-[var(--color-surface)] p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4 ${
                      v.visible ? 'border-[var(--color-border)]' : 'border-slate-300 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        <VehicleImage
                          src={mainPhoto?.image}
                          alt={`${v.marque} ${v.modele}`}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-subtle)]">
                          <span>{v.categorie_nom}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{v.annee}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {v.photos.length} photo{v.photos.length > 1 ? 's' : ''}
                          </span>
                          {!v.visible && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-slate-700">Masqué</span>
                            </>
                          )}
                        </div>
                        <h3 className="mt-0.5 font-times text-lg font-bold text-[#0F172A]">
                          {v.marque} {v.modele}
                        </h3>
                        <p className="mt-0.5 font-times text-sm font-bold text-[var(--color-accent)] tabular-nums">
                          {formatFCFA(v.prix_par_jour)} / jour
                        </p>
                      </div>
                    </div>

                    <div className="flex w-full flex-nowrap items-center justify-between gap-1.5 sm:w-auto sm:justify-end sm:gap-2">
                      {/* Bascule 1 clic Disponible <-> Loué */}
                      <button
                        type="button"
                        onClick={() => handleToggleStatut(v)}
                        className={`inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors sm:h-10 sm:flex-initial sm:gap-1.5 sm:px-3 sm:text-xs ${
                          isAvailable
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        {isAvailable ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                            <span>Disponible</span>
                          </>
                        ) : (
                          <>
                            <Clock className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                            <span>Loué</span>
                          </>
                        )}
                      </button>

                      {/* Masquer / Afficher */}
                      <button
                        type="button"
                        onClick={() => handleToggleVisible(v)}
                        className="inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--color-border)] px-1.5 text-[11px] font-medium text-[var(--color-ink-muted)] whitespace-nowrap hover:bg-[var(--color-surface-alt)] sm:h-10 sm:flex-initial sm:gap-1.5 sm:px-3 sm:text-xs"
                        title={v.visible ? 'Masquer du site public' : 'Rendre visible sur le site'}
                      >
                        {v.visible ? (
                          <>
                            <Eye className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                            <span>Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                            <span>Masqué</span>
                          </>
                        )}
                      </button>

                      {/* Modifier */}
                      <button
                        type="button"
                        onClick={() => setEditingVehicle(v)}
                        className="inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg border border-[var(--color-border)] px-1.5 text-[11px] font-medium text-[var(--color-ink)] whitespace-nowrap hover:bg-[var(--color-surface-alt)] sm:h-10 sm:flex-initial sm:gap-1.5 sm:px-3 sm:text-xs"
                      >
                        <Edit3 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                        <span>Modifier</span>
                      </button>

                      {/* Supprimer (avec confirmation) */}
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteVehicle(v)}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50 sm:h-10 sm:w-10"
                        aria-label={`Supprimer ${v.marque} ${v.modele}`}
                      >
                        <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Onglet Demandes reçues */}
      {activeTab === 'demandes' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'toutes', label: `Toutes (${demandes.length})` },
                { id: 'a_traiter', label: `À traiter (${pendingCount})` },
                { id: 'traitees', label: `Traitées (${demandes.length - pendingCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDemandeFilter(f.id)}
                className={`h-9 rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  demandeFilter === f.id
                    ? 'bg-[#0F172A] text-white'
                    : 'border border-[var(--color-border)] bg-white text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredDemandes.length === 0 ? (
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-ink-muted)]">
              Aucune demande dans cette catégorie pour le moment.
            </div>
          ) : (
            filteredDemandes.map((d) => (
              <div
                key={d.id}
                className={`rounded-xl border bg-[var(--color-surface)] p-5 ${
                  d.traitee ? 'border-[var(--color-border)] opacity-80' : 'border-amber-300'
                }`}
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-subtle)]">
                      <span className="tabular-nums">{formatDateTimeFr(d.date_envoi)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[var(--color-ink)]">
                        {d.vehicule_nom}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-times text-lg font-bold text-[#0F172A]">
                      {d.nom}
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-4 text-sm">
                      <a
                        href={buildTelHref(d.telephone)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-accent)] hover:underline tabular-nums"
                      >
                        <Phone className="h-4 w-4" />
                        <span>{d.telephone}</span>
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          d.telephone,
                          `Bonjour ${d.nom}, suite à votre demande chez ${parametres.nom_entreprise} pour ${d.vehicule_nom}...`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-whatsapp)] hover:underline"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        <span>Répondre sur WhatsApp</span>
                      </a>
                    </div>

                    {d.date_debut && d.date_fin && (
                      <p className="mt-2 text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
                        Période souhaitée : du {formatDateFr(d.date_debut)} au{' '}
                        {formatDateFr(d.date_fin)}
                      </p>
                    )}

                    {d.message && (
                      <p className="mt-2 rounded-lg bg-[var(--color-surface-alt)] p-3 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                        {d.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleDemande(d)}
                    className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border px-4 text-xs font-semibold transition-colors ${
                      d.traitee
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-alt)]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{d.traitee ? 'Traitée' : 'Marquer comme traitée'}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Onglet Paramètres du site */}
      {activeTab === 'parametres' && (
        <form
          onSubmit={handleSaveParams}
          className="mt-6 max-w-3xl space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"
        >
          <div>
            <h2 className="font-times text-xl font-bold text-[#0F172A]">
              Coordonnées et informations générales
            </h2>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              Les modifications sont immédiatement appliquées sur tout le site public.
            </p>
          </div>

          {paramsError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{paramsError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Nom de l’entreprise
              </label>
              <input
                type="text"
                required
                value={paramsForm.nom_entreprise}
                onChange={(e) =>
                  setParamsForm((p) => ({ ...p, nom_entreprise: e.target.value }))
                }
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                E-mail de contact
              </label>
              <input
                type="email"
                required
                value={paramsForm.email}
                onChange={(e) => setParamsForm((p) => ({ ...p, email: e.target.value }))}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Téléphone
              </label>
              <input
                type="text"
                required
                value={paramsForm.telephone}
                onChange={(e) => setParamsForm((p) => ({ ...p, telephone: e.target.value }))}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Numéro WhatsApp (format international)
              </label>
              <input
                type="text"
                required
                value={paramsForm.whatsapp}
                onChange={(e) => setParamsForm((p) => ({ ...p, whatsapp: e.target.value }))}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)]">
              Adresse physique
            </label>
            <input
              type="text"
              required
              value={paramsForm.adresse}
              onChange={(e) => setParamsForm((p) => ({ ...p, adresse: e.target.value }))}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)]">
              Horaires d’ouverture
            </label>
            <input
              type="text"
              required
              value={paramsForm.horaires}
              onChange={(e) => setParamsForm((p) => ({ ...p, horaires: e.target.value }))}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)]">
              Slogan d’accueil
            </label>
            <input
              type="text"
              required
              value={paramsForm.slogan}
              onChange={(e) => setParamsForm((p) => ({ ...p, slogan: e.target.value }))}
              className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)]">
              Conditions générales de location (page À propos)
            </label>
            <textarea
              rows={7}
              value={paramsForm.conditions_generales}
              onChange={(e) =>
                setParamsForm((p) => ({ ...p, conditions_generales: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-[var(--color-border)] p-3 text-sm leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={savingParams}
              className="h-11 rounded-lg bg-[var(--color-accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
            >
              {savingParams ? 'Enregistrement...' : 'Enregistrer les paramètres'}
            </button>
            {paramsSavedToast && (
              <span className="text-xs font-semibold text-emerald-700">
                Paramètres enregistrés et publiés.
              </span>
            )}
          </div>
        </form>
      )}

      {/* Modale ajout / modification véhicule */}
      {editingVehicle !== undefined && (
        <AdminVehicleModal
          vehicule={editingVehicle}
          categories={categories}
          onClose={() => setEditingVehicle(undefined)}
          onSaved={loadAll}
        />
      )}

      {/* Modale confirmation suppression */}
      {confirmDeleteVehicle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-[var(--color-surface)] p-6 shadow-xl">
            <h2 className="font-display text-lg font-bold text-[var(--color-ink)]">
              Supprimer définitivement ce véhicule ?
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
              Vous êtes sur le point de supprimer{' '}
              <strong className="text-[var(--color-ink)]">
                {confirmDeleteVehicle.marque} {confirmDeleteVehicle.modele}
              </strong>
              . Cette action est irréversible. Vous pouvez sinon le masquer pour le conserver en
              base.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteVehicle(null)}
                className="h-10 rounded-lg border border-[var(--color-border)] px-4 text-xs font-semibold text-[var(--color-ink)] disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="h-10 rounded-lg bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? 'Suppression...' : 'Confirmer la suppression'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

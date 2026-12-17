import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  X,
  Upload,
  Star,
  ArrowUp,
  ArrowDown,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import type {
  BoiteVitesses,
  Categorie,
  PhotoVehicule,
  StatutVehicule,
  Vehicule,
} from '../../types';
import { compressImageFile } from '../../utils/format';
import {
  adminAddPhoto,
  adminCreateVehicule,
  adminDeletePhoto,
  adminReorderPhotos,
  adminSetPrincipalPhoto,
  adminUpdateVehicule,
} from '../../api/client';
import VehicleImage from '../../components/VehicleImage';

interface AdminVehicleModalProps {
  vehicule: Vehicule | null;
  categories: Categorie[];
  onClose: () => void;
  onSaved: () => void;
}

export default function AdminVehicleModal({
  vehicule,
  categories,
  onClose,
  onSaved,
}: AdminVehicleModalProps) {
  const isEditing = Boolean(vehicule);

  const [marque, setMarque] = useState(vehicule?.marque || '');
  const [modele, setModele] = useState(vehicule?.modele || '');
  const [annee, setAnnee] = useState(String(vehicule?.annee || 2023));
  const [categorie, setCategorie] = useState(
    String(vehicule?.categorie || categories[0]?.id || 1)
  );
  const [prixParJour, setPrixParJour] = useState(
    String(vehicule?.prix_par_jour || 35000)
  );
  const [caution, setCaution] = useState(String(vehicule?.caution || 150000));
  const [boite, setBoite] = useState<BoiteVitesses>(vehicule?.boite || 'automatique');
  const [carburant, setCarburant] = useState(vehicule?.carburant || 'Essence');
  const [places, setPlaces] = useState(String(vehicule?.places || 5));
  const [climatisation, setClimatisation] = useState(
    vehicule ? vehicule.climatisation : true
  );
  const [statut, setStatut] = useState<StatutVehicule>(vehicule?.statut || 'disponible');
  const [misEnAvant, setMisEnAvant] = useState(vehicule?.mis_en_avant || false);
  const [visible, setVisible] = useState(vehicule ? vehicule.visible : true);
  const [description, setDescription] = useState(vehicule?.description || '');
  const [ageMinimum, setAgeMinimum] = useState(String(vehicule?.age_minimum || 23));
  const [permisExige, setPermisExige] = useState(
    vehicule?.permis_exige || 'Permis B valide depuis 2 ans minimum'
  );
  const [kilometrage, setKilometrage] = useState(
    vehicule?.kilometrage || '250 km / jour inclus'
  );

  // Photos locales (si création) ou persistées via API (si édition)
  const [photos, setPhotos] = useState<PhotoVehicule[]>(vehicule?.photos || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setError(null);
    setPhotoError(null);
    setUploading(true);

    try {
      for (const file of Array.from(files)) {
        const compressedDataUrl = await compressImageFile(file);
        if (isEditing && vehicule) {
          const updated = await adminAddPhoto(vehicule.id, compressedDataUrl, false);
          setPhotos(updated.photos);
        } else {
          setPhotos((prev) => {
            const nextId = Date.now() + Math.floor(Math.random() * 10000);
            const hasMain = prev.some((p) => p.principale);
            return [
              ...prev,
              {
                id: nextId,
                vehicule: 0,
                image: compressedDataUrl,
                principale: !hasMain,
                ordre: prev.length + 1,
              },
            ];
          });
        }
      }
      if (isEditing) onSaved();
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Erreur lors du traitement de la photo.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSetPrincipal = async (photoId: number) => {
    setError(null);
    setPhotoError(null);
    try {
      if (isEditing && vehicule) {
        const updated = await adminSetPrincipalPhoto(vehicule.id, photoId);
        setPhotos(updated.photos);
        onSaved();
      } else {
        setPhotos((prev) =>
          prev.map((p) => ({ ...p, principale: p.id === photoId }))
        );
      }
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Impossible de modifier la photo principale.'
      );
    }
  };

  const handleMovePhoto = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    setPhotoError(null);
    const previous = photos;
    const copy = [...photos];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const ordered = copy.map((p, idx) => ({ ...p, ordre: idx + 1 }));
    setPhotos(ordered);

    try {
      if (isEditing && vehicule) {
        const updated = await adminReorderPhotos(
          vehicule.id,
          ordered.map((p) => p.id)
        );
        setPhotos(updated.photos);
        onSaved();
      }
    } catch (err) {
      setPhotos(previous);
      setPhotoError(
        err instanceof Error ? err.message : 'Impossible de réordonner les photos.'
      );
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    setPhotoError(null);
    try {
      if (isEditing && vehicule) {
        const updated = await adminDeletePhoto(vehicule.id, photoId);
        setPhotos(updated.photos);
        onSaved();
      } else {
        setPhotos((prev) => {
          const remaining = prev.filter((p) => p.id !== photoId);
          if (remaining.length > 0 && !remaining.some((p) => p.principale)) {
            remaining[0].principale = true;
          }
          return remaining.map((p, i) => ({ ...p, ordre: i + 1 }));
        });
      }
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : 'Impossible de supprimer cette photo.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!marque.trim() || !modele.trim()) {
      setError('La marque et le modèle sont obligatoires.');
      return;
    }
    if (Number(prixParJour) <= 0) {
      setError('Le prix par jour doit être supérieur à 0 FCFA.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        marque: marque.trim(),
        modele: modele.trim(),
        annee: Number(annee),
        categorie: Number(categorie),
        prix_par_jour: Math.round(Number(prixParJour)),
        caution: Math.round(Number(caution) || 0),
        boite,
        carburant: carburant.trim(),
        places: Number(places),
        climatisation,
        statut,
        mis_en_avant: misEnAvant,
        visible,
        description: description.trim(),
        age_minimum: Number(ageMinimum) || 23,
        permis_exige: permisExige.trim(),
        kilometrage: kilometrage.trim(),
        ...(isEditing ? {} : { photos }),
      };

      if (isEditing && vehicule) {
        await adminUpdateVehicule(vehicule.id, payload);
      } else {
        await adminCreateVehicule(payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-vehicle-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-[var(--color-surface)] shadow-xl sm:rounded-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4">
          <h2 id="modal-vehicle-title" className="font-display text-lg font-bold text-[var(--color-ink)]">
            {isEditing ? `Modifier ${vehicule?.marque} ${vehicule?.modele}` : 'Ajouter un véhicule'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-alt)]"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Marque *
              </label>
              <input
                type="text"
                required
                value={marque}
                onChange={(e) => setMarque(e.target.value)}
                placeholder="Ex. Toyota"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Modèle *
              </label>
              <input
                type="text"
                required
                value={modele}
                onChange={(e) => setModele(e.target.value)}
                placeholder="Ex. Corolla Sedan"
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Catégorie *
              </label>
              <select
                value={categorie}
                onChange={(e) => setCategorie(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nom}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Année *
              </label>
              <input
                type="number"
                min={2000}
                max={2030}
                required
                value={annee}
                onChange={(e) => setAnnee(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Prix par jour (FCFA) *
              </label>
              <input
                type="number"
                min={1000}
                step={500}
                required
                value={prixParJour}
                onChange={(e) => setPrixParJour(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Caution (FCFA) *
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                required
                value={caution}
                onChange={(e) => setCaution(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Boîte de vitesses
              </label>
              <select
                value={boite}
                onChange={(e) => setBoite(e.target.value as BoiteVitesses)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm"
              >
                <option value="automatique">Automatique</option>
                <option value="manuelle">Manuelle</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Carburant
              </label>
              <select
                value={carburant}
                onChange={(e) => setCarburant(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm"
              >
                <option value="Essence">Essence</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybride">Hybride</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Nombre de places
              </label>
              <input
                type="number"
                min={2}
                max={30}
                value={places}
                onChange={(e) => setPlaces(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Âge minimum du conducteur
              </label>
              <input
                type="number"
                min={18}
                max={35}
                value={ageMinimum}
                onChange={(e) => setAgeMinimum(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Permis exigé
              </label>
              <input
                type="text"
                value={permisExige}
                onChange={(e) => setPermisExige(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Kilométrage inclus
              </label>
              <input
                type="text"
                value={kilometrage}
                onChange={(e) => setKilometrage(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                Statut de disponibilité
              </label>
              <select
                value={statut}
                onChange={(e) => setStatut(e.target.value as StatutVehicule)}
                className="mt-1 h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm"
              >
                <option value="disponible">Disponible</option>
                <option value="loue">Loué actuellement</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 border-y border-[var(--color-border)] py-3 text-sm">
            <label className="inline-flex items-center gap-2 font-medium text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={climatisation}
                onChange={(e) => setClimatisation(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Climatisation</span>
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={misEnAvant}
                onChange={(e) => setMisEnAvant(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Mettre en avant sur l’accueil</span>
            </label>
            <label className="inline-flex items-center gap-2 font-medium text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={visible}
                onChange={(e) => setVisible(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Visible sur le site public</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-ink)]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Atouts du véhicule, confort, équipements..."
              className="mt-1 w-full rounded-lg border border-[var(--color-border)] p-3 text-sm"
            />
          </div>

          {/* Gestion des photos */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-[var(--color-ink)]">
                  Photos du véhicule ({photos.length})
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)]">
                  JPG, PNG ou WebP — redimensionnement et compression automatiques à l’envoi.
                </p>
              </div>
              <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--color-ink)] px-4 text-xs font-semibold text-white hover:bg-slate-800">
                <Upload className="h-4 w-4" />
                <span>{uploading ? 'Compression...' : 'Ajouter des photos'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading}
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {photoError && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{photoError}</span>
              </div>
            )}

            {photos.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id}
                    className="flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5"
                  >
                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-md bg-slate-100">
                      <VehicleImage
                        src={photo.image}
                        alt={`Photo ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--color-ink-muted)] tabular-nums">
                          Ordre #{index + 1}
                        </span>
                        {photo.principale && (
                          <span className="font-semibold text-[var(--color-accent)]">
                            Principale
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleSetPrincipal(photo.id)}
                          title="Définir comme photo principale"
                          className={`inline-flex h-8 items-center gap-1 rounded px-2 text-xs font-medium ${
                            photo.principale
                              ? 'bg-amber-50 text-[var(--color-accent)]'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" />
                          <span>Principale</span>
                        </button>
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMovePhoto(index, -1)}
                          aria-label="Monter"
                          className="inline-flex h-8 w-8 items-center justify-center rounded bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === photos.length - 1}
                          onClick={() => handleMovePhoto(index, 1)}
                          aria-label="Descendre"
                          className="inline-flex h-8 w-8 items-center justify-center rounded bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo.id)}
                          aria-label="Supprimer cette photo"
                          className="inline-flex h-8 w-8 items-center justify-center rounded bg-red-50 text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-11 rounded-lg border border-[var(--color-border)] px-5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-alt)]"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-lg bg-[var(--color-accent)] px-6 text-sm font-semibold text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
            >
              {saving ? 'Enregistrement...' : isEditing ? 'Enregistrer' : 'Créer le véhicule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

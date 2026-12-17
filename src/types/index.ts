export type BoiteVitesses = 'manuelle' | 'automatique';
export type StatutVehicule = 'disponible' | 'loue';

export interface Categorie {
  id: number;
  nom: string;
  slug: string;
  ordre: number;
}

export interface PhotoVehicule {
  id: number;
  vehicule: number;
  image: string;
  principale: boolean;
  ordre: number;
}

export interface Vehicule {
  id: number;
  marque: string;
  modele: string;
  annee: number;
  categorie: number;
  categorie_nom: string;
  categorie_slug: string;
  prix_par_jour: number;
  caution: number;
  boite: BoiteVitesses;
  carburant: string;
  places: number;
  climatisation: boolean;
  description: string;
  statut: StatutVehicule;
  visible: boolean;
  mis_en_avant: boolean;
  age_minimum: number;
  permis_exige: string;
  kilometrage: string;
  photos: PhotoVehicule[];
}

export interface PaginatedVehiculesResponse {
  count: number;
  next: number | null;
  previous: number | null;
  page: number;
  total_pages: number;
  results: Vehicule[];
}

export interface DemandeReservation {
  id: number;
  vehicule: number | null;
  vehicule_nom: string;
  nom: string;
  telephone: string;
  date_debut: string;
  date_fin: string;
  message: string;
  traitee: boolean;
  date_envoi: string;
}

export interface ParametresSite {
  nom_entreprise: string;
  slogan: string;
  telephone: string;
  whatsapp: string;
  adresse: string;
  horaires: string;
  email: string;
  conditions_generales: string;
}

import type {
  Categorie,
  DemandeReservation,
  PaginatedVehiculesResponse,
  ParametresSite,
  Vehicule,
} from '../types';

export interface GetVehiculesParams {
  search?: string;
  categorie?: string | number;
  prix_min?: number | string;
  prix_max?: number | string;
  boite?: string;
  mis_en_avant?: boolean | string;
  page?: number;
  page_size?: number;
}

export interface CreateDemandePayload {
  vehicule?: number | null;
  nom: string;
  telephone: string;
  date_debut?: string;
  date_fin?: string;
  message?: string;
}

export function isRemoteApiEnabled(): boolean;
export function getCategories(): Promise<Categorie[]>;
export function getParametres(): Promise<ParametresSite>;
export function getVehicules(params?: GetVehiculesParams): Promise<PaginatedVehiculesResponse>;
export function getVehiculeById(id: number | string): Promise<Vehicule>;
export function createDemande(payload: CreateDemandePayload): Promise<DemandeReservation>;

export function isAdminAuthenticated(): boolean;
export function touchAdminActivity(): boolean;
export function adminLogin(
  username: string,
  password: string
): Promise<{ authenticated: boolean; username: string }>;
export function adminLogout(): void;

export function adminGetVehicules(): Promise<Vehicule[]>;
export function adminCreateVehicule(
  payload: Partial<Vehicule>
): Promise<Vehicule>;
export function adminUpdateVehicule(
  id: number,
  payload: Partial<Vehicule>
): Promise<Vehicule>;
export function adminToggleStatut(id: number): Promise<Vehicule>;
export function adminToggleVisible(id: number): Promise<Vehicule>;
export function adminDeleteVehicule(id: number): Promise<{ deleted: boolean }>;

export function adminAddPhoto(
  vehiculeId: number,
  imageDataUrl: string,
  principale?: boolean
): Promise<Vehicule>;
export function adminSetPrincipalPhoto(
  vehiculeId: number,
  photoId: number
): Promise<Vehicule>;
export function adminReorderPhotos(
  vehiculeId: number,
  orderedIds: number[]
): Promise<Vehicule>;
export function adminDeletePhoto(
  vehiculeId: number,
  photoId: number
): Promise<Vehicule>;

export function adminGetDemandes(): Promise<DemandeReservation[]>;
export function adminToggleDemandeTraitee(id: number): Promise<DemandeReservation>;
export function adminUpdateParametres(
  payload: Partial<ParametresSite>
): Promise<ParametresSite>;

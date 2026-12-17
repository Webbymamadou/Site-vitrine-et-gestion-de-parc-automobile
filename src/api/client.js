/**
 * Couche d'accès aux données pour « Am business Automobile ».
 *
 * - En production (lorsque VITE_API_BASE_URL est défini, ex. "/api" ou
 *   "https://ambusiness-auto.sn/api"), toutes les opérations interrogent
 *   directement le backend Django REST Framework.
 * - En mode aperçu / local sans serveur Django, un stockage local de
 *   démonstration (localStorage) prend le relais avec des réponses identiques.
 */

const API_BASE_URL = String(import.meta.env?.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

export function isRemoteApiEnabled() {
  return Boolean(API_BASE_URL);
}

let remoteAdminToken = null;
let remoteAdminExpiresAt = 0;
let lastRemoteTouchAt = 0;
let remoteTouchInFlight = false;

function extractApiErrorMessage(data, fallbackMessage) {
  if (!data || typeof data !== 'object') return fallbackMessage;
  if (typeof data.detail === 'string' && data.detail.trim()) return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors[0]) {
    return String(data.non_field_errors[0]);
  }
  for (const val of Object.values(data)) {
    if (Array.isArray(val) && val[0]) return String(val[0]);
    if (typeof val === 'string' && val.trim()) return val;
  }
  return fallbackMessage;
}

async function apiFetch(path, options = {}) {
  const { auth = false, method = 'GET', body } = options;
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    if (!remoteAdminToken || Date.now() >= remoteAdminExpiresAt) {
      remoteAdminToken = null;
      remoteAdminExpiresAt = 0;
      const err = new Error('Session expirée. Veuillez vous reconnecter.');
      err.status = 401;
      throw err;
    }
    headers.Authorization = `Bearer ${remoteAdminToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && auth) {
      remoteAdminToken = null;
      remoteAdminExpiresAt = 0;
    }
    const err = new Error(
      extractApiErrorMessage(data, 'Une erreur est survenue lors de la communication avec le serveur.')
    );
    err.status = response.status;
    throw err;
  }

  return data;
}

const STORAGE_KEYS = {
  CATEGORIES: 'ambusiness_categories_v2',
  VEHICULES: 'ambusiness_vehicules_v2',
  DEMANDES: 'ambusiness_demandes_v2',
  PARAMETRES: 'ambusiness_parametres_v3',
  RATE_LIMIT: 'ambusiness_ratelimit_v2',
  ADMIN_SESSION: 'ambusiness_admin_session_v2',
};

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 4;

const INITIAL_CATEGORIES = [
  { id: 1, nom: 'Citadine', slug: 'citadine', ordre: 1 },
  { id: 2, nom: 'Berline', slug: 'berline', ordre: 2 },
  { id: 3, nom: 'SUV', slug: 'suv', ordre: 3 },
  { id: 4, nom: '4x4', slug: '4x4', ordre: 4 },
  { id: 5, nom: 'Minibus', slug: 'minibus', ordre: 5 },
];

const INITIAL_PARAMETRES = {
  nom_entreprise: 'Am business Automobile',
  slogan: 'La route sénégalaise en toute sérénité, de Dakar aux régions.',
  telephone: '+221 77 060 60 13',
  whatsapp: '+221770606013',
  adresse: 'Patte d’Oie, Keur Yoff, Cité Ataya — Dakar, Sénégal',
  horaires: 'Du lundi au dimanche : 08h00 – 22h00',
  email: 'contact@ambusiness-auto.sn',
  conditions_generales: `1. Âge et permis de conduire
Le conducteur doit être âgé d'au moins 23 ans et être titulaire d'un permis de conduire catégorie B en cours de validité depuis au moins 2 ans (permis sénégalais ou international).

2. Nature de la demande
Toute demande envoyée sur le site (formulaire, WhatsApp ou téléphone) constitue une prise de contact préalable. Elle ne vaut pas réservation ferme tant que le gérant n'a pas confirmé la disponibilité et validé le dossier par téléphone ou en agence.

3. Caution et remise du véhicule
Une pièce d'identité valide (CNI ou passeport) ainsi qu'une caution remboursable sont exigées à la remise des clés. Le montant de la caution dépend de la catégorie du véhicule et est restitué intégralement après vérification de l'état du véhicule au retour.

4. Kilométrage et zone de circulation
Pour les locations à Dakar et dans la région de Thiès / Petite-Côte, le kilométrage journalier est de 250 km/jour (ou illimité selon accord préalable pour les longs séjours). Toute sortie hors de la région de Dakar doit être signalée lors de la confirmation.

5. Carburant et entretien
Le véhicule est remis propre et avec un niveau de carburant relevé conjointement. Il doit être restitué avec le même niveau de carburant. L'entretien mécanique courant est entièrement assuré par Am business Automobile.`,
};

const INITIAL_VEHICULES = [
  {
    id: 1,
    marque: 'Toyota',
    modele: 'Land Cruiser Prado 250',
    annee: 2024,
    categorie: 4,
    prix_par_jour: 95000,
    caution: 300000,
    boite: 'automatique',
    carburant: 'Diesel',
    places: 7,
    climatisation: true,
    description:
      'Nouveau Toyota Land Cruiser Prado 250 noir, 4x4 de prestige parfait pour vos déplacements VIP à Dakar, transferts AIBD et voyages en régions (Saly, Saint-Louis, Sine-Saloum).',
    statut: 'disponible',
    visible: true,
    mis_en_avant: true,
    age_minimum: 25,
    permis_exige: 'Permis B valide depuis 3 ans minimum',
    kilometrage: '250 km / jour inclus (négociable longue durée)',
    photos: [
      {
        id: 101,
        vehicule: 1,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.42.14_175acce4.jpeg',
        principale: true,
        ordre: 1,
      },
    ],
  },
  {
    id: 2,
    marque: 'Toyota',
    modele: 'Land Cruiser 300',
    annee: 2024,
    categorie: 4,
    prix_par_jour: 110000,
    caution: 350000,
    boite: 'automatique',
    carburant: 'Diesel',
    places: 7,
    climatisation: true,
    description:
      'Toyota Land Cruiser 300 noir finition haut de gamme. Confort absolu, climatisation multi-zones et tenue de route impériale pour délégations, missions officielles et longs trajets au Sénégal.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: true,
    age_minimum: 25,
    permis_exige: 'Permis B valide depuis 3 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 201,
        vehicule: 2,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.42.15__1__358cd5dd.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 202,
        vehicule: 2,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.42.15__5__75612b0d.jpeg',
        principale: false,
        ordre: 2,
      },
    ],
  },
  {
    id: 3,
    marque: 'Mercedes-Benz',
    modele: 'Classe V',
    annee: 2023,
    categorie: 5,
    prix_par_jour: 95000,
    caution: 300000,
    boite: 'automatique',
    carburant: 'Diesel',
    places: 7,
    climatisation: true,
    description:
      'Van VIP Mercedes-Benz Classe V noir, idéal pour les transferts aéroport AIBD, séminaires, déplacements d’affaires aux Almadies ou voyages en famille avec un confort salon.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: true,
    age_minimum: 25,
    permis_exige: 'Permis B valide depuis 3 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 301,
        vehicule: 3,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.43.49__1__9dbc88a2.jpeg',
        principale: true,
        ordre: 1,
      },
    ],
  },
  {
    id: 4,
    marque: 'Kia',
    modele: 'Sportage',
    annee: 2023,
    categorie: 3,
    prix_par_jour: 45000,
    caution: 150000,
    boite: 'automatique',
    carburant: 'Essence',
    places: 5,
    climatisation: true,
    description:
      'Kia Sportage dernière génération gris anthracite. SUV moderne, spacieux et très agréable en conduite urbaine à Dakar comme sur l’autoroute vers Saly et Thiès.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: true,
    age_minimum: 23,
    permis_exige: 'Permis B valide depuis 2 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 401,
        vehicule: 4,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.43.49_2492a8ee.jpeg',
        principale: true,
        ordre: 1,
      },
    ],
  },
  {
    id: 5,
    marque: 'Jeep',
    modele: 'Renegade 4x4',
    annee: 2020,
    categorie: 3,
    prix_par_jour: 42000,
    caution: 150000,
    boite: 'automatique',
    carburant: 'Diesel',
    places: 5,
    climatisation: true,
    description:
      'Jeep Renegade 4x4 Diesel avec toit ouvrant panoramique, boîte automatique, caméra de recul et écran tactile. Polyvalent pour la ville et les escapades sur la Petite-Côte.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: true,
    age_minimum: 23,
    permis_exige: 'Permis B valide depuis 2 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 501,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.26__3__a9eef9b6.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 502,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.26__4__4a4dcc9c.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 503,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.26__5__6c3a1f3b.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 504,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.27__1__6554aacd.jpeg',
        principale: false,
        ordre: 4,
      },
      {
        id: 505,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.24_21aefb44.jpeg',
        principale: false,
        ordre: 5,
      },
      {
        id: 506,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.26__1__bafcad5e.jpeg',
        principale: false,
        ordre: 6,
      },
      {
        id: 507,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.27__4__4d4f15c7.jpeg',
        principale: false,
        ordre: 7,
      },
      {
        id: 508,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.25__4__2990823e.jpeg',
        principale: false,
        ordre: 8,
      },
      {
        id: 509,
        vehicule: 5,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.45.26_a10dd450.jpeg',
        principale: false,
        ordre: 9,
      },
    ],
  },
  {
    id: 6,
    marque: 'Peugeot',
    modele: '308 BlueHDi',
    annee: 2019,
    categorie: 1,
    prix_par_jour: 28000,
    caution: 100000,
    boite: 'manuelle',
    carburant: 'Diesel',
    places: 5,
    climatisation: true,
    description:
      'Peugeot 308 blanche économique et maniable, idéale pour circuler dans Dakar Plateau, Almadies ou Mermoz avec une faible consommation de carburant et climatisation efficace.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: true,
    age_minimum: 21,
    permis_exige: 'Permis B valide depuis 2 ans minimum',
    kilometrage: '200 km / jour inclus',
    photos: [
      {
        id: 601,
        vehicule: 6,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.40_7da8c58c.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 602,
        vehicule: 6,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.41__1__b7ce52ca.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 603,
        vehicule: 6,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.40__1__8b09ad14.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 604,
        vehicule: 6,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.41_b8dd6a64.jpeg',
        principale: false,
        ordre: 4,
      },
    ],
  },
  {
    id: 7,
    marque: 'Mazda',
    modele: 'CX-5 AWD',
    annee: 2019,
    categorie: 3,
    prix_par_jour: 40000,
    caution: 150000,
    boite: 'automatique',
    carburant: 'Essence',
    places: 5,
    climatisation: true,
    description:
      'Mazda CX-5 AWD bleu nuit à transmission intégrale. Grand confort de suspension, habitacle soigné et coffre généreux pour vos déplacements professionnels ou familiaux.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: false,
    age_minimum: 23,
    permis_exige: 'Permis B valide depuis 2 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 701,
        vehicule: 7,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.37__1__84dcf4bb.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 702,
        vehicule: 7,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.37_8bbe4903.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 703,
        vehicule: 7,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.36_f52a81d2.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 704,
        vehicule: 7,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.36__1__f148df7a.jpeg',
        principale: false,
        ordre: 4,
      },
    ],
  },
  {
    id: 8,
    marque: 'Toyota',
    modele: 'Hilux Double Cabine',
    annee: 2021,
    categorie: 4,
    prix_par_jour: 60000,
    caution: 200000,
    boite: 'manuelle',
    carburant: 'Diesel',
    places: 5,
    climatisation: true,
    description:
      'Pick-up Toyota Hilux Double Cabine blanc, intérieur cuir noir et benne spacieuse. Parfait pour les missions terrain, chantiers et déplacements dans les régions du Sénégal.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: false,
    age_minimum: 25,
    permis_exige: 'Permis B valide depuis 3 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 801,
        vehicule: 8,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.44.41__1__67f75454.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 802,
        vehicule: 8,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.44.40_f0c3a0b8.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 803,
        vehicule: 8,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.44.40__1__df73e22b.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 804,
        vehicule: 8,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.44.41_c996422f.jpeg',
        principale: false,
        ordre: 4,
      },
      {
        id: 805,
        vehicule: 8,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.44.41__4__ffe70403.jpeg',
        principale: false,
        ordre: 5,
      },
      {
        id: 806,
        vehicule: 8,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.44.42__1__66bc8100.jpeg',
        principale: false,
        ordre: 6,
      },
    ],
  },
  {
    id: 9,
    marque: 'Mitsubishi',
    modele: 'Pajero Sport 4x4',
    annee: 2022,
    categorie: 4,
    prix_par_jour: 75000,
    caution: 250000,
    boite: 'automatique',
    carburant: 'Diesel',
    places: 7,
    climatisation: true,
    description:
      'Mitsubishi Pajero Sport blanc 7 places avec sellerie cuir beige, boîte automatique et garde au sol élevée. Adapté aux trajets urbains comme aux pistes en région.',
    statut: 'loue',
    visible: true,
    mis_en_avant: false,
    age_minimum: 25,
    permis_exige: 'Permis B valide depuis 3 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 901,
        vehicule: 9,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.25__2__e8ea573d.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 902,
        vehicule: 9,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.25__3__f550a5de.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 903,
        vehicule: 9,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.26_ae5c13e0.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 904,
        vehicule: 9,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.26__2__9b253785.jpeg',
        principale: false,
        ordre: 4,
      },
      {
        id: 905,
        vehicule: 9,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.26__3__b04f5472.jpeg',
        principale: false,
        ordre: 5,
      },
      {
        id: 906,
        vehicule: 9,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.26__1__48d49252.jpeg',
        principale: false,
        ordre: 6,
      },
    ],
  },
  {
    id: 10,
    marque: 'SsangYong',
    modele: 'Tivoli',
    annee: 2019,
    categorie: 3,
    prix_par_jour: 35000,
    caution: 120000,
    boite: 'automatique',
    carburant: 'Diesel',
    places: 5,
    climatisation: true,
    description:
      'SUV compact bicolore noir et toit blanc, équipé d’une boîte automatique souple et d’un écran multimédia. Tarif maîtrisé pour vos déplacements quotidiens à Dakar.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: false,
    age_minimum: 23,
    permis_exige: 'Permis B valide depuis 2 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 1001,
        vehicule: 10,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.26__4__20286c68.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 1002,
        vehicule: 10,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.27__2__bd3562a8.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 1003,
        vehicule: 10,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.28__1__6406ede8.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 1004,
        vehicule: 10,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.28_234975e0.jpeg',
        principale: false,
        ordre: 4,
      },
      {
        id: 1005,
        vehicule: 10,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.27_9d150d00.jpeg',
        principale: false,
        ordre: 5,
      },
    ],
  },
  {
    id: 11,
    marque: 'Mitsubishi',
    modele: 'L200 DI-D',
    annee: 2020,
    categorie: 4,
    prix_par_jour: 55000,
    caution: 200000,
    boite: 'manuelle',
    carburant: 'Diesel',
    places: 5,
    climatisation: true,
    description:
      'Pick-up robuste Mitsubishi L200 DI-D gris argent à double cabine et marchepieds, adapté aux chantiers, déplacements techniques et routes régionales.',
    statut: 'loue',
    visible: true,
    mis_en_avant: false,
    age_minimum: 23,
    permis_exige: 'Permis B valide depuis 2 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 1101,
        vehicule: 11,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.18__3__a5dd857b.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 1102,
        vehicule: 11,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.18__1__aabdd7cd.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 1103,
        vehicule: 11,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.18__2__f6580435.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 1104,
        vehicule: 11,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.17_2c3c2f47.jpeg',
        principale: false,
        ordre: 4,
      },
      {
        id: 1105,
        vehicule: 11,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.25_f3294c30.jpeg',
        principale: false,
        ordre: 5,
      },
    ],
  },
  {
    id: 12,
    marque: 'Mercedes-Benz',
    modele: 'Citan Tourer 111 CDI',
    annee: 2019,
    categorie: 5,
    prix_par_jour: 38000,
    caution: 150000,
    boite: 'manuelle',
    carburant: 'Diesel',
    places: 5,
    climatisation: true,
    description:
      'Ludospace familial Mercedes-Benz Citan Tourer 111 CDI marron avec coffre de toit grande capacité et doubles portes latérales coulissantes. Idéal transferts AIBD avec bagages.',
    statut: 'disponible',
    visible: true,
    mis_en_avant: false,
    age_minimum: 23,
    permis_exige: 'Permis B valide depuis 2 ans minimum',
    kilometrage: '250 km / jour inclus',
    photos: [
      {
        id: 1201,
        vehicule: 12,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.23_26095487.jpeg',
        principale: true,
        ordre: 1,
      },
      {
        id: 1202,
        vehicule: 12,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.24_38849be4.jpeg',
        principale: false,
        ordre: 2,
      },
      {
        id: 1203,
        vehicule: 12,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.24__4__a75a8b5a.jpeg',
        principale: false,
        ordre: 3,
      },
      {
        id: 1204,
        vehicule: 12,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.24__2__033e9cab.jpeg',
        principale: false,
        ordre: 4,
      },
      {
        id: 1205,
        vehicule: 12,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.24__1__01ca4326.jpeg',
        principale: false,
        ordre: 5,
      },
      {
        id: 1206,
        vehicule: 12,
        image: '/assets/aistudio/WhatsApp_Image_2026-12-04_at_14.41.25__1__635e9b15.jpeg',
        principale: false,
        ordre: 6,
      },
    ],
  },
];

const INITIAL_DEMANDES = [
  {
    id: 1,
    vehicule: 1,
    vehicule_nom: 'Toyota Land Cruiser Prado 250',
    nom: 'Moussa Ndiaye',
    telephone: '+221 77 412 88 90',
    date_debut: '2026-12-15',
    date_fin: '2026-12-19',
    message: 'Déplacement professionnel vers Saly et Mbour, besoin d’un véhicule avec climatisation arrière.',
    traitee: false,
    date_envoi: '2026-12-11T09:15:00Z',
  },
  {
    id: 2,
    vehicule: 6,
    vehicule_nom: 'Peugeot 308 BlueHDi',
    nom: 'Aminata Diallo',
    telephone: '+221 78 520 14 33',
    date_debut: '2026-12-14',
    date_fin: '2026-12-16',
    message: 'Récupération souhaitée près des Almadies.',
    traitee: true,
    date_envoi: '2026-12-10T16:40:00Z',
  },
];

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      throw new Error(
        'Espace de stockage local saturé par la taille des photos. Réduisez le nombre de photos ajoutées en mode démo (en production, elles sont stockées sur le serveur).'
      );
    }
    throw err;
  }
}

function ensureInitialized() {
  readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  readStore(STORAGE_KEYS.DEMANDES, INITIAL_DEMANDES);
  readStore(STORAGE_KEYS.PARAMETRES, INITIAL_PARAMETRES);
}

function enrichVehicule(vehicule, categories) {
  const cat = categories.find((c) => c.id === Number(vehicule.categorie));
  const sortedPhotos = [...(vehicule.photos || [])].sort((a, b) => {
    if (a.principale !== b.principale) return a.principale ? -1 : 1;
    return a.ordre - b.ordre;
  });
  return {
    ...vehicule,
    categorie: Number(vehicule.categorie),
    categorie_nom: cat ? cat.nom : 'Autre',
    categorie_slug: cat ? cat.slug : 'autre',
    photos: sortedPhotos,
  };
}

function validatePhoneServerSide(phone) {
  const cleaned = String(phone || '').trim().replace(/[\s().-]/g, '');
  const localSenegal = /^(7[05678]|33)\d{7}$/;
  const intlSenegal = /^(\+221|00221)(7[05678]|33)\d{7}$/;
  const intlGeneral = /^(\+|00)[1-9]\d{7,14}$/;
  return localSenegal.test(cleaned) || intlSenegal.test(cleaned) || intlGeneral.test(cleaned);
}

// ==========================================
// ENDPOINTS PUBLICS (miroir exact de Django)
// ==========================================

/**
 * GET /api/categories/
 */
export async function getCategories() {
  if (isRemoteApiEnabled()) {
    return apiFetch('/categories/');
  }
  ensureInitialized();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  return [...categories].sort((a, b) => a.ordre - b.ordre);
}

/**
 * GET /api/parametres/
 */
export async function getParametres() {
  if (isRemoteApiEnabled()) {
    return apiFetch('/parametres/');
  }
  ensureInitialized();
  return readStore(STORAGE_KEYS.PARAMETRES, INITIAL_PARAMETRES);
}

/**
 * GET /api/vehicules/
 * Paramètres supportés : search, categorie (slug ou id), prix_min, prix_max, boite, mis_en_avant, page, page_size
 */
export async function getVehicules(params = {}) {
  if (isRemoteApiEnabled()) {
    const query = new URLSearchParams();
    if (params.search && String(params.search).trim() !== '') {
      query.set('search', String(params.search).trim());
    }
    if (params.categorie && params.categorie !== 'toutes') {
      query.set('categorie', String(params.categorie));
    }
    if (params.boite && params.boite !== 'toutes') {
      query.set('boite', String(params.boite));
    }
    if (params.prix_min !== undefined && params.prix_min !== null && params.prix_min !== '') {
      query.set('prix_min', String(params.prix_min));
    }
    if (params.prix_max !== undefined && params.prix_max !== null && params.prix_max !== '') {
      query.set('prix_max', String(params.prix_max));
    }
    if (params.mis_en_avant === true || params.mis_en_avant === 'true') {
      query.set('mis_en_avant', 'true');
    }
    if (params.page) {
      query.set('page', String(params.page));
    }
    if (params.page_size) {
      query.set('page_size', String(params.page_size));
    }
    const qs = query.toString();
    return apiFetch(`/vehicules/${qs ? `?${qs}` : ''}`);
  }

  ensureInitialized();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const rawVehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);

  // Règle métier : les véhicules masqués n'apparaissent jamais côté public
  let items = rawVehicules
    .filter((v) => v.visible === true)
    .map((v) => enrichVehicule(v, categories));

  if (params.search && String(params.search).trim() !== '') {
    const normalize = (str) =>
      String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    const q = normalize(params.search.trim());
    items = items.filter((v) => {
      const haystack = normalize(
        `${v.marque} ${v.modele} ${v.categorie_nom} ${v.carburant} ${v.boite} ${v.annee}`
      );
      return haystack.includes(q);
    });
  }

  if (params.categorie && params.categorie !== 'toutes') {
    const filterVal = String(params.categorie).toLowerCase();
    items = items.filter(
      (v) => String(v.categorie) === filterVal || v.categorie_slug.toLowerCase() === filterVal
    );
  }

  if (params.boite && params.boite !== 'toutes') {
    items = items.filter((v) => v.boite === params.boite);
  }

  if (params.prix_min !== undefined && params.prix_min !== null && params.prix_min !== '') {
    const min = Number(params.prix_min);
    if (!Number.isNaN(min)) {
      items = items.filter((v) => v.prix_par_jour >= min);
    }
  }

  if (params.prix_max !== undefined && params.prix_max !== null && params.prix_max !== '') {
    const max = Number(params.prix_max);
    if (!Number.isNaN(max)) {
      items = items.filter((v) => v.prix_par_jour <= max);
    }
  }

  if (params.mis_en_avant === true || params.mis_en_avant === 'true') {
    items = items.filter((v) => v.mis_en_avant === true);
  }

  // Trier : disponibles puis loués, puis les plus mis en avant
  items.sort((a, b) => {
    if (a.mis_en_avant !== b.mis_en_avant) return a.mis_en_avant ? -1 : 1;
    if (a.statut !== b.statut) return a.statut === 'disponible' ? -1 : 1;
    return a.id - b.id;
  });

  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.max(1, Number(params.page_size) || 12);
  const count = items.length;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const offset = (page - 1) * pageSize;
  const results = items.slice(offset, offset + pageSize);

  return {
    count,
    page,
    total_pages: totalPages,
    next: page < totalPages ? page + 1 : null,
    previous: page > 1 ? page - 1 : null,
    results,
  };
}

/**
 * GET /api/vehicules/{id}/
 */
export async function getVehiculeById(id) {
  if (isRemoteApiEnabled()) {
    return apiFetch(`/vehicules/${encodeURIComponent(String(id))}/`);
  }
  ensureInitialized();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const found = vehicules.find((v) => v.id === Number(id) && v.visible === true);
  if (!found) {
    const err = new Error('Véhicule introuvable.');
    err.status = 404;
    throw err;
  }
  return enrichVehicule(found, categories);
}

/**
 * POST /api/demandes/
 */
export async function createDemande(payload) {
  if (isRemoteApiEnabled()) {
    return apiFetch('/demandes/', {
      method: 'POST',
      body: {
        vehicule: payload.vehicule ? Number(payload.vehicule) : null,
        nom: String(payload.nom || '').trim(),
        telephone: String(payload.telephone || '').trim(),
        date_debut: payload.date_debut ? String(payload.date_debut).trim() : null,
        date_fin: payload.date_fin ? String(payload.date_fin).trim() : null,
        message: String(payload.message || '').trim(),
      },
    });
  }

  ensureInitialized();

  // Vérification anti-spam (throttling)
  const now = Date.now();
  const attempts = readStore(STORAGE_KEYS.RATE_LIMIT, []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (attempts.length >= RATE_LIMIT_MAX_REQUESTS) {
    const err = new Error(
      'Trop de demandes envoyées sur une courte période. Merci de patienter quelques minutes ou de nous appeler directement.'
    );
    err.status = 429;
    throw err;
  }

  const nom = String(payload.nom || '').trim();
  const telephone = String(payload.telephone || '').trim();
  const dateDebut = String(payload.date_debut || '').trim();
  const dateFin = String(payload.date_fin || '').trim();
  const message = String(payload.message || '').trim();
  const vehiculeId = payload.vehicule ? Number(payload.vehicule) : null;

  if (nom.length < 2) {
    throw new Error('Veuillez indiquer votre nom complet.');
  }
  if (!validatePhoneServerSide(telephone)) {
    throw new Error('Numéro de téléphone invalide (format sénégalais ou international requis).');
  }

  let vehiculeNom = 'Demande de contact / Renseignement général';
  if (vehiculeId !== null) {
    if (!dateDebut || !dateFin) {
      throw new Error('Veuillez sélectionner une date de début et une date de fin.');
    }
    if (new Date(dateFin) <= new Date(dateDebut)) {
      throw new Error('La date de fin doit être postérieure à la date de début.');
    }
    const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
    const v = vehicules.find((item) => item.id === vehiculeId && item.visible === true);
    if (!v) {
      throw new Error('Le véhicule sélectionné n’est plus disponible au catalogue.');
    }
    vehiculeNom = `${v.marque} ${v.modele}`;
  } else {
    if (!message || message.length < 5) {
      throw new Error('Veuillez rédiger un court message.');
    }
  }

  const demandes = readStore(STORAGE_KEYS.DEMANDES, INITIAL_DEMANDES);
  const nextId = demandes.reduce((max, d) => Math.max(max, d.id), 0) + 1;
  const created = {
    id: nextId,
    vehicule: vehiculeId,
    vehicule_nom: vehiculeNom,
    nom,
    telephone,
    date_debut: dateDebut,
    date_fin: dateFin,
    message,
    traitee: false,
    date_envoi: new Date().toISOString(),
  };

  demandes.unshift(created);
  writeStore(STORAGE_KEYS.DEMANDES, demandes);

  attempts.push(now);
  writeStore(STORAGE_KEYS.RATE_LIMIT, attempts);

  return created;
}

// ==========================================
// ESPACE D'ADMINISTRATION (gérant)
// ==========================================

export function isAdminAuthenticated() {
  if (isRemoteApiEnabled()) {
    if (!remoteAdminToken || Date.now() >= remoteAdminExpiresAt) {
      remoteAdminToken = null;
      remoteAdminExpiresAt = 0;
      return false;
    }
    return true;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    if (!raw) return false;
    const session = JSON.parse(raw);
    if (!session || !session.lastActivity) return false;
    if (Date.now() - session.lastActivity > INACTIVITY_TIMEOUT_MS) {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function touchAdminActivity() {
  if (isRemoteApiEnabled()) {
    if (!remoteAdminToken || Date.now() >= remoteAdminExpiresAt) {
      remoteAdminToken = null;
      remoteAdminExpiresAt = 0;
      return false;
    }
    const now = Date.now();
    if (!remoteTouchInFlight && now - lastRemoteTouchAt >= 60_000) {
      remoteTouchInFlight = true;
      lastRemoteTouchAt = now;
      apiFetch('/admin/touch/', { method: 'POST', auth: true })
        .then((res) => {
          if (res?.token) {
            remoteAdminToken = res.token;
            remoteAdminExpiresAt = Date.now() + (Number(res.expires_in) || 900) * 1000;
          }
        })
        .catch(() => {
          // L'expiration sera gérée lors de la prochaine vérification ou requête authentifiée
        })
        .finally(() => {
          remoteTouchInFlight = false;
        });
    }
    return true;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    if (!raw) return false;
    const session = JSON.parse(raw);
    if (Date.now() - session.lastActivity > INACTIVITY_TIMEOUT_MS) {
      localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
      return false;
    }
    session.lastActivity = Date.now();
    localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export async function adminLogin(username, password) {
  if (isRemoteApiEnabled()) {
    const data = await apiFetch('/admin/login/', {
      method: 'POST',
      body: {
        username: String(username || '').trim(),
        password: String(password || ''),
      },
    });
    remoteAdminToken = data.token;
    remoteAdminExpiresAt = Date.now() + (Number(data.expires_in) || 900) * 1000;
    lastRemoteTouchAt = Date.now();
    return { authenticated: true, username: data.username };
  }

  ensureInitialized();
  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '');
  if (cleanUser === 'gerant' && cleanPass === 'Dakar2026!') {
    localStorage.setItem(
      STORAGE_KEYS.ADMIN_SESSION,
      JSON.stringify({
        username: 'gerant',
        lastActivity: Date.now(),
      })
    );
    return { authenticated: true, username: 'gerant' };
  }
  throw new Error('Identifiant ou mot de passe incorrect.');
}

export function adminLogout() {
  if (isRemoteApiEnabled()) {
    remoteAdminToken = null;
    remoteAdminExpiresAt = 0;
    lastRemoteTouchAt = 0;
    return;
  }
  localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
}

function assertAdmin() {
  if (!isAdminAuthenticated()) {
    const err = new Error('Session expirée. Veuillez vous reconnecter.');
    err.status = 401;
    throw err;
  }
  touchAdminActivity();
}

export async function adminGetVehicules() {
  if (isRemoteApiEnabled()) {
    return apiFetch('/admin/vehicules/', { auth: true });
  }
  assertAdmin();
  ensureInitialized();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  return vehicules.map((v) => enrichVehicule(v, categories)).sort((a, b) => b.id - a.id);
}

export async function adminCreateVehicule(payload) {
  if (isRemoteApiEnabled()) {
    return apiFetch('/admin/vehicules/', {
      method: 'POST',
      auth: true,
      body: payload,
    });
  }
  assertAdmin();
  ensureInitialized();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const nextId = vehicules.reduce((max, v) => Math.max(max, v.id), 0) + 1;

  const newVehicule = {
    id: nextId,
    marque: String(payload.marque || '').trim(),
    modele: String(payload.modele || '').trim(),
    annee: Number(payload.annee) || new Date().getFullYear(),
    categorie: Number(payload.categorie) || 1,
    prix_par_jour: Math.round(Number(payload.prix_par_jour) || 0),
    caution: Math.round(Number(payload.caution) || 0),
    boite: payload.boite === 'automatique' ? 'automatique' : 'manuelle',
    carburant: String(payload.carburant || 'Essence').trim(),
    places: Math.max(2, Number(payload.places) || 5),
    climatisation: Boolean(payload.climatisation),
    description: String(payload.description || '').trim(),
    statut: payload.statut === 'loue' ? 'loue' : 'disponible',
    visible: payload.visible !== undefined ? Boolean(payload.visible) : true,
    mis_en_avant: Boolean(payload.mis_en_avant),
    age_minimum: Number(payload.age_minimum) || 23,
    permis_exige: String(payload.permis_exige || 'Permis B valide depuis 2 ans minimum').trim(),
    kilometrage: String(payload.kilometrage || '250 km / jour inclus').trim(),
    photos: Array.isArray(payload.photos)
      ? payload.photos.map((p, idx) => ({
          id: nextId * 100 + idx + 1,
          vehicule: nextId,
          image: p.image,
          principale: Boolean(p.principale),
          ordre: idx + 1,
        }))
      : [],
  };

  vehicules.push(newVehicule);
  writeStore(STORAGE_KEYS.VEHICULES, vehicules);
  return enrichVehicule(newVehicule, categories);
}

export async function adminUpdateVehicule(id, payload) {
  if (isRemoteApiEnabled()) {
    return apiFetch(`/admin/vehicules/${encodeURIComponent(String(id))}/`, {
      method: 'PATCH',
      auth: true,
      body: payload,
    });
  }
  assertAdmin();
  ensureInitialized();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const idx = vehicules.findIndex((v) => v.id === Number(id));
  if (idx === -1) throw new Error('Véhicule introuvable.');

  const current = vehicules[idx];
  const updated = {
    ...current,
    marque: payload.marque !== undefined ? String(payload.marque).trim() : current.marque,
    modele: payload.modele !== undefined ? String(payload.modele).trim() : current.modele,
    annee: payload.annee !== undefined ? Number(payload.annee) : current.annee,
    categorie: payload.categorie !== undefined ? Number(payload.categorie) : current.categorie,
    prix_par_jour:
      payload.prix_par_jour !== undefined
        ? Math.round(Number(payload.prix_par_jour))
        : current.prix_par_jour,
    caution:
      payload.caution !== undefined ? Math.round(Number(payload.caution)) : current.caution,
    boite: payload.boite !== undefined ? payload.boite : current.boite,
    carburant: payload.carburant !== undefined ? String(payload.carburant).trim() : current.carburant,
    places: payload.places !== undefined ? Number(payload.places) : current.places,
    climatisation:
      payload.climatisation !== undefined ? Boolean(payload.climatisation) : current.climatisation,
    description:
      payload.description !== undefined ? String(payload.description).trim() : current.description,
    statut: payload.statut !== undefined ? payload.statut : current.statut,
    visible: payload.visible !== undefined ? Boolean(payload.visible) : current.visible,
    mis_en_avant:
      payload.mis_en_avant !== undefined ? Boolean(payload.mis_en_avant) : current.mis_en_avant,
    age_minimum: payload.age_minimum !== undefined ? Number(payload.age_minimum) : current.age_minimum,
    permis_exige:
      payload.permis_exige !== undefined ? String(payload.permis_exige).trim() : current.permis_exige,
    kilometrage:
      payload.kilometrage !== undefined ? String(payload.kilometrage).trim() : current.kilometrage,
  };

  vehicules[idx] = updated;
  writeStore(STORAGE_KEYS.VEHICULES, vehicules);
  return enrichVehicule(updated, categories);
}

export async function adminToggleStatut(id) {
  if (isRemoteApiEnabled()) {
    return apiFetch(`/admin/vehicules/${encodeURIComponent(String(id))}/toggle-statut/`, {
      method: 'POST',
      auth: true,
    });
  }
  assertAdmin();
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const target = vehicules.find((v) => v.id === Number(id));
  if (!target) throw new Error('Véhicule introuvable.');
  const nextStatut = target.statut === 'disponible' ? 'loue' : 'disponible';
  return adminUpdateVehicule(id, { statut: nextStatut });
}

export async function adminToggleVisible(id) {
  if (isRemoteApiEnabled()) {
    return apiFetch(`/admin/vehicules/${encodeURIComponent(String(id))}/toggle-visible/`, {
      method: 'POST',
      auth: true,
    });
  }
  assertAdmin();
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const target = vehicules.find((v) => v.id === Number(id));
  if (!target) throw new Error('Véhicule introuvable.');
  return adminUpdateVehicule(id, { visible: !target.visible });
}

export async function adminDeleteVehicule(id) {
  if (isRemoteApiEnabled()) {
    await apiFetch(`/admin/vehicules/${encodeURIComponent(String(id))}/`, {
      method: 'DELETE',
      auth: true,
    });
    return { deleted: true };
  }
  assertAdmin();
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const next = vehicules.filter((v) => v.id !== Number(id));
  writeStore(STORAGE_KEYS.VEHICULES, next);
  return { deleted: true };
}

export async function adminAddPhoto(vehiculeId, imageDataUrl, principale = false) {
  if (isRemoteApiEnabled()) {
    return apiFetch(`/admin/vehicules/${encodeURIComponent(String(vehiculeId))}/photos/`, {
      method: 'POST',
      auth: true,
      body: { image: imageDataUrl, principale: Boolean(principale) },
    });
  }
  assertAdmin();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const idx = vehicules.findIndex((v) => v.id === Number(vehiculeId));
  if (idx === -1) throw new Error('Véhicule introuvable.');

  const photos = [...(vehicules[idx].photos || [])];
  const nextPhotoId =
    photos.reduce((max, p) => Math.max(max, Number(p.id) || 0), Date.now()) + 1;
  const shouldBeMain = principale || photos.length === 0;

  if (shouldBeMain) {
    photos.forEach((p) => {
      p.principale = false;
    });
  }

  photos.push({
    id: nextPhotoId,
    vehicule: Number(vehiculeId),
    image: imageDataUrl,
    principale: shouldBeMain,
    ordre: photos.length + 1,
  });

  vehicules[idx].photos = photos;
  writeStore(STORAGE_KEYS.VEHICULES, vehicules);
  return enrichVehicule(vehicules[idx], categories);
}

export async function adminSetPrincipalPhoto(vehiculeId, photoId) {
  if (isRemoteApiEnabled()) {
    return apiFetch(
      `/admin/vehicules/${encodeURIComponent(String(vehiculeId))}/photos/${encodeURIComponent(
        String(photoId)
      )}/principal/`,
      {
        method: 'POST',
        auth: true,
      }
    );
  }
  assertAdmin();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const idx = vehicules.findIndex((v) => v.id === Number(vehiculeId));
  if (idx === -1) throw new Error('Véhicule introuvable.');

  vehicules[idx].photos = (vehicules[idx].photos || []).map((p) => ({
    ...p,
    principale: p.id === Number(photoId),
  }));

  writeStore(STORAGE_KEYS.VEHICULES, vehicules);
  return enrichVehicule(vehicules[idx], categories);
}

export async function adminReorderPhotos(vehiculeId, orderedIds) {
  if (isRemoteApiEnabled()) {
    return apiFetch(
      `/admin/vehicules/${encodeURIComponent(String(vehiculeId))}/photos/reorder/`,
      {
        method: 'POST',
        auth: true,
        body: { ordered_ids: orderedIds },
      }
    );
  }
  assertAdmin();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const idx = vehicules.findIndex((v) => v.id === Number(vehiculeId));
  if (idx === -1) throw new Error('Véhicule introuvable.');

  const map = new Map((vehicules[idx].photos || []).map((p) => [p.id, p]));
  const reordered = [];
  orderedIds.forEach((pid, index) => {
    const item = map.get(Number(pid));
    if (item) {
      reordered.push({ ...item, ordre: index + 1 });
    }
  });
  vehicules[idx].photos = reordered;
  writeStore(STORAGE_KEYS.VEHICULES, vehicules);
  return enrichVehicule(vehicules[idx], categories);
}

export async function adminDeletePhoto(vehiculeId, photoId) {
  if (isRemoteApiEnabled()) {
    return apiFetch(
      `/admin/vehicules/${encodeURIComponent(String(vehiculeId))}/photos/${encodeURIComponent(
        String(photoId)
      )}/`,
      {
        method: 'DELETE',
        auth: true,
      }
    );
  }
  assertAdmin();
  const categories = readStore(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const vehicules = readStore(STORAGE_KEYS.VEHICULES, INITIAL_VEHICULES);
  const idx = vehicules.findIndex((v) => v.id === Number(vehiculeId));
  if (idx === -1) throw new Error('Véhicule introuvable.');

  const remaining = (vehicules[idx].photos || []).filter((p) => p.id !== Number(photoId));
  if (remaining.length > 0 && !remaining.some((p) => p.principale)) {
    remaining[0].principale = true;
  }
  remaining.forEach((p, i) => {
    p.ordre = i + 1;
  });

  vehicules[idx].photos = remaining;
  writeStore(STORAGE_KEYS.VEHICULES, vehicules);
  return enrichVehicule(vehicules[idx], categories);
}

export async function adminGetDemandes() {
  if (isRemoteApiEnabled()) {
    return apiFetch('/admin/demandes/', { auth: true });
  }
  assertAdmin();
  ensureInitialized();
  const demandes = readStore(STORAGE_KEYS.DEMANDES, INITIAL_DEMANDES);
  return [...demandes].sort(
    (a, b) => new Date(b.date_envoi).getTime() - new Date(a.date_envoi).getTime()
  );
}

export async function adminToggleDemandeTraitee(id) {
  if (isRemoteApiEnabled()) {
    return apiFetch(
      `/admin/demandes/${encodeURIComponent(String(id))}/toggle-traitee/`,
      {
        method: 'POST',
        auth: true,
      }
    );
  }
  assertAdmin();
  const demandes = readStore(STORAGE_KEYS.DEMANDES, INITIAL_DEMANDES);
  const idx = demandes.findIndex((d) => d.id === Number(id));
  if (idx === -1) throw new Error('Demande introuvable.');
  demandes[idx].traitee = !demandes[idx].traitee;
  writeStore(STORAGE_KEYS.DEMANDES, demandes);
  return demandes[idx];
}

export async function adminUpdateParametres(payload) {
  if (isRemoteApiEnabled()) {
    return apiFetch('/admin/parametres/', {
      method: 'PATCH',
      auth: true,
      body: payload,
    });
  }
  assertAdmin();
  const current = readStore(STORAGE_KEYS.PARAMETRES, INITIAL_PARAMETRES);
  const updated = {
    ...current,
    nom_entreprise: String(payload.nom_entreprise ?? current.nom_entreprise).trim(),
    slogan: String(payload.slogan ?? current.slogan).trim(),
    telephone: String(payload.telephone ?? current.telephone).trim(),
    whatsapp: String(payload.whatsapp ?? current.whatsapp).trim(),
    adresse: String(payload.adresse ?? current.adresse).trim(),
    horaires: String(payload.horaires ?? current.horaires).trim(),
    email: String(payload.email ?? current.email).trim(),
    conditions_generales: String(
      payload.conditions_generales ?? current.conditions_generales
    ).trim(),
  };
  writeStore(STORAGE_KEYS.PARAMETRES, updated);
  return updated;
}

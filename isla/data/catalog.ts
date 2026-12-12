import type { PhotoSlug } from '../lib/media';

export type Category = 'place' | 'hotel' | 'flight' | 'resort';

export type OfferIcon = 'bed' | 'dinner' | 'tub' | 'ac' | 'wifi' | 'pool' | 'spa' | 'gym' | 'breakfast' | 'parking' | 'boat';
export type Offer = { icon: OfferIcon; label: string };

export type Review = { name: string; rating: number; when: string; text: string };

export type Stay = {
  id: string;
  kind: 'hotel' | 'resort';
  name: string;
  city: string;
  country: string;
  rating: number;
  reviewCount: number;
  /** USD per night. */
  price: number;
  photo: PhotoSlug;
  gallery: PhotoSlug[];
  offers: Offer[];
  description: string;
  rooms: { id: string; name: string; sleeps: number; extra: number }[];
  reviews: Review[];
};

export type Place = {
  id: string;
  name: string;
  country: string;
  rating: number;
  photo: PhotoSlug;
  blurb: string;
  bestTime: string;
  /** Stays in or near this place. */
  stayIds: string[];
  /** Destination airport code, so a place links to its flights. */
  airport: string;
};

export type Flight = {
  id: string;
  carrier: string;
  number: string;
  to: { code: string; city: string };
  depart: string;
  arrive: string;
  /** Minutes. */
  duration: number;
  stops: number;
  /** USD, economy, one way. */
  price: number;
  photo: PhotoSlug;
};

export const CATEGORIES: { id: Category; label: string; photo: PhotoSlug; heading: string }[] = [
  { id: 'place', label: 'Place', photo: 'place-island', heading: 'Popular Places' },
  { id: 'hotel', label: 'Hotel', photo: 'stay-palmera', heading: 'Popular Hotels' },
  { id: 'flight', label: 'Flight', photo: 'flight-wing', heading: 'Popular Flights' },
  { id: 'resort', label: 'Resort', photo: 'resort-maldives', heading: 'Popular Resorts' },
];

const ROOMS = [
  { id: 'std', name: 'Standard double', sleeps: 2, extra: 0 },
  { id: 'dlx', name: 'Deluxe, sea view', sleeps: 2, extra: 60 },
  { id: 'ste', name: 'Family suite', sleeps: 4, extra: 140 },
];

const REVIEWS: Review[] = [
  { name: 'Amaka O.', rating: 5, when: '2 weeks ago', text: 'Spotless rooms and the staff remembered our names by day two. The pool at sunset is the reason to come.' },
  { name: 'Daniel K.', rating: 4, when: '1 month ago', text: 'Great location and breakfast. Wi-Fi dropped a couple of times in the evening, otherwise faultless.' },
  { name: 'Sofia R.', rating: 5, when: '2 months ago', text: 'Booked for two nights, stayed five. Ask for a room on the upper floors for the view.' },
];

export const STAYS: Stay[] = [
  {
    id: 'palmera',
    kind: 'hotel',
    name: 'Palmera South Beach',
    city: 'Miami',
    country: 'United States',
    rating: 4.7,
    reviewCount: 1284,
    price: 240,
    photo: 'stay-palmera',
    gallery: ['stay-palmera', 'room-classic', 'room-teak', 'stay-sunset-palms'],
    offers: [
      { icon: 'bed', label: '2 Beds' },
      { icon: 'dinner', label: 'Dinner' },
      { icon: 'tub', label: 'Hot Tub' },
      { icon: 'ac', label: '1 AC' },
      { icon: 'wifi', label: 'Wi-Fi' },
    ],
    description:
      'Palmera South Beach is a 4-star beachfront hotel in Miami Beach. It has an ocean setting, pool decks with sun loungers, and Ocean Drive and the Art Deco District within a 5-minute walk. Rooms have floor-to-ceiling windows, rain showers and private balconies, and the rooftop bar stays open until 1am.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'coral-bay',
    kind: 'hotel',
    name: 'Coral Bay Retreat',
    city: 'Zanzibar',
    country: 'Tanzania',
    rating: 4.5,
    reviewCount: 642,
    price: 180,
    photo: 'stay-coral-bay',
    gallery: ['stay-coral-bay', 'room-teak', 'place-beach'],
    offers: [
      { icon: 'pool', label: 'Pool' },
      { icon: 'breakfast', label: 'Breakfast' },
      { icon: 'spa', label: 'Spa' },
      { icon: 'wifi', label: 'Wi-Fi' },
    ],
    description:
      'Thatched villas set around a lagoon pool, a short walk through palms to a white-sand beach on the east coast. Dhow trips to the sandbanks leave from the jetty every morning, and dinner is served on the sand when the tide is out.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'azure-cliff',
    kind: 'hotel',
    name: 'Azure Cliff Hotel',
    city: 'Santorini',
    country: 'Greece',
    rating: 4.8,
    reviewCount: 931,
    price: 320,
    photo: 'stay-azure-cliff',
    gallery: ['stay-azure-cliff', 'room-view', 'room-classic'],
    offers: [
      { icon: 'pool', label: 'Infinity Pool' },
      { icon: 'breakfast', label: 'Breakfast' },
      { icon: 'ac', label: 'AC' },
      { icon: 'wifi', label: 'Wi-Fi' },
    ],
    description:
      'Whitewashed suites stepped into the caldera cliff above Oia, each with its own terrace. The infinity pool looks straight out over the Aegean, and the sunset crowds are a ten-minute walk away rather than outside your door.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'kuta-garden',
    kind: 'hotel',
    name: 'Kuta Garden Hotel',
    city: 'Bali',
    country: 'Indonesia',
    rating: 4.4,
    reviewCount: 518,
    price: 95,
    photo: 'stay-kuta-garden',
    gallery: ['stay-kuta-garden', 'room-teak', 'place-bali'],
    offers: [
      { icon: 'pool', label: 'Pool' },
      { icon: 'spa', label: 'Spa' },
      { icon: 'breakfast', label: 'Breakfast' },
      { icon: 'parking', label: 'Parking' },
    ],
    description:
      'A quiet garden hotel with a teak sun deck over the water, ten minutes from Kuta beach. Balinese breakfast is included, and the spa does a two-hour massage that guests rebook before they leave.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'atrium',
    kind: 'hotel',
    name: 'The Atrium',
    city: 'Marrakech',
    country: 'Morocco',
    rating: 4.6,
    reviewCount: 407,
    price: 150,
    photo: 'stay-atrium',
    gallery: ['stay-atrium', 'room-classic', 'room-view'],
    offers: [
      { icon: 'pool', label: 'Courtyard Pool' },
      { icon: 'dinner', label: 'Dinner' },
      { icon: 'ac', label: 'AC' },
      { icon: 'gym', label: 'Gym' },
    ],
    description:
      'Rooms open onto a palm-shaded courtyard pool, a calm block away from the souks. The rooftop serves mint tea at dusk with a view across to the Atlas mountains.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'sunset-palms',
    kind: 'hotel',
    name: 'Sunset Palms',
    city: 'Dubai',
    country: 'United Arab Emirates',
    rating: 4.3,
    reviewCount: 1102,
    price: 210,
    photo: 'stay-sunset-palms',
    gallery: ['stay-sunset-palms', 'room-classic', 'place-dubai'],
    offers: [
      { icon: 'pool', label: 'Pool' },
      { icon: 'gym', label: 'Gym' },
      { icon: 'dinner', label: 'Dinner' },
      { icon: 'parking', label: 'Parking' },
    ],
    description:
      'Low-rise and palm-lined, a calm alternative to the towers, with a long lap pool lit up after dark. The metro is a five-minute walk and a shuttle runs to the beach every hour.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'lagoon-pearl',
    kind: 'resort',
    name: 'Lagoon Pearl Villas',
    city: 'Maldives',
    country: 'Maldives',
    rating: 4.9,
    reviewCount: 356,
    price: 680,
    photo: 'stay-lagoon-pearl',
    gallery: ['stay-lagoon-pearl', 'resort-jetty', 'resort-maldives', 'room-view'],
    offers: [
      { icon: 'boat', label: 'Seaplane' },
      { icon: 'pool', label: 'Private Pool' },
      { icon: 'spa', label: 'Spa' },
      { icon: 'dinner', label: 'All-inclusive' },
    ],
    description:
      'Overwater villas on stilts above a house reef, each with steps down into the lagoon and a glass floor panel in the living room. Arrival is by seaplane from Malé, forty minutes over the atolls.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'halo-atoll',
    kind: 'resort',
    name: 'Halo Atoll Resort',
    city: 'Maldives',
    country: 'Maldives',
    rating: 4.8,
    reviewCount: 289,
    price: 540,
    photo: 'resort-maldives',
    gallery: ['resort-maldives', 'resort-jetty', 'room-teak'],
    offers: [
      { icon: 'boat', label: 'Speedboat' },
      { icon: 'spa', label: 'Spa' },
      { icon: 'breakfast', label: 'Breakfast' },
      { icon: 'wifi', label: 'Wi-Fi' },
    ],
    description:
      'A ring of villas curling out from the island into the lagoon, joined by a single boardwalk. Snorkel gear is free, and the dive centre runs night dives with manta rays from November to April.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'cliffside',
    kind: 'resort',
    name: 'Cliffside Terraces',
    city: 'Bali',
    country: 'Indonesia',
    rating: 4.7,
    reviewCount: 744,
    price: 260,
    photo: 'resort-cliffside',
    gallery: ['resort-cliffside', 'room-view', 'stay-kuta-garden'],
    offers: [
      { icon: 'pool', label: '3 Pools' },
      { icon: 'spa', label: 'Spa' },
      { icon: 'dinner', label: 'Dinner' },
      { icon: 'gym', label: 'Gym' },
    ],
    description:
      'Terraced pools step down an Uluwatu cliff to the ocean, with cabanas on every level. The surf break below is one of the island’s best, and boards can be rented at the front desk.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'beach-house',
    kind: 'resort',
    name: 'The Beach House',
    city: 'Seychelles',
    country: 'Seychelles',
    rating: 4.6,
    reviewCount: 198,
    price: 420,
    photo: 'resort-beach-house',
    gallery: ['resort-beach-house', 'place-beach', 'room-teak'],
    offers: [
      { icon: 'boat', label: 'Kayaks' },
      { icon: 'breakfast', label: 'Breakfast' },
      { icon: 'wifi', label: 'Wi-Fi' },
      { icon: 'ac', label: 'AC' },
    ],
    description:
      'A timber beach house on stilts at the edge of a shallow turquoise bay. Twelve rooms only, so the beach never feels busy, and kayaks are yours to take out whenever the water is calm.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
  {
    id: 'cedar-lodge',
    kind: 'resort',
    name: 'Cedar Lodge',
    city: 'Cape Town',
    country: 'South Africa',
    rating: 4.5,
    reviewCount: 312,
    price: 190,
    photo: 'stay-cedar-lodge',
    gallery: ['stay-cedar-lodge', 'room-classic', 'room-view'],
    offers: [
      { icon: 'pool', label: 'Pool' },
      { icon: 'dinner', label: 'Dinner' },
      { icon: 'parking', label: 'Parking' },
      { icon: 'wifi', label: 'Wi-Fi' },
    ],
    description:
      'Timber lodge with a deep pool deck under the mountain, twenty minutes from the Waterfront. Wine-country day trips leave from reception, and dinner is a set menu built around the region’s farms.',
    rooms: ROOMS,
    reviews: REVIEWS,
  },
];

export const PLACES: Place[] = [
  {
    id: 'maldives',
    name: 'Maldives',
    country: 'Indian Ocean',
    rating: 4.9,
    photo: 'place-island',
    blurb: 'Twenty-six atolls of white sand and house reefs, where most resorts take up an island of their own.',
    bestTime: 'Nov – Apr',
    stayIds: ['lagoon-pearl', 'halo-atoll'],
    airport: 'MLE',
  },
  {
    id: 'paris',
    name: 'Paris',
    country: 'France',
    rating: 4.8,
    photo: 'place-paris',
    blurb: 'River walks, late dinners and a museum for every mood. Best seen on foot, one arrondissement at a time.',
    bestTime: 'Apr – Jun',
    stayIds: [],
    airport: 'CDG',
  },
  {
    id: 'bali',
    name: 'Bali',
    country: 'Indonesia',
    rating: 4.7,
    photo: 'place-bali',
    blurb: 'Temples on lakes, terraced rice fields and surf breaks at the foot of the cliffs.',
    bestTime: 'May – Sep',
    stayIds: ['kuta-garden', 'cliffside'],
    airport: 'DPS',
  },
  {
    id: 'dubai',
    name: 'Dubai',
    country: 'United Arab Emirates',
    rating: 4.6,
    photo: 'place-dubai',
    blurb: 'A skyline built in a generation, desert dunes an hour away, and souks that still run on bargaining.',
    bestTime: 'Nov – Mar',
    stayIds: ['sunset-palms'],
    airport: 'DXB',
  },
  {
    id: 'oahu',
    name: 'Oʻahu',
    country: 'Hawaii, United States',
    rating: 4.7,
    photo: 'place-oahu',
    blurb: 'Green valleys behind the North Shore, temple gardens, and some of the best surf in the Pacific.',
    bestTime: 'Apr – Oct',
    stayIds: [],
    airport: 'HNL',
  },
  {
    id: 'zanzibar',
    name: 'Zanzibar',
    country: 'Tanzania',
    rating: 4.6,
    photo: 'place-beach',
    blurb: 'Spice markets in Stone Town, then long empty beaches and sandbanks that appear at low tide.',
    bestTime: 'Jun – Oct',
    stayIds: ['coral-bay'],
    airport: 'ZNZ',
  },
];

export const FLIGHTS: Flight[] = [
  { id: 'f-dxb', carrier: 'Meridian Air', number: 'MR 214', to: { code: 'DXB', city: 'Dubai' }, depart: '08:40', arrive: '16:55', duration: 435, stops: 0, price: 520, photo: 'flight-wing' },
  { id: 'f-cdg', carrier: 'Northline', number: 'NL 88', to: { code: 'CDG', city: 'Paris' }, depart: '22:15', arrive: '06:20', duration: 425, stops: 0, price: 610, photo: 'place-paris' },
  { id: 'f-mle', carrier: 'Meridian Air', number: 'MR 377', to: { code: 'MLE', city: 'Malé' }, depart: '10:05', arrive: '06:30', duration: 1045, stops: 1, price: 890, photo: 'place-island' },
  { id: 'f-znz', carrier: 'Coastal Air', number: 'CA 501', to: { code: 'ZNZ', city: 'Zanzibar' }, depart: '13:30', arrive: '20:10', duration: 340, stops: 1, price: 410, photo: 'place-beach' },
  { id: 'f-dps', carrier: 'Northline', number: 'NL 912', to: { code: 'DPS', city: 'Bali' }, depart: '23:50', arrive: '21:15', duration: 1225, stops: 1, price: 980, photo: 'place-bali' },
];

export const CABINS = [
  { id: 'economy', name: 'Economy', multiplier: 1 },
  { id: 'premium', name: 'Premium Economy', multiplier: 1.6 },
  { id: 'business', name: 'Business', multiplier: 3.2 },
] as const;

export type City = { id: string; city: string; country: string; airport: string };

export const CITIES: City[] = [
  { id: 'abuja', city: 'Abuja', country: 'Nigeria', airport: 'ABV' },
  { id: 'lagos', city: 'Lagos', country: 'Nigeria', airport: 'LOS' },
  { id: 'accra', city: 'Accra', country: 'Ghana', airport: 'ACC' },
  { id: 'nairobi', city: 'Nairobi', country: 'Kenya', airport: 'NBO' },
  { id: 'london', city: 'London', country: 'United Kingdom', airport: 'LHR' },
  { id: 'new-york', city: 'New York', country: 'United States', airport: 'JFK' },
];

export function stayById(id: string) {
  return STAYS.find((s) => s.id === id);
}
export function placeById(id: string) {
  return PLACES.find((p) => p.id === id);
}
export function flightById(id: string) {
  return FLIGHTS.find((f) => f.id === id);
}
export function cityById(id: string) {
  return CITIES.find((c) => c.id === id);
}

/** "Miami, United States", or just "Maldives" when city and country share a name. */
export function placeLine(s: Pick<Stay, 'city' | 'country'>) {
  return s.city === s.country ? s.city : `${s.city}, ${s.country}`;
}

/** Everything a saved heart or a search result can point at. */
export type Item =
  | { type: 'stay'; id: string; title: string; subtitle: string; photo: PhotoSlug; rating: number }
  | { type: 'place'; id: string; title: string; subtitle: string; photo: PhotoSlug; rating: number }
  | { type: 'flight'; id: string; title: string; subtitle: string; photo: PhotoSlug; rating: null };

export function itemFor(id: string): Item | undefined {
  const s = stayById(id);
  if (s) return { type: 'stay', id, title: s.name, subtitle: placeLine(s), photo: s.photo, rating: s.rating };
  const p = placeById(id);
  if (p) return { type: 'place', id, title: p.name, subtitle: p.country, photo: p.photo, rating: p.rating };
  const f = flightById(id);
  if (f) return { type: 'flight', id, title: `To ${f.to.city}`, subtitle: `${f.carrier} · ${f.number}`, photo: f.photo, rating: null };
  return undefined;
}

export function hrefFor(item: Pick<Item, 'type' | 'id'>) {
  return item.type === 'stay' ? `/stay/${item.id}` : item.type === 'place' ? `/place/${item.id}` : `/flight/${item.id}`;
}

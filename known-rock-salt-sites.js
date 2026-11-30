/**
 * Known rock-salt sites — approximate mine-locality points.
 * Separate from GSP 2003 historical sheet occurrences and from auction/notice blocks.
 *
 * Only reviewStatus === 'reviewed' points appear on the map.
 * Warcha and Kalabagh are named in sources but not published until coordinates are checked.
 */

export const KNOWN_ROCK_SALT_CHECKED = '24 November 2026';

export const KNOWN_ROCK_SALT_SOURCES = {
  pmdcMines: {
    id: 'pmdc-mines',
    title: 'PMDC Mines — Salt Mines',
    url: 'https://www.pmdc.gov.pk/mines/',
    role: 'Mine information (operating rock-salt mine identification)'
  },
  ncbiBiosample: {
    id: 'ncbi-samn36401418',
    title: 'NCBI BioSample SAMN36401418 — Khewra Salt Mine',
    url: 'https://www.ncbi.nlm.nih.gov/biosample/36401418',
    role: 'Indicative sampling coordinates (32.6480 N, 73.0084 E)'
  },
  kazmiAbbasNote: {
    id: 'gsp-kazmi-abbas-metallogeny',
    title: 'Metallogeny and Mineral Deposits of Pakistan (Kazmi & Abbas) — GSP-hosted',
    url: 'https://gsp.gov.pk/wp-content/uploads/2026/02/Matellogeny-and-Mineral-Deposits-of-Pakistan-Kazmi-and-Abbas.pdf',
    role:
      'Historical list naming Khewra, Warcha and Kalabagh as rock-salt locations. Printed Khewra longitude conflicts with the Khewra locality — coordinates from this publication are not imported until resolved. Map images and tables are not copied into the app.'
  }
};

/**
 * @typedef {Object} KnownRockSaltSite
 * @property {string} id
 * @property {string} name
 * @property {string} mineral
 * @property {string} province
 * @property {string|null} district
 * @property {number} lat
 * @property {number} lng
 * @property {'mine_locality'} geometryPrecision
 * @property {string} classificationLabel
 * @property {string} mineInfoSourceId
 * @property {string} coordinateSourceId
 * @property {'reviewed'|'draft'|'needs_source'} reviewStatus
 * @property {string} uncertaintyNote
 * @property {string} attribution
 * @property {string} reviewer
 * @property {string} checkedAt
 */

/** Reviewed points published on the map. */
export const KNOWN_ROCK_SALT_SITES = [
  {
    id: 'known-salt-khewra',
    name: 'Khewra Salt Mine',
    mineral: 'Rock salt',
    province: 'Punjab',
    district: 'Jhelum',
    lat: 32.648,
    lng: 73.0084,
    geometryPrecision: 'mine_locality',
    classificationLabel: 'Known rock-salt mine',
    mineInfoSourceId: 'pmdc-mines',
    coordinateSourceId: 'ncbi-samn36401418',
    reviewStatus: 'reviewed',
    uncertaintyNote:
      'Approximate mine-locality point from a published sampling location. Not a lease boundary, parcel corner or auction-block geometry.',
    attribution:
      'Mine information: Pakistan Mineral Development Corporation (PMDC). Indicative coordinates: NCBI BioSample SAMN36401418.',
    reviewer: 'StrataIQ review · Khewra pilot',
    checkedAt: KNOWN_ROCK_SALT_CHECKED
  }
];

/** Named in PMDC / historical literature; withheld until coordinates are individually verified. */
export const KNOWN_ROCK_SALT_PENDING = [
  {
    id: 'known-salt-warcha',
    name: 'Warcha Salt Mines',
    mineral: 'Rock salt',
    province: 'Punjab',
    district: 'Mianwali',
    reviewStatus: 'needs_source',
    note: 'Listed by PMDC as an operating salt mine. Coordinates not published until a suitable, checked location source is reviewed.'
  },
  {
    id: 'known-salt-kalabagh',
    name: 'Kalabagh Salt Mines',
    mineral: 'Rock salt',
    province: 'Punjab',
    district: 'Mianwali',
    reviewStatus: 'needs_source',
    note: 'Listed by PMDC as an operating salt mine. Coordinates not published until a suitable, checked location source is reviewed. Kazmi & Abbas table coordinates were not used.'
  }
];

export function reviewedKnownRockSaltSites({ province = 'Punjab' } = {}) {
  return KNOWN_ROCK_SALT_SITES.filter(
    (p) =>
      p.reviewStatus === 'reviewed' &&
      p.lat != null &&
      p.lng != null &&
      (!province || p.province === province)
  );
}

export function knownRockSaltLayerStats() {
  return {
    publishedPointCount: reviewedKnownRockSaltSites().length,
    pendingNamedSites: KNOWN_ROCK_SALT_PENDING.length
  };
}

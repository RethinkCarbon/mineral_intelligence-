/**
 * GSP historical mineral-occurrence layer — data model & source registry.
 * Pilot: Rock salt · Punjab only.
 *
 * Published points appear only when reviewStatus === 'reviewed'.
 * No coordinates are invented from place names, screenshots or auction blocks.
 */

export const GSP_OCCURRENCE_CHECKED = '24 November 2026';

export const GSP_OCCURRENCE_SOURCE = {
  id: 'gsp-punjab-mineral-map-2003',
  title: 'Mineral Map of Punjab',
  authors: 'Muhammad Arshad Bhutta, Asad Jaleel and Ghulam Sarwar Alam',
  year: 2003,
  scale: '1:1,000,000',
  publisher: 'Geological Survey of Pakistan (GSP)',
  catalogueUrl: 'https://gsp.gov.pk/wp-content/uploads/2022/11/Catalogue-2022.pdf',
  catalogueCitation:
    'GSP Publication Catalogue 2022, Map Section — SCALE 1:1,000,000, S. No. 7: Muhammad Arshad Bhutta, Asad Jaleel, Ghulam Sarwar Alam, 2003, Mineral Map of Punjab.',
  productsUrl: 'https://gsp.gov.pk/gsp-publication-products/',
  mineralMapsUrl: 'https://gsp.gov.pk/map-type/mineral-maps/',
  geodataMapServicesUrl: 'https://geodata.gsp.gov.pk/en/discover/map-services',
  geodataCatalogueUrl: 'https://geodata.gsp.gov.pk/en/discover/product-catalogue',
  attribution: 'Geological Survey of Pakistan (GSP). Historical mapped mineral locations — not licence status or reserves.',
  reuseNotes:
    'Reuse and hosting rights for the scanned map image or derived coordinates must be confirmed with GSP before republishing the original sheet or a dense digitised set. Until then StrataIQ links to GSP catalogue pages and does not host the map image. Attribution to GSP is required.',
  accessAudit: {
    date: GSP_OCCURRENCE_CHECKED,
    officialPointLayerFound: false,
    highResMapWithReadableLegendObtained: true,
    geodataPortalNote:
      'GSP Geodata Portal map-services and product-catalogue pages were requested; no anonymous, documented GeoJSON/shapefile/WMS feed for the 2003 Punjab mineral-map rock-salt symbols was verified for this release.',
    digitisationNote:
      'Rock-salt pilot: Mineral Data Base table rows matched to yellow circle +(Slt) symbols on the georeferenced sheet where reviewable. See gsp-rock-salt-pilot.js for mapped and unresolved entries.'
  }
};

/**
 * @typedef {Object} GspOccurrence
 * @property {string} id
 * @property {string} mineral
 * @property {string} province
 * @property {number|null} lat
 * @property {number|null} lng
 * @property {'point'|'none'} geometryType
 * @property {'sheet_symbol'|'district_context'|'unknown'} geometryPrecision
 * @property {string} sourceMapId
 * @property {number} publicationYear
 * @property {string|null} originalSymbol
 * @property {string|null} originalClassification  // occurrence | deposit | prospect | null
 * @property {string} classificationLabel  // display label when original class unknown
 * @property {string|null} nearbyPlace  // only if verified against the sheet
 * @property {string|null} district
 * @property {'georeferenced_sheet'|'official_vector'|'not_digitised'} digitisationMethod
 * @property {'reviewed'|'draft'|'needs_source'} reviewStatus
 * @property {string} attribution
 * @property {string} uncertaintyNote
 * @property {string|null} reviewer
 * @property {string} sourceUrl
 */

/**
 * Legacy occurrence array — rock-salt pilot points live in gsp-rock-salt-pilot.js.
 * Kept empty so callers that still import this module do not double-plot.
 */
export const GSP_OCCURRENCES = [];

export const GSP_MINERAL_FILTERS = [
  { id: 'Rock salt', label: 'Rock salt', enabled: true },
  { id: 'Gypsum', label: 'Gypsum', enabled: false },
  { id: 'Coal', label: 'Coal', enabled: false }
];

export function reviewedOccurrences({ mineral = 'Rock salt', province = 'Punjab' } = {}) {
  return GSP_OCCURRENCES.filter(
    (p) =>
      p.reviewStatus === 'reviewed' &&
      p.lat != null &&
      p.lng != null &&
      (!mineral || p.mineral === mineral) &&
      (!province || p.province === province)
  );
}

export function occurrenceLayerReady() {
  return {
    toggleAvailable: true,
    publishedPointCount: reviewedOccurrences().length,
    source: GSP_OCCURRENCE_SOURCE,
    needs: 'Further minerals require the same number-to-symbol review used for the rock-salt pilot.'
  };
}

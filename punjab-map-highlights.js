/**
 * Prepared major road and water features for northern Punjab / Salt Range context.
 * Simplified polylines for map emphasis only — not complete network coverage,
 * not surveyed geometry, and not verified mine-access routes.
 * Loaded once with the app; no Overpass or live bulk download.
 */

export const HIGHLIGHT_SOURCE = {
  id: 'punjab-prepared-major-features',
  label: 'Prepared major roads & water (northern Punjab context)',
  note:
    'Simplified emphasis overlays for StrataIQ. Ordinary basemap tiles still show roads and water when highlights are off. Absence of a highlight does not mean a road or stream does not exist.',
  attribution: 'Prepared overview geometry for map emphasis · not an official survey layer'
};

/** Approximate district context boxes for block notices (not lease boundaries). */
export const DISTRICT_BOUNDS = {
  Attock: [
    [33.55, 71.85],
    [34.05, 72.95]
  ],
  Khushab: [
    [31.85, 71.75],
    [32.75, 72.85]
  ],
  Mianwali: [
    [32.15, 71.05],
    [33.15, 72.05]
  ],
  Jhelum: [
    [32.55, 73.15],
    [33.35, 73.95]
  ],
  Chakwal: [
    [32.55, 72.35],
    [33.25, 73.25]
  ]
};

export const PUNJAB_VIEW = {
  center: [31.8, 72.5],
  zoom: 7,
  maxBounds: [
    [27.5, 69.5],
    [34.8, 75.5]
  ]
};

/** Major waterways — simplified centerlines / outlines for emphasis. */
export const MAJOR_WATER = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Indus River (major)', kind: 'river' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [71.08, 33.55],
          [71.25, 33.15],
          [71.45, 32.85],
          [71.55, 32.55],
          [71.65, 32.25],
          [71.78, 31.85],
          [71.95, 31.45],
          [72.15, 30.95]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Jhelum River (major)', kind: 'river' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [73.55, 33.55],
          [73.45, 33.15],
          [73.35, 32.85],
          [73.15, 32.65],
          [72.85, 32.45],
          [72.55, 32.25],
          [72.25, 31.95]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Chenab River (major)', kind: 'river' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [74.35, 32.85],
          [74.05, 32.55],
          [73.65, 32.25],
          [73.15, 31.85],
          [72.65, 31.45],
          [72.25, 31.05]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Khewra / Salt Range canal context', kind: 'canal' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.85, 32.72],
          [73.0, 32.68],
          [73.12, 32.62],
          [73.25, 32.55]
        ]
      }
    }
  ]
};

/** Major roads — motorways / national highways (simplified). */
export const MAJOR_ROADS = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'M-2 Motorway (major)', kind: 'motorway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.98, 33.65],
          [72.85, 33.35],
          [72.75, 33.05],
          [72.7, 32.75],
          [72.65, 32.45],
          [72.55, 32.15],
          [72.45, 31.85],
          [72.35, 31.55],
          [72.25, 31.25]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'N-5 Grand Trunk Road (major)', kind: 'highway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.85, 33.75],
          [72.95, 33.55],
          [73.05, 33.35],
          [73.15, 33.15],
          [73.35, 32.95],
          [73.55, 32.75],
          [73.75, 32.55]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'Salt Range / Khewra approach roads (major)', kind: 'highway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.75, 32.85],
          [72.9, 32.75],
          [73.0, 32.68],
          [73.05, 32.65],
          [73.15, 32.6]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { name: 'N-80 / western Salt Range corridor (major)', kind: 'highway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [71.55, 32.95],
          [71.85, 32.85],
          [72.15, 32.75],
          [72.45, 32.7],
          [72.75, 32.68]
        ]
      }
    }
  ]
};

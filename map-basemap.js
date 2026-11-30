/**
 * Basemap helpers for StrataIQ Opportunities map.
 * Prefers MapTiler (English-capable Cloud maps) when VITE_MAPTILER_API_KEY is set.
 * Falls back to Carto Voyager (romanised / international labels) then OSM.
 *
 * MapTiler Free = non-commercial / R&D only. See MAP_SETUP.md.
 */

const rawKey =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_MAPTILER_API_KEY
    ? String(import.meta.env.VITE_MAPTILER_API_KEY).trim()
    : '';

/** Reject empty / placeholder values so we never request MapTiler without a real key. */
export const MAPTILER_KEY =
  rawKey &&
  rawKey !== 'undefined' &&
  rawKey !== 'null' &&
  !/^your[_-]?maptiler/i.test(rawKey) &&
  rawKey.length > 8
    ? rawKey
    : '';

export const HAS_MAPTILER = !!MAPTILER_KEY;

export const MAP_ATTRIBUTION = {
  osm: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  carto:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  maptiler:
    '<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noreferrer">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">&copy; OpenStreetMap contributors</a>'
};

/** Max zoom by provider — do not invent detail past tile support. */
export const MAX_ZOOM = HAS_MAPTILER ? 20 : 19;

export const BASEMAP_OPTIONS = HAS_MAPTILER
  ? [
      { id: 'streets', label: 'Streets', provider: 'maptiler' },
      { id: 'terrain', label: 'Terrain', provider: 'maptiler' },
      { id: 'satellite', label: 'Satellite', provider: 'maptiler' }
    ]
  : [{ id: 'streets', label: 'Streets (OpenStreetMap)', provider: 'osm' }];

export function basemapNote() {
  if (HAS_MAPTILER) {
    return 'MapTiler Streets: set English as the preferred label language in MapTiler Cloud so English names appear where available; local names show when English is missing. Free MapTiler plans are not for commercial production — see MAP_SETUP.md.';
  }
  return 'No MapTiler key configured (VITE_MAPTILER_API_KEY). Using OpenStreetMap raster tiles (labels often appear in the local language). Add a MapTiler key for English-preferring Cloud Streets plus optional Terrain/Satellite — see MAP_SETUP.md.';
}

/**
 * Create / replace the active basemap tile layer on a Leaflet map.
 * @returns {{ layer: L.TileLayer, maxZoom: number, attributionHtml: string }}
 */
export function createBasemapLayer(L, styleId = 'streets') {
  if (HAS_MAPTILER) {
    const mapId =
      styleId === 'satellite' ? 'satellite' : styleId === 'terrain' ? 'outdoor-v2' : 'streets-v2';
    const ext = styleId === 'satellite' ? 'jpg' : 'png';
    // MapTiler 512px tiles: zoomOffset -1 is the documented Leaflet pattern
    const layer = L.tileLayer(
      `https://api.maptiler.com/maps/${mapId}/{z}/{x}/{y}.${ext}?key=${MAPTILER_KEY}`,
      {
        tileSize: 512,
        zoomOffset: -1,
        minZoom: 5,
        maxZoom: MAX_ZOOM,
        attribution: MAP_ATTRIBUTION.maptiler,
        crossOrigin: true
      }
    );
    return { layer, maxZoom: MAX_ZOOM, attributionHtml: MAP_ATTRIBUTION.maptiler, provider: 'maptiler' };
  }

  // Reliable no-key default. CARTO free basemaps now require an API key.
  const layer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    minZoom: 5,
    maxZoom: 19,
    attribution: MAP_ATTRIBUTION.osm
  });
  return { layer, maxZoom: 19, attributionHtml: MAP_ATTRIBUTION.osm, provider: 'osm' };
}

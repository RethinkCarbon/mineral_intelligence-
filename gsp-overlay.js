/**
 * Browser-ready GSP 2003 Punjab mineral map image overlay.
 * Source: source-data/Punjab_Transparent_Overlay.tif (WGS 84 GeoTIFF).
 * Prepared PNG retains transparency; symbols remain an image — not clickable sites.
 */

export const GSP_IMAGE_OVERLAY = {
  id: 'gsp-punjab-mineral-map-2003-overlay',
  title: 'View original research map',
  url: '/overlays/punjab-gsp-2003-mineral-map.png',
  /** Leaflet bounds: [[south, west], [north, east]] from GeoTIFF ModelTiepoint + PixelScale */
  bounds: [
    [27.268164263913665, 66.06592732381183],
    [34.57325485209398, 78.37673936581106]
  ],
  crs: 'EPSG:4326',
  defaultOpacity: 0.65,
  defaultOn: false,
  note: 'Optional scan of GSP Mineral Map of Punjab (2003). Off by default. Historical image only — not current licences or leases.',
  attribution:
    'Geological Survey of Pakistan — Mineral Map of Punjab (Bhutta, Jaleel & Alam, 2003). Historical image overlay; not licence or lease data.',
  catalogueUrl: 'https://gsp.gov.pk/wp-content/uploads/2022/11/Catalogue-2022.pdf'
};

# StrataIQ map setup

Opportunities / Explore uses **Leaflet**.

- **With** `VITE_MAPTILER_API_KEY`: MapTiler Cloud raster maps (`streets-v2`, `outdoor-v2`, `satellite`) via documented XYZ URLs. Create the key in MapTiler Cloud; prefer English in the MapTiler account / map settings so labels favour English where available (local names still appear when English is missing). Full client-side `Language.ENGLISH` vector control is documented at [MapTiler Leaflet map language](https://docs.maptiler.com/leaflet/examples/map-language/) and can be added later with `@maptiler/leaflet-maptilersdk` once that package is installed cleanly.
- **Without** a key: **OpenStreetMap** raster tiles (reliable, no key). Labels often appear in the local language in Pakistan. Terrain/Satellite stay unavailable until a MapTiler key is set. (CARTO’s free basemap URLs now require their own API key, so they are not used as a silent fallback.)

## Environment variable

1. Copy `.env.example` to `.env.local` (or `.env`).
2. Set `VITE_MAPTILER_API_KEY` to your MapTiler Cloud key.
3. Restart `npm run dev` / rebuild.

Never commit API keys. Restrict the key by HTTP origin in the MapTiler account.

## Provider and commercial use

| Item | Notes |
|------|--------|
| Preferred provider | [MapTiler Cloud](https://www.maptiler.com/cloud/) |
| Language docs | [Leaflet map language](https://docs.maptiler.com/leaflet/examples/map-language/) |
| Free plan | Non-commercial / personal / R&D only; MapTiler logo may be required; quotas apply ([pricing](https://www.maptiler.com/cloud/pricing/), [terms](https://www.maptiler.com/terms/cloud/)) |
| Commercial production | Requires a paid plan (e.g. Flex from about USD 30/month + overage). Free trial/free quotas are **not** production-ready for a commercial StrataIQ deployment. |
| Fallback (no key) | OpenStreetMap raster — fine for development; local-language labels common in Pakistan. |
| Attribution | MapTiler and/or CARTO + OpenStreetMap attributions must remain visible. |

## Basemap styles

When a key is configured:

- **Streets** — MapTiler `streets-v2` (max zoom ~20)
- **Terrain** — MapTiler `outdoor-v2`
- **Satellite** — MapTiler `satellite`

Without a key, max zoom is ~18 (Carto) / 19 (OSM). Do not treat enlarged low-resolution tiles as survey detail.

## Road and water highlights

Highlights are **prepared major features** for northern Punjab / Salt Range context (`punjab-map-highlights.js`), not a live Overpass download and not a claim of complete road or water coverage. Ordinary Streets tiles still show roads and water when highlights are off. Highlights only increase emphasis. They are **not** verified mine-access routes.

## Punjab reset view

Default view centres on Punjab at a province-scale zoom. “Zoom to site” for Khewra uses a local useful scale while keeping the approximate-locality uncertainty halo. Block notices with district-only geometry fit a district context box — never a fake parcel zoom.

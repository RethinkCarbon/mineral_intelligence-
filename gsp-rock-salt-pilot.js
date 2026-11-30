/**
 * Rock-salt pilot — eight Mineral Data Base localities from GSP Mineral Map of Punjab (2003).
 * Clickable points only where a printed table number matches a yellow circle + (Slt) symbol
 * that can be dual-checked on the georeferenced sheet. No guessed coordinates.
 */

import { GSP_OCCURRENCE_SOURCE } from './gsp-occurrences';
import { GSP_IMAGE_OVERLAY } from './gsp-overlay';

export const GSP_ROCK_SALT_PILOT_CHECKED = '25 November 2026';

/** Sheet legend unit for quantitative rock-salt figures in the Mineral Data Base. */
export const GSP_ROCK_SALT_SIZE_UNIT = 'mt';

export const GSP_ROCK_SALT_DISCLAIMER =
  'This figure is historical map data. It does not establish a current reserve, licence boundary, owner, or available lease.';

const SRC = GSP_OCCURRENCE_SOURCE;

function entry(partial) {
  return {
    mineral: 'Rock salt',
    province: 'Punjab',
    historicalSizeUnit: GSP_ROCK_SALT_SIZE_UNIT,
    publicationYear: 2003,
    sourceTitle: SRC.title,
    sourceId: SRC.id,
    originalMapUrl: SRC.catalogueUrl,
    attribution: SRC.attribution,
    checkedAt: GSP_ROCK_SALT_PILOT_CHECKED,
    unresolvedReason: '',
    mapMatchNote: null,
    ...partial,
    historicalSizeDisplay:
      partial.historicalSizeDisplay ||
      (partial.historicalSizeValue != null
        ? `${partial.historicalSizeValue} ${GSP_ROCK_SALT_SIZE_UNIT}`
        : 'Not printed')
  };
}

/** All eight table entries — every row is accounted for as mapped or unresolved. */
export const GSP_ROCK_SALT_PILOT = [
  entry({
    id: 'gsp-slt-1-kalabagh',
    tableNumber: 1,
    locality: 'Kalabagh',
    district: 'Mianwali',
    historicalSizeValue: 38,
    lat: 32.97,
    lng: 71.579,
    placementStatus: 'mapped',
    reviewStatus: 'reviewed',
    mapMatchNote: 'Yellow circle “1” with printed (Slt) beside Kalabagh on the georeferenced sheet.',
    uncertaintyNote:
      'Approximate locality point from the printed GSP sheet symbol. Not a lease boundary or parcel corner.'
  }),
  entry({
    id: 'gsp-slt-2-jutana',
    tableNumber: 2,
    locality: 'Jutana',
    district: 'Jhelum',
    historicalSizeValue: 603,
    lat: null,
    lng: null,
    placementStatus: 'unresolved',
    reviewStatus: 'unresolved',
    unresolvedReason:
      'No reviewable yellow circle “2” with (Slt) was confirmed on the georeferenced sheet. Nearby yellow symbols in the eastern Salt Range are gypsum diamonds or lack a clear number-to-(Slt) match; a point was not guessed.',
    uncertaintyNote: 'Table entry retained without map coordinates until a clear sheet match is reviewed.'
  }),
  entry({
    id: 'gsp-slt-3-nur-pur',
    tableNumber: 3,
    locality: 'Nur Pur',
    district: 'Chakwal',
    historicalSizeValue: 60,
    lat: 32.65,
    lng: 72.72,
    placementStatus: 'mapped',
    reviewStatus: 'reviewed',
    mapMatchNote:
      'Yellow circle “3” with printed (Slt) west of Dandot on the Salt Range band; distinct from adjacent gypsum diamond “4”.',
    uncertaintyNote:
      'Approximate locality point from the printed GSP sheet symbol. Not a lease boundary or parcel corner.'
  }),
  entry({
    id: 'gsp-slt-4-warala',
    tableNumber: 4,
    locality: 'Warala',
    district: 'Jhelum',
    historicalSizeValue: 272,
    lat: 32.668,
    lng: 72.9,
    placementStatus: 'mapped',
    reviewStatus: 'reviewed',
    mapMatchNote: 'Yellow circle “4” with printed (Slt) beside Dandot on the georeferenced sheet.',
    uncertaintyNote:
      'Approximate locality point from the printed GSP sheet symbol. Not a lease boundary or parcel corner.'
  }),
  entry({
    id: 'gsp-slt-5-khewra',
    tableNumber: 5,
    locality: 'Khewra',
    district: 'Jhelum',
    historicalSizeValue: 360,
    lat: 32.642,
    lng: 73.037,
    placementStatus: 'mapped',
    reviewStatus: 'reviewed',
    mapMatchNote:
      'Yellow circle “5” with printed (Slt) above the Khewra place-name; nearby yellow diamonds 6–7 are gypsum, not salt.',
    uncertaintyNote:
      'Approximate locality point from the printed GSP sheet symbol. Not a lease boundary or parcel corner.'
  }),
  entry({
    id: 'gsp-slt-6-makrach-gorge',
    tableNumber: 6,
    locality: 'Makrach Gorge',
    district: null,
    historicalSizeValue: 229,
    lat: 32.645,
    lng: 72.634,
    placementStatus: 'mapped',
    reviewStatus: 'reviewed',
    mapMatchNote:
      'Yellow circle “6” with printed (Slt) on the Salt Range west of Dandot; distinct from gypsum diamonds numbered 6 near Khewra.',
    uncertaintyNote:
      'Approximate locality point from the printed GSP sheet symbol. District not printed on the rock-salt table row. Not a lease boundary or parcel corner.'
  }),
  entry({
    id: 'gsp-slt-7-goliewali',
    tableNumber: 7,
    locality: 'Goliewali',
    district: 'Khushab',
    historicalSizeValue: 427,
    lat: 32.445,
    lng: 72.02,
    placementStatus: 'mapped',
    reviewStatus: 'reviewed',
    mapMatchNote:
      'Yellow circle “7” with printed (Slt) north of Warcha; paired with circle “8” on the same sheet cluster.',
    uncertaintyNote:
      'Approximate locality point from the printed GSP sheet symbol. Not a lease boundary or parcel corner.'
  }),
  entry({
    id: 'gsp-slt-8-warcha',
    tableNumber: 8,
    locality: 'Warcha',
    district: 'Khushab',
    historicalSizeValue: 1980,
    lat: 32.4,
    lng: 71.985,
    placementStatus: 'mapped',
    reviewStatus: 'reviewed',
    mapMatchNote: 'Yellow circle “8” with printed (Slt) above the Warcha place-name on the georeferenced sheet.',
    uncertaintyNote:
      'Approximate locality point from the printed GSP sheet symbol. Not a lease boundary or parcel corner.'
  })
];

export function rockSaltPilotMapped() {
  return GSP_ROCK_SALT_PILOT.filter(
    (p) => p.placementStatus === 'mapped' && p.reviewStatus === 'reviewed' && p.lat != null && p.lng != null
  );
}

export function rockSaltPilotUnresolved() {
  return GSP_ROCK_SALT_PILOT.filter((p) => p.placementStatus === 'unresolved');
}

export function rockSaltPilotById(id) {
  return GSP_ROCK_SALT_PILOT.find((p) => p.id === id) || null;
}

export function rockSaltPilotSummary() {
  const mapped = rockSaltPilotMapped();
  const unresolved = rockSaltPilotUnresolved();
  return {
    tableEntries: GSP_ROCK_SALT_PILOT.length,
    mappedCount: mapped.length,
    unresolvedCount: unresolved.length,
    complete: GSP_ROCK_SALT_PILOT.length === 8 && mapped.length + unresolved.length === 8,
    overlayToggleLabel: 'View original research map',
    overlayUrl: GSP_IMAGE_OVERLAY.url,
    source: SRC,
    checkedAt: GSP_ROCK_SALT_PILOT_CHECKED
  };
}

/** Reviewed Punjab opportunity / block registry.
 * Distinct blocks may carry multiple dated notices. No invented polygons.
 */

import { OPPORTUNITY_CHECKED, OPPORTUNITY_SOURCES } from './punjab-opportunity-sources.js';

export { OPPORTUNITY_CHECKED, OPPORTUNITY_SOURCES };

export const DISTRICT_ANCHORS = {
  Attock: { lat: 33.766, lng: 72.361, label: 'Attock district (approximate)' },
  Khushab: { lat: 32.297, lng: 72.352, label: 'Khushab district (approximate)' },
  Mianwali: { lat: 32.584, lng: 71.544, label: 'Mianwali district (approximate)' },
  Jhelum: { lat: 32.933, lng: 73.727, label: 'Jhelum district (approximate)' },
  Chakwal: { lat: 32.932, lng: 72.856, label: 'Chakwal district (approximate)' }
};

export const STATUS_LABELS = {
  open: 'Open for application',
  scheduled: 'Scheduled auction',
  closed: 'Closed',
  awarded: 'Awarded',
  cancelled: 'Cancelled',
  unverified: 'Status unverified'
};

export function deriveObservedStatus(record, asOf = new Date('2026-11-24T12:00:00+05:00')) {
  const notices = record.notices || [];
  const latest = notices.slice().sort((a, b) => String(b.programmeEnd || '').localeCompare(String(a.programmeEnd || '')))[0];
  const deadline = record.applicationCloseAt || record.auctionEndAt || latest?.programmeEnd || latest?.auctionEndAt;
  if (record.announcedStatusCode === 'awarded' && record.statusEvidence) {
    return { code: 'awarded', label: STATUS_LABELS.awarded, logic: 'Supporting official wording for an award / grant result was recorded.', derived: false };
  }
  if (record.announcedStatusCode === 'cancelled' && record.statusEvidence) {
    return { code: 'cancelled', label: STATUS_LABELS.cancelled, logic: 'Supporting official cancellation wording was recorded.', derived: false };
  }
  if (deadline) {
    const end = new Date(deadline);
    if (!Number.isNaN(end.getTime()) && end < asOf) {
      return {
        code: 'closed',
        label: STATUS_LABELS.closed,
        logic: `Published programme end (${deadline}) is before the check date. No verified reopening recorded.`,
        derived: true
      };
    }
    if (record.announcedStatusCode === 'open' && end >= asOf) {
      return { code: 'open', label: STATUS_LABELS.open, logic: 'Official notice supports applications and the published deadline has not passed.', derived: false };
    }
    if (end >= asOf && (record.auctionStartAt || latest?.auctionStartAt)) {
      return { code: 'scheduled', label: STATUS_LABELS.scheduled, logic: 'An auction window is published; application status may differ.', derived: true };
    }
  }
  return {
    code: 'unverified',
    label: STATUS_LABELS.unverified,
    logic: 'Insufficient or conflicting evidence for a verified open/closed/awarded label under StrataIQ status rules.',
    derived: true
  };
}

function money(pkr, note, opts = {}) {
  if (pkr == null) {
    return { amount: null, amountDisplay: 'Not established in reviewed pages', currency: 'PKR', note: note || '', usableInCalc: false, ...opts };
  }
  return {
    amount: pkr,
    amountDisplay: 'Rs ' + Number(pkr).toLocaleString('en-PK'),
    currency: 'PKR',
    note: note || '',
    usableInCalc: opts.usableInCalc !== false && !opts.needsSourceReview,
    needsSourceReview: !!opts.needsSourceReview,
    ...opts
  };
}

const geomNone = (district, provenance) => ({
  type: 'none',
  coordinateSystem: null,
  precision: 'Approximate location; block boundary unavailable',
  provenance,
  approxDistrict: district
});

export const PUNJAB_OPPORTUNITIES = [
  {
    id: 'pb-chidru-pl-rocksalt',
    officialId: 'PL-MLI-Rock Salt-Chidru-1',
    officialIdSourceSpelling: 'PL-MLI-ROckSalt-Chidru-1 (index) / PL-MLI-Rock Salt-Chidru-1 (profile)',
    province: 'Punjab',
    district: 'Mianwali',
    locality: 'Near Chidru',
    mineral: 'Rock salt',
    noticeCategory: 'prospecting_licence',
    noticeCategoryLabel: 'Prospecting licence (auction profile)',
    miningScale: 'small',
    areaValue: 411.23,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(1700000, 'Proposed base price on block profile'),
    registrationPayment: money(null, 'Not stated on the reviewed profile pages'),
    bidSecurity: money(null, 'Not stated on the reviewed profile pages'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'Not established on reviewed profile pages',
    applicationOpenAt: null,
    applicationCloseAt: null,
    auctionStartAt: null,
    auctionEndAt: null,
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Profile text: area “available for Open Auction as Prospecting License under Rule-187”',
    announcedStatusCode: 'unverified',
    statusEvidence: 'Profile PDF; no application closing date on reviewed pages. Aug 2025 index batch.',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Directorate General Mines and Minerals Punjab (Mianwali context)',
    documents: [
      { label: 'Block profile PDF', url: 'https://mnm.punjab.gov.pk/system/files/PL-MLI-ROckSalt-Chidru-1%20.pdf', sourceId: 'src-chidru-profile' },
      { label: 'Auction notices index', url: 'https://mnm.punjab.gov.pk/auctionnotices', sourceId: 'src-auctionnotices-live' }
    ],
    notices: [
      {
        id: 'n-chidru-aug2025',
        label: 'Aug 2025 profile listing',
        published: 'Aug 2025 index',
        reservePrice: money(1700000, 'Proposed base price'),
        url: 'https://mnm.punjab.gov.pk/system/files/PL-MLI-ROckSalt-Chidru-1%20.pdf',
        note: 'Profile does not publish a current deadline on reviewed pages.'
      }
    ],
    geometry: geomNone('Mianwali', 'No official coordinates verified in reviewed profile pages'),
    holder: null,
    reviewState: 'checked',
    calculationExcluded: false,
    conflictNotes: 'Index spelling uses “ROckSalt”; profile uses “Rock Salt”.',
    flags: ['historical_index_batch_aug_2025'],
    summary: 'Official prospecting-licence block profile for rock salt near Chidru. Research evidence — not a verified currently open auction.',
    outstandingQuestions: ['Current deadline?', 'Later amendment?', 'Surveyed boundary?', 'Current title holder?'],
    nextStep: { stageId: 2, label: 'Permitting / obtaining a title', text: 'Read the profile and current auction index, then use official portals — StrataIQ does not submit bids.' },
    phase1Hints: { mineral: 'Rock salt', scale: 'small' }
  },
  {
    id: 'pb-attock-laterite-pindtari2',
    officialId: 'ML-Attock-Laterite-Pind Tari-2',
    officialIdSourceSpelling: 'ایم ایل - اٹک - لیٹرائٹ -پنڈ تری - 2 (OCR); June listing marked ترمیمی (amended)',
    province: 'Punjab',
    district: 'Attock',
    locality: 'Pind Tari',
    mineral: 'Laterite',
    noticeCategory: 'mining_lease',
    noticeCategoryLabel: 'Mining lease (major minerals e-auction)',
    miningScale: 'small',
    areaValue: 259.933,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(2000000, 'Latest reviewed notice figure (June 2026). See notice history for March 2026 Rs 2,500,000.'),
    registrationPayment: money(50000, 'Programme T&C registration security — notice-specific, not universal'),
    bidSecurity: money(null, 'Per-block challan rules in notice T&Cs'),
    successfulBidderSecurity: money(null, 'See notice T&Cs / award terms'),
    paymentSchedule: 'See dated notices below',
    applicationOpenAt: '2026-06-16T00:00:00+05:00',
    applicationCloseAt: '2026-08-06T23:59:59+05:00',
    auctionStartAt: '2026-06-29T09:00:00+05:00',
    auctionEndAt: '2026-08-13T17:00:00+05:00',
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Same block re-advertised; June 2026 listing is amended relative to March 2026',
    announcedStatusCode: 'scheduled',
    statusEvidence: 'March and June 2026 major-mineral PDFs describe the same Attock laterite ML at Pind Tari-2 with revised reserve',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Assistant Director Mines & Minerals, Attock — 0331-4114532 (as printed)',
    documents: [
      { label: 'March 2026 major minerals advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf', sourceId: 'src-march26-major' },
      { label: 'June 2026 major mineral advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Mineral%20June%202026.pdf', sourceId: 'src-june26-major' }
    ],
    notices: [
      {
        id: 'n-pindtari-march26',
        label: 'March 2026 major minerals e-auction',
        published: 'March 2026',
        programmeEnd: '2026-05-18T17:00:00+05:00',
        auctionEndAt: '2026-05-18T17:00:00+05:00',
        areaValue: 259.933,
        reservePrice: money(2500000, 'Reserve on March 2026 advertisement'),
        registrationPayment: money(50000, 'March 2026 programme T&C'),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf',
        note: 'Earlier published reserve for this block.'
      },
      {
        id: 'n-pindtari-june26',
        label: 'June 2026 major minerals e-auction (amended)',
        published: 'June 2026',
        programmeEnd: '2026-08-13T17:00:00+05:00',
        auctionEndAt: '2026-08-13T17:00:00+05:00',
        areaValue: 259.933,
        reservePrice: money(2000000, 'Revised reserve on June 2026 advertisement'),
        registrationPayment: money(50000, 'June 2026 programme T&C'),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Mineral%20June%202026.pdf',
        note: 'Same right / block; revised reserve. Displayed as change history — not a silent overwrite.'
      }
    ],
    geometry: geomNone('Attock', 'District/locality from notice table only — no verified polygon'),
    holder: null,
    reviewState: 'checked',
    calculationExcluded: false,
    conflictNotes: 'Reserve changed from Rs 2,500,000 (March) to Rs 2,000,000 (June). Both preserved in notice history.',
    flags: ['historical_notice', 'ocr_urdu_source', 'multi_notice'],
    summary: 'One laterite mining-lease block at Pind Tari, Attock, with two dated official notices and a visible reserve-price change.',
    outstandingQuestions: ['Post-August 2026 award outcome?', 'Surveyed lease boundary?', 'EPA NOC conditions?'],
    nextStep: { stageId: 2, label: 'Permitting / obtaining a title', text: 'Compare both notices, then confirm any later listing before treating the ground as available.' },
    phase1Hints: { mineral: 'Laterite', scale: 'small' }
  },
  {
    id: 'pb-march26-khushab-sudhi-bala',
    officialId: 'PL-Khushab-RockSalt-Sudhi Bala (1)',
    officialIdSourceSpelling: 'پی ایل-خوشاب-راک سالٹ-سوڈھی بالا( 1 )(نیابلاک (OCR)',
    province: 'Punjab',
    district: 'Khushab',
    locality: 'Sudhi Bala',
    mineral: 'Rock salt',
    noticeCategory: 'prospecting_licence',
    noticeCategoryLabel: 'Prospecting licence (new block — major minerals e-auction)',
    miningScale: 'small',
    areaValue: 376.77,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(5000000, 'March 2026 advertisement; June OCR shows the same Rs 5,000,000'),
    registrationPayment: money(50000, 'Programme T&C — March 2026'),
    bidSecurity: money(null, 'PL challan rules in notice T&Cs (inspect PDF)'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'Khushab March–May 2026 windows',
    applicationOpenAt: '2026-03-25T00:00:00+05:00',
    applicationCloseAt: '2026-05-12T23:59:59+05:00',
    auctionStartAt: '2026-04-07T09:00:00+05:00',
    auctionEndAt: '2026-05-19T17:00:00+05:00',
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Advertised as new block in March 2026 programme',
    announcedStatusCode: 'scheduled',
    statusEvidence: 'March 2026 major minerals PDF',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Deputy Director (Small Scale Mining), Khushab — 0454-720375 (as printed)',
    documents: [
      { label: 'March 2026 major minerals advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf', sourceId: 'src-march26-major' },
      { label: 'Additional rock-salt T&Cs', url: 'https://mnm.punjab.gov.pk/system/files/Additional%20TnC%20for%20RS.pdf', sourceId: 'src-rs-tnc' }
    ],
    notices: [
      {
        id: 'n-sudhi-march26',
        label: 'March 2026 major minerals e-auction',
        published: 'March 2026',
        programmeEnd: '2026-05-19T17:00:00+05:00',
        reservePrice: money(5000000, 'March 2026'),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf'
      }
    ],
    geometry: geomNone('Khushab', 'Locality name only'),
    holder: null,
    reviewState: 'checked',
    calculationExcluded: false,
    conflictNotes: '',
    flags: ['historical_notice', 'ocr_urdu_source'],
    summary: 'New-block rock-salt prospecting licence near Sudhi Bala, Khushab (March 2026 programme — now historical).',
    outstandingQuestions: ['Surveyed boundary?', 'Value-addition T&Cs?', 'Post-May outcome?'],
    nextStep: { stageId: 0, label: 'Exploration', text: 'For a PL route, review exploration obligations alongside the auction notice and rock-salt T&Cs.' },
    phase1Hints: { mineral: 'Rock salt', scale: 'small' }
  },
  {
    id: 'pb-march26-mianwali-gypsum-76',
    officialId: 'ML-Mianwali-Gypsum-76',
    officialIdSourceSpelling: 'ایم ایل۔میانوالی۔ جپسم۔76 (OCR)',
    province: 'Punjab',
    district: 'Mianwali',
    locality: 'Bhali (OCR locality — confirm on PDF)',
    mineral: 'Gypsum',
    noticeCategory: 'mining_lease',
    noticeCategoryLabel: 'Mining lease (major minerals e-auction)',
    miningScale: 'small',
    areaValue: 79.92,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(1000000, 'March 2026 advertisement'),
    registrationPayment: money(50000, 'Programme T&C — March 2026'),
    bidSecurity: money(null, 'Reserve-price challan rules in notice T&Cs'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'Mianwali windows March–May 2026',
    applicationOpenAt: '2026-03-25T00:00:00+05:00',
    applicationCloseAt: '2026-05-12T23:59:59+05:00',
    auctionStartAt: '2026-04-07T09:00:00+05:00',
    auctionEndAt: '2026-05-19T17:00:00+05:00',
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Advertised in March 2026 programme',
    announcedStatusCode: 'scheduled',
    statusEvidence: 'March 2026 major minerals PDF',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Deputy Director Mines & Minerals, Mianwali — 0459-332614 (as printed)',
    documents: [
      { label: 'March 2026 major minerals advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf', sourceId: 'src-march26-major' }
    ],
    notices: [
      {
        id: 'n-gypsum76-march26',
        label: 'March 2026 major minerals e-auction',
        published: 'March 2026',
        programmeEnd: '2026-05-19T17:00:00+05:00',
        reservePrice: money(1000000, 'March 2026'),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf'
      }
    ],
    geometry: geomNone('Mianwali', 'Locality OCR may be imperfect — confirm against PDF'),
    holder: null,
    reviewState: 'checked',
    calculationExcluded: false,
    conflictNotes: 'Locality spelling from OCR; confirm on original PDF.',
    flags: ['historical_notice', 'ocr_urdu_source', 'locality_ocr_uncertain'],
    summary: 'Gypsum mining-lease block in Mianwali from March 2026 — useful for estimation scenarios; not a live open offer.',
    outstandingQuestions: ['Exact English locality?', 'Auction outcome?', 'Boundary?'],
    nextStep: { stageId: 2, label: 'Permitting / obtaining a title', text: 'Use gypsum mineral profile and Phase 1 charges for context, then verify any later notice.' },
    phase1Hints: { mineral: 'Gypsum', scale: 'small' }
  },
  {
    id: 'pb-march26-mianwali-iron-41',
    officialId: 'ML-Mianwali-Iron Ore-41',
    officialIdSourceSpelling: 'ایم ایل۔میانوالی۔ آ ئرن اور 41 (OCR)',
    province: 'Punjab',
    district: 'Mianwali',
    locality: 'Needs source review (OCR locality uncertain)',
    mineral: 'Iron ore',
    noticeCategory: 'mining_lease',
    noticeCategoryLabel: 'Mining lease (major minerals e-auction)',
    miningScale: 'small',
    areaValue: 293.38,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(25000000, 'March OCR reading 2,50,00,000; June OCR shows ~1,90,00,000 — Needs source review', { needsSourceReview: true, usableInCalc: false }),
    registrationPayment: money(50000, 'Programme T&C — March 2026'),
    bidSecurity: money(null, 'See notice T&Cs'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'Mianwali March–May 2026 windows',
    applicationOpenAt: '2026-03-25T00:00:00+05:00',
    applicationCloseAt: '2026-05-12T23:59:59+05:00',
    auctionStartAt: '2026-04-07T09:00:00+05:00',
    auctionEndAt: '2026-05-19T17:00:00+05:00',
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Advertised in March 2026; also appears in June 2026 with conflicting OCR reserve',
    announcedStatusCode: 'scheduled',
    statusEvidence: 'March and June 2026 PDFs — reserve OCR conflict',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Deputy Director Mines & Minerals, Mianwali — 0459-332614 (as printed)',
    documents: [
      { label: 'March 2026 major minerals advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf', sourceId: 'src-march26-major' },
      { label: 'June 2026 major mineral advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Mineral%20June%202026.pdf', sourceId: 'src-june26-major' }
    ],
    notices: [
      {
        id: 'n-iron41-march26',
        label: 'March 2026',
        published: 'March 2026',
        programmeEnd: '2026-05-19T17:00:00+05:00',
        reservePrice: money(25000000, 'OCR — Needs source review', { needsSourceReview: true, usableInCalc: false }),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf'
      },
      {
        id: 'n-iron41-june26',
        label: 'June 2026',
        published: 'June 2026',
        programmeEnd: '2026-08-17T17:00:00+05:00',
        reservePrice: money(19000000, 'OCR ~1,90,00,000 — Needs source review', { needsSourceReview: true, usableInCalc: false }),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Mineral%20June%202026.pdf'
      }
    ],
    geometry: geomNone('Mianwali', 'No coordinates in notice table'),
    holder: null,
    reviewState: 'needs_clarification',
    calculationExcluded: true,
    conflictNotes: 'Needs source review: March vs June OCR reserves conflict; locality OCR uncertain. Uncertain amounts are excluded from the estimator.',
    flags: ['historical_notice', 'ocr_urdu_source', 'reserve_ocr_uncertain', 'locality_ocr_uncertain', 'needs_source_review'],
    summary: 'Iron-ore mining-lease row kept for research. Reserve figures are marked Needs source review and are not used in calculations.',
    outstandingQuestions: ['Confirm printed reserves on both PDFs', 'Confirm locality', 'Outcome'],
    nextStep: { stageId: 2, label: 'Permitting / obtaining a title', text: 'Open the source PDFs and verify figures before any commercial use.' },
    phase1Hints: { mineral: 'Iron ore', scale: 'small' }
  },
  {
    id: 'pb-limestone26-pathargar-6',
    officialId: 'Pathar Garh-6 (E+H)',
    officialIdSourceSpelling: 'پتھر گڑھ-6(E+H) (OCR)',
    province: 'Punjab',
    district: 'Attock',
    locality: 'Pathar Garh',
    mineral: 'Limestone',
    noticeCategory: 'mining_lease',
    noticeCategoryLabel: 'Limestone mining lease (e-auction)',
    miningScale: 'small',
    areaValue: 122.005,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(450000000, 'March 2026 limestone advertisement'),
    registrationPayment: money(50000, 'Limestone programme T&C registration security'),
    bidSecurity: money(null, 'Reserve-price challan per T&Cs'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'Attock limestone March–May 2026',
    applicationOpenAt: '2026-03-26T00:00:00+05:00',
    applicationCloseAt: '2026-05-13T23:59:59+05:00',
    auctionStartAt: '2026-04-08T09:00:00+05:00',
    auctionEndAt: '2026-05-19T17:00:00+05:00',
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Advertised in March 2026 limestone e-auction',
    announcedStatusCode: 'scheduled',
    statusEvidence: 'March 2026 limestone advertisement PDF',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Assistant Director Mines & Minerals, Attock — 0331-4114532 (as printed)',
    documents: [
      { label: 'March 2026 limestone advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Limestone%20advertisment%20March%2026_1.pdf', sourceId: 'src-march26-limestone' }
    ],
    notices: [
      {
        id: 'n-pathar-march26',
        label: 'March 2026 limestone e-auction',
        published: 'March 2026',
        programmeEnd: '2026-05-19T17:00:00+05:00',
        reservePrice: money(450000000, 'March 2026 limestone ad'),
        url: 'https://mnm.punjab.gov.pk/system/files/Limestone%20advertisment%20March%2026_1.pdf'
      }
    ],
    geometry: geomNone('Attock', 'Block name only'),
    holder: null,
    reviewState: 'checked',
    calculationExcluded: false,
    conflictNotes: 'Do not assume cement-title royalty route from the mineral name alone.',
    flags: ['historical_notice', 'ocr_urdu_source'],
    summary: 'High-reserve limestone lease Pathar Garh-6 (E+H) from March 2026 limestone advertisement.',
    outstandingQuestions: ['Award outcome?', 'Cement-manufacture title or ordinary limestone?', 'Boundary?'],
    nextStep: { stageId: 2, label: 'Permitting / obtaining a title', text: 'Inspect the limestone notice and choose the correct royalty route in the estimator.' },
    phase1Hints: { mineral: 'Limestone', scale: 'small' }
  },
  {
    id: 'pb-limestone26-sanjwal-9a',
    officialId: 'Sanjwal-9-A',
    officialIdSourceSpelling: 'سنجوال-9-A (OCR)',
    province: 'Punjab',
    district: 'Attock',
    locality: 'Sanjwal',
    mineral: 'Limestone',
    noticeCategory: 'mining_lease',
    noticeCategoryLabel: 'Limestone mining lease (e-auction)',
    miningScale: 'small',
    areaValue: 65.754,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(7000000, 'March 2026 limestone advertisement'),
    registrationPayment: money(50000, 'Limestone programme T&C'),
    bidSecurity: money(null, 'See T&Cs'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'Same Attock limestone March–May 2026 windows',
    applicationOpenAt: '2026-03-26T00:00:00+05:00',
    applicationCloseAt: '2026-05-13T23:59:59+05:00',
    auctionStartAt: '2026-04-08T09:00:00+05:00',
    auctionEndAt: '2026-05-19T17:00:00+05:00',
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Advertised in March 2026 limestone e-auction',
    announcedStatusCode: 'scheduled',
    statusEvidence: 'March 2026 limestone advertisement PDF',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Assistant Director Mines & Minerals, Attock — 0331-4114532 (as printed)',
    documents: [
      { label: 'March 2026 limestone advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Limestone%20advertisment%20March%2026_1.pdf', sourceId: 'src-march26-limestone' }
    ],
    notices: [
      {
        id: 'n-sanjwal-march26',
        label: 'March 2026 limestone e-auction',
        published: 'March 2026',
        programmeEnd: '2026-05-19T17:00:00+05:00',
        reservePrice: money(7000000, 'March 2026'),
        url: 'https://mnm.punjab.gov.pk/system/files/Limestone%20advertisment%20March%2026_1.pdf'
      }
    ],
    geometry: geomNone('Attock', 'Block name only'),
    holder: null,
    reviewState: 'checked',
    calculationExcluded: false,
    conflictNotes: '',
    flags: ['historical_notice', 'ocr_urdu_source'],
    summary: 'Limestone lease Sanjwal-9-A from the March 2026 limestone advertisement.',
    outstandingQuestions: ['Award outcome?', 'Surveyed boundary?'],
    nextStep: { stageId: 5, label: 'Mining / operations', text: 'Separate auction payments from published royalty schedules in Costs & requirements.' },
    phase1Hints: { mineral: 'Limestone', scale: 'small' }
  },
  {
    id: 'pb-khushab-dale-wali',
    officialId: 'ML-Khushab-RockSalt-Dale Wali (2)',
    officialIdSourceSpelling: 'ایم ایل-خوشاب-راک سالٹ -دلے والی (2) (ترمیم شدہ) (OCR)',
    province: 'Punjab',
    district: 'Khushab',
    locality: 'Dale Wali',
    mineral: 'Rock salt',
    noticeCategory: 'mining_lease',
    noticeCategoryLabel: 'Mining lease (amended — major minerals e-auction)',
    miningScale: 'small',
    areaValue: 347.35,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(null, 'Needs source review — March OCR ~Rs 500,000,000 vs June OCR ~Rs 400,000,000', { needsSourceReview: true, usableInCalc: false }),
    registrationPayment: money(50000, 'Programme T&C'),
    bidSecurity: money(null, 'See T&Cs'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'See notice history',
    applicationOpenAt: '2026-06-16T00:00:00+05:00',
    applicationCloseAt: '2026-08-07T23:59:59+05:00',
    auctionStartAt: '2026-06-30T09:00:00+05:00',
    auctionEndAt: '2026-08-17T17:00:00+05:00',
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Amended listing across March and June 2026 programmes',
    announcedStatusCode: 'scheduled',
    statusEvidence: 'March and June 2026 PDFs — reserve OCR conflict',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'Deputy Director (Small Scale Mining), Khushab — 0454-720375 (as printed)',
    documents: [
      { label: 'March 2026 major minerals advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf', sourceId: 'src-march26-major' },
      { label: 'June 2026 major mineral advertisement', url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Mineral%20June%202026.pdf', sourceId: 'src-june26-major' },
      { label: 'Additional rock-salt T&Cs', url: 'https://mnm.punjab.gov.pk/system/files/Additional%20TnC%20for%20RS.pdf', sourceId: 'src-rs-tnc' }
    ],
    notices: [
      {
        id: 'n-dale-march26',
        label: 'March 2026 (amended row)',
        published: 'March 2026',
        programmeEnd: '2026-05-19T17:00:00+05:00',
        reservePrice: money(500000000, 'OCR 50,00,00,000 — Needs source review', { needsSourceReview: true, usableInCalc: false }),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf'
      },
      {
        id: 'n-dale-june26',
        label: 'June 2026 (amended)',
        published: 'June 2026',
        programmeEnd: '2026-08-17T17:00:00+05:00',
        reservePrice: money(400000000, 'OCR 40,00,00,000 — Needs source review', { needsSourceReview: true, usableInCalc: false }),
        url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Mineral%20June%202026.pdf'
      }
    ],
    geometry: geomNone('Khushab', 'Locality name only'),
    holder: null,
    reviewState: 'needs_clarification',
    calculationExcluded: true,
    conflictNotes: 'Needs source review: OCR reserves differ (≈500M vs ≈400M). No single reserve is used in the estimator.',
    flags: ['historical_notice', 'ocr_urdu_source', 'reserve_ocr_uncertain', 'needs_source_review', 'multi_notice'],
    summary: 'Amended rock-salt mining lease at Dale Wali. Area is usable; reserve remains Needs source review.',
    outstandingQuestions: ['Confirm printed reserves on both PDFs', 'Award/cancellation after August 2026', 'Boundary'],
    nextStep: { stageId: 2, label: 'Permitting / obtaining a title', text: 'Verify printed figures on the official PDFs before any commercial decision.' },
    phase1Hints: { mineral: 'Rock salt', scale: 'small' }
  },
  {
    id: 'pb-wattu-girot-sand',
    officialId: 'ML-KHB-ORD.Sand Wattu-Girot zone',
    officialIdSourceSpelling: 'ML-KHB-ORD.Sand Wattu-Girot zone / Ordinary Sand Wattu-Girot Zone',
    province: 'Punjab',
    district: 'Khushab',
    locality: 'Near Girot and Wattu town (south-east of Khushab city)',
    mineral: 'Ordinary sand',
    noticeCategory: 'minor_mineral_lease',
    noticeCategoryLabel: 'Minor-mineral zone (ordinary sand) — reserve-price profile',
    miningScale: 'small',
    areaValue: 16962.81,
    areaUnit: 'acres',
    areaVerified: true,
    reservePrice: money(null, 'Profile is for reserve-price estimation; prior bid figure is historical context only'),
    registrationPayment: money(null, 'Not on reviewed profile pages'),
    bidSecurity: money(null, 'Not on reviewed profile pages'),
    successfulBidderSecurity: money(null, ''),
    paymentSchedule: 'Not a current open-auction timetable on this profile',
    applicationOpenAt: null,
    applicationCloseAt: null,
    auctionStartAt: null,
    auctionEndAt: null,
    timeZone: 'Asia/Karachi',
    announcedStatus: 'Profile under Rule 197(A); text references a prior bid/grant figure',
    announcedStatusCode: 'unverified',
    statusEvidence: 'English profile PDF indexed 18.02.2025. Not treated as a currently open auction.',
    statusCheckedAt: OPPORTUNITY_CHECKED,
    officeContact: 'District context: Khushab',
    documents: [
      { label: 'Wattu-Girot reserve-price profile', url: 'https://mnm.punjab.gov.pk/system/files/reserve%20price%20of%20%20ML-KHB-ORD.Sand%20Wattu-Girot%20zone%2918.02.2025.pdf', sourceId: 'src-wattu-profile' }
    ],
    notices: [
      {
        id: 'n-wattu-2025',
        label: 'Reserve-price profile (18.02.2025 index)',
        published: '18 Feb 2025 index',
        reservePrice: money(null, 'Estimation profile — not a live open reserve'),
        url: 'https://mnm.punjab.gov.pk/system/files/reserve%20price%20of%20%20ML-KHB-ORD.Sand%20Wattu-Girot%20zone%2918.02.2025.pdf'
      }
    ],
    geometry: geomNone('Khushab', 'Narrative location only — no digitised polygon verified'),
    holder: null,
    reviewState: 'checked',
    calculationExcluded: false,
    conflictNotes: 'A past bid/grant figure is not today’s legal title holder.',
    flags: ['historical_notice', 'not_mining_lease_major', 'surface_land_consent_relevant'],
    summary: 'Ordinary-sand zone profile for research. Not shown as an open opportunity.',
    outstandingQuestions: ['Current title holder?', 'New auction scheduled?', 'Zone boundary GIS?'],
    nextStep: { stageId: 2, label: 'Permitting / obtaining a title', text: 'Confirm any live notice separately; distinguish mineral rights from private land permission.' },
    phase1Hints: { mineral: 'Ordinary sand', scale: 'small' }
  }
];

/** October 2026 index note — image ad only; no reliable block table transcribed. */
export const OCT_2026_SOURCE_NOTE = {
  title: 'October 2026 minor-mineral advertisement (image)',
  url: 'https://mnm.punjab.gov.pk/system/files/Advertisement_Minor_Mineral.png',
  indexUrl: 'https://mnm.punjab.gov.pk/auctionnotices',
  retrieved: OPPORTUNITY_CHECKED,
  note: 'Listed under Oct 2026 on the auction notices index as a PNG image. Individual blocks and deadlines were not reliably readable for registry import. A news/highlight listing alone does not establish that an auction remains open. No Oct 2026 blocks were added as open opportunities.'
};

export function withDerivedStatus(record) {
  return { ...record, observedStatus: deriveObservedStatus(record) };
}

export function allOpportunities() {
  return PUNJAB_OPPORTUNITIES.map(withDerivedStatus);
}

export function getOpportunity(id) {
  // Support legacy Phase 2 ids redirected to merged block
  const aliases = {
    'pb-march26-attock-laterite-pindtari2': 'pb-attock-laterite-pindtari2',
    'pb-june26-attock-laterite-pindtari2': 'pb-attock-laterite-pindtari2',
    'pb-june26-khushab-dale-wali': 'pb-khushab-dale-wali'
  };
  const resolved = aliases[id] || id;
  const r = PUNJAB_OPPORTUNITIES.find((o) => o.id === resolved);
  return r ? withDerivedStatus(r) : null;
}

export function distinctBlockCount() {
  return PUNJAB_OPPORTUNITIES.length;
}

export function filterOpportunities(list, { mineral, district, type, status } = {}) {
  return list.filter((o) => {
    const obs = o.observedStatus || deriveObservedStatus(o);
    if (mineral && mineral !== 'All minerals' && o.mineral.toLowerCase() !== mineral.toLowerCase()) return false;
    if (district && district !== 'All districts' && o.district !== district) return false;
    if (type && type !== 'All types' && o.noticeCategory !== type) return false;
    if (status && status !== 'All statuses') {
      if (status === 'open_verified' && obs.code !== 'open') return false;
      if (status === 'historical' && !(obs.code === 'closed' || o.flags?.includes('historical_notice'))) return false;
      if (status === 'unverified' && obs.code !== 'unverified') return false;
      if (status === 'needs_clarification' && o.reviewState !== 'needs_clarification') return false;
      if (status === 'closed' && obs.code !== 'closed') return false;
    }
    return true;
  });
}

export const NOTICE_TYPES = [
  { id: 'mining_lease', label: 'Mining lease' },
  { id: 'prospecting_licence', label: 'Prospecting licence' },
  { id: 'exploration_licence', label: 'Exploration licence' },
  { id: 'minor_mineral_lease', label: 'Minor-mineral lease / zone' },
  { id: 'royalty_collection', label: 'Royalty-collection contract' },
  { id: 'other', label: 'Other' }
];

export function blockPrefillForEstimate(block) {
  if (!block) return { fields: {}, provenance: [] };
  const fields = { mineral: block.mineral, scale: block.miningScale || '', licenceStage: block.noticeCategory || '' };
  const provenance = [
    { field: 'mineral', value: block.mineral, from: 'Block registry · official notice/profile', editable: true }
  ];
  if (block.areaVerified && block.areaValue != null) {
    fields.acres = block.areaValue;
    provenance.push({ field: 'acres', value: block.areaValue, from: `Published area on ${block.officialId}`, editable: true });
  }
  if (block.miningScale) {
    provenance.push({ field: 'scale', value: block.miningScale, from: 'Notice category / programme context', editable: true });
  }
  fields.blockId = block.id;
  fields.district = block.district;
  fields.opportunityType = block.noticeCategoryLabel;
  fields.observedStatus = deriveObservedStatus(block).code;
  fields.calculationExcluded = !!block.calculationExcluded;
  fields.reserveUsable = !!(block.reservePrice?.usableInCalc && block.reservePrice?.amount != null);
  return { fields, provenance };
}

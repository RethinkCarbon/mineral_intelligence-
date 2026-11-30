/** Honest multi-jurisdiction coverage — Punjab has reviewed schedules; others do not yet. */

export const COVERAGE_CHECKED = '24 November 2026';

export const JURISDICTION_COVERAGE = [
  {
    id: 'Punjab',
    reviewedCharges: true,
    reviewedOpportunities: true,
    notes: 'Phase 1 published charges and Phase 2/3 opportunity registry are Punjab-specific and source-backed.',
    authorityName: 'Mines & Minerals Department, Government of the Punjab',
    authorityUrl: 'https://mnm.punjab.gov.pk/',
    gaps: ['Live cadaster polygons not connected', 'October 2026 image ads not fully transcribed']
  },
  {
    id: 'Sindh',
    reviewedCharges: false,
    reviewedOpportunities: false,
    notes: 'No Sindh fee schedule or opportunity registry has been reviewed into StrataIQ in this release. Punjab rates must not be copied here.',
    authorityName: 'Mines & Mineral Development Department Sindh',
    authorityUrl: 'https://smd.gov.pk/',
    gaps: ['Charge schedule not loaded', 'Auction/opportunity registry not loaded']
  },
  {
    id: 'Khyber Pakhtunkhwa',
    reviewedCharges: false,
    reviewedOpportunities: false,
    notes: 'KP mineral cadastre and title processes are linked elsewhere in the app as external references only — not as verified rate tables.',
    authorityName: 'KP minerals / cadastre portals (external)',
    authorityUrl: 'https://portal.kpminerals.gov.pk/',
    gaps: ['Charge schedule not loaded', 'Opportunity registry not loaded']
  },
  {
    id: 'Balochistan',
    reviewedCharges: false,
    reviewedOpportunities: false,
    notes: 'Digital Mineral Portal is linked as an external gateway. No Balochistan fee schedule has been transcribed here.',
    authorityName: 'Balochistan Mines & Minerals',
    authorityUrl: 'https://balochistanmining.gob.pk/Home/Portal',
    gaps: ['Charge schedule not loaded', 'Opportunity registry not loaded']
  },
  {
    id: 'Gilgit-Baltistan',
    reviewedCharges: false,
    reviewedOpportunities: false,
    notes: 'GB portals and selected investment listings appear in the services desk. No GB fee schedule or full opportunity registry is claimed as complete.',
    authorityName: 'GB Mines & Minerals portal',
    authorityUrl: 'https://portal.minesandmineralsgb.gog.pk/',
    gaps: ['Charge schedule not loaded', 'Complete opportunity registry not loaded']
  },
  {
    id: 'Azad Jammu & Kashmir',
    reviewedCharges: false,
    reviewedOpportunities: false,
    notes: 'Selected historical mineral references exist in the atlas. No AJK mining fee schedule has been reviewed into this release.',
    authorityName: 'AJK Planning & Development (selected publications only)',
    authorityUrl: 'https://www.pndajk.gov.pk/',
    gaps: ['Charge schedule not loaded', 'Opportunity registry not loaded']
  },
  {
    id: 'Islamabad Capital Territory',
    reviewedCharges: false,
    reviewedOpportunities: false,
    notes: 'ICT mineral inventory remains explicitly unverified in the atlas. No ICT mining charge schedule is presented.',
    authorityName: null,
    authorityUrl: null,
    gaps: ['No verified ICT mining authority fee table loaded']
  }
];

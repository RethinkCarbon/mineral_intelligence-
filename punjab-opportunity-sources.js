/** Official Punjab opportunity / auction source registry — Phase 2.
 * Document type and access notes only. Not a live government API.
 */

export const OPPORTUNITY_CHECKED = '24 November 2026';

export const OPPORTUNITY_SOURCES = [
  {
    id: 'src-auctionnotices-live',
    title: 'Auction Notices (current index)',
    url: 'https://mnm.punjab.gov.pk/auctionnotices',
    publicationDate: 'Page continually updated; reviewed Oct–Aug 2025 and Jun–Oct 2026 entries',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'web page (HTML index of PDF/PNG notices and block profiles)',
    accessNotes: 'Public web page. Lists advertisements and individual block/zone profile PDFs. No machine-readable API observed.'
  },
  {
    id: 'src-auction-notices-highlights',
    title: 'Auction of Blocks-Zones (highlights / older index)',
    url: 'https://mnm.punjab.gov.pk/auction_notices',
    publicationDate: 'Includes March 2026 major-mineral and limestone advertisements',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'web page',
    accessNotes: 'Public. Points to specific advertisement PDFs and rock-salt T&Cs.'
  },
  {
    id: 'src-highlights',
    title: 'Department highlights / recent notices',
    url: 'https://mnm.punjab.gov.pk/highlights',
    publicationDate: 'Entries dated Oct 2026, Jul 2026 and earlier',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'web page',
    accessNotes: 'Public news-style list. Does not by itself publish block tables or deadlines.'
  },
  {
    id: 'src-home',
    title: 'Mines & Minerals Department home',
    url: 'https://mnm.punjab.gov.pk/',
    publicationDate: 'Ongoing',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'web page',
    accessNotes: 'Public. Links to e-auction, GIS and owner portals.'
  },
  {
    id: 'src-cadaster-desc',
    title: 'Functionalized online Mineral Cadaster System (description)',
    url: 'https://mnm.punjab.gov.pk/node/317',
    publicationDate: 'Undated departmental description',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'web page (narrative features list)',
    accessNotes: 'Describes intended cadaster capabilities (granted/vacant GIS, licence dates, dashboards). Does NOT by itself expose a public downloadable title-holder database or open polygon API. Do not treat this page as public access to vacant ground.'
  },
  {
    id: 'src-eauction',
    title: 'Official e-auction portal',
    url: 'https://mmdeauction.punjab.gov.pk',
    publicationDate: 'Live portal',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'authenticated web application (login page observed)',
    accessNotes: 'Public landing resolves to a login-oriented app shell (#login-page). No anonymous public block feed or open API documented for StrataIQ. Do not bypass login or CAPTCHA. Bidding and challan workflows require registration on authority systems (also referenced: https://ebiz.punjab.gov.pk).'
  },
  {
    id: 'src-grant-routes',
    title: 'Grant of mining concessions (application vs auction routes)',
    url: 'https://mnm.punjab.gov.pk/grant_of_mining_concessions',
    publicationDate: 'Undated service page',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'web page',
    accessNotes: 'Explains that major/minor minerals and surface minerals may follow different grant paths; some surface minerals via open auction. Guidance only — not a live vacancy list.'
  },
  {
    id: 'src-march26-major',
    title: 'Advertisement of Major Minerals — March 2026 (small-scale / e-auction)',
    url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Minerals%20March%2026_2.pdf',
    publicationDate: 'March 2026 programme (registration windows from 24 Mar 2026; auctions into May 2026)',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'PDF (Urdu/English mixed; OCR used for review)',
    accessNotes: 'Historical as of November 2026. Use for field structure and research — do not display blocks as currently open. Registration security Rs 50,000 stated in T&Cs for this programme (not a universal forever rate).'
  },
  {
    id: 'src-june26-major',
    title: 'Advertisement of Major Mineral — June 2026',
    url: 'https://mnm.punjab.gov.pk/system/files/Advertisment%20of%20Major%20Mineral%20June%202026.pdf',
    publicationDate: 'June 2026 programme (registration from mid-June; auctions into August 2026)',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'PDF (OCR)',
    accessNotes: 'Later programme; some blocks reappear with revised reserve prices. Historical as of November 2026.'
  },
  {
    id: 'src-march26-limestone',
    title: 'Limestone advertisement — March 2026',
    url: 'https://mnm.punjab.gov.pk/system/files/Limestone%20advertisment%20March%2026_1.pdf',
    publicationDate: 'March 2026 limestone e-auction programme',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'PDF (OCR)',
    accessNotes: 'Limestone / aggregate limestone mining leases via e-auction. Historical as of November 2026.'
  },
  {
    id: 'src-rs-tnc',
    title: 'Additional T&Cs for rock salt mining leases (value addition)',
    url: 'https://mnm.punjab.gov.pk/system/files/Additional%20TnC%20for%20RS.pdf',
    publicationDate: 'Linked from March 2026 rock-salt auction highlight',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'PDF',
    accessNotes: 'Rock-salt-specific conditions referenced alongside major-mineral ads. Inspect before treating a rock-salt block as a standard lease.'
  },
  {
    id: 'src-chidru-profile',
    title: 'Block profile PL-MLI-Rock Salt-Chidru-1',
    url: 'https://mnm.punjab.gov.pk/system/files/PL-MLI-ROckSalt-Chidru-1%20.pdf',
    publicationDate: 'Listed under Aug 2025 auction notices index',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'PDF (English profile)',
    accessNotes: 'Clear English profile with title ID, acreage, locality and proposed base price. Does not publish a current application deadline on the first pages reviewed.'
  },
  {
    id: 'src-wattu-profile',
    title: 'Reserve-price profile — Ordinary Sand Wattu-Girot Zone (Khushab)',
    url: 'https://mnm.punjab.gov.pk/system/files/reserve%20price%20of%20%20ML-KHB-ORD.Sand%20Wattu-Girot%20zone%2918.02.2025.pdf',
    publicationDate: 'Profile dated / indexed 18.02.2025 on May 2025 notices list',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'PDF (English)',
    accessNotes: 'Minor-mineral zone profile for reserve-price estimation under Rule 197(A). Text references a prior bid/grant figure. Not treated as a currently open mining-lease auction.'
  },
  {
    id: 'src-oct26-minor-png',
    title: 'October 2026 Advertisement of Minor Mineral (image)',
    url: 'https://mnm.punjab.gov.pk/system/files/Advertisement_Minor_Mineral.png',
    publicationDate: 'Oct 2026 (index label)',
    retrievedDate: OPPORTUNITY_CHECKED,
    documentType: 'PNG image advertisement',
    accessNotes: 'Indexed under Oct 2026 on auctionnotices. Individual block rows and deadlines were not reliably transcribed from the image. No Oct 2026 blocks were added as open opportunities. A highlights/news listing alone does not prove applications remain open.'
  }
];

/** Structured Punjab published mining charges — Phase 1.
 * UI should not invent totals or treat fees as mineral rights.
 */

export const PUNJAB_CHECKED = '24 November 2026';
export const PUNJAB_FAQ = 'https://mnm.punjab.gov.pk/faqs';
export const PUNJAB_AUCTIONS = 'https://mnm.punjab.gov.pk/auctionnotices';

export const TERMS = {
  royalty: 'A payment linked to mineral production or dispatch. It is usually charged per tonne (or as a share of sale price). Paying royalty does not grant a mining right.',
  deadRent: 'A minimum payment linked to a mining lease. Punjab’s department FAQ says the lessee pays royalty or dead rent, whichever is higher — not both as a combined mandatory total.',
  annualFee: 'A yearly holding charge for small-scale titles, published per acre. The 2021 notification says it rises 50% over the last fee paid each year and is payable in advance.',
  annualRent: 'A yearly holding charge for large-scale titles, published per acre per year. It is separate from small-scale annual fee.',
  security: 'A deposit held against title conditions. It is not the same as a non-refundable application fee. Refund rules follow the applicable terms — this guide does not promise a refund.',
  iee: 'Initial Environmental Examination — a lighter environmental review for projects that fall in that category. A nil review fee does not mean the assessment is unnecessary.',
  eia: 'Environmental Impact Assessment — a fuller environmental review. Which assessment applies depends on the project category, not only on the fee table.'
};

const S2013_APP = {
  notificationDate: '28 June 2013',
  effectiveDate: '1 July 2013',
  sourceTitle: 'Application fee for Large Scale Mining',
  sourceUrl: 'https://mnm.punjab.gov.pk/system/files/Application%20fee%20for%20Large%20Scale%20Mining.pdf',
  statusNote: 'Published rate found. Latest published schedule located in our source review (2013). Paying this fee does not grant a mining right.'
};

const S2013_FEE = {
  notificationDate: '28 June 2013',
  effectiveDate: '1 July 2013',
  sourceTitle: 'Rates of Fee (Punjab Mines & Minerals)',
  sourceUrl: 'https://mnm.punjab.gov.pk/system/files/Rates%20of%20Fee.pdf',
  statusNote: 'Published rate found. Latest published schedule located in our source review (2013). Older annual-fee and dead-rent rows in this PDF are superseded by the 2021 revision and are not shown here.'
};

const S2021 = {
  notificationDate: '19 July 2021',
  effectiveDate: '1 July 2021',
  sourceTitle: 'Revised Annual Rent, Dead Rent, Annual Fee',
  sourceUrl: 'https://mnm.punjab.gov.pk/system/files/20210719%20-%20Revised%20Annual%20Rent%2C%20Dead%20Rent%2C%20Annual%20Fee.pdf',
  statusNote: 'Published rate found. Latest published schedule located in our source review (2021 revision).'
};

const S2024_ROY = {
  notificationDate: '1 July 2024',
  effectiveDate: '1 July 2024',
  sourceTitle: 'Royalty Rates Notification 01.07.2024',
  sourceUrl: 'https://mnm.punjab.gov.pk/system/files/Royalty%20Rates%20Notification%2001.07.2024.pdf',
  statusNote: 'Published rate found. Latest published schedule located in our source review (1 July 2024).'
};

const S2024_CEMENT = {
  notificationDate: '1 August 2024',
  effectiveDate: '1 July 2024',
  sourceTitle: 'Cement limestone / argillaceous clay royalty (6% of ex-factory sale price)',
  sourceUrl: 'https://mnm.punjab.gov.pk/system/files/NOTIFICATION%205-3%202007.pdf',
  statusNote: 'Published rate found for applicable large-scale cement-manufacture titles. Do not use the ordinary limestone per-tonne rate for those titles.'
};

const S2022_EPA = {
  notificationDate: '2022',
  effectiveDate: '2022',
  sourceTitle: 'Punjab EPA Review of IEE/EIA Regulations 2022 — Schedule III',
  sourceUrl: 'https://epd.punjab.gov.pk/system/files/Document%20%285%29.pdf',
  statusNote: 'Published review-fee schedule found. A nil review fee does not remove the need for assessment where required. Report-preparation costs are separate.'
};

function charge(partial) {
  return {
    jurisdiction: 'Punjab',
    currency: 'PKR',
    isSecurity: false,
    otherAdmin: false,
    mineralApplicability: 'all',
    mineralNote: '',
    amount: null,
    amountDisplay: '',
    unit: '',
    bands: null,
    exception: '',
    ambiguity: '',
    explanation: '',
    ...partial
  };
}

/** Royalty minerals — amount PKR per metric tonne unless noted. */
export const ROYALTY_MINERALS = [
  { mineral: 'Argillaceous clay', amount: 250, note: 'Excluding separate cement-manufacture titles.' },
  { mineral: 'Ball clay', amount: 200 },
  { mineral: 'Barytes', amount: 70 },
  { mineral: 'Basalt', amount: 70 },
  { mineral: 'Bauxite', amount: 250 },
  { mineral: 'Bentonite', amount: 200 },
  { mineral: 'Brine', amount: 300 },
  { mineral: 'Calcite', amount: 200 },
  { mineral: 'Celestite', amount: 200 },
  { mineral: 'Chalk', amount: 200 },
  { mineral: 'China clay', amount: 200 },
  { mineral: 'Coal', amount: 500 },
  { mineral: 'Diorite', amount: 200 },
  { mineral: 'Dolomite', amount: 60 },
  { mineral: 'Fireclay', amount: 200 },
  { mineral: 'Fuller earth', amount: 100 },
  { mineral: 'Granite', amount: 200 },
  { mineral: 'Gravel', amount: 200 },
  { mineral: 'Gypsum', amount: 200 },
  { mineral: 'Iron ore', amountSmall: 250, amountLarge: 500 },
  { mineral: 'Lake salt', amount: 70 },
  { mineral: 'Laterite', amount: 250 },
  { mineral: 'Limestone', amountSmall: 120, amountLarge: 250, note: 'Excluding cement-manufacturing titles (see 6% cement rule).' },
  { mineral: 'Marble', amount: 200 },
  { mineral: 'Ocher', amount: 250 },
  { mineral: 'Ordinary sand', amount: 100 },
  { mineral: 'Quartzite', amount: 30 },
  { mineral: 'Rock salt', amount: 400 },
  { mineral: 'Sandstone', amount: 60 },
  { mineral: 'Shale', amount: 20 },
  { mineral: 'Silica sand', amount: 200 },
  { mineral: 'Slatestone', amount: 200 },
  { mineral: 'Tar sand', amount: 60 },
  { mineral: 'Tuff', amount: 200 },
  { mineral: 'Potash brine', amountDisplay: '2% of sale price', unit: 'of sale price (international benchmarks)', note: 'Not a fixed per-tonne rate.' }
];

const largeApps = [
  ['pb-ls-recon-app', 'Reconnaissance licence application', 50000, 'per application', [0], 'Schedule states non-renewable.'],
  ['pb-ls-expl-app', 'Exploration licence application', 100000, 'per application', [0, 2], ''],
  ['pb-ls-expl-r1', 'Exploration first renewal', 150000, 'per renewal', [0, 2], ''],
  ['pb-ls-expl-r2', 'Exploration second renewal', 200000, 'per renewal', [0, 2], ''],
  ['pb-ls-expl-amd', 'Exploration amendment', 100000, 'per amendment', [0, 2], ''],
  ['pb-ls-ret-app', 'Mineral deposit retention licence application', 300000, 'per application', [2], ''],
  ['pb-ls-ret-ren', 'Retention licence renewal', 300000, 'per renewal', [2], ''],
  ['pb-ls-ret-amd', 'Retention licence amendment', 100000, 'per amendment', [2], ''],
  ['pb-ls-ml-app', 'Mining lease application', 200000, 'per application', [2], ''],
  ['pb-ls-ml-ren', 'Mining lease renewal', 500000, 'per renewal', [2], ''],
  ['pb-ls-ml-amd', 'Mining lease amendment', 250000, 'per amendment', [2], '']
].map(([id, title, amount, unit, workflowStages, exception]) => charge({
  id, title, amount, amountDisplay: formatRs(amount), unit, workflowStages,
  miningScale: 'large', chargeCategory: 'application',
  explanation: 'Application / administrative charge for large-scale title work. It is not the price of buying a mining block.',
  exception, ...S2013_APP
}));

function formatRs(n) {
  return 'Rs ' + Number(n).toLocaleString('en-PK');
}

const feeSchedule = [
  charge({
    id: 'pb-ls-register-copy', title: 'Large-scale title-register entry copy',
    amount: 2000, amountDisplay: formatRs(2000), unit: 'per copy',
    miningScale: 'large', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2], explanation: 'Administrative copy fee.', ...S2013_FEE
  }),
  charge({
    id: 'pb-ls-appeal', title: 'Large-scale appeal',
    amount: 20000, amountDisplay: formatRs(20000), unit: 'per appeal',
    miningScale: 'large', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2], explanation: 'Appeal fee if you challenge a decision — not a routine application cost.', ...S2013_FEE
  }),
  charge({
    id: 'pb-ss-app-coal-salt-iron', title: 'Small-scale application (coal, rock salt or iron ore)',
    amount: 15000, amountDisplay: formatRs(15000), unit: 'per application',
    miningScale: 'small', chargeCategory: 'application',
    mineralApplicability: ['Coal', 'Rock salt', 'Iron ore'],
    workflowStages: [2], explanation: 'Small-scale application charge for the listed minerals.', ...S2013_FEE
  }),
  charge({
    id: 'pb-ss-app-other', title: 'Small-scale application (other minerals)',
    amount: 10000, amountDisplay: formatRs(10000), unit: 'per application',
    miningScale: 'small', chargeCategory: 'application',
    mineralApplicability: 'other-than-coal-rock-salt-iron',
    workflowStages: [2], explanation: 'Small-scale application charge for minerals other than coal, rock salt and iron ore.', ...S2013_FEE
  }),
  charge({
    id: 'pb-ss-plan', title: 'Small-scale plan cost',
    amount: 3000, amountDisplay: formatRs(3000), unit: 'per plan',
    miningScale: 'small', chargeCategory: 'application',
    workflowStages: [2], explanation: 'Published plan cost associated with small-scale applications.', ...S2013_FEE
  }),
  charge({
    id: 'pb-inspect-register', title: 'Inspection of the application register',
    amount: 2000, amountDisplay: formatRs(2000), unit: 'per inspection',
    miningScale: 'both', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2], explanation: 'Fee to inspect the application register — not every applicant pays this.', ...S2013_FEE
  }),
  charge({
    id: 'pb-assign-coal-salt', title: 'Assignment of coal or rock salt title',
    amount: 50000, amountDisplay: formatRs(50000), unit: 'per assignment',
    miningScale: 'small', chargeCategory: 'other_admin', otherAdmin: true,
    mineralApplicability: ['Coal', 'Rock salt'],
    workflowStages: [2, 5], explanation: 'Applies when assigning the title, not as a routine first application.', ...S2013_FEE
  }),
  charge({
    id: 'pb-assign-other', title: 'Assignment of other-mineral title',
    amount: 25000, amountDisplay: formatRs(25000), unit: 'per assignment',
    miningScale: 'small', chargeCategory: 'other_admin', otherAdmin: true,
    mineralApplicability: 'other-than-coal-rock-salt',
    workflowStages: [2, 5], explanation: 'Applies when assigning the title for other minerals.', ...S2013_FEE
  }),
  charge({
    id: 'pb-pl-security', title: 'Prospecting-licence security',
    amount: 50000, amountDisplay: formatRs(50000), unit: 'security deposit',
    miningScale: 'small', chargeCategory: 'application', isSecurity: true,
    workflowStages: [0, 2],
    explanation: 'Security deposit (not the same as a non-refundable application fee). Refund depends on the applicable terms.',
    ...S2013_FEE
  }),
  charge({
    id: 'pb-ml-security-coal-salt', title: 'Mining-lease security (coal or rock salt)',
    amount: 200000, amountDisplay: formatRs(200000), unit: 'security deposit',
    miningScale: 'small', chargeCategory: 'application', isSecurity: true,
    mineralApplicability: ['Coal', 'Rock salt'],
    workflowStages: [2],
    explanation: 'Security deposit for coal or rock salt mining leases. Do not treat as a non-refundable fee without checking the terms.',
    ...S2013_FEE
  }),
  charge({
    id: 'pb-ml-security-other', title: 'Mining-lease security (other minerals)',
    amount: 100000, amountDisplay: formatRs(100000), unit: 'security deposit',
    miningScale: 'small', chargeCategory: 'application', isSecurity: true,
    mineralApplicability: 'other-than-coal-rock-salt',
    workflowStages: [2],
    explanation: 'Security deposit for other minerals. Do not treat as a non-refundable fee without checking the terms.',
    ...S2013_FEE
  }),
  charge({
    id: 'pb-demarcation-a', title: 'Demarcation (route A)',
    amountDisplay: 'Rs 20 per acre', unit: 'per acre',
    amountNote: 'Minimum Rs 15,000',
    miningScale: 'both', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2],
    explanation: 'One published demarcation provision: Rs 20 per acre, minimum Rs 15,000. Kept separate from the other demarcation route.',
    ambiguity: 'Two demarcation provisions exist in the schedule. Do not merge them.',
    ...S2013_FEE
  }),
  charge({
    id: 'pb-demarcation-b', title: 'Demarcation (route B)',
    amountDisplay: 'Rs 20 per acre', unit: 'per acre',
    amountNote: 'Minimum Rs 10,000; maximum Rs 50,000',
    miningScale: 'both', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2],
    explanation: 'Another published demarcation provision: Rs 20 per acre, minimum Rs 10,000, maximum Rs 50,000. Different rule route from demarcation A.',
    ambiguity: 'Two demarcation provisions exist in the schedule. Do not merge them.',
    ...S2013_FEE
  }),
  charge({
    id: 'pb-ss-appeal', title: 'Small-scale appeal',
    amount: 5000, amountDisplay: formatRs(5000), unit: 'per appeal',
    miningScale: 'small', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2], explanation: 'Only if you file an appeal.', ...S2013_FEE
  }),
  charge({
    id: 'pb-ss-revision', title: 'Small-scale revision',
    amount: 7000, amountDisplay: formatRs(7000), unit: 'per revision',
    miningScale: 'small', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2], explanation: 'Only if you seek a revision.', ...S2013_FEE
  }),
  charge({
    id: 'pb-surveyor-reg', title: 'Surveyor registration',
    amount: 2000, amountDisplay: formatRs(2000), unit: 'per registration',
    miningScale: 'both', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2], explanation: 'Professional registration charge — not every mineral applicant pays this.', ...S2013_FEE
  }),
  charge({
    id: 'pb-assign-bid-pct', title: 'Assignment under the other listed rule',
    amountDisplay: '10% of bid money', unit: 'of bid money',
    amountNote: 'Minimum Rs 20,000; maximum Rs 50,000',
    miningScale: 'both', chargeCategory: 'other_admin', otherAdmin: true,
    workflowStages: [2, 5],
    explanation: 'Assignment charge under a separate listed rule based on bid money, with published min/max.',
    ...S2013_FEE
  })
];

const annualHolding = [
  charge({
    id: 'pb-ls-rent-recon-y1', title: 'Large-scale annual rent — reconnaissance (year 1)',
    amount: 50, amountDisplay: formatRs(50), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual',
    workflowStages: [0], explanation: 'Large-scale annual rent. Do not confuse with small-scale annual fee.',
    ...S2021
  }),
  charge({
    id: 'pb-ls-rent-expl-1-3', title: 'Large-scale annual rent — exploration (years 1–3)',
    amount: 100, amountDisplay: formatRs(100), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual',
    workflowStages: [0], explanation: 'Large-scale annual rent for early exploration years.',
    ...S2021
  }),
  charge({
    id: 'pb-ls-rent-expl-4', title: 'Large-scale annual rent — exploration (year 4)',
    amount: 200, amountDisplay: formatRs(200), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [0], ...S2021,
    explanation: 'Large-scale annual rent escalates by exploration year.'
  }),
  charge({
    id: 'pb-ls-rent-expl-5', title: 'Large-scale annual rent — exploration (year 5)',
    amount: 300, amountDisplay: formatRs(300), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [0], ...S2021,
    explanation: 'Large-scale annual rent escalates by exploration year.'
  }),
  charge({
    id: 'pb-ls-rent-expl-6', title: 'Large-scale annual rent — exploration (year 6)',
    amount: 400, amountDisplay: formatRs(400), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [0], ...S2021,
    explanation: 'Large-scale annual rent escalates by exploration year.'
  }),
  charge({
    id: 'pb-ls-rent-expl-7', title: 'Large-scale annual rent — exploration (year 7)',
    amount: 500, amountDisplay: formatRs(500), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [0], ...S2021,
    explanation: 'Large-scale annual rent escalates by exploration year.'
  }),
  charge({
    id: 'pb-ls-rent-expl-8', title: 'Large-scale annual rent — exploration (year 8)',
    amount: 600, amountDisplay: formatRs(600), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [0], ...S2021,
    explanation: 'Large-scale annual rent escalates by exploration year.'
  }),
  charge({
    id: 'pb-ls-rent-expl-9', title: 'Large-scale annual rent — exploration (year 9)',
    amount: 700, amountDisplay: formatRs(700), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [0], ...S2021,
    explanation: 'Large-scale annual rent escalates by exploration year.'
  }),
  charge({
    id: 'pb-ls-rent-retention', title: 'Large-scale annual rent — mineral deposit retention',
    amount: 1000, amountDisplay: formatRs(1000), unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [2], ...S2021,
    explanation: 'Holding charge while a retention title is in force.'
  }),
  charge({
    id: 'pb-ls-rent-ml-bands', title: 'Large-scale annual rent — mining lease (area bands)',
    amountDisplay: 'See area bands', unit: 'per acre per year',
    miningScale: 'large', chargeCategory: 'annual', workflowStages: [2, 5], ...S2021,
    bands: [
      { label: 'Up to 2,000 acres', rate: formatRs(500), unit: 'per acre per year' },
      { label: '2,000–6,000 acres', rate: formatRs(1000), unit: 'per acre per year' },
      { label: '6,000–10,000 acres', rate: formatRs(2000), unit: 'per acre per year' },
      { label: '10,000 acres and above', rate: formatRs(3000), unit: 'per acre per year' }
    ],
    ambiguity: 'The notification’s band wording overlaps at the stated boundaries. Bands are shown as published. This guide does not decide whether a band is marginal or applies to the whole area, and does not calculate a definitive total.',
    explanation: 'Mining-lease annual rent depends on the area band. Confirm how the department applies overlapping boundaries for your acreage.'
  }),
  charge({
    id: 'pb-ss-annual-fee', title: 'Small-scale annual fee',
    amount: 200, amountDisplay: formatRs(200), unit: 'per acre per year',
    miningScale: 'small', chargeCategory: 'annual', workflowStages: [2, 5], ...S2021,
    explanation: 'Small-scale annual fee (not large-scale annual rent). The notification says the fee increases 50% over the last fee paid each year and is payable in advance.',
    exception: 'Escalates 50% over the last fee paid each year; payable in advance.'
  }),
  charge({
    id: 'pb-ss-dead-rent-coal-salt', title: 'Dead rent (coal and rock salt)',
    amount: 1000, amountDisplay: formatRs(1000), unit: 'per acre per year',
    miningScale: 'small', chargeCategory: 'annual',
    mineralApplicability: ['Coal', 'Rock salt'],
    workflowStages: [5], ...S2021,
    explanation: 'Minimum payment associated with a mining lease. Department FAQ: pay royalty or dead rent, whichever is higher — do not add both in a total.',
    exception: 'Royalty OR dead rent (whichever higher), per department FAQ.'
  }),
  charge({
    id: 'pb-ss-dead-rent-other', title: 'Dead rent (other minerals)',
    amount: 500, amountDisplay: formatRs(500), unit: 'per acre per year',
    miningScale: 'small', chargeCategory: 'annual',
    mineralApplicability: 'other-than-coal-rock-salt',
    workflowStages: [5], ...S2021,
    explanation: 'Minimum payment associated with a mining lease for other minerals. Pay royalty or dead rent, whichever is higher — not both as a combined mandatory total.',
    exception: 'Royalty OR dead rent (whichever higher), per department FAQ.'
  })
];

const royalties = ROYALTY_MINERALS.flatMap((m) => {
  if (m.mineral === 'Potash brine') {
    return [charge({
      id: 'pb-roy-potash-brine',
      title: 'Royalty — potash brine',
      amountDisplay: m.amountDisplay,
      unit: m.unit,
      miningScale: 'both',
      chargeCategory: 'production',
      mineralApplicability: ['Potash brine'],
      workflowStages: [5],
      explanation: 'Production-linked royalty using a percentage of sale price with international benchmarks — not a fixed per-tonne rate.',
      mineralNote: m.note || '',
      ...S2024_ROY
    })];
  }
  if (m.amountSmall != null) {
    return [
      charge({
        id: `pb-roy-${slug(m.mineral)}-small`,
        title: `Royalty — ${m.mineral} (small-scale)`,
        amount: m.amountSmall,
        amountDisplay: formatRs(m.amountSmall),
        unit: 'per metric tonne',
        miningScale: 'small',
        chargeCategory: 'production',
        mineralApplicability: [m.mineral],
        workflowStages: [5],
        explanation: 'Production-linked royalty when material is dispatched. Paying royalty does not grant a mining right.',
        mineralNote: m.note || '',
        ...S2024_ROY
      }),
      charge({
        id: `pb-roy-${slug(m.mineral)}-large`,
        title: `Royalty — ${m.mineral} (large-scale)`,
        amount: m.amountLarge,
        amountDisplay: formatRs(m.amountLarge),
        unit: 'per metric tonne',
        miningScale: 'large',
        chargeCategory: 'production',
        mineralApplicability: [m.mineral],
        workflowStages: [5],
        explanation: 'Production-linked royalty when material is dispatched. Paying royalty does not grant a mining right.',
        mineralNote: m.note || '',
        ...S2024_ROY
      })
    ];
  }
  return [charge({
    id: `pb-roy-${slug(m.mineral)}`,
    title: `Royalty — ${m.mineral}`,
    amount: m.amount,
    amountDisplay: formatRs(m.amount),
    unit: 'per metric tonne',
    miningScale: 'both',
    chargeCategory: 'production',
    mineralApplicability: [m.mineral],
    workflowStages: [5],
    explanation: 'Production-linked royalty when material is dispatched. Paying royalty does not grant a mining right.',
    mineralNote: m.note || '',
    ...S2024_ROY
  })];
});

royalties.push(charge({
  id: 'pb-roy-cement-limestone-clay',
  title: 'Royalty — cement titles (limestone / argillaceous clay)',
  amountDisplay: '6% of ex-factory sale price',
  unit: 'of ex-factory sale price of cement or clinker',
  miningScale: 'large',
  chargeCategory: 'production',
  mineralApplicability: ['Limestone', 'Argillaceous clay'],
  workflowStages: [5],
  explanation: 'For applicable large-scale limestone and argillaceous-clay titles used for cement manufacture. Do not apply the ordinary limestone per-tonne figure to a cement title.',
  exception: 'Cement-manufacture titles only.',
  mineralNote: 'A January 2025 notification about limestone and clay addresses an earlier period (11 July 2023 to 30 June 2024) and is not presented here as a new general 2025 royalty rate.',
  ...S2024_CEMENT
}));

const environmental = [
  charge({
    id: 'pb-epa-iee-eia-bands',
    title: 'EPA IEE / EIA review fees (by project cost)',
    amountDisplay: 'See project-cost bands',
    unit: 'review fee (PKR)',
    miningScale: 'both',
    chargeCategory: 'environmental',
    workflowStages: [4],
    ...S2022_EPA,
    bands: [
      { label: 'Project cost up to Rs 5 million', rate: 'IEE nil · EIA nil', unit: 'review fee' },
      { label: 'Rs 5,000,001–10 million', rate: 'IEE Rs 10,000 · EIA Rs 15,000', unit: 'review fee' },
      { label: 'Above Rs 10 million', rate: 'IEE Rs 15,000 · EIA Rs 30,000', unit: 'review fee' }
    ],
    explanation: 'These are government REVIEW fees only. Preparing the IEE/EIA report and site studies costs extra. Which assessment applies depends on the project; this table alone does not decide it.',
    ambiguity: 'A September 2025 amendment changes some Schedule I project categories, not this Schedule III fee table. Avoid assuming every mining project requires an EIA.'
  })
];

const siteSpecific = [
  charge({
    id: 'pb-auction-block',
    title: 'Auction / block payments (project-specific)',
    amountDisplay: 'Set in the block notice',
    unit: 'per auction notice',
    miningScale: 'both',
    chargeCategory: 'site_specific',
    workflowStages: [2, 5],
    notificationDate: 'Varies by notice',
    effectiveDate: 'Varies by notice',
    sourceTitle: 'Punjab auction notice index',
    sourceUrl: PUNJAB_AUCTIONS,
    statusNote: 'Not a universal published rate. Each notice sets reserve price, eligibility, registration payment, bid security, dates and award terms.',
    explanation: 'An individual auction notice or block profile supplies its own figures. A historical March 2026 notice mentioned Rs 50,000 registration security — that is NOT a universal rate. Do not treat old blocks as currently open.',
    ambiguity: 'Do not mix a royalty-collection contract auction with a mining-lease auction.'
  }),
  charge({
    id: 'pb-surface-rent',
    title: 'Surface rent for private land',
    amountDisplay: 'Agreed with landholder',
    unit: 'land arrangement',
    miningScale: 'both',
    chargeCategory: 'site_specific',
    workflowStages: [2, 4, 5],
    notificationDate: 'FAQ guidance',
    effectiveDate: 'Case by case',
    sourceTitle: 'Punjab Mines & Minerals FAQs — surface rent',
    sourceUrl: PUNJAB_FAQ,
    statusNote: 'Separate land arrangement — not a single provincial schedule in this guide.',
    explanation: 'Surface rent for private land is negotiated / arranged separately from mineral royalty and departmental fees.'
  })
];

function slug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const PUNJAB_CHARGES = [
  ...largeApps,
  ...feeSchedule,
  ...annualHolding,
  ...royalties,
  ...environmental,
  ...siteSpecific
];

export const CHARGE_CATEGORIES = [
  { id: 'application', label: 'Application / administration' },
  { id: 'annual', label: 'Annual holding costs' },
  { id: 'production', label: 'Production-linked payments' },
  { id: 'environmental', label: 'Environmental review' },
  { id: 'site_specific', label: 'Block / land / project-specific' }
];

export const STAGE_COST_MAP = {
  0: { label: 'Exploration', blurb: 'Application charges and large-scale annual rent while you investigate.' },
  2: { label: 'Permitting / obtaining a title', blurb: 'Application fees, securities and holding charges tied to getting a title.' },
  4: { label: 'Construction / environmental approval', blurb: 'EPA review fees for IEE or EIA — report costs are separate.' },
  5: { label: 'Mining / operations', blurb: 'Royalty, dead rent and ongoing annual charges once material moves.' }
};

export const UNKNOWN_FOR_PROJECT = [
  'Auction price and security for the chosen block',
  'Private-land surface rent',
  'Drilling and geological studies',
  'Consultants and technical reports',
  'Equipment and plant',
  'Power and utility connection',
  'Financing and working capital',
  'Other site-specific costs in the block notice or land agreements'
];

export const GYPSUM_WALKTHROUGH = [
  'Decide whether the project is small-scale or large-scale under Punjab rules.',
  'Inspect the title or auction route for that gypsum opportunity.',
  'Review the matching application and annual charges for that scale.',
  'If gypsum is dispatched, check the published gypsum royalty (Rs 200 per metric tonne).',
  'Check whether an IEE or EIA applies to your project — the fee table alone does not decide this.',
  'Inspect the actual block notice and obtain project quotations for drilling, land, power and equipment.'
];

function mineralMatch(applicability, mineral) {
  if (!mineral || mineral === 'All minerals') return true;
  if (applicability === 'all') return true;
  if (Array.isArray(applicability)) {
    return applicability.some((m) => m.toLowerCase() === mineral.toLowerCase());
  }
  if (applicability === 'other-than-coal-rock-salt-iron') {
    return !['coal', 'rock salt', 'iron ore'].includes(mineral.toLowerCase());
  }
  if (applicability === 'other-than-coal-rock-salt') {
    return !['coal', 'rock salt'].includes(mineral.toLowerCase());
  }
  return true;
}

function scaleMatch(scale, filter) {
  if (!filter || filter === 'All scales') return true;
  if (scale === 'both') return true;
  return scale === filter;
}

export function filterPunjabCharges(charges, { scale = 'All scales', mineral = 'All minerals', category = 'All types', stageId = null, includeOtherAdmin = true } = {}) {
  return charges.filter((c) => {
    if (stageId != null && !(c.workflowStages || []).includes(stageId)) return false;
    if (!scaleMatch(c.miningScale, scale)) return false;
    if (!mineralMatch(c.mineralApplicability, mineral)) return false;
    if (category && category !== 'All types' && c.chargeCategory !== category) return false;
    if (!includeOtherAdmin && c.otherAdmin) return false;
    return true;
  });
}

export function mineralOptionsFromCharges() {
  const set = new Set(ROYALTY_MINERALS.map((m) => m.mineral));
  return ['All minerals', ...[...set].sort((a, b) => a.localeCompare(b))];
}

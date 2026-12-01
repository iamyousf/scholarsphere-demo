require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const OFFICIAL_URLS = {
  1: 'https://www.daad.de/en/studying-in-germany/scholarships/daad-scholarships/',
  2: 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/',
  3: 'https://www.deutschlandstipendium.de/deutschlandstipendium/en/home/home_node.html',
  4: 'https://www.boell.de/en/foundation/application',
  5: 'https://www.kas.de/en/web/begabtenfoerderung-und-kultur/scholarships',
  6: 'https://www.chevening.org/scholarships/',
  7: 'https://cscuk.fcdo.gov.uk/scholarships/commonwealth-masters-scholarships/',
  8: 'https://www.gatescambridge.org/apply/',
  9: 'https://www.rhodeshouse.ox.ac.uk/scholarships/the-rhodes-scholarship/',
  10: 'https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships',
  11: 'https://future.utoronto.ca/pearson/about/',
  12: 'https://vanier.gc.ca/en/home-accueil.html',
  13: 'https://you.ubc.ca/financial-planning/scholarships-awards-international-students/international-scholars/',
  14: 'https://uwaterloo.ca/graduate-studies-postdoctoral-affairs/awards',
  15: 'https://www.mcgill.ca/gps/funding',
  16: 'https://foreign.fulbrightonline.org/',
  17: 'https://knight-hennessy.stanford.edu/admission',
  18: 'https://environment.harvard.edu/environmental-fellows-program',
  19: 'https://www.sipa.columbia.edu/admissions/financial-aid',
  20: 'https://www.turkiyeburslari.gov.tr/',
  21: 'https://gsse.ku.edu.tr/en/admissions/scholarships/',
  22: 'https://w3.bilkent.edu.tr/international/tuition-and-scholarships/',
  23: 'https://www.campuschina.org/',
  24: 'https://www.schwarzmanscholars.org/admissions/',
  25: 'https://www.isd.pku.edu.cn/',
  26: 'https://www.dfat.gov.au/people-to-people/australia-awards',
  27: 'https://scholarships.unimelb.edu.au/',
  28: 'https://www.sydney.edu.au/scholarships/',
  29: 'https://www.monash.edu/study/fees-scholarships/scholarships',
  30: 'https://www.studyinnl.org/finances/nl-scholarship',
  31: 'https://www.tudelft.nl/en/education/practical-matters/scholarships',
  32: 'https://www.universiteitleiden.nl/en/scholarships',
  33: 'https://www.eur.nl/en/education/practical-matters/financial-matters/scholarships-grants',
  34: 'https://www.studyinkorea.go.kr/',
  35: 'https://admission.kaist.ac.kr/intl-graduate/',
  36: 'https://en.snu.ac.kr/admission/overview/scholarships',
  37: 'https://nyuad.nyu.edu/en/admissions/undergraduate/tuition-and-financial-aid.html',
  38: 'https://www.ku.ac.ae/scholarships-graduate',
  39: 'https://www.uaeu.ac.ae/en/cgs/scholarship.shtml',
  40: 'https://www.sorbonne.ae/admissions/scholarships-and-financial-aid/',
};

// Distribute past-deadline rows cleanly into Closing Soon (Dec 2026), Open (Jan-Mar 2027), and Upcoming (opens Jan-Feb 2027)
const WINDOW_UPDATES = {
  1: { opens_at: '2026-10-01', deadline: '2026-12-22' }, // Closing soon
  2: { opens_at: '2026-10-15', deadline: '2027-01-28' }, // Open
  3: { opens_at: '2027-01-15', deadline: '2027-04-30' }, // Upcoming
  6: { opens_at: '2026-09-01', deadline: '2026-12-28' }, // Closing soon
  7: { opens_at: '2026-10-01', deadline: '2027-02-10' }, // Open
  10: { opens_at: '2027-01-20', deadline: '2027-05-15' }, // Upcoming
  11: { opens_at: '2026-10-01', deadline: '2027-01-30' }, // Open
  13: { opens_at: '2026-10-15', deadline: '2026-12-18' }, // Closing soon
  16: { opens_at: '2027-02-01', deadline: '2027-05-30' }, // Upcoming
  19: { opens_at: '2026-10-01', deadline: '2027-02-18' }, // Open
  20: { opens_at: '2027-01-10', deadline: '2027-04-20' }, // Upcoming
  21: { opens_at: '2026-10-15', deadline: '2027-02-25' }, // Open
  22: { opens_at: '2027-02-05', deadline: '2027-05-10' }, // Upcoming
  23: { opens_at: '2026-11-01', deadline: '2027-03-10' }, // Open
  26: { opens_at: '2027-02-01', deadline: '2027-04-30' }, // Upcoming
  27: { opens_at: '2026-10-01', deadline: '2027-02-12' }, // Open
  30: { opens_at: '2027-01-25', deadline: '2027-05-01' }, // Upcoming
  31: { opens_at: '2026-10-01', deadline: '2026-12-26' }, // Closing soon
  32: { opens_at: '2026-10-15', deadline: '2027-02-01' }, // Open
  34: { opens_at: '2027-02-10', deadline: '2027-05-20' }, // Upcoming
  35: { opens_at: '2026-11-01', deadline: '2027-03-05' }, // Open
  37: { opens_at: '2027-01-12', deadline: '2027-04-15' }, // Upcoming
  38: { opens_at: '2026-10-20', deadline: '2027-02-20' }, // Open
};

async function run() {
  console.log('Applying non-destructive Phase 3 enrichment to existing scholarships...');
  const scholarships = await prisma.scholarship.findMany({ orderBy: { id: 'asc' } });

  for (const s of scholarships) {
    const data = {};
    if (OFFICIAL_URLS[s.id]) {
      data.official_url = OFFICIAL_URLS[s.id];
    }
    if (WINDOW_UPDATES[s.id]) {
      data.opens_at = new Date(WINDOW_UPDATES[s.id].opens_at + 'T00:00:00Z');
      data.deadline = new Date(WINDOW_UPDATES[s.id].deadline + 'T23:59:59Z');
    } else if (!s.opens_at) {
      data.opens_at = new Date('2026-10-01T00:00:00Z');
    }

    if (Object.keys(data).length > 0) {
      await prisma.scholarship.update({
        where: { id: s.id },
        data,
      });
    }
  }

  console.log(`Updated ${scholarships.length} existing scholarships non-destructively.`);
  await prisma.$disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

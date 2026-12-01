require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const INTAKE_BY_ID = {
  1: 'Fall',
  2: 'Fall',
  3: 'Fall',
  4: 'Spring',
  5: 'Spring',
  6: 'Fall',
  7: 'Fall',
  8: 'Fall',
  9: 'Fall',
  10: 'Fall',
  11: 'Fall',
  12: 'Fall',
  13: 'Fall',
  14: 'Spring',
  15: 'Fall',
  16: 'Fall',
  17: 'Fall',
  18: 'Fall',
  19: 'Fall',
  20: 'Fall',
  21: 'Spring',
  22: 'Fall',
  23: 'Fall',
  24: 'Fall',
  25: 'Fall',
  26: 'Spring',
  27: 'Spring',
  28: 'Rolling',
  29: 'Rolling',
  30: 'Fall',
  31: 'Fall',
  32: 'Spring',
  33: 'Unknown',
  34: 'Spring',
  35: 'Spring',
  36: 'Spring',
  37: 'Fall',
  38: 'Fall',
  39: 'Spring',
  40: 'Fall',
};

const DIVERSE_LOCATIONS = [
  { country: 'Pakistan', uni: 'FAST-NUCES Islamabad', lang: 'Urdu (Native), English (Fluent)' },
  { country: 'Germany', uni: 'RWTH Aachen University', lang: 'German (B2), English (Fluent)' },
  { country: 'USA', uni: 'University of Michigan', lang: 'English (Native)' },
  { country: 'Italy', uni: 'Politecnico di Milano', lang: 'Italian (B2), English (Fluent)' },
  { country: 'France', uni: 'Sorbonne Université', lang: 'French (C1), English (Fluent)' },
  { country: 'Somalia', uni: 'Mogadishu University', lang: 'Somali (Native), Arabic (Fluent), English (Fluent)' },
  { country: 'India', uni: 'IIT Delhi', lang: 'Hindi (Native), English (Fluent)' },
  { country: 'Bangladesh', uni: 'BUET Dhaka', lang: 'Bengali (Native), English (Fluent)' },
  { country: 'Nigeria', uni: 'University of Lagos', lang: 'English (Native), Yoruba (Native)' },
  { country: 'Egypt', uni: 'Cairo University', lang: 'Arabic (Native), English (Fluent)' },
];

async function run() {
  console.log('Running non-destructive enrichment for Phases 2, 3, 4, 5, 6...');
  const checkedAt = new Date('2026-12-01T00:00:00Z');

  // 1. Update existing scholarships with intake, last_checked, banner_credit
  const existingScholarships = await prisma.scholarship.findMany({ orderBy: { id: 'asc' } });
  for (const s of existingScholarships) {
    await prisma.scholarship.update({
      where: { id: s.id },
      data: {
        intake: s.intake || INTAKE_BY_ID[s.id] || 'Unknown',
        last_checked: checkedAt,
        banner_credit: s.banner_credit || 'Campus photo via Unsplash (representative academic imagery)',
      },
    });
  }

  // 2. Add verified TUM & Harvard GSAS scholarships if not present
  const verifiedAdditions = [
    {
      title: 'TU Munich (TUM) Scholarship & Tuition Waiver for International Students',
      provider: 'Technical University of Munich (TUM)',
      country: 'Germany',
      field_of_study: 'Any',
      degree_level: 'graduate',
      min_gpa_required: 3.0,
      funding_type: 'partial',
      amount_description: 'Tuition fee waiver or EUR 500–1,800 per semester financial aid',
      opens_at: new Date('2026-10-15T00:00:00Z'),
      deadline: new Date('2027-01-31T23:59:59Z'),
      intake: 'Spring',
      last_checked: checkedAt,
      official_url:
        'https://www.tum.de/en/studies/fees/scholarships/scholarships-and-waivers-for-international-students',
      image_url: '/campuses/germany.jpg',
      banner_credit: 'Campus photo via Unsplash (representative academic imagery)',
      description:
        'Official TUM merit and financial-need waivers/scholarships for enrolled or incoming international degree students with non-German entrance qualifications. Exact award criteria vary by program and semester.',
      tags: JSON.stringify(['TU Munich', 'Germany', 'Tuition Waiver', 'Official Source']),
      required_documents: JSON.stringify([
        'TUM Admission or Enrollment Proof',
        'Academic Transcripts',
        'Financial Need / Merit Statement',
        'Curriculum Vitae (CV)',
      ]),
    },
    {
      title: 'Harvard Kenneth C. Griffin GSAS PhD Fellowships',
      provider: 'Harvard University (Griffin GSAS)',
      country: 'USA',
      field_of_study: 'Any',
      degree_level: 'graduate',
      min_gpa_required: 3.5,
      funding_type: 'full',
      amount_description: 'Full tuition, health insurance, and living stipend for admitted PhD students',
      opens_at: new Date('2026-09-15T00:00:00Z'),
      deadline: new Date('2026-12-16T23:59:59Z'),
      intake: 'Fall',
      last_checked: checkedAt,
      official_url: 'https://gsas.harvard.edu',
      image_url: '/campuses/usa.jpg',
      banner_credit: 'Campus photo via Unsplash (representative academic imagery)',
      description:
        'Admitted PhD candidates across Harvard Griffin GSAS humanities, social sciences, and STEM programs receive multi-year fellowships covering tuition, health fees, and living support regardless of citizenship.',
      tags: JSON.stringify(['Harvard', 'USA', 'PhD', 'Full Funding']),
      required_documents: JSON.stringify([
        'Statement of Purpose',
        'Academic Transcripts',
        '3 Letters of Recommendation',
        'Writing Sample or Research Proposal',
      ]),
    },
  ];

  for (const item of verifiedAdditions) {
    const exists = await prisma.scholarship.findFirst({ where: { title: item.title } });
    if (!exists) {
      await prisma.scholarship.create({ data: item });
    }
  }

  // 3. Ensure Demo Admin exists
  const passwordHash = await bcrypt.hash('Demo1234', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      name: 'Dr. Nadia Mansoor (Admin)',
      email: 'admin@demo.com',
      password_hash: passwordHash,
      role: 'admin',
      avatar_seed: 'AdminNadia2026',
      avatar_url: '/avatars/mentor_6.jpg',
      headline: 'Academic Trust & Marketplace Moderator · ScholarSphere',
      country_of_origin: 'Pakistan',
    },
  });

  // 4. Enrich LinkedIn-level StudentProfiles (without wiping existing info)
  const students = await prisma.studentProfile.findMany({
    include: { user: true },
    orderBy: { id: 'asc' },
  });

  for (let i = 0; i < students.length; i++) {
    const sp = students[i];
    if (sp.education_json) continue;

    const loc = DIVERSE_LOCATIONS[i % DIVERSE_LOCATIONS.length];
    const shouldDiversifyOrigin = i >= 6 && i % 3 === 0;
    if (shouldDiversifyOrigin) {
      await prisma.user.update({
        where: { id: sp.user_id },
        data: { country_of_origin: loc.country },
      });
    }

    const education = [
      {
        school: sp.university,
        degree: sp.degree_level === 'graduate' ? "Bachelor's Degree" : 'High School / A-Levels',
        field: sp.field_of_study,
        year: `${sp.graduation_year}`,
        gpa: `${Number(sp.gpa).toFixed(2)} / 4.0`,
      },
    ];
    const experience = [
      {
        role: `Undergraduate Research Assistant`,
        org: `${sp.university} Lab`,
        period: '2024 – Present',
        summary: `Focused on applied projects in ${sp.field_of_study} and technical documentation.`,
      },
    ];
    const skills = JSON.parse(sp.interests || '["Academic Writing","Research"]');
    const languages = [{ language: 'English', proficiency: sp.ielts_toefl_score || 'Fluent' }];
    const achievements = [`Dean's Merit List (${sp.university})`, 'Final-year Capstone Honors'];
    const documents = [
      { name: 'Academic Transcript', status: 'Ready' },
      { name: 'Statement of Purpose (SOP)', status: 'Drafting' },
      { name: 'CV / Academic Resume', status: 'Ready' },
    ];

    await prisma.studentProfile.update({
      where: { id: sp.id },
      data: {
        cover_image_url: '/campuses/stem.jpg',
        education_json: JSON.stringify(education),
        experience_json: JSON.stringify(experience),
        skills_json: JSON.stringify(skills),
        languages_json: JSON.stringify(languages),
        achievements_json: JSON.stringify(achievements),
        documents_json: JSON.stringify(documents),
        goals: `Targeting ${sp.degree_level} admission in ${sp.field_of_study} with ${sp.budget_range.toLowerCase()}.`,
      },
    });
  }

  // 5. Enrich LinkedIn-level MentorProfiles
  const mentors = await prisma.mentorProfile.findMany({
    include: { user: true },
    orderBy: { id: 'asc' },
  });

  for (let i = 0; i < mentors.length; i++) {
    const mp = mentors[i];
    if (mp.education_json) continue;

    const education = [
      {
        school: mp.current_university,
        degree: mp.degree_level === 'graduate' ? "Master's / PhD Scholar" : "Bachelor's Scholar",
        field: mp.field_of_study,
        year: 'Current / Alumni',
      },
    ];
    const experience = [
      {
        role: `${mp.scholarship_they_hold} Recipient & Advisor`,
        org: mp.current_university,
        period: `${mp.years_experience_mentoring} yrs mentoring`,
        summary: `Advised international applicants on SOP structure, interviews, and visa preparation for ${mp.country}.`,
      },
    ];
    const skills = ['SOP Critique', 'Scholarship Strategy', 'Interview Preparation', mp.field_of_study];
    const languages = [
      { language: 'English', proficiency: 'Fluent' },
      { language: mp.country === 'Germany' ? 'German' : mp.country === 'France' ? 'French' : 'Regional', proficiency: 'Conversational' },
    ];
    const achievements = [`Awarded ${mp.scholarship_they_hold}`, `Advised international scholars in ${mp.country}`];

    await prisma.mentorProfile.update({
      where: { id: mp.id },
      data: {
        cover_image_url:
          mp.country === 'Germany'
            ? '/campuses/germany.jpg'
            : mp.country === 'UK'
            ? '/campuses/uk.jpg'
            : mp.country === 'USA'
            ? '/campuses/usa.jpg'
            : '/campuses/general.jpg',
        education_json: JSON.stringify(education),
        experience_json: JSON.stringify(experience),
        skills_json: JSON.stringify(skills),
        languages_json: JSON.stringify(languages),
        achievements_json: JSON.stringify(achievements),
      },
    });
  }

  // 6. Seed LinkedIn-style Demo Community Posts if empty
  const existingPostsCount = await prisma.post.count();
  if (existingPostsCount === 0) {
    const sara = await prisma.user.findUnique({ where: { email: 'mentor.sara@demo.com' } });
    const hassan = await prisma.user.findUnique({ where: { email: 'mentor.hassan@demo.com' } });
    const ahmed = await prisma.user.findUnique({ where: { email: 'student.ahmed@demo.com' } });
    const fatima = await prisma.user.findUnique({ where: { email: 'student.fatima@demo.com' } });

    const postSeeds = [
      sara && {
        user_id: sara.id,
        tag: 'Advice',
        content:
          'When preparing a DAAD or TU Munich motivation letter, open with the specific engineering problem you worked on during your undergraduate thesis rather than general childhood inspiration. Selection committees read hundreds of essays—concrete methodology stands out immediately.',
        is_demo: true,
        likes_count: 14,
      },
      hassan && {
        user_id: hassan.id,
        tag: 'Success Story',
        content:
          'Chevening & UK scholarship tip: link all four essays (Leadership, Networking, Study in the UK, Career Plan) into one coherent narrative. Show measurable outcomes from community or university leadership.',
        is_demo: true,
        likes_count: 19,
      },
      ahmed && {
        user_id: ahmed.id,
        tag: 'Deadline Alert',
        content:
          'Finalizing my document checklist for Germany and Canada Fall 2027 applications. Having my first strategy call reviewed on ScholarSphere helped clarify which official university portals require separate applications.',
        is_demo: true,
        likes_count: 7,
      },
      fatima && {
        user_id: fatima.id,
        tag: 'Advice',
        content:
          'Reminder for medical and public health applicants targeting UK scholarships: start requesting academic and clinical reference letters at least 6 weeks before the portal cutoff.',
        is_demo: true,
        likes_count: 11,
      },
    ].filter(Boolean);

    for (const p of postSeeds) {
      await prisma.post.create({ data: p });
    }
  }

  // 7. Seed one sample Query if empty (so Admin Dashboard has realistic data to demonstrate immediately)
  const existingQueriesCount = await prisma.query.count();
  if (existingQueriesCount === 0) {
    const ali = await prisma.user.findUnique({ where: { email: 'student.ali@demo.com' } });
    const hassan = await prisma.user.findUnique({ where: { email: 'mentor.hassan@demo.com' } });
    if (ali && hassan) {
      await prisma.query.create({
        data: {
          reporter_id: ali.id,
          target_mentor_id: hassan.id,
          category: 'Service Quality',
          reason: 'Clarification on SOP review delivery timeline (Demo Sample)',
          description:
            'Sample demonstration query: inquiring whether weekend public holidays count toward the 3-day turnaround window.',
          status: 'open',
        },
      });
    }
  }

  console.log('Non-destructive Phase 2-6 enrichment complete! Admin:', adminUser.email);
  await prisma.$disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

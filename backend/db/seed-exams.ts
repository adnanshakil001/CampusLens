import { pool } from '../src/config/db';

interface ExamRule {
  exam: string;
  match: (name: string, state: string) => boolean;
  baseRank: number;
  quota?: 'AI' | 'HS';
}

const EXAM_RULES: ExamRule[] = [
  {
    exam: 'BITSAT',
    match: (name) => name.includes('bits') || name.includes('birla institute of technology and science'),
    baseRank: 2500,
    quota: 'AI',
  },
  {
    exam: 'VITEEE',
    match: (name) => name.includes('vit') || name.includes('vellore institute of technology'),
    baseRank: 4500,
    quota: 'AI',
  },
  {
    exam: 'SRMJEEE',
    match: (name) => name.includes('srm'),
    baseRank: 8000,
    quota: 'AI',
  },
  {
    exam: 'MHT CET',
    match: (name, state) => state.includes('maharashtra') && !name.includes('iit'),
    baseRank: 3500,
    quota: 'HS',
  },
  {
    exam: 'KCET',
    match: (name, state) => state.includes('karnataka') && !name.includes('iit') && !name.includes('nitk'),
    baseRank: 4000,
    quota: 'HS',
  },
  {
    exam: 'COMEDK',
    match: (name, state) => state.includes('karnataka') && !name.includes('iit') && !name.includes('nitk'),
    baseRank: 5500,
    quota: 'AI',
  },
  {
    exam: 'WBJEE',
    match: (name, state) => state.includes('west bengal') && !name.includes('iit'),
    baseRank: 3200,
    quota: 'HS',
  },
];

const BRANCHES = [
  { name: 'Computer Science & Engineering', multiplier: 1.0 },
  { name: 'Electronics & Communication Engineering', multiplier: 1.6 },
  { name: 'Electrical & Electronics Engineering', multiplier: 2.2 },
  { name: 'Mechanical Engineering', multiplier: 2.8 },
];

const CATEGORIES = [
  { name: 'General', multiplier: 1.0 },
  { name: 'OBC', multiplier: 1.8 },
  { name: 'EWS', multiplier: 1.3 },
  { name: 'SC', multiplier: 3.5 },
  { name: 'ST', multiplier: 4.5 },
];

async function seedAdditionalExams() {
  try {
    const collegesRes = await pool.query('SELECT id, name, state FROM colleges ORDER BY id ASC');
    const collegeIds: number[] = [];
    const exams: string[] = [];
    const rankCutoffs: number[] = [];
    const categories: string[] = [];
    const branches: string[] = [];
    const quotas: string[] = [];

    for (const [idx, college] of collegesRes.rows.entries()) {
      const nameLower = (college.name || '').toLowerCase();
      const stateLower = (college.state || '').toLowerCase();

      for (const rule of EXAM_RULES) {
        if (!rule.match(nameLower, stateLower)) continue;
        const collegeFactor = 1 + (idx % 6) * 0.25;

        for (const branch of BRANCHES) {
          for (const cat of CATEGORIES) {
            collegeIds.push(college.id);
            exams.push(rule.exam);
            rankCutoffs.push(Math.round(rule.baseRank * collegeFactor * branch.multiplier * cat.multiplier));
            categories.push(cat.name);
            branches.push(branch.name);
            quotas.push(rule.quota || 'AI');
          }
        }
      }
    }

    let inserted = 0;
    if (collegeIds.length > 0) {
      const res = await pool.query(
        `INSERT INTO predictor_cutoffs (college_id, exam, rank_cutoff, category, branch, quota, year)
         SELECT r.college_id, r.exam, r.rank_cutoff, r.category, r.branch, r.quota, 2025
         FROM UNNEST($1::int[], $2::varchar[], $3::int[], $4::varchar[], $5::varchar[], $6::varchar[])
           AS r(college_id, exam, rank_cutoff, category, branch, quota)
         WHERE NOT EXISTS (
           SELECT 1 FROM predictor_cutoffs pc
           WHERE pc.college_id = r.college_id
             AND pc.exam = r.exam
             AND pc.category = r.category
             AND pc.branch = r.branch
             AND pc.quota = r.quota
             AND pc.year = 2025
         )`,
        [collegeIds, exams, rankCutoffs, categories, branches, quotas]
      );
      inserted = res.rowCount || 0;
    }

    const examsRes = await pool.query('SELECT DISTINCT exam FROM predictor_cutoffs ORDER BY exam');
    console.log(`Inserted ${inserted} new cutoff rows.`);
    console.log('Available exams in predictor_cutoffs:', examsRes.rows.map((r) => r.exam));
  } catch (error) {
    console.error('Error seeding additional exams:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedAdditionalExams();

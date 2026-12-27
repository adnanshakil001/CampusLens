import { test as base, type Page } from '@playwright/test';

export const MOCK_COLLEGES = [
  {
    id: 1,
    name: 'Indian Institute of Technology Bombay',
    slug: 'iit-bombay',
    location: 'Mumbai, Maharashtra',
    state: 'Maharashtra',
    city: 'Mumbai',
    type: 'Government',
    fees: 220000,
    rating: 4.9,
    ranking: 3,
    established: 1958,
    overview: 'Premier engineering institute in Mumbai known for research and placements.',
    logo_url: '',
    cover_url: '',
  },
  {
    id: 2,
    name: 'BITS Pilani',
    slug: 'bits-pilani',
    location: 'Pilani, Rajasthan',
    state: 'Rajasthan',
    city: 'Pilani',
    type: 'Private',
    fees: 540000,
    rating: 4.8,
    ranking: 25,
    established: 1964,
    overview: 'Renowned private institute with zero-attendance academic flexibility.',
    logo_url: '',
    cover_url: '',
  },
  {
    id: 3,
    name: 'National Institute of Technology Trichy',
    slug: 'nit-trichy',
    location: 'Tiruchirappalli, Tamil Nadu',
    state: 'Tamil Nadu',
    city: 'Tiruchirappalli',
    type: 'Government',
    fees: 150000,
    rating: 4.7,
    ranking: 9,
    established: 1964,
    overview: 'Top-ranked NIT offering strong engineering programs and placements.',
    logo_url: '',
    cover_url: '',
  },
];

export const MOCK_EXAMS = ['BITSAT', 'COMEDK', 'JEE Advanced', 'JEE Main', 'KCET', 'MHT CET', 'SRMJEEE', 'VITEEE', 'WBJEE'];

export const MOCK_PREDICTIONS = [
  {
    id: 101,
    college_id: 3,
    college_name: 'National Institute of Technology Trichy',
    college_slug: 'nit-trichy',
    location: 'Tiruchirappalli, Tamil Nadu',
    fees: 150000,
    rating: 4.7,
    logo_url: '',
    exam: 'JEE Main',
    branch: 'Computer Science & Engineering',
    category: 'General',
    quota: 'AI',
    rank_cutoff: 5000,
    year: 2025,
    chance: 'Safe',
  },
  {
    id: 102,
    college_id: 2,
    college_name: 'BITS Pilani',
    college_slug: 'bits-pilani',
    location: 'Pilani, Rajasthan',
    fees: 540000,
    rating: 4.8,
    logo_url: '',
    exam: 'JEE Main',
    branch: 'Electronics & Communication Engineering',
    category: 'General',
    quota: 'AI',
    rank_cutoff: 3200,
    year: 2025,
    chance: 'Target',
  },
  {
    id: 103,
    college_id: 1,
    college_name: 'Indian Institute of Technology Bombay',
    college_slug: 'iit-bombay',
    location: 'Mumbai, Maharashtra',
    fees: 220000,
    rating: 4.9,
    logo_url: '',
    exam: 'JEE Main',
    branch: 'Mechanical Engineering',
    category: 'General',
    quota: 'AI',
    rank_cutoff: 1900,
    year: 2025,
    chance: 'Reach',
  },
];

export const MOCK_QUESTIONS = [
  {
    id: 1,
    user_id: 1,
    user_name: 'Aarav',
    title: 'How are placements at NIT Trichy CSE?',
    content: 'Looking for honest feedback on median package and internship drives.',
    views: 120,
    answers_count: 2,
    votes_score: 14,
    created_at: '2026-10-01T10:00:00.000Z',
  },
  {
    id: 2,
    user_id: 2,
    user_name: 'Diya',
    title: 'BITS Pilani vs IIIT Hyderabad for CS?',
    content: 'Comparing fee structure, peer culture, and research exposure.',
    views: 95,
    answers_count: 3,
    votes_score: 9,
    created_at: '2026-10-02T12:00:00.000Z',
  },
];

export async function mockPublicApi(page: Page) {
  await page.route('**/api/colleges**', async (route) => {
    const url = new URL(route.request().url());
    const pathname = url.pathname;

    if (pathname.endsWith('/courses')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, college_id: 1, name: 'B.Tech Computer Science', duration: '4 Years', fees: 220000, level: 'UG', intake: 120 },
        ]),
      });
    }
    if (pathname.endsWith('/placements')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, college_id: 1, year: 2025, highest_package: 168, average_package: 24.5, placement_percentage: 97.2, recruiters: ['Google', 'Microsoft'] },
        ]),
      });
    }
    if (pathname.endsWith('/reviews')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, college_id: 1, user_name: 'Anjali Sharma', rating: 5, comment: 'Great faculty and placements.', created_at: '2026-09-15T10:00:00.000Z' },
        ]),
      });
    }
    if (/\/api\/colleges\/[^/]+$/.test(pathname)) {
      const slug = pathname.split('/').pop();
      const found = MOCK_COLLEGES.find((c) => c.slug === slug) ?? MOCK_COLLEGES[0];
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ...found,
          latestPlacement: { id: 1, college_id: found.id, year: 2025, highest_package: 168, average_package: 24.5, placement_percentage: 97.2 },
        }),
      });
    }

    const search = (url.searchParams.get('search') || '').toLowerCase();
    const type = (url.searchParams.get('type') || '').toLowerCase();
    const filtered = MOCK_COLLEGES.filter((c) => {
      if (search && !c.name.toLowerCase().includes(search) && !c.location.toLowerCase().includes(search)) return false;
      if (type && c.type.toLowerCase() !== type) return false;
      return true;
    });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(filtered) });
  });

  await page.route('**/api/compare**', async (route) => {
    const url = new URL(route.request().url());
    const ids = (url.searchParams.get('ids') || '')
      .split(',')
      .map((v) => Number(v))
      .filter((v) => Number.isFinite(v) && v > 0);
    const items = MOCK_COLLEGES.filter((c) => ids.includes(c.id)).map((c) => ({
      ...c,
      coursesCount: 12,
      latestPlacement: { id: c.id, college_id: c.id, year: 2025, highest_package: 100 - c.id * 10, average_package: 24 - c.id * 3, placement_percentage: 95 },
    }));
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(items) });
  });

  await page.route('**/api/predictor/exams', async (route) => {
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MOCK_EXAMS) });
  });

  await page.route('**/api/predictor', async (route) => {
    if (route.request().method() === 'POST') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MOCK_PREDICTIONS) });
    }
    return route.continue();
  });

  await page.route('**/api/discussions**', async (route) => {
    const url = new URL(route.request().url());
    if (/\/api\/discussions\/\d+$/.test(url.pathname)) {
      const id = Number(url.pathname.split('/').pop());
      const q = MOCK_QUESTIONS.find((item) => item.id === id) ?? MOCK_QUESTIONS[0];
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          question: q,
          answers: [
            { id: 1, question_id: q.id, user_name: 'Rohan', content: 'Strong median packages and active coding culture.', votes_score: 5, created_at: '2026-10-03T10:00:00.000Z' },
          ],
        }),
      });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(MOCK_QUESTIONS) });
  });
}

export const test = base.extend<{ apiMocked: void }>({
  apiMocked: [
    async ({ page }, use) => {
      await mockPublicApi(page);
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';

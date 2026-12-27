export interface HomeFaq {
  question: string;
  answer: string;
}

/**
 * Visible FAQ copy on the Home page. The FAQPage JSON-LD in app/page.tsx
 * reads from this exact array so structured data matches the rendered text.
 */
export const HOME_FAQS: HomeFaq[] = [
  {
    question: 'How does the predictor classify Safe, Target and Reach?',
    answer:
      'For the selected exam, category and quota, the predictor keeps cutoff rows whose closing rank is greater than or equal to your rank. The margin is the closing rank minus your rank: more than 3,000 is Safe, 1,001 to 3,000 is Target, and up to 1,000 is Reach. It is a simple gap check on recorded cutoffs, not an official counselling prediction.',
  },
  {
    question: 'Where do the college and cutoff figures come from?',
    answer:
      'College names, locations, types, NIRF ranks, fees, placement averages and highest packages, and cutoff rows are read from the CampusLens database built for this student project. Predictor results use recorded cutoff rows and show the stored year on each match, and placement history shows the years stored for each college.',
  },
  {
    question: 'Does CampusLens guarantee admission or placement?',
    answer:
      'No. Cutoffs, fees and placement figures are indicative and can change from year to year. Always verify final eligibility, fees, deadlines and placement reports on official NIRF, JoSAA, institute or exam-portal pages before acting.',
  },
  {
    question: 'Why do some colleges show "Not listed" for a field?',
    answer:
      'CampusLens only shows values present in the recorded data. When a college has no NIRF rank, fee, placement row or rating stored, its card or comparison cell says "Not listed" instead of filling the gap with an estimate.',
  },
  {
    question: 'Are rankings or results sponsored?',
    answer:
      'No. Colleges are never reordered for sponsorship or payment. Directory results, comparison winners and predictor matches come from the recorded fields returned by the CampusLens API.',
  },
];

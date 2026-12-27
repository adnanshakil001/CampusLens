import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPageShell, LegalSection, type LegalPageSection } from '@/components/layout/LegalPageShell';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

const TITLE = 'Terms of use';
const DESCRIPTION =
  'Terms for using CampusLens: acceptable use for student Q&A and reviews, and how indicative cutoff, fee and placement data should be treated.';
const UPDATED_ISO = '2026-12-22';
const UPDATED_LABEL = '22 December 2026';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/terms') },
  openGraph: {
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    url: absoluteUrl('/terms'),
    type: 'website',
    locale: 'en_IN',
    siteName: 'CampusLens',
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    images: [TWITTER_IMAGE],
  },
};

const SECTIONS: LegalPageSection[] = [
  { id: 'about', title: 'About CampusLens' },
  { id: 'acceptable-use', title: 'Acceptable use' },
  { id: 'accuracy', title: 'College data is indicative' },
  { id: 'no-guarantee', title: 'No admission or outcome guarantee' },
  { id: 'accounts', title: 'Accounts and security' },
  { id: 'your-content', title: 'Your content' },
  { id: 'third-party', title: 'Third-party links and names' },
  { id: 'liability', title: 'As-is service and liability' },
  { id: 'changes', title: 'Changes and contact' },
];

export default function TermsPage() {
  return (
    <LegalPageShell
      eyebrow="Terms of use"
      title="Ground rules for using the prospectus."
      summary="CampusLens is a free, student-built research tool for Indian college discovery. These terms explain what you can expect from the data, how to take part in student Q&A and reviews, and what we ask of you in return."
      lastUpdated={{ iso: UPDATED_ISO, label: UPDATED_LABEL }}
      sections={SECTIONS}
      sibling={{ href: '/privacy', label: 'Privacy' }}
    >
      <LegalSection id="about" number="01" title="About CampusLens">
        <p>
          CampusLens helps students and families explore Indian colleges, compare recorded fees and
          placement figures, check entrance-exam ranks against recorded cutoffs, and share
          questions and reviews. It is a student project, not a company or admissions consultancy.
        </p>
        <p>
          By using the site or creating an account, you agree to these terms. If you do not agree,
          please do not use the site.
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" number="02" title="Acceptable use">
        <p>Student Q&amp;A and college reviews are shared spaces. When you post or interact, you agree not to:</p>
        <ul>
          <li>Post content that is unlawful, harassing, hateful, threatening, defamatory or misleading.</li>
          <li>Impersonate another person, college or organisation, or create accounts to manipulate votes.</li>
          <li>Publish another person&rsquo;s private information, such as phone numbers, addresses or IDs.</li>
          <li>Spam, advertise, scrape the site at scale, probe for vulnerabilities or disrupt other users.</li>
        </ul>
        <p>
          Contributions are public. We may remove content or restrict accounts that break these
          rules, without prior notice.
        </p>
      </LegalSection>

      <LegalSection id="accuracy" number="03" title="College data is indicative">
        <p>
          Cutoffs, fees, placement packages, ratings and rankings are compiled from public sources
          such as NIRF, JoSAA, exam authorities and institute portals. Records can be incomplete,
          delayed or contain errors, and cutoffs change every year. A missing value is shown as
          &ldquo;Not listed&rdquo; rather than guessed.
        </p>
        <p>
          Predictor results label a recorded cutoff match as Safe, Target or Reach using a simple
          distance rule. Those labels are heuristic readings of past closing ranks — they are not a
          prediction or promise about any year&rsquo;s counselling.
        </p>
        <p>
          <strong>
            Always verify eligibility, fees, deadlines and placements on the official NIRF, JoSAA,
            exam authority or institute portals before making a decision.
          </strong>
        </p>
      </LegalSection>

      <LegalSection id="no-guarantee" number="04" title="No admission or outcome guarantee">
        <p>
          CampusLens does not guarantee admission, a seat in any branch, a scholarship, a
          placement, a salary or any other outcome. Using the site does not create an agency,
          consultancy or advisory relationship.
        </p>
        <p>
          CampusLens is not affiliated with, endorsed by or acting on behalf of any college, NIRF,
          JoSAA or exam authority.
        </p>
      </LegalSection>

      <LegalSection id="accounts" number="05" title="Accounts and security">
        <p>
          You are responsible for the accuracy of the details you register and for keeping your
          password secure. You are responsible for activity carried out through your account. If
          you believe your account has been accessed without permission, report it through the
          GitHub Issues link below.
        </p>
        <p>
          You should be old enough under the law that applies to you to use an online service of
          this kind, or use CampusLens with the involvement of a parent or guardian.
        </p>
      </LegalSection>

      <LegalSection id="your-content" number="06" title="Your content">
        <p>
          You keep ownership of the reviews, questions and answers you write. By posting them, you
          give CampusLens permission to store, display and distribute that content on the site as
          part of running the Q&amp;A and review features.
        </p>
        <p>
          Only post content you have the right to share. You are responsible for what you publish.
        </p>
      </LegalSection>

      <LegalSection id="third-party" number="07" title="Third-party links and names">
        <p>
          The site links to external resources such as official portals and GitHub. Those sites
          are outside our control and have their own terms and privacy policies. A link is not an
          endorsement.
        </p>
        <p>
          College names, logos and trademarks belong to their respective institutions and are used
          for identification only. NIRF, JoSAA and exam names belong to their respective bodies.
        </p>
      </LegalSection>

      <LegalSection id="liability" number="08" title="As-is service and liability">
        <p>
          CampusLens is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without
          warranties of any kind to the extent permitted by law. The site may be unavailable,
          contain errors or change without notice.
        </p>
        <p>
          To the extent permitted by law, CampusLens is not liable for indirect, incidental or
          consequential losses, or for decisions made in reliance on the data shown. Nothing in
          these terms limits liability that cannot be limited under applicable law.
        </p>
      </LegalSection>

      <LegalSection id="changes" number="09" title="Changes and contact">
        <p>
          We may update these terms; the date at the top of this page shows the current version.
          Continued use after an update means you accept the revised terms.
        </p>
        <p>
          CampusLens is a student project with no dedicated support team or response-time
          guarantee. For corrections, data issues or questions, open an issue at{' '}
          <a
            href="https://github.com/adnanshakil001/CampusLens/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://github.com/adnanshakil001/CampusLens/issues
          </a>
          . See also our <Link href="/privacy">Privacy page</Link>.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}

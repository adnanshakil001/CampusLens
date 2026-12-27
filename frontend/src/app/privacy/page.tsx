import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPageShell, LegalSection, type LegalPageSection } from '@/components/layout/LegalPageShell';
import { absoluteUrl } from '@/lib/site';
import { OG_IMAGE, TWITTER_IMAGE } from '@/lib/seo';

const TITLE = 'Privacy';
const DESCRIPTION =
  'What CampusLens stores when you create an account, save colleges or post to student Q&A, how that data is used, and how to request corrections or removal.';
const UPDATED_ISO = '2026-12-22';
const UPDATED_LABEL = '22 December 2026';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: absoluteUrl('/privacy') },
  openGraph: {
    title: `${TITLE} · CampusLens`,
    description: DESCRIPTION,
    url: absoluteUrl('/privacy'),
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
  { id: 'what-we-store', title: 'What CampusLens stores' },
  { id: 'what-is-public', title: 'What is public' },
  { id: 'how-we-use-it', title: 'How data is used' },
  { id: 'cookies-storage', title: 'Cookies and browser storage' },
  { id: 'retention-removal', title: 'Retention, corrections and removal' },
  { id: 'contact', title: 'Contact for privacy requests' },
  { id: 'changes', title: 'Changes to this page' },
];

export default function PrivacyPage() {
  return (
    <LegalPageShell
      eyebrow="Privacy"
      title="Privacy, in plain language."
      summary="CampusLens is a student-built college discovery tool. This page describes the data the app actually stores when you use an account or take part in student Q&A — nothing more."
      lastUpdated={{ iso: UPDATED_ISO, label: UPDATED_LABEL }}
      sections={SECTIONS}
      sibling={{ href: '/terms', label: 'Terms of use' }}
    >
      <LegalSection id="what-we-store" number="01" title="What CampusLens stores">
        <p>
          You can browse colleges, compare them and check a rank without an account. When you
          create an account, the backend stores:
        </p>
        <ul>
          <li>
            <strong>Account details:</strong> your full name, email address and a hashed password.
            The password is stored as a one-way hash and is never shown back to you.
          </li>
          <li>
            <strong>Saved shortlist:</strong> the colleges you save, linked to your account so the
            list follows you across devices.
          </li>
          <li>
            <strong>Student Q&amp;A and reviews:</strong> the college reviews you submit (display
            name, rating, comment and timestamp), and the questions and answers you post (display
            name, title or body, timestamps and view counts).
          </li>
          <li>
            <strong>Votes:</strong> whether your account voted up or down on a question or answer,
            so each account has one vote per item and scores can be counted.
          </li>
        </ul>
        <p>
          Rank and cutoff checks are calculated from the exam, rank, category and quota you submit
          and are not saved to your account. The app does not ask for phone numbers, postal
          addresses, government identification numbers or payment details.
        </p>
      </LegalSection>

      <LegalSection id="what-is-public" number="02" title="What is public">
        <p>
          Reviews, questions and answers are public by design. They display the name stored with
          the post alongside the content and its timestamp. Voting totals are shown publicly, but
          who voted is not displayed.
        </p>
        <p>
          Your email address and saved shortlist are private to your account and are not shown on
          public pages. Anything you post in a public GitHub issue is visible to everyone.
        </p>
      </LegalSection>

      <LegalSection id="how-we-use-it" number="03" title="How data is used">
        <p>Data is used only to run the features you use:</p>
        <ul>
          <li>Signing you in and keeping your session active.</li>
          <li>Showing your saved colleges on your dashboard.</li>
          <li>Publishing and ranking the reviews, questions, answers and votes you submit.</li>
          <li>Keeping the service working and preventing abuse or duplicate voting.</li>
        </ul>
        <p>
          CampusLens does not sell or rent personal data. The app does not include advertising
          networks, third-party analytics scripts or tracking pixels.
        </p>
      </LegalSection>

      <LegalSection id="cookies-storage" number="04" title="Cookies and browser storage">
        <p>
          Signing in sets a NextAuth session cookie in your browser. The session is a signed token
          that keeps you signed in for up to seven days and links requests to your account. It is
          required for sign-in and saved colleges.
        </p>
        <p>
          Your browser also stores your light or dark theme preference locally. The app&rsquo;s
          API helper can read a token stored under a local browser key if one is present. No
          advertising or cross-site tracking cookies are set.
        </p>
      </LegalSection>

      <LegalSection id="retention-removal" number="05" title="Retention, corrections and removal">
        <p>
          Account data is kept while your account exists. There is no self-service account deletion
          screen yet. If an account is deleted, public posts may remain with their stored display
          name because each post keeps a copy of the author name; we can remove or anonymise
          specific posts on request.
        </p>
        <p>
          To correct account details, remove saved data or request deletion, contact us through
          GitHub Issues using the link below. Please do not include passwords or other sensitive
          information in a public issue — share only what is needed to locate your request.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="06" title="Contact for privacy requests">
        <p>
          CampusLens is a student project with no dedicated support team or response-time
          guarantee. For privacy, data correction or removal requests, open an issue at{' '}
          <a
            href="https://github.com/adnanshakil001/CampusLens/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://github.com/adnanshakil001/CampusLens/issues
          </a>
          .
        </p>
        <p>
          See also our <Link href="/terms">Terms of use</Link>.
        </p>
      </LegalSection>

      <LegalSection id="changes" number="07" title="Changes to this page">
        <p>
          If the data the app stores changes, this page will be updated and the date at the top
          revised. Because CampusLens is maintained as a student project, we cannot promise a
          particular notice period, so check back here for the current version.
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}

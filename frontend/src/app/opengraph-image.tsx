import * as React from 'react';
import { ImageResponse } from 'next/og';
import { OG_IMAGE_ALT } from '@/lib/seo';

export const alt = OG_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const STEPS = [
  { index: '01', label: 'Check my rank', note: 'Recorded cutoffs by exam, category and quota' },
  { index: '02', label: 'Compare colleges', note: 'Annual fees against placement outcomes' },
  { index: '03', label: 'Save a shortlist', note: 'Keep the colleges worth a second look' },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#F7F4EE',
          color: '#101827',
          padding: '48px 64px 40px',
          position: 'relative',
        }}
      >
        {/* Masthead */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 20,
            borderBottom: '1px solid #DDD6C9',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: 14,
                height: 14,
                backgroundColor: '#C0401E',
                marginRight: 12,
              }}
            />
            <div
              style={{
                display: 'flex',
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#1B3B82',
              }}
            >
              CampusLens
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 15,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#3E4757',
            }}
          >
            Rank-first college discovery · India
          </div>
        </div>

        {/* Body */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'stretch',
            paddingTop: 36,
            paddingBottom: 32,
          }}
        >
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              paddingRight: 44,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                fontSize: 68,
                fontWeight: 700,
                lineHeight: 1.06,
                letterSpacing: '-0.035em',
              }}
            >
              <div style={{ display: 'flex' }}>Find the Indian</div>
              <div style={{ display: 'flex' }}>college that fits</div>
              <div style={{ display: 'flex', color: '#B8401F' }}>your rank.</div>
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 26,
                fontSize: 22,
                lineHeight: 1.45,
                color: '#3E4757',
                maxWidth: 560,
              }}
            >
              Check recorded cutoffs, compare annual fees and placement outcomes, and save the
              colleges worth a second look.
            </div>
          </div>

          <div
            style={{
              width: 392,
              display: 'flex',
              flexDirection: 'column',
              borderLeft: '1px solid #DDD6C9',
              paddingLeft: 36,
            }}
          >
            <div
              style={{
                display: 'flex',
                fontSize: 14,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#B8401F',
                marginBottom: 18,
              }}
            >
              How it works
            </div>
            {STEPS.map((step, index) => (
              <div
                key={step.index}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  paddingTop: 18,
                  paddingBottom: 18,
                  borderTop: index === 0 ? '1px solid #DDD6C9' : '1px solid #DDD6C9',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                  <div
                    style={{
                      display: 'flex',
                      fontSize: 15,
                      color: '#5F6878',
                      marginRight: 12,
                    }}
                  >
                    {step.index}
                  </div>
                  <div style={{ display: 'flex', fontSize: 23, fontWeight: 600 }}>
                    {step.label}
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    fontSize: 16,
                    lineHeight: 1.4,
                    color: '#3E4757',
                    marginTop: 6,
                    marginLeft: 27,
                  }}
                >
                  {step.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer ledger */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: 18,
            borderTop: '1px solid #DDD6C9',
            fontSize: 16,
            color: '#3E4757',
          }}
        >
          <div style={{ display: 'flex' }}>Cutoffs · Fees · Placements · Student Q&amp;A</div>
          <div style={{ display: 'flex', color: '#1B3B82', fontWeight: 600 }}>campuslens.in</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

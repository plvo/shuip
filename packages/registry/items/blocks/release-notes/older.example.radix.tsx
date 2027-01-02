'use client';

import * as React from 'react';

import { type ReleaseNote, ReleaseNoteTimeline } from '@/components/block/shuip/release-notes';

const LABELS = {
  version: 'Version',
  types: { new: 'New', improved: 'Improved', fixed: 'Fixed' },
  empty: 'No release notes yet.',
  loadOlder: 'Show older versions',
  loadingOlder: 'Loading older versions...',
  olderFailed: 'Older versions could not be loaded.',
};

const NOTES: ReleaseNote[] = [
  {
    version: '2.2.0',
    date: '2027-01-12',
    points: [
      {
        type: 'new',
        title: 'A reminder before the due date',
        text: 'An email goes out two days before a loan ends.',
      },
    ],
  },
  {
    version: '2.1.0',
    date: '2026-12-08',
    points: [
      {
        type: 'improved',
        title: 'Sharper book covers',
        text: 'Covers stay crisp on large screens.',
      },
    ],
  },
  {
    version: '2.0.0',
    date: '2026-11-03',
    points: [
      {
        type: 'new',
        title: 'Your own reading lists',
        text: 'Sort the books you want to read into your own lists.',
      },
    ],
  },
];

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const formatDate = (date: string) => dateFormat.format(new Date(date));

export default function OlderReleaseNotesExample() {
  const [count, setCount] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasFailed, setHasFailed] = React.useState(false);
  const attempts = React.useRef(0);

  // A slow request whose first try fails, to show what the list says then.
  const load = () => {
    attempts.current += 1;
    setIsLoading(true);
    setHasFailed(false);
    setTimeout(() => {
      setIsLoading(false);
      if (attempts.current === 1) setHasFailed(true);
      else setCount((shown) => shown + 1);
    }, 1500);
  };

  return (
    <ReleaseNoteTimeline
      className='w-full'
      notes={NOTES.slice(0, count)}
      labels={LABELS}
      formatDate={formatDate}
      older={count < NOTES.length ? { isLoading, hasFailed, load } : undefined}
    />
  );
}

'use client';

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
    version: '2.4.0',
    date: '2027-03-09',
    points: [
      {
        type: 'new',
        title: 'Reserve a book from its page',
        text: 'A button sets the book aside for three days.',
      },
      {
        type: 'improved',
        title: 'A more forgiving search',
        text: 'A typo in a title no longer empties the results.',
      },
    ],
  },
  {
    version: '2.3.0',
    date: '2027-02-02',
    points: [
      {
        type: 'fixed',
        title: 'Returned books leave your loans',
        text: 'A book you have returned no longer shows among your current loans.',
      },
    ],
  },
];

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const formatDate = (date: string) => dateFormat.format(new Date(date));

export default function ReleaseNotesExample() {
  return <ReleaseNoteTimeline className='w-full' notes={NOTES} labels={LABELS} formatDate={formatDate} />;
}

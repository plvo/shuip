'use client';

import { ReleaseNoteTimeline } from '@/components/block/shuip/release-notes';

const LABELS = {
  version: 'Version',
  types: { new: 'New', improved: 'Improved', fixed: 'Fixed' },
  empty: 'No release notes yet.',
  loadOlder: 'Show older versions',
  loadingOlder: 'Loading older versions...',
  olderFailed: 'Older versions could not be loaded.',
};

export default function EmptyReleaseNotesExample() {
  return <ReleaseNoteTimeline notes={[]} labels={LABELS} formatDate={(date) => date} />;
}

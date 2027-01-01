'use client';

import { ReleaseNoteTimeline } from '@/components/block/shuip/release-notes';

const LABELS = {
  version: 'Version',
  types: { new: 'Nouveau', improved: 'Amélioré', fixed: 'Corrigé' },
  empty: 'Aucune nouveauté pour le moment.',
  loadOlder: 'Voir les versions précédentes',
  loadingOlder: 'Chargement des versions précédentes...',
  olderFailed: 'Les versions précédentes n’ont pas pu être chargées.',
};

export default function EmptyReleaseNotesExample() {
  return <ReleaseNoteTimeline notes={[]} labels={LABELS} formatDate={(date) => date} />;
}

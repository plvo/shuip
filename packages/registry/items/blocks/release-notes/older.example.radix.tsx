'use client';

import * as React from 'react';

import { type ReleaseNote, ReleaseNoteTimeline } from '@/components/block/shuip/release-notes';

const LABELS = {
  version: 'Version',
  types: { new: 'Nouveau', improved: 'Amélioré', fixed: 'Corrigé' },
  empty: 'Aucune nouveauté pour le moment.',
  loadOlder: 'Voir les versions précédentes',
  loadingOlder: 'Chargement des versions précédentes...',
  olderFailed: 'Les versions précédentes n’ont pas pu être chargées.',
};

const NOTES: ReleaseNote[] = [
  {
    version: '2.2.0',
    date: '2027-01-12',
    points: [
      {
        type: 'new',
        title: 'Un rappel avant la date de retour',
        text: 'Un e-mail part deux jours avant la fin d’un prêt.',
      },
    ],
  },
  {
    version: '2.1.0',
    date: '2026-12-08',
    points: [
      {
        type: 'improved',
        title: 'Des couvertures plus nettes',
        text: 'Les couvertures restent lisibles sur les grands écrans.',
      },
    ],
  },
  {
    version: '2.0.0',
    date: '2026-11-03',
    points: [
      {
        type: 'new',
        title: 'Vos listes de lecture',
        text: 'Rangez les livres à lire dans des listes à vous.',
      },
    ],
  },
];

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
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

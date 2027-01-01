'use client';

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
    version: '2.4.0',
    date: '2027-03-09',
    points: [
      {
        type: 'new',
        title: 'Réserver un livre depuis sa fiche',
        text: 'Un bouton sur la fiche met le livre de côté pendant trois jours.',
      },
      {
        type: 'improved',
        title: 'Une recherche plus tolérante',
        text: 'Une faute de frappe dans un titre ne vide plus la liste des résultats.',
      },
    ],
  },
  {
    version: '2.3.0',
    date: '2027-02-02',
    points: [
      {
        type: 'fixed',
        title: 'Les prêts rendus quittent la liste',
        text: 'Un livre rendu n’est plus affiché parmi les prêts en cours.',
      },
    ],
  },
];

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'UTC' });
const formatDate = (date: string) => dateFormat.format(new Date(date));

export default function ReleaseNotesExample() {
  return <ReleaseNoteTimeline className='w-full' notes={NOTES} labels={LABELS} formatDate={formatDate} />;
}

'use client';

import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

export type ReleaseNotePointType = 'new' | 'improved' | 'fixed';

export interface ReleaseNote {
  version: string;
  /** Calendar date of the version, `YYYY-MM-DD`. */
  date: string;
  points: { type: ReleaseNotePointType; title: string; text: string }[];
}

export interface ReleaseNoteTimelineLabels {
  /** The word before the number of a version. */
  version: string;
  types: Record<ReleaseNotePointType, string>;
  empty: string;
  loadOlder: string;
  loadingOlder: string;
  olderFailed: string;
}

export interface OlderReleaseNotes {
  isLoading: boolean;
  hasFailed: boolean;
  load: () => void;
}

export interface ReleaseNoteTimelineProps {
  /** The versions, shown in the order given. */
  notes: readonly ReleaseNote[];
  labels: ReleaseNoteTimelineLabels;
  formatDate: (date: string) => string;
  /** Given while there are older versions to load. */
  older?: OlderReleaseNotes;
  className?: string;
}

export function ReleaseNoteTimeline({ notes, labels, formatDate, older, className }: ReleaseNoteTimelineProps) {
  if (notes.length === 0) {
    return <p className={cn('text-muted-foreground', className)}>{labels.empty}</p>;
  }

  return (
    <div className={cn('max-w-3xl space-y-8', className)}>
      {notes.map((note) => (
        <VersionSection key={note.version} note={note} labels={labels} formatDate={formatDate} />
      ))}
      {older && <EndOfList {...older} labels={labels} />}
    </div>
  );
}

function VersionSection({
  note: { version, date, points },
  labels,
  formatDate,
}: {
  note: ReleaseNote;
  labels: ReleaseNoteTimelineLabels;
  formatDate: (date: string) => string;
}) {
  const headingId = React.useId();

  return (
    <section aria-labelledby={headingId} className='rounded-lg border bg-card text-card-foreground'>
      <header className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b p-4 md:px-6'>
        <h2 id={headingId} className='text-lg font-semibold'>
          {labels.version} <span className='font-mono tabular-nums'>{version}</span>
        </h2>
        <time dateTime={date} className='text-sm text-muted-foreground tabular-nums'>
          {formatDate(date)}
        </time>
      </header>
      <ul className='divide-y'>
        {points.map(({ type, title, text }) => (
          <li
            key={`${title}\n${text}`}
            className='grid gap-y-1 break-words p-4 md:grid-cols-[6rem_minmax(0,1fr)] md:gap-x-4 md:px-6'
          >
            <h3 className='font-medium md:col-start-2'>{title}</h3>
            <Badge
              variant='outline'
              className='justify-self-start md:col-start-1 md:row-span-2 md:row-start-1 md:mt-0.5 md:self-start'
            >
              {labels.types[type]}
            </Badge>
            <p className='max-w-prose text-muted-foreground md:col-start-2'>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function EndOfList({ isLoading, hasFailed, load, labels }: OlderReleaseNotes & { labels: ReleaseNoteTimelineLabels }) {
  const end = React.useRef<HTMLDivElement>(null);
  const loadWhenSeen = React.useEffectEvent((entries: IntersectionObserverEntry[]) => {
    if (entries[0]?.isIntersecting) load();
  });

  // After a failure only the button asks again: the end of the list still being in view, the observer would not stop.
  React.useEffect(() => {
    if (isLoading || hasFailed || !end.current) return;
    const observer = new IntersectionObserver((entries) => loadWhenSeen(entries), { rootMargin: '120px' });
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [isLoading, hasFailed]);

  const showsFailure = hasFailed && !isLoading;

  return (
    <div ref={end} className='flex flex-col items-center gap-2'>
      <p role='status' className={cn('text-sm', showsFailure ? 'text-destructive' : 'text-muted-foreground')}>
        {isLoading && labels.loadingOlder}
        {showsFailure && labels.olderFailed}
      </p>
      <Button
        type='button'
        variant='outline'
        onClick={() => {
          if (!isLoading) load();
        }}
      >
        {labels.loadOlder}
      </Button>
    </div>
  );
}

export interface ReleaseNoteMenuEntryProps {
  href: string;
  /** The link of the router of the project, `next/link` for instance. */
  linkComponent?: React.ElementType<React.ComponentProps<'a'> & { href: string }>;
  icon: React.ReactNode;
  label: string;
  /** The accessible name of the entry while it carries its dot. */
  unreadLabel: string;
  unread?: boolean;
  isActive?: boolean;
  className?: string;
}

/** The sidebar entry that leads to the release notes, dotted while some are unread. */
export function ReleaseNoteMenuEntry({
  href,
  linkComponent: LinkComponent = 'a',
  icon,
  label,
  unreadLabel,
  unread = false,
  isActive = false,
  className,
}: ReleaseNoteMenuEntryProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isActive} tooltip={label} className={className}>
        <LinkComponent
          href={href}
          aria-current={isActive ? 'page' : undefined}
          aria-label={unread ? unreadLabel : undefined}
        >
          {icon}
          <span>{label}</span>
        </LinkComponent>
      </SidebarMenuButton>
      {unread && (
        <span
          aria-hidden
          data-slot='unread-dot'
          className='pointer-events-none absolute top-3 right-3 size-2 rounded-full bg-sidebar-foreground peer-hover/menu-button:bg-sidebar-accent-foreground peer-aria-[current=page]/menu-button:bg-sidebar-accent-foreground group-data-[collapsible=icon]:top-0.5 group-data-[collapsible=icon]:right-0.5 group-data-[collapsible=icon]:ring-2 group-data-[collapsible=icon]:ring-sidebar peer-hover/menu-button:ring-sidebar-accent peer-aria-[current=page]/menu-button:ring-sidebar-accent'
        />
      )}
    </SidebarMenuItem>
  );
}

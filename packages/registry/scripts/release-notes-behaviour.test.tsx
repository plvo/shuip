import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test';
import type { ComponentProps, ReactElement } from 'react';
import { installDom, resolveCanonicalAliases } from './dom-environment';
import { createReactMount, VARIANTS, type Variant } from './react-mount';

type Item = typeof import('../items/blocks/release-notes/component.radix');
type Sidebar = typeof import('../../ui/src/components/ui/sidebar');
type Tooltip = typeof import('../../ui/src/components/ui/tooltip');
type Loaded = Item &
  Pick<Sidebar, 'Sidebar' | 'SidebarContent' | 'SidebarMenu' | 'SidebarProvider'> &
  Pick<Tooltip, 'TooltipProvider'>;

type TimelineProps = ComponentProps<Item['ReleaseNoteTimeline']>;
type EntryProps = ComponentProps<Item['ReleaseNoteMenuEntry']>;
type Older = NonNullable<TimelineProps['older']>;

const LABELS: TimelineProps['labels'] = {
  version: 'Version',
  types: { new: 'Nouveau', improved: 'Amélioré', fixed: 'Corrigé' },
  empty: 'Rien de neuf.',
  loadOlder: 'Voir plus',
  loadingOlder: 'Chargement...',
  olderFailed: 'Échec du chargement.',
};

const NOTES: TimelineProps['notes'] = [
  {
    version: '1.5.0',
    date: '2027-02-15',
    points: [{ type: 'fixed', title: 'Un tri juste', text: 'Les titres sont rangés dans l’ordre.' }],
  },
  {
    version: '1.4.0',
    date: '2027-01-01',
    points: [
      { type: 'new', title: 'Réserver un livre', text: 'La fiche porte un bouton.' },
      { type: 'improved', title: 'Une recherche plus souple', text: 'Une faute de frappe est tolérée.' },
    ],
  },
];

const formatDate = (date: string) => `le ${date}`;

const reactMount = createReactMount();
const loaded = new Map<Variant, Loaded>();
let act: typeof import('react').act;
let createElement: typeof import('react').createElement;
let uninstallDom: () => Promise<void>;

let observers: ObserverOfTheTest[] = [];

class ObserverOfTheTest {
  isConnected = false;
  target: Element | undefined;
  constructor(private readonly onChange: (entries: { isIntersecting: boolean }[]) => void) {
    observers.push(this);
  }
  observe(target: Element) {
    this.target = target;
    this.isConnected = true;
  }
  disconnect() {
    this.isConnected = false;
  }
  report(isIntersecting: boolean) {
    this.onChange([{ isIntersecting }]);
  }
}

const watching = () => observers.filter((observer) => observer.isConnected);

const reportEnd = (isIntersecting: boolean) =>
  act(async () => {
    for (const observer of watching()) observer.report(isIntersecting);
  });

const originalObserver = globalThis.IntersectionObserver;

beforeAll(async () => {
  uninstallDom = installDom();
  resolveCanonicalAliases(/release-notes\/component\.radix\.tsx$/);
  ({ act, createElement } = await reactMount.load());
  loaded.set('Radix', {
    ...(await import('../items/blocks/release-notes/component.radix')),
    ...(await import('../../ui/src/components/ui/sidebar')),
    ...(await import('../../ui/src/components/ui/tooltip')),
  });
  loaded.set('Base UI', {
    ...(await import('../generated/base/items/blocks/release-notes/component.base')),
    ...(await import('../../ui/src/components/ui-base/sidebar')),
    ...(await import('../../ui/src/components/ui-base/tooltip')),
  } as unknown as Loaded);
});

afterAll(async () => {
  await uninstallDom();
});

beforeEach(() => {
  observers = [];
  globalThis.IntersectionObserver = ObserverOfTheTest as unknown as typeof IntersectionObserver;
});

afterEach(async () => {
  await reactMount.cleanup();
  globalThis.IntersectionObserver = originalObserver;
});

const click = (element: Element | null | undefined) =>
  act(async () => {
    element?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  });

const textsOf = (root: ParentNode, selector: string) =>
  [...root.querySelectorAll(selector)].map((node) => node.textContent);

const olderButton = () => [...document.querySelectorAll('button')].find((b) => b.textContent === LABELS.loadOlder);
const status = () => document.querySelector('[role="status"]')?.textContent;

describe.each(VARIANTS)('the release notes in the %s variant', (variant) => {
  const item = () => loaded.get(variant) as Loaded;

  describe('ReleaseNoteTimeline', () => {
    function mountTimeline(initial: Partial<TimelineProps> = {}) {
      const { errors, render } = reactMount.mount();
      const show = (props: Partial<TimelineProps> = initial) =>
        render(createElement(item().ReleaseNoteTimeline, { notes: NOTES, labels: LABELS, formatDate, ...props }));
      return { errors, show };
    }

    async function showTimeline(props: Partial<TimelineProps> = {}) {
      const mounted = mountTimeline(props);
      await mounted.show();
      return mounted;
    }

    const older = (state: Partial<Older> = {}) => {
      const calls: string[] = [];
      const value: Older = { isLoading: false, hasFailed: false, load: () => void calls.push('load'), ...state };
      return { value, calls };
    };

    test('heads each version, in the order given, with its number and the date the project formats', async () => {
      const { errors } = await showTimeline();

      expect(textsOf(document, 'section h2')).toEqual(['Version 1.5.0', 'Version 1.4.0']);
      expect(textsOf(document, 'section time')).toEqual(['le 2027-02-15', 'le 2027-01-01']);
      expect([...document.querySelectorAll('time')].map((time) => time.getAttribute('datetime'))).toEqual([
        '2027-02-15',
        '2027-01-01',
      ]);
      expect(errors).toEqual([]);
    });

    test('names the region of a version by its heading', async () => {
      await showTimeline();

      const names = [...document.querySelectorAll('section')].map(
        (section) => document.getElementById(section.getAttribute('aria-labelledby') ?? '')?.textContent,
      );
      expect(names).toEqual(['Version 1.5.0', 'Version 1.4.0']);
    });

    test('shows each point under its version, with its type in the words of the project', async () => {
      await showTimeline();
      const [latest, previous] = document.querySelectorAll('section');

      expect(textsOf(latest as Element, 'li h3')).toEqual(['Un tri juste']);
      expect(textsOf(previous as Element, 'li h3')).toEqual(['Réserver un livre', 'Une recherche plus souple']);
      expect(textsOf(document, 'li [data-slot="badge"]')).toEqual(['Corrigé', 'Nouveau', 'Amélioré']);
      expect(textsOf(previous as Element, 'li p')).toEqual([
        'La fiche porte un bouton.',
        'Une faute de frappe est tolérée.',
      ]);
    });

    test('reads each point from its title, which its type follows', async () => {
      await showTimeline();

      const points = [...document.querySelectorAll('li')];
      expect(points).toHaveLength(3);
      for (const point of points) {
        const title = point.querySelector('h3') as Element;
        const type = point.querySelector('[data-slot="badge"]') as Element;
        expect(title.compareDocumentPosition(type) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      }
    });

    test('says that there is nothing to list, and nothing else', async () => {
      await showTimeline({ notes: [] });

      expect(document.body.textContent).toBe(LABELS.empty);
    });

    test('offers no older version when the project gives none', async () => {
      await showTimeline();

      expect(olderButton()).toBeUndefined();
      expect(document.querySelector('[role="status"]')).toBeNull();
      expect(watching()).toHaveLength(0);
    });

    test('asks for older versions when the end of the list comes into view', async () => {
      const { value, calls } = older();
      await showTimeline({ older: value });

      await reportEnd(false);
      expect(calls).toEqual([]);
      await reportEnd(true);
      expect(calls).toEqual(['load']);
    });

    test('asks for older versions by its button', async () => {
      const { value, calls } = older();
      await showTimeline({ older: value });

      await click(olderButton());

      expect(calls).toEqual(['load']);
    });

    test('watches the end of the list, which holds the status and the button', async () => {
      await showTimeline({ older: older().value });

      expect(watching()).toHaveLength(1);
      const end = watching()[0]?.target;
      expect(end?.contains(olderButton() ?? null)).toBe(true);
      expect(end?.contains(document.querySelector('[role="status"]'))).toBe(true);
      expect(end?.querySelector('section')).toBeNull();
    });

    test('says that older versions are loading, and asks for nothing more until they are there', async () => {
      const { value, calls } = older();
      const { show } = await showTimeline({ older: value });

      await show({ older: { ...value, isLoading: true } });
      expect(status()).toBe(LABELS.loadingOlder);
      expect(watching()).toHaveLength(0);
      await click(olderButton());
      expect(calls).toEqual([]);

      await show({ older: value });
      expect(status()).toBe('');
      expect(watching()).toHaveLength(1);
      await reportEnd(true);
      expect(calls).toEqual(['load']);
    });

    test('says that older versions failed to load, and asks again by the button alone', async () => {
      const { value, calls } = older();
      const { show } = await showTimeline({ older: value });

      await show({ older: { ...value, hasFailed: true } });
      expect(status()).toBe(LABELS.olderFailed);
      expect(watching()).toHaveLength(0);
      await click(olderButton());
      expect(calls).toEqual(['load']);

      await show({ older: value });
      expect(watching()).toHaveLength(1);
    });
  });

  describe('ReleaseNoteMenuEntry', () => {
    async function showEntry(props: Partial<EntryProps> = {}, { folded = false } = {}) {
      const { Sidebar, SidebarContent, SidebarMenu, SidebarProvider, TooltipProvider, ReleaseNoteMenuEntry } = item();
      const { errors, render } = reactMount.mount();
      const entry: ReactElement = createElement(ReleaseNoteMenuEntry, {
        href: '/release-notes',
        icon: createElement('svg', { 'data-testid': 'icon' }),
        label: 'Nouveautés',
        unreadLabel: 'Nouveautés, non lu',
        ...props,
      });
      await render(
        createElement(
          TooltipProvider,
          null,
          createElement(
            SidebarProvider,
            { open: !folded },
            createElement(
              Sidebar,
              { collapsible: 'icon' },
              createElement(SidebarContent, null, createElement(SidebarMenu, null, entry)),
            ),
          ),
        ),
      );
      return { errors };
    }

    const link = () => document.querySelector('a') as HTMLAnchorElement;
    const dot = () => document.querySelector('[data-slot="unread-dot"]');
    const nameOfLink = () => link().getAttribute('aria-label') ?? link().textContent;

    test('links to the page with the icon and the words of the project, without a dot', async () => {
      const { errors } = await showEntry();

      expect(document.querySelectorAll('a')).toHaveLength(1);
      expect(link().getAttribute('href')).toBe('/release-notes');
      expect(link().querySelector('[data-testid="icon"]')).not.toBeNull();
      expect(nameOfLink()).toBe('Nouveautés');
      expect(dot()).toBeNull();
      expect(errors).toEqual([]);
    });

    test.each([
      ['open', false],
      ['folded', true],
    ])('with the sidebar %s, carries a dot that its name announces', async (_, folded) => {
      await showEntry({ unread: true }, { folded });

      expect(nameOfLink()).toBe('Nouveautés, non lu');
      expect(dot()).not.toBeNull();
      expect(dot()?.getAttribute('aria-hidden')).toBe('true');
    });

    test('says when its page is the one on screen', async () => {
      await showEntry({ isActive: true });

      expect(link().getAttribute('aria-current')).toBe('page');
      expect(link().hasAttribute('data-active')).toBe(true);
      expect(link().getAttribute('data-active')).not.toBe('false');
    });

    test('renders the link component of the project', async () => {
      const linkComponent = (props: ComponentProps<'a'>) => createElement('a', { ...props, 'data-router': 'project' });

      await showEntry({ linkComponent, unread: true });

      expect(link().getAttribute('data-router')).toBe('project');
      expect(link().getAttribute('href')).toBe('/release-notes');
      expect(nameOfLink()).toBe('Nouveautés, non lu');
    });
  });
});

'use client';

import { Megaphone } from 'lucide-react';
import * as React from 'react';

import { ReleaseNoteMenuEntry } from '@/components/block/shuip/release-notes';
import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';

export default function ReleaseNoteMenuEntryExample() {
  const [unread, setUnread] = React.useState(true);

  return (
    // The classes keep the sidebar inside the example: in an application it takes the side of the window.
    <SidebarProvider className='relative h-72 min-h-0 overflow-hidden rounded-lg border'>
      <Sidebar collapsible='icon' className='absolute h-full'>
        <SidebarContent />
        <SidebarFooter>
          <SidebarMenu>
            <ReleaseNoteMenuEntry
              href='#release-notes'
              icon={<Megaphone />}
              label='Nouveautés'
              unreadLabel='Nouveautés, non lu'
              unread={unread}
            />
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <div className='flex flex-col items-start gap-4 p-4'>
        <SidebarTrigger />
        <Button variant='outline' onClick={() => setUnread((value) => !value)}>
          {unread ? 'Marquer comme lu' : 'Marquer comme non lu'}
        </Button>
      </div>
    </SidebarProvider>
  );
}

'use client';

import { MantineProvider } from '@mantine/core';
import { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MantineProvider
      theme={{
        primaryColor: 'blue',
        defaultRadius: 'md',
      }}
    >
      {children}
    </MantineProvider>
  );
}


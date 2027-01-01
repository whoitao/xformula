import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { RootDocument } from '../root-document';
import { rootMetadata } from '@/lib/seo';

export const metadata: Metadata = rootMetadata('en');

export default function EnRootLayout({ children }: { children: ReactNode }) {
  return <RootDocument lang="en">{children}</RootDocument>;
}

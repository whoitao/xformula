import type { Metadata } from 'next';
import { DownloadClient } from '@/components/download-client';
import { downloadMetadata } from '@/lib/seo';

export const metadata: Metadata = downloadMetadata('en');

export default function DownloadPage() {
  return <DownloadClient />;
}

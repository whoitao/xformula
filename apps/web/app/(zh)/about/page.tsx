import type { Metadata } from 'next';
import { AboutClient } from '@/components/about-client';
import { aboutMetadata } from '@/lib/seo';

export const metadata: Metadata = aboutMetadata('zh');

export default function AboutPage() {
  return <AboutClient />;
}

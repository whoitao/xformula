import type { Metadata } from 'next';
import { HomeClient } from '@/components/home-client';
import { homeMetadata } from '@/lib/seo';

export const metadata: Metadata = homeMetadata('zh');

export default function HomePage() {
  return <HomeClient />;
}

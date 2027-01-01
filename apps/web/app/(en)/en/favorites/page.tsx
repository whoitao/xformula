import type { Metadata } from 'next';
import { FavoritesClient } from '@/components/favorites-client';
import { favoritesMetadata } from '@/lib/seo';

export const metadata: Metadata = favoritesMetadata('en');

export default function FavoritesPage() {
  return <FavoritesClient />;
}

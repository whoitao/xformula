import type { MetadataRoute } from 'next';
import { listFormulas, taxonomy } from '@xformula/formulas';
import { alternatesFor } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const specs: {
    path: string;
    changeFrequency: 'daily' | 'monthly' | 'weekly';
    priority: number;
  }[] = [
    { path: '/', changeFrequency: 'daily', priority: 1 },
    { path: '/about/', changeFrequency: 'monthly', priority: 0.3 },
    { path: '/favorites/', changeFrequency: 'monthly', priority: 0.2 },
    { path: '/download/', changeFrequency: 'weekly', priority: 0.6 },
    ...taxonomy.subjects.map((subject) => ({
      path: `/s/${subject.slug}/`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...taxonomy.categories.map((category) => ({
      path: `/s/${category.subject}/${category.slug}/`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...listFormulas().map((formula) => ({
      path: `/f/${formula.id}/`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
  const entries: MetadataRoute.Sitemap = [];
  for (const spec of specs) {
    for (const lang of ['zh', 'en'] as const) {
      const alternates = alternatesFor(spec.path, lang);
      entries.push({
        url: alternates.canonical as string,
        lastModified,
        changeFrequency: spec.changeFrequency,
        priority: spec.priority,
        alternates: { languages: alternates.languages as Record<string, string> },
      });
    }
  }
  return entries;
}

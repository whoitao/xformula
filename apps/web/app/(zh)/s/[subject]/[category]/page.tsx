import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUBJECTS, taxonomy, type Subject } from '@xformula/formulas';
import { CollectionClient } from '@/components/collection-client';
import { categoryMetadata, categoryParams } from '@/lib/seo';

export const dynamicParams = false;

function isSubject(value: string): value is Subject {
  return (SUBJECTS as readonly string[]).includes(value);
}

export function generateStaticParams() {
  return categoryParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string; category: string }>;
}): Promise<Metadata> {
  const { subject, category } = await params;
  if (!isSubject(subject)) return {};
  return categoryMetadata(subject, category, 'zh');
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ subject: string; category: string }>;
}) {
  const { subject, category } = await params;
  const valid =
    isSubject(subject) && taxonomy.categories.some((c) => c.subject === subject && c.slug === category);
  if (!valid) notFound();
  return <CollectionClient subject={subject} category={category} />;
}

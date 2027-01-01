import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SUBJECTS, taxonomy, type Subject } from '@xformula/formulas';
import { CollectionClient } from '@/components/collection-client';
import { subjectMetadata, subjectParams } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return subjectParams();
}

function isSubject(value: string): value is Subject {
  return (SUBJECTS as readonly string[]).includes(value);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subject: string }>;
}): Promise<Metadata> {
  const { subject } = await params;
  if (!isSubject(subject) || !taxonomy.subjects.some((s) => s.slug === subject)) return {};
  return subjectMetadata(subject, 'zh');
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  if (!isSubject(subject) || !taxonomy.subjects.some((s) => s.slug === subject)) notFound();
  return <CollectionClient subject={subject} category={null} />;
}

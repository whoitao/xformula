import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormulaById, getRelatedFormulas } from '@xformula/formulas';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { DetailView } from '@/components/detail-view';
import { formulaMetadata, formulaParams } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return formulaParams();
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const formula = getFormulaById(id);
  if (!formula) return { title: 'XFormula' };
  return formulaMetadata(formula, 'zh');
}

export default async function FormulaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const formula = getFormulaById(id);
  if (!formula) notFound();
  const related = getRelatedFormulas(formula);
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="site-main">
        <DetailView formula={formula} related={related} />
      </main>
      <SiteFooter formulaId={formula.id} />
    </div>
  );
}

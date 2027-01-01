import { z } from 'zod';

export const SUBJECTS = ['math', 'physics', 'chemistry', 'biology'] as const;
export type Subject = (typeof SUBJECTS)[number];

export const STAGES = ['primary', 'secondary', 'university'] as const;
export type Stage = (typeof STAGES)[number];

export const STAGE_SLUGS = STAGES;

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const VariableSchema = z
  .object({
    symbol: z.string().min(1),
    meaning: z.string().min(1),
    unit: z.string().min(1).optional(),
    note: z.string().min(1).optional(),
  })
  .strict();

export type Variable = z.infer<typeof VariableSchema>;

export const FormulaTranslationSchema = z
  .object({
    description: z.string().min(1).optional(),
    variables: z.array(VariableSchema).optional(),
    conditions: z.array(z.string().min(1)).optional(),
    pitfalls: z.array(z.string().min(1)).optional(),
    examples: z.array(z.string().min(1)).optional(),
    references: z.array(z.string().min(1)).optional(),
  })
  .strict();

export type FormulaTranslation = z.infer<typeof FormulaTranslationSchema>;

export const FormulaSchema = z
  .object({
    id: z.string().regex(/^[a-z]+-\d{4}$/, 'id 必须是 {subject}-{4位编号}'),
    name: z.string().min(1),
    nameEn: z.string().min(1).optional(),
    aliases: z.array(z.string().min(1)).min(1),
    subject: z.enum(SUBJECTS),
    stage: z.enum(STAGES),
    category: z.string().min(1),
    tags: z.array(z.string().min(1)).min(1),
    latex: z
      .string()
      .min(1)
      .refine((v) => !v.includes('$'), 'latex 不能包含 $ 定界符'),
    displayMode: z.enum(['inline', 'block']),
    description: z.string().min(1),
    variables: z.array(VariableSchema).min(1).optional(),
    conditions: z.array(z.string().min(1)).optional(),
    pitfalls: z.array(z.string().min(1)).optional(),
    examples: z.array(z.string().min(1)).optional(),
    references: z.array(z.string().min(1)).optional(),
    katexExtensions: z.array(z.enum(['mhchem'])).optional(),
    status: z.enum(['published', 'draft']),
    order: z.number().int().optional(),
    createdAt: z.string().regex(DATE_RE, 'createdAt 需为 YYYY-MM-DD'),
    updatedAt: z.string().regex(DATE_RE, 'updatedAt 需为 YYYY-MM-DD'),
    translations: z.object({ en: FormulaTranslationSchema.optional() }).strict().optional(),
  })
  .strict();

export type Formula = z.infer<typeof FormulaSchema>;

export const TaxonomySubjectSchema = z
  .object({
    slug: z.enum(SUBJECTS),
    name: z.string().min(1),
    nameEn: z.string().min(1),
    order: z.number().int(),
  })
  .strict();

export const TaxonomyStageSchema = z
  .object({
    slug: z.enum(STAGES),
    name: z.string().min(1),
    nameEn: z.string().min(1),
    order: z.number().int(),
  })
  .strict();

export const TaxonomyCategorySchema = z
  .object({
    subject: z.enum(SUBJECTS),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    name: z.string().min(1),
    nameEn: z.string().min(1),
    order: z.number().int(),
  })
  .strict();

export const TaxonomySchema = z
  .object({
    subjects: z.array(TaxonomySubjectSchema).min(1),
    stages: z.array(TaxonomyStageSchema).min(1),
    categories: z.array(TaxonomyCategorySchema).min(1),
  })
  .strict();

export type TaxonomySubject = z.infer<typeof TaxonomySubjectSchema>;
export type TaxonomyStage = z.infer<typeof TaxonomyStageSchema>;
export type TaxonomyCategory = z.infer<typeof TaxonomyCategorySchema>;
export type Taxonomy = z.infer<typeof TaxonomySchema>;

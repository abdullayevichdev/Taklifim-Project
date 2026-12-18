/** Templates whose own design is dark (light text on a dark background). */
export const DARK_TEMPLATE_SLUGS: ReadonlySet<string> = new Set([
  'template-3',
  'template-5',
  'template-10',
  'template-18',
  'template-19',
  'template-21',
  'template-24',
  'template-26',
  'template-27',
  'template-30',
  'template-33',
  'template-35',
]);

export const isDarkTemplateSlug = (slug?: string | null): boolean => DARK_TEMPLATE_SLUGS.has(String(slug || ''));

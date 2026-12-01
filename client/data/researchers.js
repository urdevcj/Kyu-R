/**
 * Public researcher profiles for the About Kyu-R directory.
 *
 * Add one object per researcher. Only entries with published: true appear
 * publicly and receive a statically generated profile page.
 *
 * Required: name, slug, role, summary, fields, contributions, published.
 * Optional: image, biography, interests, expertise, methodology, projects,
 * publications, education, affiliations, awards, links, customSections,
 * featured, sortOrder, updatedAt.
 *
 * Do not add sample or fictional people to this public data source.
 */
export const RESEARCHERS = [];

export function getPublishedResearchers() {
  return RESEARCHERS
    .filter((researcher) => researcher && researcher.published === true)
    .slice()
    .sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
      const orderDifference = (a.sortOrder ?? Number.MAX_SAFE_INTEGER) - (b.sortOrder ?? Number.MAX_SAFE_INTEGER);
      if (orderDifference !== 0) return orderDifference;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
}

export function getResearcherBySlug(slug) {
  return getPublishedResearchers().find((researcher) => researcher.slug === slug) || null;
}

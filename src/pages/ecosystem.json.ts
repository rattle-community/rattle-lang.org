import type { APIRoute } from 'astro';
import ecosystem from '../data/ecosystem.json';
import repoStatus from '../data/repo-status.json';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const categoryOrder: Record<string, number> = {
  official: 0,
  tools: 1,
  audits: 2,
  discussions: 3,
};

export const GET: APIRoute = ({ site }) => {
  const origin = site ? site.href.replace(/\/$/, '') : '';
  const sortedEntries = ecosystem
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const catDiff = (categoryOrder[a.item.category] ?? 99) - (categoryOrder[b.item.category] ?? 99);
      if (catDiff !== 0) return catDiff;
      if (a.item.category === 'official') return a.index - b.index;
      const aIso = ISO_DATE_RE.test(a.item.date);
      const bIso = ISO_DATE_RE.test(b.item.date);
      if (aIso && bIso && a.item.date !== b.item.date) {
        return b.item.date.localeCompare(a.item.date);
      }
      if (aIso !== bIso) return aIso ? -1 : 1;
      return a.index - b.index;
    })
    .map(({ item }) => item);

  const latestDate =
    sortedEntries
      .map((item) => item.date)
      .filter((d) => ISO_DATE_RE.test(d))
      .sort()
      .at(-1) ?? '2026-12-30';

  const payload = {
    site: origin,
    feedUrl: `${origin}/ecosystem.json`,
    rssUrl: `${origin}/rss.xml`,
    updatedDate: latestDate,
    upstream: repoStatus,
    count: sortedEntries.length,
    entries: sortedEntries,
  };

  return new Response(JSON.stringify(payload, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';
import ecosystem from '../data/ecosystem.json';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const GET: APIRoute = ({ site: siteUrl }) => {
  const site = siteUrl ? siteUrl.href.replace(/\/$/, '') : 'https://rattle-lang.org';
  const datedItems = ecosystem
    .filter((item) => ISO_DATE_RE.test(item.date))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 40);

  const lastBuildDate = datedItems[0]
    ? new Date(`${datedItems[0].date}T00:00:00Z`).toUTCString()
    : new Date('2026-12-30T00:00:00Z').toUTCString();

  const itemsXml = datedItems
    .map((item) => {
      const pubDate = new Date(`${item.date}T00:00:00Z`).toUTCString();
      const permalink = `${site}/ecosystem/#${slugify(item.title)}`;
      const title = `[${item.tag.toUpperCase()}] ${item.title}`;
      const desc = `${item.description} (By ${item.author} — ${item.url})`;
      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(permalink)}</link>
      <guid isPermaLink="true">${escapeXml(permalink)}</guid>
      <pubDate>${pubDate}</pubDate>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(desc)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>rattle-lang.org — Rattle Ecosystem &amp; Verification Feed</title>
    <link>${site}/ecosystem/</link>
    <description>Daily updates on Anthropic’s Rattle programming language, AnTT proofs, independent verification audits, forks, and benchmarks.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${site}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const SITE_URL = 'https://www.janrosell.com';

export const GET: APIRoute = async () => {
	const posts = await getCollection('blog');
	const latest = posts.reduce((max, post) => (post.data.date > max ? post.data.date : max), new Date(0));
	const day = (date: Date) => date.toISOString().slice(0, 10);

	const pages = [
		{ path: '/', lastmod: latest, priority: '1.00' },
		{ path: '/blog', lastmod: latest, priority: '0.90' },
		{ path: '/terminal', lastmod: latest, priority: '0.80' },
		...posts.map((post) => ({ path: `/blog/${post.id}`, lastmod: post.data.date, priority: '0.85' })),
	];

	const urls = pages
		.map(
			(page) =>
				`  <url>\n    <loc>${SITE_URL}${page.path}</loc>\n    <lastmod>${day(page.lastmod)}</lastmod>\n    <priority>${page.priority}</priority>\n  </url>`,
		)
		.join('\n');

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
	);
};

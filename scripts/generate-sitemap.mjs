#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

import { readBlogPosts, slugifyTag } from './blog-content.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configuration
const SITE_URL = 'https://riyaldi.dev';
const OUTPUT_PATH = join(__dirname, '..', 'public', 'sitemap.xml');

// Static routes (pages that exist in src/routes/)
const staticRoutes = [
    { path: '/', priority: 1.0, changefreq: 'daily' },
    { path: '/about', priority: 0.8, changefreq: 'monthly' },
    { path: '/projects', priority: 0.8, changefreq: 'monthly' },
    { path: '/blog', priority: 0.7, changefreq: 'weekly' },
];

// Use the post's own date from frontmatter so the sitemap is deterministic across clones
// and builds. Do not use file mtimes: Docker/git checkouts change them.
function getBlogPosts() {
    try {
        return readBlogPosts().map((post) => ({
            path: `/blog/${post.slug}`,
            priority: 0.7,
            changefreq: 'monthly',
            lastmod: post.date,
        }));
    } catch (error) {
        console.warn('⚠️  Could not read blog directory:', error.message);
        return [];
    }
}

function getBlogTagPages() {
    const tags = new Map();

    for (const post of readBlogPosts()) {
        for (const tag of post.tags) {
            const slug = slugifyTag(tag);
            if (!slug) continue;
            const stamp = post.updated ?? post.date;
            const existing = tags.get(slug);
            if (existing) {
                if (stamp && (!existing.lastmod || stamp > existing.lastmod)) {
                    existing.lastmod = stamp;
                }
            } else {
                tags.set(slug, {
                    path: `/blog/tag/${slug}`,
                    priority: 0.5,
                    changefreq: 'weekly',
                    lastmod: stamp,
                });
            }
        }
    }

    return [...tags.values()].sort((a, b) => a.path.localeCompare(b.path));
}

// Function to get all project case-study pages (slugs from src/data/projects.ts)
function getProjectPages() {
    const projectsFile = join(__dirname, '..', 'src', 'data', 'projects.ts');
    const source = readFileSync(projectsFile, 'utf-8');

    return [...source.matchAll(/slug: '([^']+)'/g)].map(([, slug]) => ({
        path: `/projects/${slug}`,
        priority: 0.7,
        changefreq: 'monthly',
    }));
}

// Function to generate sitemap XML
function generateSitemap(routes) {
    const urls = routes
        .map((route) => {
            // <lastmod> is optional; only emit it when the route has a real date
            const lastmod = route.lastmod ? `\n    <lastmod>${route.lastmod}</lastmod>` : '';

            return `  <url>
    <loc>${SITE_URL}${route.path}</loc>${lastmod}
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`;
        })
        .join('\n');

    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

// Main execution
function main() {
    console.log('🗺️  Generating sitemap...');

    // Get blog posts
    const blogPosts = getBlogPosts();
    console.log(`✓ Found ${blogPosts.length} blog post(s)`);

    // Get blog tag pages
    const blogTagPages = getBlogTagPages();
    console.log(`✓ Found ${blogTagPages.length} blog tag page(s)`);

    // Get project pages
    const projectPages = getProjectPages();
    console.log(`✓ Found ${projectPages.length} project page(s)`);

    // Combine all routes
    const allRoutes = [...staticRoutes, ...projectPages, ...blogPosts, ...blogTagPages];
    console.log(`✓ Total routes: ${allRoutes.length}`);

    // Generate sitemap
    const sitemap = generateSitemap(allRoutes);

    // Write to file
    writeFileSync(OUTPUT_PATH, sitemap, 'utf-8');
    console.log(`✅ Sitemap generated successfully at: ${OUTPUT_PATH}`);
    console.log(`📍 Total URLs: ${allRoutes.length}`);
    console.log('');
    console.log('Routes included:');
    allRoutes.forEach((route) => {
        console.log(`  • ${SITE_URL}${route.path}`);
    });
}

main();

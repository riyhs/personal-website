#!/usr/bin/env node

import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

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
    const blogDir = join(__dirname, '..', 'src', 'content', 'blog');

    try {
        const files = readdirSync(blogDir);

        return files
            .filter((file) => file.endsWith('.mdx'))
            .map((file) => {
                const slug = file.replace('.mdx', '');
                const source = readFileSync(join(blogDir, file), 'utf-8');
                const date = /^date:\s*['"]?(\d{4}-\d{2}-\d{2})/m.exec(source)?.[1];

                return {
                    path: `/blog/${slug}`,
                    priority: 0.7,
                    changefreq: 'monthly',
                    lastmod: date,
                };
            });
    } catch (error) {
        console.warn('⚠️  Could not read blog directory:', error.message);
        return [];
    }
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

    // Get project pages
    const projectPages = getProjectPages();
    console.log(`✓ Found ${projectPages.length} project page(s)`);

    // Combine all routes
    const allRoutes = [...staticRoutes, ...projectPages, ...blogPosts];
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

import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import siteConfig from '../data/site-config';
import { getAllNotes, getPublishedBlogPosts, getPublishedPhotos } from '../utils/content';
import { buildBlogItems, buildNoteItems, buildPhotoItems } from '../utils/rss-items';

export async function GET(context: APIContext) {
    const [posts, photos, notes] = await Promise.all([getPublishedBlogPosts(), getPublishedPhotos(), getAllNotes()]);
    const items = [...buildBlogItems(posts), ...buildPhotoItems(photos), ...buildNoteItems(notes)].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

    return rss({
        title: siteConfig.title,
        description: siteConfig.description,
        site: context.site!,
        items
    });
}

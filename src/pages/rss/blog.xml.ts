import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import siteConfig from '../../data/site-config';
import { getPublishedBlogPosts } from '../../utils/content';
import { buildBlogItems } from '../../utils/rss-items';

export async function GET(context: APIContext) {
    return rss({
        title: `${siteConfig.title} · 文章`,
        description: siteConfig.description,
        site: context.site!,
        items: buildBlogItems(await getPublishedBlogPosts())
    });
}

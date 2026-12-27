import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import siteConfig from '../../data/site-config';
import { getPublishedPhotos } from '../../utils/content';
import { buildPhotoItems } from '../../utils/rss-items';

export async function GET(context: APIContext) {
    return rss({
        title: `${siteConfig.title} · 拾光`,
        description: siteConfig.description,
        site: context.site!,
        items: buildPhotoItems(await getPublishedPhotos())
    });
}

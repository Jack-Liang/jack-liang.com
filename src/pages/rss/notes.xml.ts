import type { APIContext } from 'astro';
import rss from '@astrojs/rss';
import siteConfig from '../../data/site-config';
import { getAllNotes } from '../../utils/content';
import { buildNoteItems } from '../../utils/rss-items';

export async function GET(context: APIContext) {
    return rss({
        title: `${siteConfig.title} · 随想`,
        description: siteConfig.description,
        site: context.site!,
        items: buildNoteItems(await getAllNotes())
    });
}

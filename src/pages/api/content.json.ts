import type { APIContext } from 'astro';
import { getAllNotes, getContentLastUpdated, getPublishedBlogPosts, getPublishedPhotos } from '../../utils/content';
import { truncate } from '../../utils/text';

const SCHEMA_VERSION = 2;
const BLOG_LIMIT = 20;
const NOTES_LIMIT = 50;
const SHIGUANG_LIMIT = 50;

export async function GET({ site }: APIContext) {
    const [posts, notes, photos] = await Promise.all([getPublishedBlogPosts(), getAllNotes(), getPublishedPhotos()]);

    const blogFeed = posts.slice(0, BLOG_LIMIT).map((p) => {
        const pubDate = new Date(p.data.publishDate);
        const updDate = p.data.updatedDate ? new Date(p.data.updatedDate) : undefined;
        return {
            id: p.id,
            title: p.data.title,
            publishDate: pubDate.toISOString(),
            ...(updDate ? { updatedDate: updDate.toISOString() } : {}),
            url: `/blog/${p.id}/`,
            excerpt: truncate(p.data.excerpt, 100)
        };
    });

    const notesFeed = notes.slice(0, NOTES_LIMIT).map((n) => ({
        id: n.id,
        title: n.title,
        publishDate: n.publishDate.toISOString(),
        // 随想是单页面且按日期倒序，新条目总在页顶，固定地址即可定位
        url: '/notes/',
        excerpt: n.excerpt
    }));

    const shiguangFeed = photos.slice(0, SHIGUANG_LIMIT).map((p) => {
        const story = typeof p.body === 'string' ? p.body : '';
        return {
            id: p.id,
            title: p.data.title,
            publishDate: p.data.publishDate.toISOString(),
            url: `/shiguang/${p.id}/`,
            excerpt: truncate(p.data.image.alt ?? story, 100)
        };
    });

    return Response.json(
        {
            schemaVersion: SCHEMA_VERSION,
            lastUpdated: getContentLastUpdated(posts, notes, photos),
            baseUrl: site ? site.origin : '',
            blog: blogFeed,
            notes: notesFeed,
            shiguang: shiguangFeed
        },
        {
            headers: {
                'content-type': 'application/json; charset=utf-8',
                'cache-control': 'public, max-age=0, must-revalidate'
            }
        }
    );
}

import type { APIContext } from 'astro';
import { getAllNotes, getContentLastUpdated, getPublishedBlogPosts, getPublishedPhotos } from '../../utils/content';

const SCHEMA_VERSION = 2;

export async function GET({ site }: APIContext) {
    const [posts, notes, photos] = await Promise.all([getPublishedBlogPosts(), getAllNotes(), getPublishedPhotos()]);
    const base = site ? site.origin : '';

    return Response.json(
        {
            schemaVersion: SCHEMA_VERSION,
            lastUpdated: getContentLastUpdated(posts, notes, photos),
            blogCount: posts.length,
            notesCount: notes.length,
            shiguangCount: photos.length,
            fullFeedUrl: `${base}/api/content.json`
        },
        {
            headers: {
                'content-type': 'application/json; charset=utf-8',
                'cache-control': 'public, max-age=0, must-revalidate'
            }
        }
    );
}

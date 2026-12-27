import { getCollection, type CollectionEntry } from 'astro:content';
import { parseNotes, type ParsedNote } from './notes-parser';
import { sortPostsByDateDesc } from './post-utils';

/** 已发布且按发布时间倒序排列的文章。 */
export async function getPublishedBlogPosts(): Promise<CollectionEntry<'blog'>[]> {
    return (await getCollection('blog')).filter(({ data }) => !data.draft).sort(sortPostsByDateDesc);
}

/** 解析全部随想条目并按日期倒序排列。 */
export async function getAllNotes(): Promise<ParsedNote[]> {
    const entries = await getCollection('notes');
    const all: ParsedNote[] = [];
    for (const entry of entries) {
        const raw = typeof entry.body === 'string' ? entry.body : '';
        all.push(...parseNotes(raw, entry.id));
    }
    return all.sort((a, b) => b.publishDate.getTime() - a.publishDate.getTime());
}

/** 已发布且按发布时间倒序排列的拾光照片。 */
export async function getPublishedPhotos(): Promise<CollectionEntry<'photography'>[]> {
    return (await getCollection('photography')).filter(({ data }) => !data.draft).sort((a, b) => b.data.publishDate.getTime() - a.data.publishDate.getTime());
}

/** 统计每个标签的文章数，按数量降序、标签名升序排列。 */
export function buildTagCounts(posts: CollectionEntry<'blog'>[]): [string, number][] {
    const counts = new Map<string, number>();
    for (const post of posts) {
        for (const tag of post.data.tags) {
            counts.set(tag, (counts.get(tag) ?? 0) + 1);
        }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** 计算全站最新内容时间（含文章 updatedDate），供内容检查 API 使用。 */
export function getContentLastUpdated(posts: CollectionEntry<'blog'>[], notes: ParsedNote[], photos: CollectionEntry<'photography'>[]): string {
    let latest = posts[0] ? new Date(posts[0].data.publishDate).getTime() : 0;
    for (const post of posts) {
        if (post.data.updatedDate) {
            latest = Math.max(latest, new Date(post.data.updatedDate).getTime());
        }
    }
    if (notes.length > 0) latest = Math.max(latest, notes[0].publishDate.getTime());
    if (photos.length > 0) latest = Math.max(latest, photos[0].data.publishDate.getTime());
    return latest > 0 ? new Date(latest).toISOString() : new Date().toISOString();
}

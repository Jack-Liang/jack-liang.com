/** 站点图片 CDN 主机；Cloudflare Image Resizing 只对该 zone 的远程图生效。 */
export const CF_IMAGE_HOST = 'https://img.jack-liang.com/';

/** 判断远程图片是否已走 CDN 转换路径。 */
export function isCfImageUrl(url: string): boolean {
    return url.startsWith(CF_IMAGE_HOST) && !url.includes('/cdn-cgi/image/');
}

/** 构造 Cloudflare Image Resizing URL（构建期与浏览器均可使用）。 */
export function buildCfImageUrl(url: string, width: number, quality = 80): string {
    const u = new URL(url);
    return `${u.origin}/cdn-cgi/image/width=${width},format=auto,quality=${quality}${u.pathname}${u.search}`;
}

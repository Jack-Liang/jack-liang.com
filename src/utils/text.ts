/** 清理多余空白并截断到 maxLen，超出时加省略号。 */
export function truncate(s: string | undefined | null, maxLen: number): string {
    if (!s) return '';
    const clean = s.replace(/\s+/g, ' ').trim();
    if (clean.length <= maxLen) return clean;
    return clean.slice(0, maxLen).trimEnd() + '…';
}

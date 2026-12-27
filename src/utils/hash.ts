/** FNV-1a 32 位哈希，用于从文本稳定派生伪随机值。 */
export function fnv1a(text: string): number {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/** 6 位 base-36 短哈希，用于生成稳定的条目 id。 */
export function shortHash(text: string): string {
    return fnv1a(text).toString(36).slice(0, 6);
}

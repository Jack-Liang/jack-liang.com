export function pad2(n: number): string {
    return String(n).padStart(2, '0');
}

/** 按本地或 UTC 日期部分格式化为 YYYY<sep>MM<sep>DD。 */
export function formatYMD(date: Date, sep = '-', utc = false): string {
    const y = utc ? date.getUTCFullYear() : date.getFullYear();
    const m = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
    const d = utc ? date.getUTCDate() : date.getDate();
    return `${y}${sep}${pad2(m)}${sep}${pad2(d)}`;
}

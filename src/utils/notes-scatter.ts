/**
 * 随想页「桌面散场」布局计算（构建期与浏览器均可运行）：
 * 把纸条像随手摊在桌上那样散落——由每张纸条自己的 id 派生种子，
 * 围绕几个随机「小堆」聚簇撒点，并允许适度压叠，彻底打散行列与列对齐。
 *
 * - 随机量全部来自 mulberry32，刷新/重建后同一张纸条仍在同一处；
 * - 处理顺序按 id 升序，新增随想不会挪动已有纸条（桌面只往下长）；
 * - 传入额外的 seed 可以整桌重新撒一遍（用于「重新撒一遍」按钮）。
 */

export type PaperSize = 's' | 'm' | 'l';
export type DeskProfile = 'desktop' | 'mobile';

export type ScatterSpot = {
    /** 画布内水平位置（百分比，纸条中心） */
    x: number;
    /** 画布内垂直位置（百分比，纸条中心） */
    y: number;
    /** 旋转角度（deg，±15°） */
    r: number;
    /** z-index（1~5，制造轻微前后压叠） */
    z: number;
};

export type ScatterInput = {
    id: string;
    size: PaperSize;
};

export type DeskLayout = {
    /** 与输入同序的位置列表 */
    spots: ScatterSpot[];
    /** 画布高度 / 画布宽度（供 CSS aspect-ratio 使用） */
    heightRatio: number;
};

/** 纸条宽度按画布宽计（CSS 的 cqw 相对视口，这里按常见视口折算为保守值） */
const PAPER_W: Record<DeskProfile, Record<PaperSize, number>> = {
    desktop: { s: 0.34, m: 0.34, l: 0.35 },
    mobile: { s: 0.54, m: 0.54, l: 0.54 }
};

/** 纸条高度（最多三行文字 + 日期 + 内边距），按画布宽计 */
const PAPER_H: Record<DeskProfile, number> = {
    desktop: 0.16,
    mobile: 0.26
};

/** 最大旋转角与画布填充率：窄屏收紧旋转，画布尽量紧凑不留大片空白 */
const MAX_ROTATION: Record<DeskProfile, number> = { desktop: 15, mobile: 10 };
const DENSITY: Record<DeskProfile, number> = { desktop: 1.12, mobile: 1.12 };

/** 可接受的最大重叠面积占比（自身包围盒），只留轻微压角，不遮正文 */
const MAX_OVERLAP: Record<DeskProfile, number> = { desktop: 0.06, mobile: 0.06 };

/** 松弛留白（画布宽比例），允许一点点自然的压叠 */
const GAP: Record<DeskProfile, number> = {
    desktop: 0.004,
    mobile: 0.006
};

function fnvHash(text: string): number {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/** FNV-1a 对同前缀 id 会产生相近值，再做一次雪崩混合，保证相邻日期的随机量互不相关 */
function seedFor(key: string): number {
    let h = fnvHash(key);
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return h >>> 0;
}

function mulberry32(seed: number): () => number {
    let a = seed >>> 0;
    const next = () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    // 预热几轮，进一步消除相近种子首轮输出的相关性
    for (let i = 0; i < 4; i++) next();
    return next;
}

function clamp(v: number, lo: number, hi: number): number {
    return v < lo ? lo : v > hi ? hi : v;
}

function round2(v: number): number {
    return Math.round(v * 100) / 100;
}

type Placed = { x: number; y: number; hw: number; hh: number };

/**
 * 计算整张桌子的散落布局。
 *
 * @param notes    纸条 id 与尺寸档位
 * @param profile  桌面 / 移动画布各自独立计算
 * @param seed     额外种子；留空为默认稳定布局，换值即整桌重排
 */
export function scatterFor(notes: ScatterInput[], profile: DeskProfile, seed = ''): DeskLayout {
    if (notes.length === 0) return { spots: [], heightRatio: 1 };

    const gap = GAP[profile];
    const marginX = profile === 'desktop' ? 0.025 : 0.02;
    const marginY = profile === 'desktop' ? 0.02 : 0.012;

    // 按面积估算画布高度，留出约 15% 空隙让纸条聚成一桌、可挑可拣
    const boxes = notes.map((note) => {
        const rand = mulberry32(seedFor(note.id + '|' + seed));
        const w = PAPER_W[profile][note.size];
        const h = PAPER_H[profile];
        const maxR = MAX_ROTATION[profile];
        const r = Math.round((rand() * 2 * maxR - maxR) * 10) / 10;
        const rad = (r * Math.PI) / 180;
        return {
            note,
            r,
            hw: (w * Math.abs(Math.cos(rad)) + h * Math.abs(Math.sin(rad))) / 2 + gap,
            hh: (h * Math.abs(Math.cos(rad)) + w * Math.abs(Math.sin(rad))) / 2 + gap
        };
    });
    const totalArea = boxes.reduce((sum, b) => sum + 4 * b.hw * b.hh, 0);
    const heightRatio = Math.max(profile === 'desktop' ? 0.9 : 1.3, totalArea / DENSITY[profile]);

    // 几个随机「小堆」中心：部分纸条围绕它们成簇散落，堆与堆之间留白，
    // 避免均匀铺满后自然形成列对齐；其余纸条全画布自由撒点。
    const clusterRand = mulberry32(seedFor('clusters|' + seed));
    const clusters = Array.from({ length: 5 }, () => ({
        x: 0.14 + clusterRand() * 0.72,
        y: 0.1 + clusterRand() * 0.8
    }));

    // 按 id 升序放置：旧纸条始终先落位，新增纸条只会绕开它们
    const ordered = [...boxes].sort((a, b) => (a.note.id < b.note.id ? -1 : a.note.id > b.note.id ? 1 : 0));
    const placed: Placed[] = [];
    const byId = new Map<string, ScatterSpot>();

    for (const box of ordered) {
        const rand = mulberry32(seedFor(box.note.id + '|' + seed));
        // 与上面同一序列，先跳过用于生成旋转的第一次采样
        rand();

        const minX = marginX + box.hw;
        const maxX = 1 - marginX - box.hw;
        const minY = marginY + box.hh;
        const maxY = heightRatio - marginY - box.hh;

        let bestX = (minX + maxX) / 2;
        let bestY = (minY + maxY) / 2;
        let bestPenalty = Infinity;

        // 聚簇撒点 + 软重叠拒绝：允许小幅压叠，彻底打散行列与列对齐
        const maxOverlap = MAX_OVERLAP[profile];
        const ownArea = 4 * box.hw * box.hh;
        for (let attempt = 0; attempt < 600; attempt++) {
            const clustered = rand() < 0.5;
            const c = clustered ? clusters[Math.floor(rand() * clusters.length)] : null;
            let x: number;
            let y: number;
            if (c) {
                x = c.x + (rand() + rand() - 1) * 0.32;
                y = c.y * heightRatio + (rand() + rand() - 1) * 0.22 * heightRatio;
            } else {
                x = minX + rand() * Math.max(0.01, maxX - minX);
                y = minY + rand() * Math.max(0.01, maxY - minY);
            }
            x = clamp(x, minX, maxX);
            y = clamp(y, minY, maxY);

            let penalty = 0;
            for (const p of placed) {
                const ox = Math.max(0, box.hw + p.hw - Math.abs(x - p.x));
                const oy = Math.max(0, box.hh + p.hh - Math.abs(y - p.y));
                penalty += (ox * oy) / ownArea;
            }
            if (penalty < bestPenalty) {
                bestPenalty = penalty;
                bestX = x;
                bestY = y;
            }
            if (penalty <= maxOverlap) break;
        }

        placed.push({ x: bestX, y: bestY, hw: box.hw, hh: box.hh });
        byId.set(box.note.id, {
            x: round2(bestX * 100),
            y: round2((bestY / heightRatio) * 100),
            r: box.r,
            z: 1 + Math.floor(rand() * 5)
        });
    }

    return {
        spots: notes.map((n) => byId.get(n.id)!),
        heightRatio: round2(heightRatio)
    };
}

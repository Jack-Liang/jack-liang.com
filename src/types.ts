export type ImageInput = {
    src: ImageMetadata | string;
    alt?: string;
};

export type Link = {
    href: string;
    text: string;
};

export type SocialLink = Link & {
    icon: 'github' | 'zhihu' | 'bilibili' | 'xiaohongshu';
};

export type Hero = {
    title?: string;
    text?: string;
    avatar?: ImageInput;
    backgroundImage?: ImageInput;
};

export type ForAgent = {
    enabled: boolean;
    cardTitle: string;
    cardText: string;
    cardCta: string;
    pageTitle: string;
    pageIntro: string;
    /** 短启动指令（用户复制后粘贴给 Agent，引导 Agent 读取 ai-subscription.md） */
    systemPrompt: string;
    /** AI 订阅规则全文内容（Agent 通过 GET /for-agent/ai-subscription.md 读取，人类页面不展示） */
    agentProtocol: string;
};

export type Analytics = {
    /** Cloudflare Web Analytics token（Cloudflare 后台开启站点分析后填入；留空则页面不注入统计脚本） */
    cloudflareWebAnalyticsToken?: string;
};

export type SiteConfig = {
    logo?: ImageInput;
    title: string;
    description: string;
    image?: ImageInput;
    primaryNavLinks?: Link[];
    secondaryNavLinks?: Link[];
    socialLinks?: SocialLink[];
    hero?: Hero;
    forAgent: ForAgent;
    analytics?: Analytics;
    postsPerPage?: number;
};

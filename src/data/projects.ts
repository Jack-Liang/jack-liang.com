export type ProjectArticle = {
    title: string;
    href: string;
};

export type CompanionRepo = {
    name: string;
    repo: string;
    note: string;
};

export type ProjectCategory = 'SAP & ABAP' | 'AI Agent' | 'Web 工具' | '社区公益';

export type Project = {
    name: string;
    tagline: string;
    description: string;
    tags: string[];
    categories: ProjectCategory[];
    /** 少量视觉锚点，如 star 数或「在线可用」 */
    badge?: string;
    /** 在线地址：在线工具等没有公开仓库的项目用它作为主入口 */
    website?: string;
    /** GitHub 仓库地址 */
    repo?: string;
    articles?: ProjectArticle[];
    companion?: CompanionRepo;
    featured?: boolean;
};

export const projectCategories: ProjectCategory[] = ['SAP & ABAP', 'AI Agent', 'Web 工具', '社区公益'];
export const githubProfile = 'https://github.com/Jack-Liang';

/** 精选代表作：只放想对外展示的项目，有源码的以 GitHub 为准，在线工具直达站点 */
export const projects: Project[] = [
    {
        name: 'sap-for-agents',
        tagline: '让 AI Agent 通过 HTTP 直接调用 SAP',
        description:
            '把 SAP NWRFC SDK 封装成长驻 HTTP 服务，暴露 RESTful 接口调用任意 RFC/BAPI；调用方无需安装 SDK，一个 JSON POST 即可访问 SAP，还能让 AI 在开发闭环里自己验证 ABAP 代码。',
        tags: ['Rust', 'SAP NWRFC', 'REST API', 'AI Agent'],
        categories: ['SAP & ABAP', 'AI Agent'],
        repo: 'https://github.com/Jack-Liang/sap-for-agents',
        articles: [
            { title: '给 SAP 开一扇 HTTP 小门', href: '/blog/sap-http-door-for-ai/' },
            { title: '让 AI 直接开发 SAP：几天做完一个项目', href: '/blog/sap-for-agents-abap-dev-in-days/' }
        ],
        companion: {
            name: 'sap-for-agents-skills',
            repo: 'https://github.com/Jack-Liang/sap-for-agents-skills',
            note: '让 Claude Code、Codex CLI 等 AI 编程助手直接操作网关的 Agent Skill'
        },
        featured: true
    },
    {
        name: 'kalitools',
        tagline: 'Kali Linux 工具文档汉化公益计划',
        description:
            'Kali Tools Translate Volunteers（KTTV）：把 Kali 官方工具清单的说明文档按分类逐篇翻译成中文，降低更多人接触 Kali 与网络安全工具的门槛。由社区协作、长期持续维护，也是 star 最多、参与人数最广的一个开源项目（1.2k+ star、300+ fork）。',
        tags: ['Kali Linux', '网络安全', '文档汉化', '开源协作'],
        categories: ['社区公益'],
        badge: '1.2k★',
        repo: 'https://github.com/Jack-Liang/kalitools',
        featured: true
    },
    {
        name: 'sap-indx-decoder',
        tagline: '把 SAP INDX 簇数据还原成可读内容',
        description:
            '完整逆向 INDX 表的数据簇格式，做成离线可用的 CLI：无需登录 SAP，直接从 HANA 或导出的二进制文件解析，非空簇解析率约 98%。Python 主体配 Rust LZH 解压实现，缺失原生扩展时自动回退。',
        tags: ['Python', 'Rust', 'HANA', '逆向工程'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/sap-indx-decoder',
        articles: [{ title: 'SAP INDX 数据簇解码器：完整逆向记录', href: '/blog/sap-indx-data-cluster-decoder/' }],
        featured: true
    },
    {
        name: 'sap-abap-ood',
        tagline: '把一本 ABAP OO 好书提炼成 AI 编程 Skill',
        description:
            '基于 SKILL.md 开放标准制作的 Agent Skill，内容提炼自《SAP ABAP面向对象程序设计：原则、模式及实践》全书，让 AI 助手在写 ABAP 时遵循面向对象原则与设计模式。',
        tags: ['Agent Skill', 'ABAP OO', '设计模式'],
        categories: ['SAP & ABAP', 'AI Agent'],
        repo: 'https://github.com/Jack-Liang/sap-abap-ood',
        articles: [{ title: '把一本 ABAP OO 设计好书，提炼成 AI 编程助手的 Skill', href: '/blog/abap-ood-agent-skill/' }],
        featured: true
    },
    {
        name: 'Peely',
        tagline: 'JSON 解析、序列化与逐层剥开',
        description:
            '一个在线 JSON 工具，专治多层转义和字符串里套字符串的报文：可以一层层「剥开」内嵌 JSON 再随时还原，控制是否保留转义、自动还原 \\uXXXX 中文，支持 Ctrl+F 搜索、$.a.b[0] 直达、JSONPath 筛选，以及一键复制或下载为 YAML / XML。',
        tags: ['Web 工具', 'JSON', 'JSONPath', 'YAML / XML'],
        categories: ['Web 工具'],
        badge: '在线可用',
        website: 'https://peely.metbix.com/',
        repo: 'https://github.com/Jack-Liang/peely',
        featured: true
    },
    {
        name: 'linktodo',
        tagline: '团队协同任务与项目管理工具',
        description: '一个用于团队中管理任务与项目的协同 Web 应用，打开浏览器即可使用，和「关于我」里提到的个人项目清单保持一致。',
        tags: ['Web 应用', '协同工具'],
        categories: ['Web 工具'],
        badge: '在线可用',
        website: 'https://linktodo.app/'
    },
    {
        name: 'Pexels 画廊',
        tagline: '零依赖图片画廊与随机图片 API',
        description:
            '原生 HTML/CSS/JS 前端配 Cloudflare Worker 代理 Pexels API：支持英文关键词搜索、横竖/方形方向筛选、高清预览、六档尺寸下载与图片直链复制；还对外提供 GET /api/random 随机图接口，可直接嵌进 <img> 或返回 JSON，API Key 只留在 Worker 环境变量中。',
        tags: ['Cloudflare Workers', '原生前端', 'Pexels API', '随机图 API'],
        categories: ['Web 工具'],
        repo: 'https://github.com/Jack-Liang/Pexels'
    },
    {
        name: 'zadv-validator',
        tagline: '基于 DDIC 元数据的 ABAP 内表通用校验器',
        description:
            '直接从 DDIC 读取域固定值、检查表（含组合外键）、转换例程与货币/单位引用，对 Excel/CSV 上传数据给出精确到行和字段的校验结果；v2.0 支持规则配置表、跨字段与唯一性规则，以及 ALV/BAL 输出助手，abapGit 安装、MIT 许可。',
        tags: ['ABAP', 'DDIC', '数据校验', 'abapGit'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/zadv-validator'
    },
    {
        name: 'zlog',
        tagline: '让每条前台报错都能凭 ID 追到源码',
        description:
            'ZMSGTRACE 为每条用户可见消息附带日志 ID，凭 ID 可查时间、用户、程序/Include/行号、调用链与 JSON 数据快照；代码改动导致行号漂移后，还能按语句摘录自动定位当前源码行。基于 SAP BAL，附查询报表与存量代码基线扫描。',
        tags: ['ABAP', 'SAP BAL', '可观测性', '日志追踪'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/zlog'
    },
    {
        name: 'ZABAPGIT_TOOLS',
        tagline: '把 abapGit 提交做成按包自动化的流水线',
        description:
            '按开发包扫描本地对象与远端 Git 仓库的差异，自动生成带差异统计和传输请求（TR）信息的 commit message 并推送；提供 RFC 函数模块供外部系统远程触发，也支持只算差异不推送的 dry-run 预览。',
        tags: ['ABAP', 'abapGit', 'CI/CD', 'RFC'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/ZABAPGIT_TOOLS'
    },
    {
        name: 'sap-tr-toolkit',
        tagline: '逆向源码包格式与 TR 上传下载工具集',
        description:
            '逆向 SAP SE38 导出源码包的 K/R 体与 LZH 压缩格式，Python CLI 可把二进制包还原成可读的 ABAP 文件与元数据；另附 ABAP 程序 ZUD，用于传输请求（TR）的下载打包与上传导入。',
        tags: ['ABAP', '传输请求', 'LZH', '逆向工程'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/sap-tr-toolkit',
        articles: [{ title: 'sap-tr-toolkit：代码搬运工具集', href: '/blog/sap-tr-toolkit/' }]
    },
    {
        name: 'abap-course',
        tagline: '从零开始的 ABAP 开发实战课程',
        description: '24 课时的 Demo 驱动课程，以代码拆解的方式讲清 ABAP 开发核心技能，适合想系统入门企业应用开发的开发者。',
        tags: ['ABAP', '课程', '实战 Demo'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/abap-course'
    },
    {
        name: 'ABAP-Render-Kit',
        tagline: '在 SAP GUI 里构建富交互 HTML 界面',
        description: '提取自 abapGit 的现代 ABAP UI 框架，让你用熟悉的 ABAP 模式构建富交互的 HTML 界面，内置 ECharts 图表组件。',
        tags: ['ABAP', 'UI 框架', 'ECharts'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/ABAP-Render-Kit'
    },
    {
        name: 'DYNAMIC_DATA',
        tagline: '运行时动态生成 ABAP 数据类型',
        description: '一个用于在代码中动态生成可用数据类型的 ABAP 类，支持 JSON 嵌套结构与预配置，适合处理 schema 不固定的数据。',
        tags: ['ABAP', '动态类型', 'JSON'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/DYNAMIC_DATA',
        articles: [{ title: 'ABAP 动态嵌套数据类型', href: '/blog/abap-dynamic-nested-types/' }]
    },
    {
        name: 'ZABAP_TOOLS',
        tagline: 'ALV 全形态演示与日常 ABAP 工具',
        description: '用 abapGit 管理的 ABAP 工具与示例集合，其中一个程序即可体验全部 7 种 ALV 呈现方式，附完整可运行的 Demo 源码。',
        tags: ['ABAP', 'ALV', 'abapGit'],
        categories: ['SAP & ABAP'],
        repo: 'https://github.com/Jack-Liang/ZABAP_TOOLS',
        articles: [{ title: 'SAP ALV 技术指南', href: '/blog/sap-alv-tech-guide/' }]
    }
];

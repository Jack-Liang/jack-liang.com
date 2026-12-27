import siteConfig from '../../data/site-config';

const PLACEHOLDER = /\{\{BASE_URL\}\}/g;

export async function GET({ site }: { site: URL | undefined }) {
    const base = site?.origin ?? '';
    const body = siteConfig.forAgent.agentProtocol.replace(PLACEHOLDER, base);

    return new Response(body + '\n', {
        status: 200,
        headers: {
            // 仍然用 text/plain，确保任何 Agent 读到纯 Markdown 原文
            'content-type': 'text/plain; charset=utf-8',
            'cache-control': 'public, max-age=0, must-revalidate'
        }
    });
}

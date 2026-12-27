import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { getAllPosts } from './posts'

export default withMermaid(
  defineConfig({
    base: '/',
    cleanUrls: true,
    srcExclude: ['guides/**', 'brand/**'],
    head: [
      ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
      ['link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }],
      ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
      ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
      ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
      [
        'link',
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Noto+Sans+SC:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap',
        },
      ],
      [
        'script',
        {
          children: `(function(){try{
            var p=location.pathname;
            if(p.indexOf('/zh/')!==-1)return;
            if(localStorage.getItem('agateon_locale_seen'))return;
            var langs=navigator.languages||[navigator.language]||[];
            var prefersZh=langs.some(function(l){return (l||'').toLowerCase().indexOf('zh')===0});
            localStorage.setItem('agateon_locale_seen','1');
            if(prefersZh){location.replace(p.replace(/^(?=\/|$)/,'/zh'));}
          }catch(e){}})();`,
        },
      ],
    ],
    locales: {
      root: {
        label: 'English',
        lang: 'en-US',
        title: 'Agateon',
        description: 'Verifiable AI collaboration control plane and Forge v0.5.15 autonomous engineering protocol.',
        head: [
          ['meta', { property: 'og:title', content: 'Agateon — AI at work. Work you can trust.' }],
          [
            'meta',
            {
              property: 'og:description',
              content:
                'Deterministic verification gates, independent-context review, and verifiable AI collaboration. Home of MIT-licensed Forge v0.5.15 and Agateon.',
            },
          ],
          ['meta', { property: 'og:image', content: '/social-preview.png' }],
        ],
        themeConfig: {
          nav: [
            { text: 'Home', link: '/' },
            { text: 'Agateon', link: '/product' },
            { text: 'Forge', link: '/forge' },
            { text: 'Research', link: '/research' },
            { text: 'Blog', link: '/blog/' },
            { text: 'About', link: '/about' },
            { text: 'GitHub', link: 'https://github.com/agateon' },
          ],
          sidebar: {
            '/blog/': [
              {
                text: 'Blog',
                items: getAllPosts('en').map((p) => ({ text: p.title, link: p.url })),
              },
            ],
          },
          footer: {
            message: 'Verifiable AI work and goal-driven autonomous engineering.',
            copyright: 'Agateon',
          },
        },
      },
      zh: {
        label: '中文',
        lang: 'zh-CN',
        title: 'Agateon',
        description: '可核验的 AI 协作控制面与 Forge v0.5.15 目标驱动自主工程协议。',
        head: [
          ['meta', { property: 'og:title', content: 'Agateon — 让 AI 工作，让成果可信。' }],
          [
            'meta',
            {
              property: 'og:description',
              content:
                '用确定性门禁、独立上下文审查与五阶段正交控制面替代模型自报。MIT 开源 Forge v0.5.15 与 Agateon 官方网站。',
            },
          ],
          ['meta', { property: 'og:image', content: '/social-preview.png' }],
        ],
        themeConfig: {
          nav: [
            { text: '首页', link: '/zh/' },
            { text: 'Agateon', link: '/zh/product' },
            { text: 'Forge', link: '/zh/forge' },
            { text: '研究与历史', link: '/zh/research' },
            { text: '博客', link: '/zh/blog/' },
            { text: '关于', link: '/zh/about' },
            { text: 'GitHub', link: 'https://github.com/agateon' },
          ],
          sidebar: {
            '/zh/blog/': [
              {
                text: '博客',
                items: getAllPosts('zh').map((p) => ({ text: p.title, link: p.url })),
              },
            ],
          },
          footer: {
            message: '可验证的 AI 协作与目标驱动自主工程。',
            copyright: 'Agateon',
          },
        },
      },
    },
    themeConfig: {
      logo: { light: '/logo-mark.svg', dark: '/logo-mark-dark-bg.svg' },
      socialLinks: [
        { icon: 'github', link: 'https://github.com/agateon' },
      ],
      search: { provider: 'local' },
    },
  }),
)

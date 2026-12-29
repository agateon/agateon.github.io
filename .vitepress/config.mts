import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { getAllPosts } from './posts'

export default withMermaid(
  defineConfig({
    base: '/',
    cleanUrls: true,
    appearance: 'dark',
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
          href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap',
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
        description:
          'Real work for AI. Real control for you. Home of Agateon (open-domain human-AI collaboration) and Forge (MIT open-source autonomous engineering protocol).',
        head: [
          ['meta', { property: 'og:title', content: 'Agateon — Real work for AI. Real control for you.' }],
          [
            'meta',
            {
              property: 'og:description',
              content:
                'Research, planning, writing, and software—checked independently before anything is saved, reversible without losing your edits.',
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
            message: 'Real work for AI. Real control for you.',
            copyright: 'Agateon',
          },
        },
      },
      zh: {
        label: '中文',
        lang: 'zh-CN',
        title: 'Agateon',
        description:
          '把真实工作交给 AI，控制权留在你手里。Agateon（开放域人机协作）与 Forge（MIT 开源自主工程协议）官方网站。',
        head: [
          ['meta', { property: 'og:title', content: 'Agateon — 把真实工作交给 AI，控制权留在你手里。' }],
          [
            'meta',
            {
              property: 'og:description',
              content:
                '研究、规划、写作与软件研发——越界前先征求批准，改动先看清再落盘，随时可撤销且不覆盖你的手工修改。',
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
            message: '把真实工作交给 AI，控制权留在你手里。',
            copyright: 'Agateon',
          },
        },
      },
    },
    themeConfig: {
      logo: {
        light: '/logo-mark.svg',
        dark: '/logo-mark-dark-bg.svg',
        alt: 'Agateon',
      },
      search: { provider: 'local' },
      socialLinks: [{ icon: 'github', link: 'https://github.com/agateon' }],
    },
  }),
)

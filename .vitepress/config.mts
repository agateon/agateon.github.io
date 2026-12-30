import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

export default withMermaid(
  defineConfig({
    base: '/',
    cleanUrls: true,
    appearance: 'dark',
    srcExclude: ['guides/**', 'brand/**', 'DESIGN.md'],
    head: [
      ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
      ['link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }],
      ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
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
          'Delegate work you can actually trust. Handle everyday tasks in natural conversation, and upgrade complex work into verifiable delegation.',
        head: [
          ['meta', { property: 'og:title', content: 'Agateon — Delegate work you can actually trust.' }],
          [
            'meta',
            {
              property: 'og:description',
              content:
                'Handle everyday tasks in natural conversation, and upgrade complex work into verifiable delegation—your constraints stay intact, and every change is reversible.',
            },
          ],
          ['meta', { property: 'og:image', content: '/social-preview.png' }],
        ],
        themeConfig: {
          outline: {
            level: [2, 3],
            label: 'On this page',
          },
          nav: [
            { text: 'Agateon', link: '/product' },
            { text: 'Forge', link: '/forge' },
            { text: 'Research', link: '/research' },
            { text: 'Blog', link: '/blog/' },
            { text: 'About', link: '/about' },
          ],
          footer: {
            message: 'Delegate work you can actually trust.',
            copyright: 'Agateon',
          },
        },
      },
      zh: {
        label: '中文',
        lang: 'zh-CN',
        title: 'Agateon',
        description:
          '放心把工作交出去。简单事自然聊完，复杂事平滑转为长期委托。你的要求不被悄悄改写，成果经核验再落盘，随时可撤回。',
        head: [
          ['meta', { property: 'og:title', content: 'Agateon — 放心把工作交出去。' }],
          [
            'meta',
            {
              property: 'og:description',
              content:
                '简单事自然聊完，复杂事平滑转为长期委托。你的要求不被悄悄改写，成果经核验再落盘，随时可撤回。',
            },
          ],
          ['meta', { property: 'og:image', content: '/social-preview.png' }],
        ],
        themeConfig: {
          outline: {
            level: [2, 3],
            label: '本页目录',
          },
          nav: [
            { text: 'Agateon', link: '/zh/product' },
            { text: 'Forge', link: '/zh/forge' },
            { text: '研究与历史', link: '/zh/research' },
            { text: '博客', link: '/zh/blog/' },
            { text: '关于', link: '/zh/about' },
          ],
          footer: {
            message: '放心把工作交出去。',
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
      search: {
        provider: 'local',
        options: {
          locales: {
            root: {
              translations: {
                button: { buttonText: 'Search', buttonAriaLabel: 'Search' },
              },
            },
            zh: {
              translations: {
                button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
                modal: {
                  noResultsText: '未找到相关内容',
                  resetButtonTitle: '清空查询',
                  footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
                },
              },
            },
          },
        },
      },
      socialLinks: [{ icon: 'github', link: 'https://github.com/agateon' }],
    },
  }),
)

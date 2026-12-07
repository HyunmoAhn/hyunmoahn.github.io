const { github, dracula } = require('prism-react-renderer').themes;

// In JSON the stock themes color keys and values alike (github) or not at all (dracula). These
// follow VS Code's Light+ and Dark+ colors: keys, strings, numbers and punctuation each differ.
const withJson = (theme, colors) => ({
  ...theme,
  styles: [
    ...theme.styles,
    { types: ['property'], languages: ['json'], style: { color: colors.key } },
    { types: ['string'], languages: ['json'], style: { color: colors.string } },
    { types: ['number'], languages: ['json'], style: { color: colors.number } },
    { types: ['boolean', 'null'], languages: ['json'], style: { color: colors.keyword } },
    {
      types: ['punctuation', 'operator'],
      languages: ['json'],
      style: { color: colors.punctuation },
    },
  ],
});
const lightCodeTheme = withJson(github, {
  key: '#0451a5',
  string: '#a31515',
  number: '#098658',
  keyword: '#0000ff',
  punctuation: '#393a34',
});
const darkCodeTheme = withJson(dracula, {
  key: '#9cdcfe',
  string: '#ce9178',
  number: '#b5cea8',
  keyword: '#569cd6',
  punctuation: '#d4d4d4',
});

const citeNumbers = require('./src/remark/citeNumbers');

const GAME_ROUTE_BASE_PATH = 'game';
const GAME_TITLE = 'hmos.dev game';
const GAME_SEARCH_INDEX_NAME = 'hmos_game';
// Game content is Korean only, so its plugin is registered only for the default locale build.
// Read lazily: Docusaurus sets the locale env right before reloading the config for each locale.
const isDefaultLocale = () => (process.env.DOCUSAURUS_CURRENT_LOCALE ?? 'ko') === 'ko';

/** @type {import('@docusaurus/types').DocusaurusConfig} */
module.exports = () => ({
  title: 'hmos.dev',
  tagline: 'Front-End developer',
  url: 'https://hmos.dev',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'favicon/favicon.ico',
  organizationName: 'HyunmoAhn', // Usually your GitHub org/user name.
  projectName: 'hyunmoahn.github.io', // Usually your repo name.
  trailingSlash: false,

  i18n: {
    defaultLocale: 'ko',
    locales: ['ko', 'en'],
  },
  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],
  clientModules: [require.resolve('./src/postListOrigin.ts')],
  // Google AdSense: site ownership meta + Auto ads script. Skipped in TEST mode (Argos screenshots).
  headTags:
    process.env.MODE === 'TEST'
      ? []
      : [
          {
            tagName: 'meta',
            attributes: { name: 'google-adsense-account', content: 'ca-pub-2435899767004980' },
          },
          {
            tagName: 'script',
            attributes: {
              async: 'true',
              src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2435899767004980',
              crossorigin: 'anonymous',
            },
          },
        ],
  customFields: {
    gameRouteBasePath: GAME_ROUTE_BASE_PATH,
    gameTitle: GAME_TITLE,
    gameSearchIndexName: GAME_SEARCH_INDEX_NAME,
    // Comments on game posts, backed by GitHub Discussions of this repo (https://giscus.app).
    giscus: {
      repo: 'HyunmoAhn/hyunmoahn.github.io',
      repoId: 'MDEwOlJlcG9zaXRvcnkzMTc5MTkwNDY=',
      category: 'Announcements',
      categoryId: 'DIC_kwDOEvMPRs4DKTFf',
    },
  },
  themeConfig: {
    image: 'img/dark-room-computer.jpeg',
    // announcementBar: {
    //   content: 'This blog is work in progress. Please wait for my work.',
    //   backgroundColor: '#f58442',
    //   textColor: '#000000',
    //   isCloseable: false,
    // },
    colorMode: {
      defaultMode: 'dark',
    },
    navbar: {
      title: 'hmos.dev',
      logo: {
        alt: 'hmos Logo',
        src: 'img/logo.svg',
      },
      hideOnScroll: true,
      items: [
        { to: '/tags/blog', label: 'Blog', position: 'left' },
        { to: '/ai-guide', label: 'AI Guide', position: 'left' },
        { to: '/tags/trouble-shooting', label: 'Trouble Shooting', position: 'left' },
        { to: '/about', label: 'About', position: 'left' },
        {
          type: 'localeDropdown',
          position: 'right',
        },
        {
          href: 'https://github.com/HyunmoAhn',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'More',
          items: [
            {
              label: 'Home',
              to: '/',
            },
            {
              label: 'Blog',
              to: '/tags/blog',
            },
            {
              label: 'AI Guide',
              to: '/ai-guide',
            },
            {
              label: 'Trouble Shooting',
              to: '/tags/trouble-shooting',
            },
            {
              label: 'About',
              to: '/about',
            },
            {
              label: 'Tag',
              to: '/tags',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/HyunmoAhn',
            },
            {
              label: 'Privacy Policy',
              to: '/privacy',
            },
          ],
        },
      ],
      copyright: `<div>Icons made by <a href="https://www.freepik.com" title="Freepik">Freepik</a> from <a href="https://www.flaticon.com/" title="Flaticon">www.flaticon.com</a></div>Copyright © ${new Date().getFullYear()} Hyunmo Ahn. Built with Docusaurus.\n`,
    },
    prism: {
      theme: lightCodeTheme,
      darkTheme: darkCodeTheme,
      additionalLanguages: ['docker', 'bash', 'powershell', 'shell-session'],
      magicComments: [
        // Remember to extend the default highlight class name as well!
        {
          className: 'theme-code-block-highlighted-line',
          line: 'highlight-next-line',
          block: { start: 'highlight-start', end: 'highlight-end' },
        },
        {
          className: 'code-block-error-line',
          line: 'error-next-line',
          block: { start: 'error-start', end: 'error-end' },
        },
        {
          className: 'code-block-good-line',
          line: 'good-next-line',
          block: { start: 'good-start', end: 'good-end' },
        },
      ],
    },
    algolia: {
      appId: 'LJWMP0KD7V',
      apiKey: 'd75034780859d3329f9d6db9ec83fe79',
      indexName: 'hmos',
      contextualSearch: true,
    },
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: false,
        blog: {
          blogTitle: 'hmos.dev',
          blogDescription: 'Write article associated with Front-end development',
          path: './blog',
          routeBasePath: '/',
          showReadingTime: true,
          authorsMapPath: '../authors.yml',
          blogSidebarCount: 'ALL',
          remarkPlugins: [citeNumbers],
        },
        theme: {
          customCss: [
            require.resolve('@radix-ui/themes/styles.css'),
            require.resolve('./src/css/custom.scss'),
          ],
        },
        ...(process.env.MODE !== 'TEST' && {
          googleAnalytics: {
            trackingID: 'UA-206743648-1',
          },
          gtag: {
            trackingID: 'G-MFNE9LTQG8',
          },
        }),
      },
    ],
  ],
  plugins: [
    'docusaurus-plugin-sass',
    require.resolve('./src/plugins/aiSeriesPosts'),
    isDefaultLocale() && [
      '@docusaurus/plugin-content-blog',
      {
        id: 'game',
        blogTitle: GAME_TITLE,
        blogDescription: '게임 모드와 한글패치',
        path: './game',
        routeBasePath: GAME_ROUTE_BASE_PATH,
        showReadingTime: true,
        authorsMapPath: '../authors.yml',
        blogSidebarCount: 'ALL',
        remarkPlugins: [citeNumbers],
      },
    ],
    [
      '@docusaurus/plugin-pwa',
      {
        debug: true,
        offlineModeActivationStrategies: ['appInstalled', 'standalone', 'queryString'],
        pwaHead: [
          {
            tagName: 'link',
            rel: 'icon',
            href: '/favicon/favicon.ico',
          },
          {
            tagName: 'link',
            rel: 'manifest',
            href: '/manifest.json',
          },
          {
            tagName: 'meta',
            name: 'theme-color',
            content: 'rgb(37, 194, 160)',
          },
          {
            tagName: 'meta',
            name: 'apple-mobile-web-app-capable',
            content: 'yes',
          },
          {
            tagName: 'meta',
            name: 'apple-mobile-web-app-status-bar-style',
            content: '#000',
          },
          {
            tagName: 'link',
            rel: 'apple-touch-icon',
            href: '/favicon/apple-touch-icon.png',
          },
          {
            tagName: 'link',
            rel: 'mask-icon',
            href: '/favicon/safari-pinned-tab.svg',
            color: 'rgb(37, 194, 160)',
          },
          {
            tagName: 'meta',
            name: 'msapplication-TileImage',
            content: '/favicon/mstile-150x150.svg',
          },
          {
            tagName: 'meta',
            name: 'msapplication-TileColor',
            content: '#000',
          },
        ],
      },
    ],
    function postsByTagPlugin() {
      return {
        name: 'posts-by-tag',
        async allContentLoaded({ allContent, actions }) {
          const postsByTag = {};
          Object.values(allContent['docusaurus-plugin-content-blog']).forEach(({ blogPosts }) => {
            blogPosts.forEach(({ metadata }) => {
              metadata.tags.forEach((tag) => {
                (postsByTag[tag.permalink] ??= []).push(metadata.permalink);
              });
            });
          });
          actions.setGlobalData(postsByTag);
        },
      };
    },
  ].filter(Boolean),
});

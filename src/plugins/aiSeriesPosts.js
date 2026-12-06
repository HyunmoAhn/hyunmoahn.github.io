/**
 * Shares the `description` of each post tagged `ai` in the main blog, keyed by its frontmatter
 * `slug`, as this plugin's global data. The `/ai-guide` page reads it next to `series.ts`, so the
 * series order stays in `series.ts` and each description stays in its post's frontmatter.
 *
 * It runs once per locale, so the English build gets the English descriptions. Draft posts are
 * missing from the blog content of a production build, so they are missing here too.
 */
module.exports = function aiSeriesPostsPlugin() {
  return {
    name: 'ai-series-posts',
    async allContentLoaded({ allContent, actions }) {
      const blog = allContent['docusaurus-plugin-content-blog']?.default;
      const descriptions = {};

      for (const { metadata } of blog?.blogPosts ?? []) {
        const { slug } = metadata.frontMatter;
        if (slug && metadata.tags.some((tag) => tag.label === 'ai')) {
          descriptions[slug] = metadata.description;
        }
      }

      actions.setGlobalData({ descriptions });
    },
  };
};

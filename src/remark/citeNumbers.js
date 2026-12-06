// Numbers <Cite> elements in the order they first appear in a post.
//
// A post writes `<Cite to={refs.someKey} />` and `<References refs={refs} />`.
// This plugin runs at build time and adds:
//   - `n`     on every <Cite>: the citation number of its source
//   - `first` on the <Cite> that mentions a source for the first time
//   - `order` on <References>: the cited keys in citation order
// Numbers are fixed at build time, so the first render is always the same.

const JSX_TYPES = new Set(['mdxJsxTextElement', 'mdxJsxFlowElement']);
const KEY_PATTERN = /^refs\.([A-Za-z_$][\w$]*)$/;

const walk = (node, visit) => {
  if (JSX_TYPES.has(node.type)) visit(node);
  (node.children ?? []).forEach((child) => walk(child, visit));
};

const setAttribute = (node, name, value) => {
  node.attributes = node.attributes.filter((attr) => attr.name !== name);
  node.attributes.push({ type: 'mdxJsxAttribute', name, value });
};

const readKey = (node, file) => {
  const to = node.attributes.find((attr) => attr.name === 'to');
  const expression = to && typeof to.value === 'object' && to.value ? to.value.value.trim() : '';
  const match = KEY_PATTERN.exec(expression);
  if (!match) {
    file.fail(
      '<Cite> needs `to={refs.someKey}` so that it can be numbered at build time.',
      node.position,
    );
  }
  return match[1];
};

module.exports = function citeNumbers() {
  return (tree, file) => {
    const order = [];

    walk(tree, (node) => {
      if (node.name !== 'Cite') return;
      const key = readKey(node, file);
      const isFirst = !order.includes(key);
      if (isFirst) order.push(key);
      setAttribute(node, 'n', String(order.indexOf(key) + 1));
      if (isFirst) setAttribute(node, 'first', null);
    });

    walk(tree, (node) => {
      if (node.name === 'References') setAttribute(node, 'order', order.join(','));
    });
  };
};

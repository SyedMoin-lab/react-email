import { type CssNode, List, walk } from 'css-tree';

const flattenValues = (node: CssNode): CssNode[] =>
  node.type === 'Value'
    ? node.children.toArray().flatMap(flattenValues)
    : [node];

export function stripGradientColorSpace(node: CssNode) {
  walk(node, {
    visit: 'Function',
    enter(func) {
      if (!func.name.endsWith('-gradient')) return;

      const children = func.children.toArray().flatMap(flattenValues);
      const comma = children.findIndex(
        (child) => child.type === 'Operator' && child.value === ',',
      );
      const start = children.findIndex(
        (child, i) =>
          i < comma && child.type === 'Identifier' && child.name === 'in',
      );
      if (start === -1) return;

      const hue = children[start + 3];
      const hasHueMethod = hue?.type === 'Identifier' && hue.name === 'hue';
      const end = start + (hasHueMethod ? 4 : 2);
      const isWholeArgument = start === 0 && end === comma;

      func.children = new List<CssNode>().fromArray([
        ...children.slice(0, start),
        ...children.slice(isWholeArgument ? comma + 1 : end),
      ]);
    },
  });
}

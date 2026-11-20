export const PILLAR_DIAGRAM_STAGES = ['infrastructure', 'models', 'frameworks', 'agents', 'action'];

export function projectIsometric(horizontal, depth, elevation = 0) {
  return {
    x: 320 + (horizontal - depth) * Math.sqrt(3) / 2,
    y: 352 + (horizontal + depth) / 2 - elevation,
  };
}

const hardware = Array.from({ length: 13 }, (_, index) => {
  if (index === 12) return [0, 0, 112, .85];
  return [(index % 4 - 1.5) * 84, (Math.floor(index / 4) - 1) * 90, 12 + index % 3 * 12, 1];
});

const models = [
  [0, 0, 152, 6.8], [0, 0, 88, 6.1], [0, 0, 24, 5.4],
  [-170, -60, 16, .6], [-170, 20, 16, .6], [-170, 100, 16, .6],
  [170, -100, 16, .6], [170, -20, 16, .6], [170, 60, 16, .6],
  [-60, -170, 16, .6], [20, -170, 16, .6], [100, -170, 16, .6],
  [0, 0, 222, .65],
];

const frameworks = [
  [0, 0, 44, 1.5], [-90, -90, 0, .9], [0, -90, 0, .9], [90, -90, 0, .9],
  [90, 0, 0, .9], [90, 90, 0, .9], [0, 90, 0, .9], [-90, 90, 0, .9], [-90, 0, 0, .9],
  [-155, 0, 18, .45], [155, 0, 18, .45], [0, -155, 18, .45], [0, 155, 18, .45],
];

const agents = [
  [0, 0, 70, 1.5], [-150, -90, 28, .9], [-50, -150, 28, .9], [70, -150, 28, .9],
  [150, -70, 28, .9], [150, 50, 28, .9], [70, 150, 28, .9], [-50, 150, 28, .9], [-150, 70, 28, .9],
  [-55, -25, 28, .45], [55, -25, 28, .45], [25, 55, 28, .45], [-25, 55, 28, .45],
];

const action = [
  [0, 0, 48, 1.6], [-135, -100, 0, 1.45], [135, -100, 0, 1.45],
  [135, 120, 0, 1.45], [-135, 120, 0, 1.45],
  [-65, -50, 12, .45], [65, -50, 12, .45], [65, 60, 12, .45], [-65, 60, 12, .45],
  [-185, 0, 0, .4], [185, 0, 0, .4], [0, -185, 0, .4], [0, 185, 0, .4],
];

const layouts = [hardware, models, frameworks, agents, action];
const links = [
  [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11], [1, 5], [5, 9], [5, 12]],
  [[0, 1], [1, 2], [3, 0], [4, 1], [5, 2], [6, 0], [7, 1], [8, 2], [9, 0], [10, 1], [11, 2], [12, 0]],
  [[0, 2], [0, 4], [0, 6], [0, 8], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1]],
  [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [9, 1], [10, 4], [11, 6], [12, 7]],
  [[0, 5], [5, 1], [0, 6], [6, 2], [0, 7], [7, 3], [0, 8], [8, 4], [1, 9], [2, 11], [3, 10], [4, 12]],
];

export function getPillarDiagram(stage) {
  const index = Math.max(0, Math.min(layouts.length - 1, Math.trunc(stage)));
  const nodes = layouts[index].map(([horizontal, depth, elevation, scale], nodeIndex) => ({
    id: nodeIndex,
    ...projectIsometric(horizontal, depth, elevation),
    base: projectIsometric(horizontal, depth),
    scale,
  }));

  return {
    stage: PILLAR_DIAGRAM_STAGES[index],
    nodes,
    connections: links[index].map(([start, end], connectionIndex) => {
      const source = nodes[start];
      const target = nodes[end];
      return {
        id: connectionIndex,
        path: `M${source.x} ${source.y}L${target.x} ${target.y}`,
        x: source.x,
        y: source.y,
        length: Math.hypot(target.x - source.x, target.y - source.y),
        angle: Math.atan2(target.y - source.y, target.x - source.x) * 180 / Math.PI,
      };
    }),
  };
}
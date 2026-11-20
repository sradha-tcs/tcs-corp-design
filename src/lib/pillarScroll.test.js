import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPillarIndex, getPillarOffset } from './pillarScroll.js';
import { getPillarDiagram, PILLAR_DIAGRAM_STAGES, projectIsometric } from './pillarDiagram.js';

describe('pinned pillar scroll', () => {
  it('moves through five slides in order and clamps outside the section', () => {
    assert.deepEqual([-100, 0, 900, 1800, 2700, 3600, 4500, 6000].map(offset => getPillarIndex(offset, 4500, 5)), [0, 0, 1, 2, 3, 4, 4, 4]);
  });

  it('maps every navigation target back to its slide after viewport resizing', () => {
    for (const range of [1560, 3376, 4800]) {
      for (let index = 0; index < 5; index += 1) {
        assert.equal(getPillarIndex(getPillarOffset(index, range, 5), range, 5), index);
      }
    }
  });

  it('handles empty or unpinned layouts', () => {
    assert.equal(getPillarIndex(100, 0, 5), 0);
    assert.equal(getPillarIndex(100, 1000, 1), 0);
    assert.equal(getPillarOffset(3, 0, 5), 0);
    assert.equal(getPillarOffset(-1, 1000, 5), 0);
    assert.equal(getPillarIndex(getPillarOffset(99, 1000, 5), 1000, 5), 4);
  });
});

describe('isometric pillar diagram', () => {
  it('uses a consistent thirty-degree isometric projection', () => {
    const origin = projectIsometric(0, 0);
    const horizontal = projectIsometric(100, 0);
    const depth = projectIsometric(0, 100);
    assert.equal(horizontal.y, depth.y);
    assert.ok(Math.abs(horizontal.x - origin.x - (origin.x - depth.x)) < .001);
    assert.ok(Math.abs(Math.atan2(horizontal.y - origin.y, horizontal.x - origin.x) * 180 / Math.PI - 30) < .001);
    assert.equal(projectIsometric(0, 0, 50).y, origin.y - 50);
  });

  it('provides five distinct stories with stable node and connection identities', () => {
    const scenes = PILLAR_DIAGRAM_STAGES.map((stage, index) => getPillarDiagram(index));
    assert.equal(new Set(scenes.map(scene => JSON.stringify(scene.nodes))).size, 5);
    for (const scene of scenes) {
      assert.equal(scene.nodes.length, 13);
      assert.equal(scene.connections.length, 12);
      assert.deepEqual(scene.nodes.map(node => node.id), scenes[0].nodes.map(node => node.id));
      for (const node of scene.nodes) {
        assert.ok(node.x > 40 && node.x < 600 && node.y > 40 && node.y < 600);
        assert.ok(node.scale > 0);
      }
      for (const connection of scene.connections) {
        assert.match(connection.path, /^M[\d. -]+L[\d. -]+$/);
        assert.ok(Number.isFinite(connection.angle));
        assert.ok(Number.isFinite(connection.length) && connection.length > 0);
      }
    }
  });

  it('clamps a scene requested outside the five chapters', () => {
    assert.equal(getPillarDiagram(-1).stage, 'infrastructure');
    assert.equal(getPillarDiagram(9).stage, 'action');
  });
});
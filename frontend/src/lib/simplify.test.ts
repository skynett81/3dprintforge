import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { halveGeometry } from './simplify';

const triangles = (g: THREE.BufferGeometry) => g.getAttribute('position').count / 3;

describe('halveGeometry', () => {
  it('halves a flat-shaded triangle soup and keeps its size', async () => {
    const soup = new THREE.SphereGeometry(10, 48, 32).toNonIndexed();
    soup.computeVertexNormals();
    const out = await halveGeometry(soup);
    expect(out).not.toBeNull();
    expect(out!.index).toBeNull();
    expect(triangles(out!) / triangles(soup)).toBeGreaterThan(0.35);
    expect(triangles(out!) / triangles(soup)).toBeLessThan(0.6);
    out!.computeBoundingBox();
    const size = out!.boundingBox!.getSize(new THREE.Vector3());
    for (const mm of size.toArray()) expect(mm).toBeCloseTo(20, 0);
  });

  it('leaves a mesh that cannot be reduced alone', async () => {
    expect(await halveGeometry(new THREE.BoxGeometry(1, 1, 1).toNonIndexed())).toBeNull();
  });
});

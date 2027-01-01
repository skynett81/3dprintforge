import * as THREE from 'three';
import { SimplifyModifier } from 'three/examples/jsm/modifiers/SimplifyModifier.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Below this (a cube, a prism) every vertex is a corner that defines the shape. */
const MIN_VERTICES = 24;

/** True when both bounding boxes agree within 2 % of the largest dimension. */
function sameSize(a: THREE.BufferGeometry, b: THREE.BufferGeometry): boolean {
  a.computeBoundingBox(); b.computeBoundingBox();
  const sa = a.boundingBox!.getSize(new THREE.Vector3()), sb = b.boundingBox!.getSize(new THREE.Vector3());
  return sa.distanceTo(sb) <= 0.02 * Math.max(sa.x, sa.y, sa.z);
}

/**
 * Return a copy of `geometry` with roughly half the vertices, as a flat-shaded
 * triangle soup like the loaders produce. Resolves to null when the mesh can't
 * be reduced (too small, or nothing left to collapse).
 */
export async function halveGeometry(geometry: THREE.BufferGeometry): Promise<THREE.BufferGeometry | null> {
  // Weld first: loaded meshes are triangle soups, and per-face normals/uvs would
  // make every edge a seam that the simplifier refuses to collapse.
  const soup = geometry.clone();
  soup.deleteAttribute('normal');
  soup.deleteAttribute('uv');
  const welded = mergeVertices(soup);
  const vertices = welded.getAttribute('position').count;
  if (vertices < MIN_VERTICES) return null;

  const reduced = await new SimplifyModifier().modify(welded, Math.floor(vertices / 2));
  if (!reduced.index || reduced.index.count >= welded.index!.count) return null;
  const out = reduced.toNonIndexed();
  // A part that changes its outer dimensions no longer fits; keep the original.
  if (!sameSize(welded, out)) return null;
  out.computeVertexNormals();
  return out;
}

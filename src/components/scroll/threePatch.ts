import * as THREE from 'three';

/**
 * The preview tooling injects `ideavo-tag-*` attributes into every JSX element.
 * React Three Fiber treats dashed props as pierced paths (`ideavo.tag.name`) and
 * throws when a segment of that path is missing. Giving every renderable three
 * object a matching bag of plain objects lets those attributes be absorbed
 * instead of tearing down the scene graph.
 */
function makeBag() {
  const leaf = () => ({});
  return {
    tag: { id: leaf(), name: leaf() },
    styles: { editable: leaf() },
    content: { editable: leaf() },
  };
}

function patch() {
  const targets: any[] = [
    (THREE as any).Object3D?.prototype,
    (THREE as any).Material?.prototype,
    (THREE as any).BufferGeometry?.prototype,
    (THREE as any).Texture?.prototype,
    (THREE as any).Source?.prototype,
    (THREE as any).Layers?.prototype,
    (THREE as any).Color?.prototype,
    (THREE as any).Vector3?.prototype,
    (THREE as any).Euler?.prototype,
    (THREE as any).Quaternion?.prototype,
  ];
  for (const target of targets) {
    if (!target || 'ideavo' in target) continue;
    try {
      Object.defineProperty(target, 'ideavo', {
        value: makeBag(),
        writable: true,
        configurable: true,
        enumerable: false,
      });
    } catch {
      /* ignore */
    }
  }
}

patch();

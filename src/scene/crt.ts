import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type Glyph = {
  x: number;
  y: number;
  character: string;
  tone: number;
  seed: number;
};
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// The burst uses the CRT dimensions even when the canvas spans the full viewport.
export function nightLaunch(seed: number, width: number, height: number) {
  return {
    vx: (hash(seed + 1) - 0.5) * width * 0.06,
    vy: -height * (0.04 + hash(seed + 2) * 0.09),
    gravity: height * 0.12,
  };
}

export function createComputer() {
  const group = new THREE.Group();
  const cream = new THREE.MeshStandardMaterial({
    color: 0xd9ceb0,
    roughness: 0.82,
  });
  const edge = new THREE.MeshStandardMaterial({
    color: 0xb5a98e,
    roughness: 0.9,
  });
  const shadow = new THREE.MeshStandardMaterial({
    color: 0x413e36,
    roughness: 0.95,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: 0x263e3c,
    roughness: 0.35,
    metalness: 0.12,
  });
  const phosphor = new THREE.MeshBasicMaterial({ color: 0xbd9270 });
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    material: THREE.Material = cream,
    radius = 0.06,
  ) => {
    const mesh = new THREE.Mesh(
      new RoundedBoxGeometry(w, h, d, 3, radius),
      material,
    );
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  // Broad back shell, deep bezel, convex glass, and a separate pedestal.
  box(3.55, 2.82, 2.15, 0, 2.55, -0.2, cream, 0.19);
  box(3.64, 2.88, 0.4, 0, 2.55, 0.91, cream, 0.16);
  box(2.99, 2.13, 0.14, 0, 2.67, 1.135, shadow, 0.16);
  box(2.77, 1.94, 0.18, 0, 2.67, 1.22, glass, 0.19);
  const screen = new THREE.PlaneGeometry(2.54, 1.71, 24, 18);
  const pos = screen.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / 1.27,
      y = pos.getY(i) / 0.855;
    pos.setZ(i, 0.09 * (1 - x * x) * (1 - y * y));
  }
  screen.computeVertexNormals();
  const tube = new THREE.Mesh(screen, glass);
  tube.position.set(0, 2.67, 1.32);
  group.add(tube);
  box(1.03, 0.35, 0.85, 0, 0.98, -0.05, edge);
  box(2.0, 0.22, 1.37, 0, 0.76, 0.02, cream, 0.1);
  // Desktop base and floppy slot. No logos or borrowed product assets.
  box(4.12, 0.54, 2.72, 0, 0.39, 0.05, cream, 0.09);
  box(1.2, 0.075, 0.06, 0.88, 0.42, 1.44, shadow, 0.01);
  box(0.3, 0.07, 0.06, 1.3, 0.3, 1.45, edge, 0.01);
  box(0.1, 0.09, 0.06, -1.62, 0.4, 1.45, phosphor, 0.01);
  box(0.15, 0.09, 0.09, 1.3, 1.36, 1.15, shadow, 0.02);
  box(0.045, 0.045, 0.02, 1.05, 1.36, 1.21, phosphor, 0.01);
  for (let i = 0; i < 7; i++)
    box(0.025, 0.7, 0.66, 1.784, 2.8, -0.58 + i * 0.12, shadow, 0.008);
  // Discrete keys preserve the familiar stepped keyboard silhouette in ASCII.
  const keyboard = box(4.0, 0.23, 1.5, 0.04, 0.08, 2.63, edge, 0.06);
  keyboard.rotation.x = 0.06;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 13; col++)
      box(
        0.235,
        0.11,
        0.22,
        -1.68 + col * 0.28,
        0.25 - row * 0.018,
        2.15 + row * 0.29,
        cream,
        0.025,
      );
  }
  box(1.72, 0.1, 0.19, -0.08, 0.19, 3.28, cream, 0.025);
  // A quiet prompt within the tube, built from geometry so it participates in breakup.
  const stroke1 = box(0.27, 0.055, 0.025, -0.76, 2.92, 1.42, phosphor, 0.008);
  stroke1.rotation.z = -0.55;
  const stroke2 = box(0.27, 0.055, 0.025, -0.76, 2.79, 1.42, phosphor, 0.008);
  stroke2.rotation.z = 0.55;
  box(0.2, 0.055, 0.025, -0.37, 2.75, 1.44, phosphor, 0.008);
  return group;
}

export function createSampler(columns: number, rows: number, aspect: number) {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setSize(columns, rows, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const target = new THREE.WebGLRenderTarget(columns, rows, {
    type: THREE.UnsignedByteType,
  });
  const scene = new THREE.Scene();
  const model = createComputer();
  scene.add(model);
  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const light = new THREE.DirectionalLight(0xfff2d8, 3.2);
  light.position.set(-3, 7, 5);
  scene.add(light);
  const fill = new THREE.DirectionalLight(0xc3d4d0, 0.6);
  fill.position.set(4, 2, -2);
  scene.add(fill);
  // Keep the complete keyboard and deep casing in view on tall desktop panels.
  const size = Math.max(6.3, 6.8 / aspect);
  const camera = new THREE.OrthographicCamera(
    (-size * aspect) / 2,
    (size * aspect) / 2,
    size / 2,
    -size / 2,
    0.1,
    100,
  );
  camera.position.set(4.5, 5.4, 10.5);
  camera.lookAt(0, 1.85, 0.65);
  const pixels = new Uint8Array(columns * rows * 4);
  const ramp = " .:!|OX%#@";
  return {
    canvas: renderer.domElement,
    sample(width: number, height: number, angle = 0): Glyph[] {
      model.rotation.y = angle;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, columns, rows, pixels);
      const glyphs: Glyph[] = [];
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < columns; col++) {
          const index = ((rows - row - 1) * columns + col) * 4;
          if (pixels[index + 3] < 100) continue;
          const r = pixels[index],
            g = pixels[index + 1],
            b = pixels[index + 2];
          const luminance = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
          const density = Math.max(
            1,
            Math.min(
              ramp.length - 1,
              Math.floor((1 - luminance * 0.86) * ramp.length),
            ),
          );
          glyphs.push({
            x: ((col + 0.5) * width) / columns,
            y: ((row + 0.5) * height) / rows,
            character: ramp[density],
            tone: g > r * 1.09 ? 1 : r > g * 1.21 && r > 100 ? 2 : 0,
            seed: row * columns + col,
          });
        }
      return glyphs;
    },
    dispose() {
      const materials = new Set<THREE.Material>();
      model.traverse((item) => {
        if (item instanceof THREE.Mesh) {
          item.geometry.dispose();
          (Array.isArray(item.material)
            ? item.material
            : [item.material]
          ).forEach((m) => materials.add(m));
        }
      });
      materials.forEach((material) => material.dispose());
      target.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

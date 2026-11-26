import { useEffect, useRef, useState } from 'react';

const BASE_ROTATION = { x: 0.615, y: 0.785, z: 0 };

export default function HeroEmblem3D({ src }) {
  const canvasRef = useRef(null);
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    import('three').then((THREE) => {
      if (disposed) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch {
        setWebglAvailable(false);
        return;
      }

      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 10);
      camera.position.z = 3.1;

      const sideLength = 1.15;
      const halfSide = sideLength / 2;
      const cube = new THREE.Group();
      const depthGeometry = new THREE.BoxGeometry(sideLength, sideLength, sideLength);
      const depthMaterial = new THREE.MeshBasicMaterial({
        colorWrite: false,
        depthWrite: true,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        side: THREE.DoubleSide,
      });
      const depthMesh = new THREE.Mesh(depthGeometry, depthMaterial);
      depthMesh.renderOrder = 0;
      cube.add(depthMesh);

      const edgeRadius = 0.032;
      const edgeGeometry = new THREE.CylinderGeometry(edgeRadius, edgeRadius, sideLength, 8);
      const edgeMaterial = new THREE.MeshBasicMaterial({ color: 0xcedff4 });
      const capGeometry = new THREE.SphereGeometry(edgeRadius, 8, 6);
      const vertices = Array.from({ length: 8 }, (_, index) => new THREE.Vector3(
        index & 1 ? halfSide : -halfSide,
        index & 2 ? halfSide : -halfSide,
        index & 4 ? halfSide : -halfSide,
      ));

      for (let first = 0; first < vertices.length; first += 1) {
        for (let second = first + 1; second < vertices.length; second += 1) {
          if (![1, 2, 4].includes(first ^ second)) continue;

          const start = vertices[first];
          const end = vertices[second];
          const direction = end.clone().sub(start).normalize();
          const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
          edge.position.copy(start).add(end).multiplyScalar(0.5);
          edge.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
          edge.renderOrder = 1;
          cube.add(edge);
        }
      }

      for (const vertex of vertices) {
        const cap = new THREE.Mesh(capGeometry, edgeMaterial);
        cap.position.copy(vertex);
        cap.renderOrder = 1;
        cube.add(cap);
      }

      cube.rotation.set(BASE_ROTATION.x, BASE_ROTATION.y, BASE_ROTATION.z);
      scene.add(cube);

      const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
      const resizeObserver = new ResizeObserver(() => {
        const { width, height } = canvas.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      });
      let animationFrame = 0;
      let elapsed = 0;
      let lastFrameTime = 0;

      function render(time = 0) {
        if (motionPreference.matches) {
          cube.rotation.set(BASE_ROTATION.x, BASE_ROTATION.y, BASE_ROTATION.z);
        } else {
          elapsed += lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.05) : 0;
          lastFrameTime = time;
          cube.rotation.set(
            BASE_ROTATION.x + Math.sin(elapsed * 0.7) * 0.18,
            BASE_ROTATION.y + elapsed * 0.45,
            BASE_ROTATION.z + Math.sin(elapsed * 0.5) * 0.1,
          );
        }

        renderer.render(scene, camera);
        if (!motionPreference.matches) animationFrame = requestAnimationFrame(render);
      }

      function updateMotion() {
        cancelAnimationFrame(animationFrame);
        lastFrameTime = 0;
        render();
      }

      resizeObserver.observe(canvas);
      motionPreference.addEventListener('change', updateMotion);
      render();

      cleanup = () => {
        cancelAnimationFrame(animationFrame);
        resizeObserver.disconnect();
        motionPreference.removeEventListener('change', updateMotion);
        depthGeometry.dispose();
        depthMaterial.dispose();
        edgeGeometry.dispose();
        edgeMaterial.dispose();
        capGeometry.dispose();
        renderer.dispose();
      };
    }).catch(() => {
      if (!disposed) setWebglAvailable(false);
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  if (!webglAvailable) return <img className="hero-header__emblem" src={src} alt="" />;

  return <canvas ref={canvasRef} className="hero-header__emblem" aria-hidden="true" />;
}
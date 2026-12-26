import React, { useRef, useState, useMemo, Suspense, useEffect, Component } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, Html, Float } from "@react-three/drei";
import * as THREE from "three";
import { motion as Motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";

const FACE_IMAGES = [
  "/images/projects/robertobeach.png",
  "/images/projects/omnisync.png",
  "/images/projects/xwola.png",
  "/images/projects/mswipe-paybylink.png",
  "/images/projects/ashokleyland.png",
  "/images/saffola.webp",
];

const FACE_LABELS = [
  "RobertoBeach",
  "OmniSync (Social Autopilot)",
  "Xwola",
  "Mswipe Pay By Link",
  "Ashok Leyland",
  "Saffola Site",
];

const FACE_LINKS = [
  "https://booking.robertobeach.de/home",
  "https://omnisyncapp.com",
  "https://xwola.tech/",
  "https://www.mswipe.com/online-solutions/pay-by-link",
  "https://www.ashokleyland.com/",
  "https://www.saffola.in/",
];

/* Error boundary so WebGL/texture errors never crash the whole page */
class CubeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="h-[360px] flex flex-col items-center justify-center text-center px-6 text-white/50">
          <span className="text-4xl mb-3">🧊</span>
          <p className="text-sm">3D preview unavailable on this browser/device.</p>
          <p className="text-xs text-white/35 mt-1">Scroll down to explore all projects.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

/* 3D Cube with textures & drag-vs-click protection */
const ProjectCube = ({ onFaceClick }) => {
  const meshRef = useRef();
  const pointerDownPos = useRef(null);
  const [hovered, setHovered] = useState(false);

  const textures = useLoader(THREE.TextureLoader, FACE_IMAGES);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "default";
    };
  }, []);

  const materials = useMemo(
    () =>
      textures.map((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.35,
          metalness: 0.12,
          emissive: new THREE.Color("#111"),
          emissiveIntensity: 0.08,
        });
      }),
    [textures]
  );

  useEffect(() => {
    return () => {
      materials.forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame((_, delta) => {
    if (meshRef.current && !hovered) {
      meshRef.current.rotation.y += delta * 0.28;
      meshRef.current.rotation.x += delta * 0.07;
    }
  });

  const handlePointerDown = (e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e) => {
    e.stopPropagation();
    /* Ignore drag releases so orbiting doesn't accidentally spin/open popup */
    if (pointerDownPos.current) {
      const dx = e.clientX - pointerDownPos.current.x;
      const dy = e.clientY - pointerDownPos.current.y;
      if (Math.hypot(dx, dy) > 6) return;
    }
    const mesh = meshRef.current;
    if (!mesh) return;
    gsap.to(mesh.rotation, {
      y: mesh.rotation.y + Math.PI * 2,
      duration: 1.1,
      ease: "power2.inOut",
    });
    if (e.faceIndex !== undefined) {
      const faceIdx = Math.floor(e.faceIndex / 2);
      if (onFaceClick && FACE_LABELS[faceIdx]) onFaceClick(faceIdx);
    }
  };

  return (
    <Float speed={1.4} rotationIntensity={0.28} floatIntensity={0.45}>
      <mesh
        ref={meshRef}
        material={materials}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onPointerOver={() => {
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "default";
        }}
        scale={hovered ? 2.25 : 2.1}
      >
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
    </Float>
  );
};

/* Orbiting particles */
const Particles = () => {
  const ref = useRef();
  const count = 60;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const r = 3 + Math.random() * 2;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.1;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#38bdf8" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
};

const GlowRing = () => {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * 0.15;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2.5, 0, 0]}>
      <torusGeometry args={[3.2, 0.015, 16, 100]} />
      <meshBasicMaterial color="#c084fc" transparent opacity={0.25} />
    </mesh>
  );
};

const GlowRing2 = () => {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z -= delta * 0.12;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 3, 0.5, 0]}>
      <torusGeometry args={[3.6, 0.01, 16, 100]} />
      <meshBasicMaterial color="#38bdf8" transparent opacity={0.15} />
    </mesh>
  );
};

/* Face info card docked inside the showcase container */
const FaceInfo = ({ index, onClose }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 bg-[#0f172a]/95 backdrop-blur-xl rounded-2xl px-5 py-3.5 border border-white/15 shadow-2xl w-[90%] max-w-sm"
    >
      <div className="flex items-center gap-3">
        <img
          src={FACE_IMAGES[index]}
          alt={FACE_LABELS[index]}
          className="w-12 h-12 rounded-lg object-cover bg-white/5 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <h4 className="text-white font-bold text-sm truncate">{FACE_LABELS[index]}</h4>
          <a
            href={FACE_LINKS[index]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 hover:underline text-xs font-medium"
          >
            Visit Live Site ↗
          </a>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close face preview"
          className="text-white/40 hover:text-white text-lg leading-none p-1"
        >
          ✕
        </button>
      </div>
    </Motion.div>
  );
};

const Loader = () => (
  <Html center>
    <div className="flex flex-col items-center gap-3">
      <Motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        className="w-10 h-10 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full"
      />
      <span className="text-white/40 text-sm">Loading 3D...</span>
    </div>
  </Html>
);

const SpinningCube = () => {
  const [clickedFace, setClickedFace] = useState(null);

  return (
    <section className="relative py-20 md:py-28 px-6 overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/5 to-transparent pointer-events-none"
      />

      <div className="relative z-10 text-center mb-8">
        <Motion.div
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block mb-4"
        >
          <span className="text-xs px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/10 text-white/50 font-medium tracking-wider uppercase">
            3D Showcase
          </span>
        </Motion.div>
        <Motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-3xl md:text-5xl font-black mb-3"
        >
          <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
            Explore My Work in 3D
          </span>
        </Motion.h2>
        <Motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="text-white/45 text-sm md:text-base max-w-lg mx-auto"
        >
          Click the cube to spin &bull; Drag to orbit
        </Motion.p>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto">
        <Motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-sm overflow-hidden shadow-[0_0_80px_-20px_rgba(139,92,246,0.15)]"
        >
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

          <CubeErrorBoundary>
            <div className="h-[440px] md:h-[560px]">
              <Canvas camera={{ position: [0, 0, 6], fov: 50 }} dpr={[1, 2]}>
                <ambientLight intensity={0.65} />
                <directionalLight position={[5, 5, 5]} intensity={0.85} />
                <directionalLight position={[-5, -3, -5]} intensity={0.35} color="#c084fc" />
                <pointLight position={[0, 3, 0]} intensity={0.4} color="#38bdf8" />
                <Suspense fallback={<Loader />}>
                  <ProjectCube onFaceClick={(idx) => setClickedFace(idx)} />
                </Suspense>
                <Particles />
                <GlowRing />
                <GlowRing2 />
                <OrbitControls
                  enablePan={false}
                  enableZoom={false}
                  autoRotate={false}
                  dampingFactor={0.05}
                  enableDamping
                />
              </Canvas>
            </div>
          </CubeErrorBoundary>

          <AnimatePresence>
            {clickedFace !== null && (
              <FaceInfo index={clickedFace} onClose={() => setClickedFace(null)} />
            )}
          </AnimatePresence>

          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
        </Motion.div>
      </div>
    </section>
  );
};

export default SpinningCube;

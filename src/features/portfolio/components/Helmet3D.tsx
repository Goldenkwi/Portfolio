"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { AsciiEffect } from "three/addons/effects/AsciiEffect.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

function disposeModel(model: THREE.Object3D) {
  model.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return;
    node.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(node.material) ? node.material : [node.material];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) {
          if (value.source.data instanceof ImageBitmap) value.source.data.close();
          value.dispose();
        }
      }
      material.dispose();
    }
  });
}

export function Helmet3D({ variant = "object" }: { variant?: "object" | "ascii" | "portrait" | "knight" }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"initial" | "loading" | "ready" | "fallback">("initial");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let closed = false;
    let renderer: THREE.WebGLRenderer | undefined;
    let model: THREE.Group | undefined;
    let controls: OrbitControls | undefined;
    let resize: ResizeObserver | undefined;
    let surface: HTMLElement | undefined;
    let decoding = false;
    let frame = 0;
    let loadingTimer: ReturnType<typeof setTimeout>;
    const ascii = variant === "ascii";
    const knight = variant === "knight";
    const mobile = matchMedia("(pointer: coarse)").matches;
    const draco = new DRACOLoader().setDecoderPath("/draco/").setWorkerLimit(1);
    const fail = () => {
      if (closed) return;
      clearTimeout(loadingTimer);
      cancelAnimationFrame(frame);
      surface?.remove();
      setStatus("fallback");
    };
    const loseContext = (event: Event) => {
      event.preventDefault();
      fail();
    };

    const start = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      start.disconnect();
      loadingTimer = setTimeout(() => {
        setStatus(current => current === "initial" ? "loading" : current);
      }, 330);

      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !ascii && !mobile });
        const webgl = renderer;
        webgl.setPixelRatio(ascii ? 1 : Math.min(devicePixelRatio, mobile ? 1.25 : 2));
        webgl.toneMapping = THREE.ACESFilmicToneMapping;
        webgl.toneMappingExposure = ascii ? 1.65 : 1;
        webgl.domElement.addEventListener("webglcontextlost", loseContext);

        const scene = new THREE.Scene();
        if (ascii) scene.background = new THREE.Color(0x000000);
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
        camera.position.set(2.4, .55, 4.35);
        scene.add(new THREE.HemisphereLight(0xffeee2, 0xa15b38, ascii ? 2.8 : 2));
        const key = new THREE.DirectionalLight(0xffe5d6, ascii ? 4 : 3);
        key.position.set(-3, 4, 4);
        const rim = new THREE.DirectionalLight(0xff804c, 3);
        rim.position.set(3, 1, -4);
        scene.add(key, rim);

        const effect = ascii ? new AsciiEffect(webgl, " .:;+=tfLCG08#@", { invert: true, resolution: mobile ? .25 : .29 }) : null;
        surface = effect?.domElement ?? webgl.domElement;
        surface.style.cursor = "";
        surface.className = `helmet-interactive${ascii ? " helmet-characters" : ""}`;
        surface.setAttribute("aria-hidden", "true");
        controls = new OrbitControls(camera, surface);
        if (variant !== "object") surface.style.touchAction = "pan-y";
        controls.enablePan = false;
        controls.enableZoom = variant === "object";
        controls.minDistance = 2.8;
        controls.maxDistance = 9;
        controls.update();

        const render = () => {
          if (!model || closed || webgl.getContext().isContextLost()) return;
          try {
            if (effect) effect.render(scene, camera);
            else webgl.render(scene, camera);
          } catch {
            fail();
          }
        };
        const schedule = () => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(render);
        };
        controls.addEventListener("change", schedule);
        resize = new ResizeObserver(() => {
          const { clientWidth: width, clientHeight: height } = container;
          if (width < 10 || height < 10) return;
          const side = Math.min(width, height);
          camera.aspect = ascii ? 1 : width / height;
          camera.updateProjectionMatrix();
          if (effect) effect.setSize(side, side);
          else webgl.setSize(width, height);
          schedule();
        });
        resize.observe(container);

        decoding = true;
        new GLTFLoader().setDRACOLoader(draco).load(knight ? "/knight.draco.glb" : "/helmet.draco.glb", (gltf) => {
          decoding = false;
          draco.dispose();
          if (closed || webgl.getContext().isContextLost()) {
            disposeModel(gltf.scene);
            return;
          }
          model = gltf.scene;
          if (knight && gltf.animations[0]) {
            const pose = new THREE.AnimationMixer(model);
            pose.clipAction(gltf.animations[0]).play();
            pose.update(.2);
            model.rotation.y = -.45;
          }
          const bounds = new THREE.Box3().setFromObject(model, knight);
          const size = bounds.getSize(new THREE.Vector3());
          const scale = (knight ? 1.95 : 2.55) / Math.max(size.x, size.y, size.z);
          model.scale.setScalar(scale);
          model.position.sub(bounds.getCenter(new THREE.Vector3()).multiplyScalar(scale));
          scene.add(model);
          container.appendChild(surface!);
          clearTimeout(loadingTimer);
          setStatus("ready");
          schedule();
        }, undefined, () => {
          decoding = false;
          draco.dispose();
          fail();
        });
      } catch {
        fail();
      }
    });
    start.observe(container);

    return () => {
      closed = true;
      start.disconnect();
      resize?.disconnect();
      cancelAnimationFrame(frame);
      clearTimeout(loadingTimer);
      controls?.dispose();
      renderer?.domElement.removeEventListener("webglcontextlost", loseContext);
      renderer?.dispose();
      renderer?.forceContextLoss();
      surface?.remove();
      if (model) disposeModel(model);
      // Let an in-flight parse finish before terminating the decoder worker.
      if (!decoding) draco.dispose();
    };
  }, [variant]);

  return (
    <div className="helmet">
      {variant !== "knight" && status !== "ready" && (
        // eslint-disable-next-line @next/next/no-img-element -- Local still displayed even when WebGL is unavailable.
        <img className="helmet-still" src="/helmet-still.webp" alt="Static ASCII illustration of a medieval helmet" />
      )}
      <div className="helmet-surface" ref={containerRef} aria-hidden="true" hidden={status === "fallback"} />
      {status === "ready" && <span className="sr-only">Interactive 3D {variant === "knight" ? "knight" : "medieval helmet"}</span>}
      {status === "loading" && <p className="helmet-status" role="status">LOADING 3D MODEL</p>}
      {status === "fallback" && variant !== "knight" && <p className="helmet-status">3D unavailable · Static preview</p>}
    </div>
  );
}

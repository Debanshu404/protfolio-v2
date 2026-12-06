import React, { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { ExternalLink, ArrowUpRight, Github } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects as allProjects } from "@/data/projects";
import { useLoaderDone } from "@/context/LoaderContext";
import { isExplicitLite } from "@/lib/liteMode";

gsap.registerPlugin(ScrollTrigger);

/* =========================================================================
   NAMED CONSTANTS & 3D CURVED CYLINDER GEOMETRY CONFIGURATION
   Matches media_1794594757842_120353b2.jpg:
   - Exactly 4 flagship projects in the 3D cylinder
   - "VIEW ALL PROJECTS" button to explore the remaining archive at /work
   - Attached 3D project names that move with the cards in 3D space
   - Bold, prominent description at the top
   - 9-tap Gaussian depth-of-field blur on side cards with optical prism fringe
   - Center card features the exact iPhone on acoustic studio foam
   ========================================================================= */
export const CYLINDER_RADIUS = 9.2;
export const CARD_WIDTH = 5.8;
export const CARD_HEIGHT = 3.65;
export const CARD_SEGMENTS_X = 52;
export const ANGLE_STEP = 0.78;
export const CAMERA_Z = 5.3;
export const CAMERA_FOV = 56;

import { CAROUSEL_PROJECTS } from "@/data/showcaseProjects";

/* =========================================================================
   3D FLOATING TITLE TEXTURE GENERATOR
   Creates the exact "DURON" title attached directly to the card
   and moving WITH the card during drag & scroll
   ========================================================================= */
function create3DTitleTexture(project) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 1024, 300);

  ctx.font = "800 84px 'Syne', sans-serif";
  const stem = project.titleStem || project.title;
  const stemWidth = ctx.measureText(stem).width;

  ctx.font = "italic 400 84px 'Cormorant Garamond', Georgia, serif";
  const italic = project.titleItalic || "";
  const italicWidth = ctx.measureText(italic).width;

  const totalWidth = stemWidth + italicWidth;
  const startX = (1024 - totalWidth) / 2;

  ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 84px 'Syne', sans-serif";
  ctx.fillText(stem, startX, 150);

  ctx.font = "italic 400 84px 'Cormorant Garamond', Georgia, serif";
  ctx.fillText(italic, startX + stemWidth + 2, 150);

  ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.font = "bold 20px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
  ctx.textAlign = "center";
  ctx.fillText((project.categoryLabel || "IDENTITY / WEBSITE").toUpperCase(), 512, 205);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

/* =========================================================================
   FRAMED APP SHOWCASE CANVAS (1280x800)
   Displays each uploaded app showcase inside a dark studio container with
   room above for the curved 3D title mesh and zero distortion
   ========================================================================= */
class ProjectShowcaseCanvas {
  constructor(project, index, total, onTextureReady) {
    this.project = project;
    this.index = index;
    this.total = total;
    this.onTextureReady = onTextureReady;
    this.canvas = document.createElement("canvas");
    this.canvas.width = 1280;
    this.canvas.height = 800;
    this.ctx = this.canvas.getContext("2d");
    this.image = null;
    this.isLoaded = false;

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.generateMipmaps = false;

    // Immediate clean studio placeholder so first frame is never blank
    this.draw();

    if (project.image) {
      const img = new Image();
      img.onload = () => {
        this.image = img;
        this.isLoaded = true;
        this.draw();
        if (typeof this.onTextureReady === "function") {
          this.onTextureReady();
        }
      };
      img.src = project.image;
    }
  }

  draw() {
    const ctx = this.ctx;
    const w = 1280;
    const h = 800;

    ctx.clearRect(0, 0, w, h);

    // 1. Sleek Obsidian Studio Card Container
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 60, w * 0.5, h * 0.5, 860);
    bgGrad.addColorStop(0, "#171a26");
    bgGrad.addColorStop(0.6, "#0d0f17");
    bgGrad.addColorStop(1, "#06070b");
    ctx.fillStyle = bgGrad;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 28);
    ctx.fill();

    // Subtle outer container rim highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(2, 2, w - 4, h - 4, 26);
    ctx.stroke();

    // Soft top radial accent behind floating 3D title
    const topGlow = ctx.createRadialGradient(w * 0.5, 48, 10, w * 0.5, 48, 360);
    topGlow.addColorStop(0, "rgba(56, 189, 248, 0.12)");
    topGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, w, 140);

    // 2. Framed App Showcase Container (exact 16:9 aspect ratio, cleanly clearing top 3D title)
    const imgW = 1172;
    const imgH = 659;
    const imgX = (w - imgW) / 2;
    const imgY = 112;
    const imgR = 20;

    // Contact shadow beneath the app showcase panel
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#090b10";
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, imgR);
    ctx.fill();
    ctx.restore();

    // Clipped showcase image (or sleek dark skeleton while loading)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, imgR);
    ctx.clip();

    if (this.image && this.isLoaded) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(this.image, imgX, imgY, imgW, imgH);
    } else {
      ctx.fillStyle = "#10131c";
      ctx.fillRect(imgX, imgY, imgW, imgH);
    }
    ctx.restore();

    // Crisp 1.5px glass bezel around the showcase image
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, imgR);
    ctx.stroke();

    if (this.texture) {
      this.texture.needsUpdate = true;
    }
  }

  dispose() {
    this.texture.dispose();
  }
}

export function CurvedCarousel({ className = "" }) {
  const loaderDone = useLoaderDone();
  const containerRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);

  const [activeProject, setActiveProject] = useState(CAROUSEL_PROJECTS[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );
  const [isDraggingState, setIsDraggingState] = useState(false);
  const [isCrossFading, setIsCrossFading] = useState(false);
  const crossFadeTimerRef = useRef(null);

  // Dynamic references
  const targetIndexRef = useRef(0);
  const currentIndexRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartIndexRef = useRef(0);
  const dragLastXRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const didDragRef = useRef(false);
  const sceneElementsRef = useRef(null);
  const displaysRef = useRef([]);
  const titleTexturesRef = useRef([]);
  const scrollTriggerInstanceRef = useRef(null);

  // Responsive check
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile, { passive: true });
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Smooth scroll sync helper
  const syncScrollToFraction = useCallback((fraction, smooth = false) => {
    const container = containerRef.current;
    const st = scrollTriggerInstanceRef.current;
    if (!container || !st) return;

    const targetY = st.start + fraction * (st.end - st.start);
    if (window.__lenis) {
      window.__lenis.scrollTo(targetY, { duration: smooth ? 0.75 : 0, immediate: !smooth });
    } else {
      window.scrollTo({
        top: targetY,
        behavior: smooth ? "smooth" : "auto",
      });
    }
  }, []);

  // Smooth Navigation: GSAP Tweening to target display
  const navigateToIndex = useCallback((idx, smooth = true) => {
    const clamped = Math.max(0, Math.min(CAROUSEL_PROJECTS.length - 1, idx));
    const total = CAROUSEL_PROJECTS.length;

    if (smooth) {
      gsap.to(targetIndexRef, {
        current: clamped,
        duration: 0.8,
        ease: "power2.out",
        onUpdate: () => {
          syncScrollToFraction(targetIndexRef.current / (total - 1), false);
        },
      });
    } else {
      targetIndexRef.current = clamped;
      syncScrollToFraction(clamped / (total - 1), false);
    }
  }, [syncScrollToFraction]);

  // Main Three.js Curved Cylinder Engine with Attached 3D Moving Name & Depth-Of-Field Blur
  useEffect(() => {
    if (isMobile || !loaderDone || isExplicitLite()) return;

    const canvas = canvasRef.current;
    const sticky = stickyRef.current;
    const container = containerRef.current;
    if (!canvas || !sticky || !container) return;

    const total = CAROUSEL_PROJECTS.length;

    // 1. Scene, Camera, Renderer (sized directly to canvas wrapper to prevent vertical CSS squish)
    const scene = new THREE.Scene();
    const canvasWrap = canvas.parentElement;
    const width = canvasWrap?.clientWidth || sticky.clientWidth;
    const height = canvasWrap?.clientHeight || sticky.clientHeight;

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 100);
    camera.position.set(0, 0, CAMERA_Z);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // 2. High-precision Concave Cylinder Geometry for Cards
    const geom = new THREE.PlaneGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_SEGMENTS_X, 1);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const theta = x / CYLINDER_RADIUS;
      pos.setX(i, CYLINDER_RADIUS * Math.sin(theta));
      pos.setZ(i, CYLINDER_RADIUS * (1 - Math.cos(theta)));
    }
    geom.computeVertexNormals();

    // 3. Curved Title Mesh Geometry (Bends along the exact same cylinder arc)
    const titleGeom = new THREE.PlaneGeometry(CARD_WIDTH, 1.4, CARD_SEGMENTS_X, 1);
    const titlePos = titleGeom.attributes.position;
    for (let i = 0; i < titlePos.count; i++) {
      const x = titlePos.getX(i);
      const theta = x / CYLINDER_RADIUS;
      titlePos.setX(i, CYLINDER_RADIUS * Math.sin(theta));
      titlePos.setZ(i, CYLINDER_RADIUS * (1 - Math.cos(theta)));
    }
    titleGeom.computeVertexNormals();

    // 4. Instantiate Project Showcase Cards with Attached 3D Moving Names
    const cardMeshes = [];
    const displays = [];
    const titleTextures = [];
    let forceRenderOnce = () => {};

    CAROUSEL_PROJECTS.forEach((proj, idx) => {
      const display = new ProjectShowcaseCanvas(proj, idx, total, () => forceRenderOnce());
      displays.push(display);

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTexture: { value: display.texture },
          uDarkness: { value: 0.0 },
          uBlur: { value: 0.0 },
        },
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPos.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform sampler2D uTexture;
          uniform float uDarkness;
          uniform float uBlur;
          varying vec2 vUv;
          varying vec3 vWorldPos;

          void main() {
            vec2 uv = vUv;

            float edgePrism = max(0.0, abs(vWorldPos.x) - 2.6) * 0.0035;
            float distFromCenter = abs(vWorldPos.x);
            float dofBlur = smoothstep(1.6, 5.8, distFromCenter) * 0.0075 + uBlur * 0.012;

            vec4 color = vec4(0.0);

            if (dofBlur > 0.0006) {
              float w0 = 0.2270;
              float w1 = 0.1945;
              float w2 = 0.1216;
              float w3 = 0.0540;

              float r = texture2D(uTexture, uv + vec2(edgePrism, 0.0)).r * w0;
              float g = texture2D(uTexture, uv).g * w0;
              float b = texture2D(uTexture, uv - vec2(edgePrism, 0.0)).b * w0;

              r += (texture2D(uTexture, uv + vec2(1.0 * dofBlur + edgePrism, 0.0)).r + texture2D(uTexture, uv - vec2(1.0 * dofBlur - edgePrism, 0.0)).r) * w1;
              g += (texture2D(uTexture, uv + vec2(1.0 * dofBlur, 0.0)).g + texture2D(uTexture, uv - vec2(1.0 * dofBlur, 0.0)).g) * w1;
              b += (texture2D(uTexture, uv + vec2(1.0 * dofBlur - edgePrism, 0.0)).b + texture2D(uTexture, uv - vec2(1.0 * dofBlur + edgePrism, 0.0)).b) * w1;

              r += (texture2D(uTexture, uv + vec2(2.2 * dofBlur + edgePrism, 0.0)).r + texture2D(uTexture, uv - vec2(2.2 * dofBlur - edgePrism, 0.0)).r) * w2;
              g += (texture2D(uTexture, uv + vec2(2.2 * dofBlur, 0.0)).g + texture2D(uTexture, uv - vec2(2.2 * dofBlur, 0.0)).g) * w2;
              b += (texture2D(uTexture, uv + vec2(2.2 * dofBlur - edgePrism, 0.0)).b + texture2D(uTexture, uv - vec2(2.2 * dofBlur + edgePrism, 0.0)).b) * w2;

              r += (texture2D(uTexture, uv + vec2(3.5 * dofBlur + edgePrism, 0.0)).r + texture2D(uTexture, uv - vec2(3.5 * dofBlur - edgePrism, 0.0)).r) * w3;
              g += (texture2D(uTexture, uv + vec2(3.5 * dofBlur, 0.0)).g + texture2D(uTexture, uv - vec2(3.5 * dofBlur, 0.0)).g) * w3;
              b += (texture2D(uTexture, uv + vec2(3.5 * dofBlur - edgePrism, 0.0)).b + texture2D(uTexture, uv - vec2(3.5 * dofBlur + edgePrism, 0.0)).b) * w3;

              color = vec4(r, g, b, 1.0);
            } else {
              float r = texture2D(uTexture, uv + vec2(edgePrism, 0.0)).r;
              float g = texture2D(uTexture, uv).g;
              float b = texture2D(uTexture, uv - vec2(edgePrism, 0.0)).b;
              color = vec4(r, g, b, 1.0);
            }

            float depthLight = clamp(1.0 - uDarkness * 0.44, 0.42, 1.0);
            color.rgb *= depthLight;

            gl_FragColor = color;
          }
        `,
        side: THREE.DoubleSide,
      });

      const cardMesh = new THREE.Mesh(geom, mat);
      cardMesh.userData = { index: idx, project: proj };

      // 3D FLOATING TITLE MESH: Physically attached to the card so it moves WITH the card!
      const titleTex = create3DTitleTexture(proj);
      titleTextures.push(titleTex);

      const titleMat = new THREE.MeshBasicMaterial({
        map: titleTex,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const titleMesh = new THREE.Mesh(titleGeom, titleMat);
      titleMesh.position.set(0, CARD_HEIGHT / 2 - 0.14, 0.06);
      cardMesh.add(titleMesh);

      scene.add(cardMesh);
      cardMeshes.push(cardMesh);
    });

    displaysRef.current = displays;
    titleTexturesRef.current = titleTextures;
    sceneElementsRef.current = {
      scene,
      camera,
      renderer,
      geom,
      titleGeom,
      cardMeshes,
    };

    // 5. GSAP ScrollTrigger Integration for 4 Projects (disabled under reduced motion)
    let wakeRenderer = () => {};
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      if (reduce) return;
      const st = ScrollTrigger.create({
        id: "curvedCarouselTrigger",
        trigger: container,
        start: "top top",
        end: `+=${total * 95}%`,
        pin: sticky,
        scrub: 0.35,
        anticipatePin: 1,
        onUpdate: (self) => {
          if (isDraggingRef.current) return;
          targetIndexRef.current = self.progress * (total - 1);
          wakeRenderer();
        },
      });

      scrollTriggerInstanceRef.current = st;
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }, container);

    // 6. Silky Smooth Render Loop (dt-independent easing, pauses when offscreen/hidden/settled)
    let animationFrameId = null;
    let lastRenderIndex = 0;
    let isIntersecting = false;
    let isRunning = false;
    let settleFrames = 0;
    let lastFrameTime = performance.now();

    const render = (now) => {
      if (!isIntersecting || document.hidden) {
        isRunning = false;
        animationFrameId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, ((now || performance.now()) - lastFrameTime) / 1000));
      lastFrameTime = now || performance.now();
      const alpha = 1 - Math.exp(-dt * 9);

      const target = targetIndexRef.current;
      const current = currentIndexRef.current;
      const diff = target - current;
      const next = current + diff * alpha;
      currentIndexRef.current = next;

      const velocity = Math.abs(diff);

      cardMeshes.forEach((mesh, idx) => {
        const itemDiff = idx - next;
        const angle = itemDiff * ANGLE_STEP;

        if (Math.abs(itemDiff) > 2.6) {
          mesh.visible = false;
          return;
        }

        mesh.visible = true;
        mesh.position.x = CYLINDER_RADIUS * Math.sin(angle);
        mesh.position.z = CYLINDER_RADIUS * (1 - Math.cos(angle));
        mesh.rotation.y = -angle;

        mesh.material.uniforms.uDarkness.value = Math.min(1.0, Math.abs(itemDiff) * 0.65);
        mesh.material.uniforms.uBlur.value = Math.min(1.2, velocity * 2.5);

        if (mesh.children && mesh.children[0]) {
          const titleMesh = mesh.children[0];
          titleMesh.material.opacity = Math.max(0.15, 1.0 - Math.abs(itemDiff) * 0.45);
        }
      });

      const nearestIdx = Math.max(0, Math.min(total - 1, Math.round(next)));
      if (nearestIdx !== lastRenderIndex) {
        lastRenderIndex = nearestIdx;
        setIsCrossFading(true);
        if (crossFadeTimerRef.current) clearTimeout(crossFadeTimerRef.current);
        crossFadeTimerRef.current = setTimeout(() => {
          setActiveIndex(nearestIdx);
          setActiveProject(CAROUSEL_PROJECTS[nearestIdx]);
          setIsCrossFading(false);
        }, 120);
      }

      renderer.render(scene, camera);

      if (velocity < 0.0002 && !isDraggingRef.current) {
        settleFrames++;
        if (settleFrames > 4) {
          isRunning = false;
          animationFrameId = null;
          return;
        }
      } else {
        settleFrames = 0;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    wakeRenderer = () => {
      settleFrames = 0;
      if (!isRunning && isIntersecting && !document.hidden) {
        isRunning = true;
        lastFrameTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    forceRenderOnce = () => {
      if (isIntersecting && !document.hidden) {
        wakeRenderer();
      } else {
        renderer.render(scene, camera);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        isRunning = false;
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      } else if (isIntersecting) {
        wakeRenderer();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const io = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0].isIntersecting;
        if (isIntersecting) {
          wakeRenderer();
        } else {
          isRunning = false;
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
          }
        }
      },
      { rootMargin: "150px 0px" }
    );
    io.observe(container);

    // Initial render
    wakeRenderer();

    // 7. Window Resize Handler
    const handleResize = () => {
      const wrap = canvasRef.current?.parentElement;
      if (!wrap || !renderer || !camera) return;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    // 8. Cleanup
    return () => {
      if (crossFadeTimerRef.current) clearTimeout(crossFadeTimerRef.current);
      document.removeEventListener("visibilitychange", handleVisibility);
      io.disconnect();
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener("resize", handleResize);
      ctx.revert();
      geom.dispose();
      titleGeom.dispose();
      cardMeshes.forEach((m) => {
        m.material.dispose();
        if (m.children && m.children[0]) {
          m.children[0].material.dispose();
        }
      });
      displays.forEach((d) => d.dispose());
      titleTextures.forEach((t) => t.dispose());
      renderer.dispose();
      sceneElementsRef.current = null;
    };
  }, [isMobile, loaderDone, syncScrollToFraction]);

  // Pointer Handlers: Drag, Momentum & Click
  const handlePointerDown = (e) => {
    if (isMobile) return;
    isDraggingRef.current = true;
    setIsDraggingState(true);
    didDragRef.current = false;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    dragStartIndexRef.current = targetIndexRef.current;
    dragVelocityRef.current = 0;

    if (canvasRef.current) {
      canvasRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;

    const deltaX = e.clientX - dragStartXRef.current;
    if (Math.abs(deltaX) > 6) {
      didDragRef.current = true;
    }

    const pixelsPerCard = window.innerWidth * 0.45;
    const total = CAROUSEL_PROJECTS.length;
    const newTarget = dragStartIndexRef.current - deltaX / pixelsPerCard;
    const clampedTarget = Math.max(0, Math.min(total - 1, newTarget));

    targetIndexRef.current = clampedTarget;

    dragVelocityRef.current = (dragLastXRef.current - e.clientX) / 16.0;
    dragLastXRef.current = e.clientX;

    syncScrollToFraction(clampedTarget / (total - 1), false);
  };

  const handlePointerUp = (e) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingState(false);

    if (canvasRef.current && canvasRef.current.hasPointerCapture(e.pointerId)) {
      canvasRef.current.releasePointerCapture(e.pointerId);
    }

    const total = CAROUSEL_PROJECTS.length;

    // Click Detection
    if (!didDragRef.current && sceneElementsRef.current) {
      const { camera, cardMeshes } = sceneElementsRef.current;
      const rect = canvasRef.current.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(cardMeshes);

      if (intersects.length > 0) {
        const clickedMesh = intersects[0].object;
        const clickedIdx = clickedMesh.userData.index ?? clickedMesh.parent?.userData.index;
        const clickedProject = clickedMesh.userData.project ?? clickedMesh.parent?.userData.project;

        if (clickedIdx === activeIndex) {
          const targetUrl = clickedProject?.liveUrl || clickedProject?.githubUrl;
          if (targetUrl) {
            window.open(targetUrl, "_blank", "noopener,noreferrer");
          }
        } else if (clickedIdx !== undefined) {
          navigateToIndex(clickedIdx, true);
        }
        return;
      }
    }

    const momentumOffset = dragVelocityRef.current * 0.35;
    const projectedTarget = targetIndexRef.current + momentumOffset;
    const snapped = Math.max(0, Math.min(total - 1, Math.round(projectedTarget)));

    navigateToIndex(snapped, true);
  };

  return (
    <section
      ref={containerRef}
      id="showcase-carousel"
      className={`relative w-full bg-transparent overflow-hidden ${className}`}
      aria-label="3D Curved Cylinder Showcase"
    >
      {/* Pure black 3D theater stage that dissolves with an S-curve fade well before Contact */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #000000 0%, #000000 62%, rgba(0, 0, 0, 0.72) 74%, rgba(0, 0, 0, 0.25) 84%, rgba(0, 0, 0, 0.05) 91%, transparent 96%)",
        }}
        aria-hidden="true"
      />
      {/* Zero-blur soft radial glow atmosphere in background */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[520px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(closest-side, rgba(56, 189, 248, 0.06), transparent)" }}
      />

      {/* Crisp black side vignette overlays carrying the same bottom dissolve into Contact */}
      <div
        className="absolute inset-y-0 left-0 w-24 sm:w-40 bg-gradient-to-r from-black via-black/80 to-transparent pointer-events-none z-20"
        style={{
          WebkitMaskImage:
            "linear-gradient(180deg, #000 0%, #000 62%, rgba(0,0,0,0.6) 76%, rgba(0,0,0,0.15) 88%, transparent 96%)",
          maskImage:
            "linear-gradient(180deg, #000 0%, #000 62%, rgba(0,0,0,0.6) 76%, rgba(0,0,0,0.15) 88%, transparent 96%)",
        }}
      />
      <div
        className="absolute inset-y-0 right-0 w-24 sm:w-40 bg-gradient-to-l from-black via-black/80 to-transparent pointer-events-none z-20"
        style={{
          WebkitMaskImage:
            "linear-gradient(180deg, #000 0%, #000 62%, rgba(0,0,0,0.6) 76%, rgba(0,0,0,0.15) 88%, transparent 96%)",
          maskImage:
            "linear-gradient(180deg, #000 0%, #000 62%, rgba(0,0,0,0.6) 76%, rgba(0,0,0,0.15) 88%, transparent 96%)",
        }}
      />

      {/* Sticky 3D Viewport Window */}
      <div
        ref={stickyRef}
        className="h-screen w-full sticky top-0 flex flex-col justify-between items-center pt-5 sm:pt-7 pb-16 sm:pb-20 px-4 sm:px-8 overflow-hidden select-none bg-transparent"
      >
        {/* TOP: Bold, prominent project description clearly visible at the top */}
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center z-30 pt-3 sm:pt-5 px-4 select-none">
          {/* Subtle Category Pill & Counter Indicator */}
          <div className="flex items-center gap-2 mb-2">
            <span className="font-mono text-xs sm:text-sm font-semibold tracking-wider text-[#38BDF8] uppercase">
              {activeProject.categoryLabel}
            </span>
            <span className="text-zinc-600">•</span>
            <span className="font-mono text-xs text-zinc-400 uppercase tracking-widest">
              0{activeIndex + 1} / 0{CAROUSEL_PROJECTS.length}
            </span>
          </div>

          {/* Bold, Big Project Description Headline */}
          <h2
            className={`font-display text-xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight text-center max-w-3xl leading-snug transition-all duration-300 drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)] ${
              isCrossFading ? "opacity-25 -translate-y-1" : "opacity-100 translate-y-0"
            }`}
          >
            {activeProject.headline || activeProject.tagline || activeProject.description}
          </h2>

          {/* Subtitle description */}
          <p
            className={`font-sans text-xs sm:text-sm font-medium text-zinc-300 mt-2 max-w-xl text-center leading-relaxed transition-all duration-300 ${
              isCrossFading ? "opacity-20" : "opacity-100"
            }`}
          >
            {activeProject.tagline}
          </p>
        </div>

        {/* CENTER: 3D Curved Cylinder Stage with Name Physically Moving WITH the Cards */}
        {!isMobile ? (
          <div className="relative w-full flex-1 min-h-0 flex items-center justify-center my-1 z-20">
            {/* The 3D Canvas */}
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`w-full h-full block touch-none transition-cursor duration-150 ${
                isDraggingState ? "cursor-grabbing" : "cursor-grab"
              }`}
              aria-label="Interactive 3D Curved Cylinder"
            />
          </div>
        ) : (
          /* MOBILE TOUCH FALLBACK: Responsive Touch Snap Carousel */
          <div className="w-full my-auto flex gap-4 overflow-x-auto snap-x snap-mandatory py-6 px-4 scrollbar-none">
            {CAROUSEL_PROJECTS.map((project) => (
              <div
                key={project.id}
                onClick={() => {
                  const targetUrl = project.liveUrl || project.githubUrl;
                  if (targetUrl) {
                    window.open(targetUrl, "_blank", "noopener,noreferrer");
                  }
                }}
                className="snap-center shrink-0 w-[84vw] max-w-[360px] aspect-[16/10] rounded-2xl border border-[rgba(76,82,101,0.35)] bg-[#101116] overflow-hidden relative shadow-2xl active:scale-98 transition-transform cursor-pointer"
              >
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#181820] flex items-center justify-center">
                    <span className="font-display font-bold text-white/50">
                      {project.title}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-mono text-white">
                  <span className="truncate max-w-[200px] font-semibold">
                    {project.title}
                  </span>
                  <span className="text-[#38BDF8] flex items-center gap-1 font-bold">
                    VIEW
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* BOTTOM: Minimalist Counter (01/04) + "CLICK TO SEE ALL PROJECTS" Button */}
        <div className="w-full max-w-4xl mx-auto flex items-center justify-between z-30 pb-3 px-4 sm:px-8">
          {/* Active Counter: 01 / 04 */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs sm:text-sm font-semibold text-white/60 tracking-widest">
              0{activeIndex + 1} / 0{CAROUSEL_PROJECTS.length}
            </span>
          </div>

          {/* Action Buttons: Live Site (or GitHub Repo for non-hosted projects) + View All Projects */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {activeProject.liveUrl ? (
              <button
                type="button"
                onClick={() => window.open(activeProject.liveUrl, "_blank", "noopener,noreferrer")}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-mono text-xs font-medium tracking-wider transition-all cursor-pointer"
                aria-label={`Open live site for ${activeProject.title}`}
              >
                <span>LIVE SITE</span>
                <ExternalLink className="w-3 h-3 text-[#38BDF8]" />
              </button>
            ) : (
              activeProject.githubUrl && (
                <button
                  type="button"
                  onClick={() => window.open(activeProject.githubUrl, "_blank", "noopener,noreferrer")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-mono text-xs font-medium tracking-wider transition-all cursor-pointer"
                  aria-label={`Open GitHub repository for ${activeProject.title}`}
                >
                  <Github className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>GITHUB REPO</span>
                </button>
              )
            )}

            {/* "CLICK TO SEE PROJECT VIEW" button to explore all remaining projects in /work */}
            <Link
              to="/work"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-1.5 rounded-full bg-[#38BDF8] hover:bg-[#38BDF8]/90 text-[#050508] font-mono text-xs font-bold tracking-wider transition-all shadow-[0_0_16px_rgba(56,189,248,0.35)] hover:shadow-[0_0_24px_rgba(56,189,248,0.6)] cursor-pointer group"
              aria-label="View all project directory"
            >
              <span>VIEW ALL PROJECTS</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CurvedCarousel;

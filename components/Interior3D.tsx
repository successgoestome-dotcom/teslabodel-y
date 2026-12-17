"use client";

import { useGSAP } from "@gsap/react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  CanvasTexture,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Plane,
  PMREMGenerator,
  Shape,
  SRGBColorSpace,
  Vector3,
  type AmbientLight,
  type DirectionalLight,
  type Fog,
  type Group,
  type MeshBasicMaterial,
  type MeshPhysicalMaterial,
  type MeshStandardMaterial,
  type Points,
  type PointsMaterial,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BAR_H, HOTSPOTS } from "@/data/interior";
import { InteriorStepper } from "./InteriorStepper";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Model Y салон — 3D хувилбар (three.js + GSAP ScrollTrigger).
 * Машиныг эхлээд гаднаас (хажуу, урд) харуулж — дугуй нь хурдтайгаа тааруулж өнхөрнө — дараа нь
 * салхины шилээр дотогш орж жолоочийн суудлаас 3 онцлогийг үзүүлнэ.
 *
 * GSAP timeline нь DOM биш энгийн JS объект (`S`)-ийн утгуудыг scroll-оор өөрчилнө (scrub);
 * three.js-ийн useFrame түүнийг кадр бүрт уншиж камер, дэлгэц, агаар, тэнгэрт хэрэглэнэ.
 * Салон, зам, модод бүгд кодоор бүтээгдсэн — гадны 3D файл байхгүй.
 */

type State = {
  cx: number; cy: number; cz: number; // камерын байрлал
  tx: number; ty: number; tz: number; // харах цэг
  hot: number; m0: number; m1: number; m2: number; m3: number; // тусдаа самбарууд гарч ирэх, дэлгэц рүү нийлэх
  screen: number; air: number; sky: number; sun: number;
  ext: number; // гадна талын шил (greenhouse) харагдах эсэх: 1 = гаднаас, 0 = дотроос
};

/** Машин хөдөлж буй хурд (м/с) — зам, мод, дугуй, дэлгэцийн хурд бүгд үүнийг ашиглана */
type Drive = { speed: number };

const VIEW = {
  side: { cx: -4.6, cy: 0.75, cz: -0.35, tx: 0, ty: 0.45, tz: -0.35 },
  front: { cx: -1.6, cy: 0.95, cz: -6.4, tx: 0, ty: 0.55, tz: -1.2 },
  intro: { cx: -0.38, cy: 1.2, cz: -0.12, tx: -0.05, ty: 0.98, tz: -2.6 },
  screen: { cx: -0.12, cy: 1.06, cz: -0.62, tx: 0.02, ty: 0.99, tz: -0.98 },
  vent: { cx: -0.12, cy: 1.08, cz: -0.4, tx: 0, ty: 0.82, tz: -1.2 },
  roof: { cx: -0.3, cy: 1.1, cz: -0.15, tx: -0.15, ty: 2.6, tz: -1.2 },
};
/** Гаднаас харах хэсгийн үргэлжлэх хугацаа (timeline-ийн нэгжээр); дараа нь 3 алхам эхэлнэ */
const EXT = 4.6;
const STEP_AT = [EXT, EXT + 5.2, EXT + 8.6];

// Дугуй
const WHEEL_R = 0.36;
const WHEELS: [number, number][] = [
  [-0.86, -1.75],
  [0.86, -1.75],
  [-0.86, 1.15],
  [0.86, 1.15],
];

const OVERCAST = new Color("#6b7686");
const DAY = new Color("#8db4ee");
const AIR = "#bfe0ff";
const TRIM = "#1d1f24";
const SEAT = "#2b2d33";

/** 0–1 хооронд давтагдах pseudo-random (модод hydration бүрт ижил байрлалтай байна) */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Төв дэлгэцийн UI — бодит цагт дахин зурагдана (секундэд ~12 удаа):
 *  зүүн: хурд, араа (P R N D), батерей, явах зай, эгнээн дээрх машины дүрслэл (зураас нь урсана)
 *  баруун: навигацийн карт + газрын зураг
 *  доод мөр: агаар, хөгжим (явц нь урагшилна)
 */
const SW = 1024;
const SH = 624;
function drawScreen(g: CanvasRenderingContext2D, t: number, kmh: number, lane: number) {
  const font = (w: number, px: number) => `${w} ${px}px system-ui, -apple-system, sans-serif`;
  // Зүүн хэсэг (машины дүрслэл)
  g.fillStyle = "#e9ebee";
  g.fillRect(0, 0, 380, 540);
  g.fillStyle = "#171a20";
  g.font = font(600, 22);
  ["P", "R", "N", "D"].forEach((c, i) => {
    g.fillStyle = c === "D" ? "#171a20" : "rgba(23,26,32,0.3)";
    g.fillText(c, 28 + i * 28, 46);
  });
  // Батерей
  g.strokeStyle = "#171a20";
  g.lineWidth = 3;
  g.strokeRect(258, 28, 44, 22);
  g.fillStyle = "#3aa76d";
  g.fillRect(261, 31, 31, 16);
  g.fillStyle = "#171a20";
  g.fillRect(302, 34, 4, 10);
  g.font = font(600, 20);
  g.fillText("82%", 312, 47);
  // Хурд
  g.textAlign = "center";
  g.font = font(600, 110);
  g.fillText(String(Math.round(kmh)), 190, 170);
  g.font = font(500, 24);
  g.fillStyle = "rgba(23,26,32,0.55)";
  g.fillText("км/ц", 190, 204);
  g.font = font(500, 20);
  g.fillText("412 км үлдсэн", 190, 236);
  g.textAlign = "left";
  // Эгнээ ба машин (дээрээс харсан)
  g.strokeStyle = "rgba(23,26,32,0.18)";
  g.lineWidth = 6;
  for (const x of [90, 290]) (g.beginPath(), g.moveTo(x, 270), g.lineTo(x, 540), g.stroke());
  g.strokeStyle = "rgba(23,26,32,0.35)";
  g.setLineDash([26, 22]);
  g.lineDashOffset = -lane;
  g.beginPath();
  g.moveTo(190, 270);
  g.lineTo(190, 540);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = "#3e6ae1";
  g.beginPath();
  g.roundRect(235, 400, 40, 80, 14);
  g.fill();
  g.fillStyle = "rgba(255,255,255,0.65)";
  g.fillRect(241, 418, 28, 14);

  // Баруун хэсэг (газрын зураг)
  g.fillStyle = "#1f2a44";
  g.fillRect(380, 0, SW - 380, 540);
  g.strokeStyle = "rgba(255,255,255,0.07)";
  g.lineWidth = 5;
  for (const x of [520, 700, 880]) (g.beginPath(), g.moveTo(x, 0), g.lineTo(x, 540), g.stroke());
  for (const y of [150, 330]) (g.beginPath(), g.moveTo(380, y), g.lineTo(SW, y), g.stroke());
  g.strokeStyle = "#6f8fd8";
  g.lineWidth = 16;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(560, 540);
  g.bezierCurveTo(640, 420, 610, 330, 720, 250);
  g.bezierCurveTo(800, 190, 900, 170, 1010, 80);
  g.stroke();
  g.fillStyle = "#3e6ae1";
  g.strokeStyle = "#fff";
  g.lineWidth = 7;
  g.beginPath();
  g.arc(720, 250, 18, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  // Навигацийн карт
  g.fillStyle = "rgba(10,12,18,0.85)";
  g.beginPath();
  g.roundRect(404, 24, 330, 92, 14);
  g.fill();
  g.fillStyle = "#fff";
  g.font = font(600, 40);
  g.fillText("↱", 424, 84);
  g.font = font(600, 28);
  g.fillText("300 м", 476, 66);
  g.font = font(500, 20);
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.fillText("дараа баруун тийш", 476, 96);

  // Доод мөр: агаар + хөгжим
  g.fillStyle = "#11151f";
  g.fillRect(0, 540, SW, 84);
  g.fillStyle = "#fff";
  g.font = font(500, 26);
  g.fillText("❄ Агаар 21°", 28, 592);
  g.fillText("♪ Хөгжим", 300, 592);
  const p = (t * 0.03) % 1;
  g.fillStyle = "rgba(255,255,255,0.25)";
  g.fillRect(440, 580, 340, 6);
  g.fillStyle = "#3e6ae1";
  g.fillRect(440, 580, 340 * p, 6);
  g.fillStyle = "rgba(255,255,255,0.7)";
  g.fillText("−3°  ●  +3°", 830, 592);
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.45;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Гадаа: зам, замын зураас, нарсан ой. Машин явж байгаа мэт урсана. */
function Outside({ reduce, drive }: { reduce: boolean; drive: RefObject<Drive> }) {
  const dashes = useRef<Group>(null);
  const trees = useRef<Group>(null);
  const TREES = useMemo(
    () =>
      Array.from({ length: 80 }, (_, i) => {
        const left = i % 2 === 0;
        const x = left ? -6.2 - rand(i) * 12 : 3.2 + rand(i + 99) * 12;
        return { x, z: -2 - rand(i + 7) * 128, s: 0.8 + rand(i + 3) * 0.9 };
      }),
    [],
  );

  useFrame((_, dt) => {
    if (reduce) return;
    const d = drive.current.speed * dt;
    dashes.current?.children.forEach((m) => {
      m.position.z += d;
      if (m.position.z > 6) m.position.z -= 160;
    });
    trees.current?.children.forEach((m) => {
      m.position.z += d;
      if (m.position.z > 6) m.position.z -= 130;
    });
  });

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.33, -60]}>
        <planeGeometry args={[400, 200]} />
        <meshStandardMaterial color="#3b4a40" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.7, -0.32, -60]}>
        <planeGeometry args={[7, 200]} />
        <meshStandardMaterial color="#2c2e33" roughness={0.95} />
      </mesh>
      {[-5.1, 1.7].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.31, -60]}>
          <planeGeometry args={[0.12, 200]} />
          <meshBasicMaterial color="#cfd2d6" />
        </mesh>
      ))}
      <group ref={dashes}>
        {Array.from({ length: 32 }, (_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-1.7, -0.31, 4 - i * 5]}>
            <planeGeometry args={[0.13, 2]} />
            <meshBasicMaterial color="#e8e9eb" />
          </mesh>
        ))}
      </group>
      <group ref={trees}>
        {TREES.map((t, i) => (
          <group key={i} position={[t.x, -0.33, t.z]} scale={t.s}>
            <mesh position={[0, 0.6, 0]}>
              <cylinderGeometry args={[0.12, 0.16, 1.2, 8]} />
              <meshStandardMaterial color="#3a2f28" />
            </mesh>
            <mesh position={[0, 2.4, 0]}>
              <coneGeometry args={[1.1, 2.8, 10]} />
              <meshStandardMaterial color="#2f4a3a" roughness={0.9} />
            </mesh>
            <mesh position={[0, 3.6, 0]}>
              <coneGeometry args={[0.75, 2, 10]} />
              <meshStandardMaterial color="#35523f" roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

/** Нуугдмал салхивчны ангархайгаас зорчигчид руу урсах агаар */
function Airflow({ s }: { s: RefObject<State> }) {
  const N = 500;
  const points = useRef<Points>(null);
  const mat = useRef<PointsMaterial>(null);
  const { pos, life } = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const life = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      life[i] = rand(i) * 1.4;
      pos[i * 3] = -0.82 + rand(i + 1) * 1.64;
      pos[i * 3 + 1] = 0.835 - life[i] * 0.06;
      pos[i * 3 + 2] = -0.95 + life[i] * 0.55;
    }
    return { pos, life };
  }, []);

  useFrame((_, dt) => {
    const a = s.current?.air ?? 0;
    if (mat.current) mat.current.opacity = 0.75 * a;
    if (a < 0.01 || !points.current) return;
    for (let i = 0; i < N; i++) {
      life[i] += dt;
      if (life[i] > 1.4) {
        life[i] = 0;
        pos[i * 3] = -0.82 + Math.random() * 1.64;
        pos[i * 3 + 1] = 0.835;
        pos[i * 3 + 2] = -0.95;
      }
      pos[i * 3 + 1] -= 0.06 * dt;
      pos[i * 3 + 2] += 0.55 * dt;
    }
    (points.current.geometry.attributes.position as BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={mat}
        color={AIR}
        size={0.012}
        transparent
        opacity={0}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

/**
 * Машины их бие (хажуугийн профайлыг шахаж бүтээсэн) + шилэн дээд хэсэг + гэрэл + дугуй.
 * Профайлын x = -Z (урд = +x), y = өндөр. Салон доторх хэсгүүд энэ биеийн дотор багтана.
 */
function Body({ s, drive, reduce }: { s: RefObject<State>; drive: RefObject<Drive>; reduce: boolean }) {
  const wheels = useRef<(Group | null)[]>([]);
  const glass = useRef<MeshPhysicalMaterial>(null);
  const paint = useRef<MeshPhysicalMaterial>(null);
  const greenhouse = useRef<Group>(null);
  const inside = useRef(false);
  // Дотроос харахад доод их биеийн салон хэсгийг хайчилж (z > -1.58), зөвхөн капотыг үлдээнэ —
  // эс бөгөөс цул их бие салоны консол, суудлыг дээрээс нь далдална.
  const hoodOnly = useMemo(() => [new Plane(new Vector3(0, 0, -1), -1.58)], []);
  const { gl } = useThree();
  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  const { lower, upper } = useMemo(() => {
    const extrude = (shape: Shape, width: number, bevel: number) => {
      const g = new ExtrudeGeometry(shape, {
        depth: width,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel * 0.75,
        bevelSegments: 5,
        curveSegments: 32,
      });
      g.translate(0, 0, -width / 2);
      g.rotateY(Math.PI / 2); // профайлын x → -Z, шахалт → X
      g.computeVertexNormals();
      return g;
    };
    // Доод их бие: урд бампер → капот → бүсэлхийн шугам → арын хаалга → ёроол (дугуйн нуман хонхортой)
    const a = 0.348; // нуман хонхорын эхлэл/төгсгөлийн өнцөг (ёроол y = -0.12)
    const lowerShape = new Shape();
    lowerShape.moveTo(2.7, -0.12);
    lowerShape.quadraticCurveTo(2.86, 0.02, 2.82, 0.25);
    lowerShape.quadraticCurveTo(2.78, 0.5, 2.55, 0.58);
    lowerShape.quadraticCurveTo(2.0, 0.75, 1.6, 0.86);
    lowerShape.lineTo(-1.75, 0.9);
    lowerShape.quadraticCurveTo(-2.02, 0.85, -2.04, 0.55);
    lowerShape.lineTo(-2.04, 0.12);
    lowerShape.quadraticCurveTo(-2.03, -0.1, -1.92, -0.12);
    lowerShape.lineTo(-1.15 - 0.44 * Math.cos(a), -0.12);
    lowerShape.absarc(-1.15, 0.03, 0.44, Math.PI + a, -a, true);
    lowerShape.lineTo(1.75 - 0.44 * Math.cos(a), -0.12);
    lowerShape.absarc(1.75, 0.03, 0.44, Math.PI + a, -a, true);
    lowerShape.lineTo(2.7, -0.12);
    // Дээд шилэн хэсэг: салхины шил → дээвэр → арын шил
    const upperShape = new Shape();
    upperShape.moveTo(1.6, 0.86);
    upperShape.lineTo(0.95, 1.42);
    upperShape.quadraticCurveTo(-0.2, 1.52, -1.2, 1.4);
    upperShape.quadraticCurveTo(-1.6, 1.25, -1.75, 0.9);
    upperShape.lineTo(1.6, 0.86);
    return { lower: extrude(lowerShape, 1.78, 0.08), upper: extrude(upperShape, 1.76, 0.05) };
  }, []);
  useEffect(() => () => (lower.dispose(), upper.dispose()), [lower, upper]);

  useFrame((_, dt) => {
    const v = s.current;
    if (!v) return;
    // Дотроос харахад шилэн дээд хэсгийг нууна (салоны өөрийн шил, дээвэр харагдана)
    if (greenhouse.current) greenhouse.current.visible = v.ext > 0.02;
    if (glass.current) glass.current.opacity = 0.62 * v.ext;
    const isInside = v.ext < 0.5;
    if (paint.current && isInside !== inside.current) {
      inside.current = isInside;
      paint.current.clippingPlanes = isInside ? hoodOnly : [];
      paint.current.needsUpdate = true;
    }
    // Өнхрөх: машин -Z чиглэлд v хурдтай явахад тэнхлэгийн эргэлт ω = -v / r
    if (!reduce) for (const w of wheels.current) if (w) w.rotation.x -= (drive.current.speed / WHEEL_R) * dt;
  });

  return (
    <>
      <mesh geometry={lower}>
        <meshPhysicalMaterial
          ref={paint}
          color="#eceef0"
          metalness={0.35}
          roughness={0.28}
          clearcoat={1}
          clearcoatRoughness={0.08}
          side={DoubleSide}
        />
      </mesh>
      <group ref={greenhouse}>
        <mesh geometry={upper}>
          <meshPhysicalMaterial
            ref={glass}
            color="#1a2230"
            metalness={0.2}
            roughness={0.05}
            transparent
            opacity={0.62}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Урд гэрлийн зурвас + арын гэрэл */}
      <mesh position={[0, 0.5, -2.83]}>
        <boxGeometry args={[1.5, 0.018, 0.02]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.68, 0.47, -2.8]}>
          <boxGeometry args={[0.32, 0.05, 0.03]} />
          <meshBasicMaterial color="#f4f7ff" toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0.5, 2.11]}>
        <boxGeometry args={[1.62, 0.04, 0.02]} />
        <meshBasicMaterial color="#e02a2a" toneMapped={false} />
      </mesh>

      {/* Дугуй (резин + обуд + хигээс — эргэлт нь харагдана) */}
      {WHEELS.map(([x, z], i) => (
        <group
          key={i}
          ref={(g) => {
            wheels.current[i] = g;
          }}
          position={[x, -0.33 + WHEEL_R, z]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.24, 40]} />
            <meshStandardMaterial color="#141518" roughness={0.9} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[Math.sign(x) * 0.005, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 0.245, 40]} />
            <meshStandardMaterial color="#5d6168" metalness={0.9} roughness={0.25} />
          </mesh>
          {Array.from({ length: 5 }, (_, k) => (
            <mesh key={k} position={[Math.sign(x) * 0.125, 0, 0]} rotation={[(k / 5) * Math.PI * 2, 0, 0]}>
              <boxGeometry args={[0.02, 0.46, 0.05]} />
              <meshStandardMaterial color="#c8ccd2" metalness={0.95} roughness={0.2} />
            </mesh>
          ))}
          <mesh rotation={[0, 0, Math.PI / 2]} position={[Math.sign(x) * 0.127, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.01, 20]} />
            <meshStandardMaterial color="#202227" />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Cabin({
  s,
  hotRefs,
  reduce,
}: {
  s: RefObject<State>;
  hotRefs: RefObject<(HTMLDivElement | null)[]>;
  reduce: boolean;
}) {
  // Хурд: 60–70 км/ц орчим аажуухан хэлбэлзэнэ (зам, мод, дугуй, дэлгэц бүгд үүнийг дагана)
  const drive = useRef<Drive>({ speed: 18 });
  const { tex, ctx } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = SW;
    c.height = SH;
    const ctx = c.getContext("2d")!;
    drawScreen(ctx, 0, 65, 0);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = 8;
    return { tex, ctx };
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  const redraw = useRef(0);
  const lane = useRef(0);

  const screen = useRef<Group>(null);
  const screenMat = useRef<MeshStandardMaterial>(null);
  const ventMat = useRef<MeshStandardMaterial>(null);
  const skyMat = useRef<MeshBasicMaterial>(null);
  const sunMat = useRef<MeshBasicMaterial>(null);
  const amb = useRef<AmbientLight>(null);
  const sunLight = useRef<DirectionalLight>(null);
  const fog = useRef<Fog>(null);
  const target = useMemo(() => new Vector3(VIEW.side.tx, VIEW.side.ty, VIEW.side.tz), []);
  const goal = useMemo(() => new Vector3(), []);
  const proj = useMemo(() => new Vector3(), []);
  const bg = useMemo(() => new Color(), []);

  useFrame((state, dt) => {
    const v = s.current;
    if (!v) return;
    const t = state.clock.elapsedTime;
    drive.current.speed = reduce ? 0 : 18 + 1.4 * Math.sin(t * 0.35);

    // Дэлгэцийг ~12 fps-ээр дахин зурна (хурд, эгнээний зураас, хөгжмийн явц)
    lane.current += drive.current.speed * dt * 12;
    redraw.current += dt;
    if (v.screen > 0.01 && redraw.current > 0.08) {
      redraw.current = 0;
      drawScreen(ctx, t, drive.current.speed * 3.6, lane.current);
      tex.needsUpdate = true;
    }

    const k = 1 - Math.exp(-dt * 8);
    state.camera.position.lerp(goal.set(v.cx, v.cy, v.cz), k);
    target.lerp(goal.set(v.tx, v.ty, v.tz), k);
    state.camera.lookAt(target);

    bg.copy(OVERCAST).lerp(DAY, v.sky);
    state.scene.background = bg;
    fog.current?.color.copy(bg);

    if (amb.current) amb.current.intensity = 0.7 + 0.5 * v.sky;
    if (sunLight.current) sunLight.current.intensity = 1.3 + 2 * v.sun;
    if (screenMat.current) screenMat.current.emissiveIntensity = 1.1 * v.screen;
    if (ventMat.current) ventMat.current.emissiveIntensity = 2.5 * v.air;
    if (skyMat.current) skyMat.current.opacity = v.sky;
    if (sunMat.current) sunMat.current.opacity = v.sun;

    // Тасархай дугуйнууд: эхлэх байрлалаас төв дэлгэцийн дэлгэцэн дээрх (2D) байрлал руу нийлнэ
    const els = hotRefs.current;
    if (screen.current && els) {
      proj.setFromMatrixPosition(screen.current.matrixWorld).project(state.camera);
      const { width: w, height: h } = state.size;
      const px = ((proj.x + 1) / 2) * w;
      const py = ((1 - proj.y) / 2) * h;
      const ms = [v.m0, v.m1, v.m2, v.m3];
      els.forEach((el, i) => {
        if (!el) return;
        const t = ms[i];
        const x = HOTSPOTS[i].x * w + (px - HOTSPOTS[i].x * w) * t;
        const y = HOTSPOTS[i].y * h + (py - HOTSPOTS[i].y * h) * t;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${(0.6 + 0.4 * v.hot) * (1 - 0.85 * t)})`;
        el.style.opacity = String(v.hot * (1 - t));
      });
    }
  });

  return (
    <>
      <fog ref={fog} attach="fog" args={["#6b7686", 8, 75]} />
      <ambientLight ref={amb} intensity={0.7} />
      <hemisphereLight args={["#c9d6ea", "#2a2f2a", 0.6]} />
      <directionalLight ref={sunLight} position={[1.5, 5, -2]} intensity={1.3} />

      <Outside reduce={reduce} drive={drive} />
      <Body s={s} drive={drive} reduce={reduce} />
      <Airflow s={s} />

      {/* Тэнгэр ба нар — шилэн дээврээр */}
      <mesh position={[0, 3.4, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 14]} />
        <meshBasicMaterial ref={skyMat} color="#7ea4ef" transparent opacity={0} side={DoubleSide} fog={false} />
      </mesh>
      <mesh position={[0.6, 3.2, -1.6]}>
        <sphereGeometry args={[0.24, 32, 16]} />
        <meshBasicMaterial ref={sunMat} color="#fff3cf" transparent opacity={0} toneMapped={false} fog={false} />
      </mesh>

      {/* Салоны шал */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.2]}>
        <planeGeometry args={[1.84, 2.8]} />
        <meshStandardMaterial color="#121317" roughness={0.95} />
      </mesh>

      {/* Самбар + дээд хавтан + нуугдмал салхивчны ангархай */}
      <mesh position={[0, 0.74, -1.25]}>
        <boxGeometry args={[1.84, 0.22, 0.6]} />
        <meshStandardMaterial color={TRIM} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.862, -1.3]}>
        <boxGeometry args={[1.84, 0.025, 0.5]} />
        <meshStandardMaterial color="#c9c4ba" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.835, -0.948]}>
        <boxGeometry args={[1.7, 0.008, 0.01]} />
        <meshStandardMaterial ref={ventMat} color="#050505" emissive={AIR} emissiveIntensity={0} toneMapped={false} />
      </mesh>

      {/* Салхины шил + A баганууд */}
      {/* Дээд ирмэг нь жолооч руу (+Z) хазайна: доод талаас (y .86, z -1.6) дээвэр (y 1.4, z -0.95) хүртэл */}
      <mesh position={[0, 1.13, -1.275]} rotation={[0.877, 0, 0]}>
        <planeGeometry args={[1.75, 0.845]} />
        <meshStandardMaterial color="#9fb7d6" transparent opacity={0.08} roughness={0.05} side={DoubleSide} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.89, 1.13, -1.275]} rotation={[0.877, 0, 0]}>
          <boxGeometry args={[0.07, 0.86, 0.07]} />
          <meshStandardMaterial color={TRIM} />
        </mesh>
      ))}

      {/* Шилэн дээвэр + хүрээ */}
      <mesh position={[0, 1.42, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.76, 2.15]} />
        <meshStandardMaterial color="#9fb7d6" transparent opacity={0.12} roughness={0.05} side={DoubleSide} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.9, 1.42, 0.12]}>
          <boxGeometry args={[0.07, 0.06, 2.15]} />
          <meshStandardMaterial color={TRIM} />
        </mesh>
      ))}
      <mesh position={[0, 1.42, -0.95]}>
        <boxGeometry args={[1.86, 0.06, 0.1]} />
        <meshStandardMaterial color={TRIM} />
      </mesh>

      {/* Хаалга + хажуугийн цонх */}
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* Хаалганы дотор тал — гадна их биеэс (±0.97) цухуйхгүй байхаар нимгэн */}
          <mesh position={[side * 0.91, 0.5, -0.2]}>
            <boxGeometry args={[0.06, 0.72, 2.4]} />
            <meshStandardMaterial color={TRIM} roughness={0.7} />
          </mesh>
          <mesh position={[side * 0.87, 0.88, -0.2]}>
            <boxGeometry args={[0.05, 0.04, 2.3]} />
            <meshStandardMaterial color="#c9c4ba" roughness={0.7} />
          </mesh>
          <mesh position={[side * 0.9, 1.15, -0.2]} rotation={[0, (side * Math.PI) / 2, 0]}>
            <planeGeometry args={[2.3, 0.52]} />
            <meshStandardMaterial color="#9fb7d6" transparent opacity={0.08} side={DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Жолооны хүрд + гол */}
      <group position={[-0.38, 0.95, -0.72]} rotation={[-0.32, 0, 0]}>
        <mesh>
          <torusGeometry args={[0.19, 0.024, 16, 72]} />
          <meshStandardMaterial color="#25272c" roughness={0.5} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 32]} />
          <meshStandardMaterial color="#34373e" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.36, 0.03, 0.016]} />
          <meshStandardMaterial color="#34373e" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.03, 0.17, 0.016]} />
          <meshStandardMaterial color="#34373e" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.035, 0.36, 16]} />
          <meshStandardMaterial color={TRIM} />
        </mesh>
      </group>

      {/* 16" төв дэлгэц (жолооч руу бага зэрэг эргэсэн) */}
      <group ref={screen} position={[0.02, 1.0, -0.98]} rotation={[-0.1, -0.15, 0]}>
        <mesh>
          <boxGeometry args={[0.4, 0.25, 0.02]} />
          <meshStandardMaterial color="#0c0d10" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.011]}>
          <planeGeometry args={[0.38, 0.232]} />
          <meshStandardMaterial
            ref={screenMat}
            color="#000"
            emissive="#fff"
            emissiveMap={tex}
            emissiveIntensity={0}
            roughness={0.15}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, -0.16, -0.03]}>
          <boxGeometry args={[0.05, 0.1, 0.03]} />
          <meshStandardMaterial color="#2a2c31" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* Төв консол + аяганы тавиурын таг */}
      <mesh position={[0, 0.35, -0.55]}>
        <boxGeometry args={[0.28, 0.36, 1.0]} />
        <meshStandardMaterial color={TRIM} roughness={0.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.062, 0.54, -0.42]}>
          <boxGeometry args={[0.1, 0.02, 0.13]} />
          <meshStandardMaterial color="#3a3c42" roughness={0.6} />
        </mesh>
      ))}

      {/* Зорчигчийн суудал */}
      <group position={[0.4, 0, -0.1]}>
        <mesh position={[0, 0.42, -0.32]}>
          <boxGeometry args={[0.5, 0.12, 0.5]} />
          <meshStandardMaterial color={SEAT} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.82, -0.04]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.5, 0.7, 0.13]} />
          <meshStandardMaterial color={SEAT} roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.27, 0.04]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.28, 0.17, 0.1]} />
          <meshStandardMaterial color={SEAT} roughness={0.75} />
        </mesh>
      </group>
    </>
  );
}

export function Interior3D() {
  const root = useRef<HTMLDivElement>(null);
  const hotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const s = useRef<State>({
    ...VIEW.side,
    hot: 0, m0: 0, m1: 0, m2: 0, m3: 0,
    screen: 0, air: 0, sky: 0, sun: 0, ext: 1,
  });
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  // -1 = машиныг гаднаас харж байна (алхам идэвхжээгүй)
  const [step, setStep] = useState(-1);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setMounted(true);
    setReduce(matchMedia("(prefers-reduced-motion: reduce)").matches);
    // Дэлгэцээс гарсан үед 3D рендерийг зогсоож нөөц хэмнэнэ
    const io = new IntersectionObserver(([en]) => setVisible(en.isIntersecting));
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const v = s.current;
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: root.current,
          start: `top top+=${BAR_H}`,
          end: () => `+=${window.innerHeight * 7}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: () => {
            const t = tl.time();
            setStep(t < STEP_AT[0] ? -1 : t < STEP_AT[1] ? 0 : t < STEP_AT[2] ? 1 : 2);
          },
        },
      });

      // 0. Гаднаас: хажуугаас (дугуй өнхөрнө) → урдаас → салхины шилээр дотогш
      tl.to(v, { cz: -0.6, duration: 1.2, ease: "none" }, 0);
      tl.to(v, { ...VIEW.front, duration: 1.6 }, 1.2);
      tl.to(v, { ...VIEW.intro, duration: 1.5 }, 3.0);
      tl.to(v, { ext: 0, duration: 0.4 }, 3.9);

      // 1. Тусдаа самбарууд гарч ирээд төв дэлгэц рүү нийлнэ, дэлгэц асч үзүүлэлтүүд нь харагдана
      const a = EXT;
      tl.to(v, { hot: 1, duration: 0.6, ease: "back.out(1.6)" }, a + 0.4);
      tl.to(v, { ...VIEW.screen, duration: 1.4 }, a + 1.6);
      (["m0", "m1", "m2", "m3"] as const).forEach((m, i) => tl.to(v, { [m]: 1, duration: 1.2 }, a + 1.8 + i * 0.15));
      tl.to(v, { screen: 1, duration: 0.6 }, a + 2.6);
      tl.to({}, { duration: 1.6 }, a + 3.2); // дэлгэцийн үзүүлэлтийг унших зай

      // 2. Нуугдмал салхивч: самбар руу харж, ангархайгаас агаар урсана
      const b = STEP_AT[1];
      tl.to(v, { ...VIEW.vent, duration: 1.1 }, b + 0.2);
      tl.to(v, { air: 1, duration: 0.6 }, b + 1.0);

      // 3. Шилэн дээвэр: дээшээ харж, тэнгэр, нар
      const c = STEP_AT[2];
      tl.to(v, { air: 0, duration: 0.4 }, c - 0.2);
      tl.to(v, { ...VIEW.roof, duration: 1.2 }, c + 0.1);
      tl.to(v, { sky: 1, duration: 0.8 }, c + 0.9);
      tl.to(v, { sun: 1, duration: 0.6 }, c + 1.3);

      // Төгсгөл: зам руу буцаж харна
      tl.to(v, { ...VIEW.intro, duration: 1.1 }, c + 2.6);
      tl.to({}, { duration: 0.5 }, c + 3.7);
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      className="relative flex overflow-hidden bg-ink text-white max-[900px]:flex-col"
      style={{ height: `calc(100vh - ${BAR_H}px)` }}
    >
      {/* Зүүн самбар: гарчиг + дугаарласан алхмууд */}
      <div className="relative z-[1] flex w-[34%] max-w-[480px] min-w-[320px] items-center bg-[#121418] px-10 shadow-[24px_0_48px_rgba(18,20,24,0.9)] max-[900px]:order-2 max-[900px]:h-[42%] max-[900px]:w-full max-[900px]:max-w-none max-[900px]:min-w-0 max-[900px]:items-start max-[900px]:px-5 max-[900px]:pt-6">
        <InteriorStepper active={step} />
      </div>

      {/* 3D */}
      <div className="relative flex-1 max-[900px]:order-1">
        {mounted && (
          <Canvas
            frameloop={visible ? "always" : "never"}
            dpr={[1, 2]}
            camera={{ position: [VIEW.side.cx, VIEW.side.cy, VIEW.side.cz], fov: 58, near: 0.03, far: 200 }}
            fallback={
              <p className="flex h-full items-center justify-center text-muted-dark">Таны хөтөч 3D (WebGL) дэмжихгүй байна.</p>
            }
          >
            <Environment />
            <Cabin s={s} hotRefs={hotRefs} reduce={reduce} />
          </Canvas>
        )}
        {/* Тусдаа самбарууд (тасархай дугуйнууд) — байрлалыг Cabin-ийн useFrame шинэчилнэ */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {HOTSPOTS.map((h, i) => (
            <div
              key={h.label}
              ref={(el) => {
                hotRefs.current[i] = el;
              }}
              className="absolute top-0 left-0 flex size-[88px] items-center justify-center rounded-full border-2 border-dashed border-white bg-black/75 text-[17px] font-semibold opacity-0 max-[900px]:size-16 max-[900px]:text-[13px]"
            >
              {h.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

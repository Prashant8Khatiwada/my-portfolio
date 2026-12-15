// The two WebGL scenes. Loaded on demand so three.js stays out of the first download.
import {
  CylinderGeometry,
  DoubleSide,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  NoColorSpace,
  CanvasTexture,
  Color,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from "three";

const FOV = 35;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

function makeStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 10, 12000);
  const stage = { renderer, scene, camera, width: 0, height: 0 };

  // One world unit is one CSS pixel at z = 0, so layouts can be written like CSS.
  stage.fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h || (w === stage.width && h === stage.height)) return false;
    stage.width = w;
    stage.height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = h / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
    return true;
  };
  return stage;
}

// Projects without a screenshot get a plain sheet in their own colour with their name on it.
function nameTexture(title, background, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 800;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1600, 800);
  ctx.fillStyle = color;
  ctx.font = "800 190px 'Anek Latin', sans-serif";
  ctx.fillText(title, 90, 470, 1420);
  return new CanvasTexture(canvas);
}

function loadTexture({ image, title, colors }, renderer, done) {
  const finish = (texture) => {
    texture.colorSpace = NoColorSpace; // the shader writes the picture's own values straight out
    texture.generateMipmaps = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    renderer.initTexture(texture);
    done(texture);
  };
  const named = () => finish(nameTexture(title, ...colors));
  if (!image) return named();
  const loader = new TextureLoader();
  loader.setCrossOrigin("anonymous");
  return loader.load(image, finish, undefined, named);
}

const PAPER_VERTEX = /* glsl */ `
  uniform vec2 uSize;
  uniform float uRoll;   // 0 rolled up, 1 flat
  uniform float uRadius;
  uniform float uFlutter;
  uniform float uTime;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    vUv = uv;
    vec3 p = position;
    // The sheet unrolls along a diagonal. Anything past the roll's front wraps round a cylinder.
    vec2 dir = normalize(vec2(1.0, -0.42));
    float reach = abs(dir.x) * uSize.x * 0.5 + abs(dir.y) * uSize.y * 0.5;
    float d = dot(p.xy, dir);
    float front = mix(-reach, reach + 1.0, uRoll);
    float over = max(d - front, 0.0);
    float angle = over / uRadius;
    // Each turn sits just inside the last one, so the layers don't fight.
    float r = uRadius * (1.0 - 0.012 * min(angle, 40.0));
    p.xy += dir * (sin(angle) * r - over);
    p.z += uRadius - cos(angle) * r;
    float wave = sin(uv.x * 5.0 + uTime * 1.4) * sin(uv.y * 2.5 + uTime * 0.9);
    p.z += wave * uFlutter;
    vShade = 0.5 + 0.5 * cos(angle) - cos(uv.x * 5.0 + uTime * 1.4) * uFlutter * 0.006;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const PAPER_FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uMapAspect;
  uniform vec2 uSize;
  uniform vec3 uBack;
  uniform float uDim;
  varying vec2 vUv;
  varying float vShade;

  void main() {
    // Cover, from the top, like object-fit.
    float aspect = uSize.x / uSize.y;
    vec2 uv = vUv;
    if (uMapAspect > aspect) uv.x = 0.5 + (uv.x - 0.5) * aspect / uMapAspect;
    else uv.y = 1.0 - (1.0 - uv.y) * uMapAspect / aspect;
    vec3 front = texture2D(uMap, uv).rgb * mix(0.55, 1.0, vShade);
    vec3 back = uBack * mix(1.0, 0.62, vShade);
    gl_FragColor = vec4((gl_FrontFacing ? front : back) * uDim, 1.0);
  }
`;

function paper(item, renderer, onReady) {
  const material = new ShaderMaterial({
    vertexShader: PAPER_VERTEX,
    fragmentShader: PAPER_FRAGMENT,
    side: DoubleSide,
    uniforms: {
      uMap: { value: null },
      uMapAspect: { value: 2 },
      uSize: { value: new Vector2(1, 1) },
      uRoll: { value: 1 },
      uRadius: { value: 60 },
      uFlutter: { value: 0 },
      uTime: { value: 0 },
      uBack: { value: new Color().setStyle(item.colors[0], NoColorSpace) },
      uDim: { value: 1 },
    },
  });
  loadTexture(item, renderer, (texture) => {
    material.uniforms.uMap.value = texture;
    material.uniforms.uMapAspect.value = texture.image.width / texture.image.height;
    onReady();
  });
  return material;
}

function runner(canvas, stage, draw) {
  let frame = 0;
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    stage.fit();
    if (stage.width) draw(now / 1000);
  };
  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(loop);
  });
  seen.observe(canvas);
  return () => {
    seen.disconnect();
    cancelAnimationFrame(frame);
  };
}

function trackPointer() {
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  pointer.ease = () => {
    pointer.sx += (pointer.x - pointer.sx) * 0.06;
    pointer.sy += (pointer.y - pointer.sy) * 0.06;
  };
  pointer.stop = () => window.removeEventListener("pointermove", onMove);
  return pointer;
}

const smooth = (n) => {
  const t = clamp(n, 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Posters that unroll as they arrive and roll up as they leave.
 * state.at[i] is scroll progress through project i (0 pinned at the top, 1 about to leave), and
 * state.box(i) is where its poster rests, in pixels from the middle of the canvas.
 */
export function createPosters(canvas, items, state, onReady) {
  const stage = makeStage(canvas);
  const pointer = trackPointer();
  let waiting = items.length;
  const meshes = items.map((item) => {
    const material = paper(item, stage.renderer, () => {
      waiting -= 1;
      if (!waiting) onReady();
    });
    const mesh = new Mesh(new PlaneGeometry(1, 1, 170, 60), material);
    mesh.frustumCulled = false;
    stage.scene.add(mesh);
    return mesh;
  });

  const stop = runner(canvas, stage, (time) => {
    pointer.ease();
    meshes.forEach((mesh, i) => {
      const at = state.at[i] ?? -9;
      mesh.visible = at > -1.1 && at < 2 && !!mesh.material.uniforms.uMap.value;
      if (!mesh.visible) return;
      const { x, y, w, h } = state.box(i);
      const u = mesh.material.uniforms;
      if (u.uSize.value.x !== w || u.uSize.value.y !== h) {
        mesh.geometry.dispose();
        mesh.geometry = new PlaneGeometry(w, h, 170, 60);
        u.uSize.value.set(w, h);
        u.uRadius.value = h * 0.085;
      }
      const arrive = smooth((at + 0.8) / 0.95);
      const unroll = smooth((at + 0.55) / 0.95);
      const leave = smooth((at - 0.85) / 0.95);
      const side = i % 2 ? -1 : 1;
      u.uRoll.value = unroll * (1 - leave);
      u.uFlutter.value = 5 + 26 * (1 - unroll) + 20 * leave;
      u.uTime.value = time + i * 2;
      mesh.position.set(
        x + side * (1 - arrive) * w * 0.3 - side * leave * w * 0.25,
        y - (1 - arrive) * stage.height * 0.75 + leave * stage.height * 0.95,
        (1 - arrive) * 200 + leave * 260,
      );
      mesh.rotation.set(
        0.06 - pointer.sy * 0.09 + (1 - arrive) * 0.5 - leave * 0.4,
        side * (0.16 - clamp(at, 0, 1) * 0.3) + pointer.sx * 0.16,
        side * (-0.035 + (1 - arrive) * 0.35 - leave * 0.25),
      );
    });
    stage.renderer.render(stage.scene, stage.camera);
  });

  return () => {
    stop();
    pointer.stop();
    meshes.forEach((m) => {
      m.material.uniforms.uMap.value?.dispose();
      m.material.dispose();
      m.geometry.dispose();
    });
    stage.renderer.dispose();
  };
}

/** A drum of screens. state.turn counts screens: 0 faces the first, 1 the second. */
export function createDrum(canvas, items, state, onReady) {
  const stage = makeStage(canvas);
  const pointer = trackPointer();
  const drum = new Group();
  stage.scene.add(drum);
  const step = (Math.PI * 2) / items.length;
  const arc = step * 0.93;
  let waiting = items.length;
  let turn = state.turn;

  const meshes = items.map((item, i) => {
    const material = paper(item, stage.renderer, () => {
      waiting -= 1;
      if (!waiting) onReady();
    });
    const mesh = new Mesh(new CylinderGeometry(1, 1, 1, 24, 1, true, i * step - arc / 2, arc), material);
    mesh.frustumCulled = false;
    drum.add(mesh);
    return mesh;
  });

  const stop = runner(canvas, stage, (time) => {
    pointer.ease();
    const phone = stage.width < 768;
    const width = Math.min(stage.width * (phone ? 0.86 : 0.5), stage.height * (phone ? 0.7 : 0.8));
    const radius = width / arc;
    const height = width * (phone ? 0.72 : 0.52);
    const before = turn;
    turn += (state.turn - turn) * 0.09;
    const speed = clamp((turn - before) * 12, -1, 1);
    const enter = smooth(state.enter);

    // Tilting the drum lowers its near side, so lift it back by the same amount.
    const tilt = 0.11 + pointer.sy * 0.03 + (1 - enter) * 0.35;
    const rest = stage.height * (phone ? 0.06 : -0.02);
    drum.position.set(0, rest + Math.sin(tilt) * radius - (1 - enter) * stage.height * 0.5, -radius * Math.cos(tilt));
    drum.rotation.set(tilt, 0, speed * -0.05);
    meshes.forEach((mesh, i) => {
      mesh.visible = !!mesh.material.uniforms.uMap.value;
      const u = mesh.material.uniforms;
      const spin = (i - turn) * step;
      const facing = Math.cos(spin);
      const pop = Math.max(0, 1 - Math.abs(i - turn));
      mesh.rotation.y = -turn * step + pointer.sx * 0.05;
      mesh.scale.set(radius * (1 + pop * 0.035), height * (1 + pop * 0.05), radius * (1 + pop * 0.035));
      u.uSize.value.set(width, height);
      u.uDim.value = 0.5 + 0.2 * clamp(facing, 0, 1) + 0.3 * pop;
      u.uTime.value = time;
    });
    stage.renderer.render(stage.scene, stage.camera);
  });

  return () => {
    stop();
    pointer.stop();
    meshes.forEach((m) => {
      m.material.uniforms.uMap.value?.dispose();
      m.material.dispose();
      m.geometry.dispose();
    });
    stage.renderer.dispose();
  };
}

import * as T from './assets/three.module.min.js';

const v = (x, y, z) => new T.Vector3(x, y, z);
const tau = Math.PI * 2;

function eyeTexture() {
  const image = document.createElement('canvas');
  image.width = image.height = 512;
  const c = image.getContext('2d');
  const gradient = c.createRadialGradient(252, 245, 55, 256, 256, 256);
  gradient.addColorStop(0, '#f3deff');
  gradient.addColorStop(.6, '#ded0ee');
  gradient.addColorStop(1, '#8e668c');
  c.fillStyle = gradient;
  c.fillRect(0, 0, 512, 512);
  let state = 101;
  const rand = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 30; i++) {
    let theta = i / 30 * tau + rand() * .15;
    c.beginPath();
    for (let j = 0; j < 5; j++) {
      const r = 251 - j * (9 + rand() * 15);
      theta += (rand() - .5) * .22;
      c.lineTo(256 + Math.cos(theta) * r, 256 + Math.sin(theta) * r);
    }
    c.strokeStyle = `rgba(132,37,96,${.2 + rand() * .34})`;
    c.lineWidth = 1 + rand() * 2.4;
    c.stroke();
  }
  const iris = c.createRadialGradient(256, 256, 20, 256, 256, 125);
  iris.addColorStop(0, '#170c31');
  iris.addColorStop(.5, '#7133d0');
  iris.addColorStop(.8, '#5e29b1');
  iris.addColorStop(1, '#210d40');
  c.fillStyle = iris;
  c.beginPath();
  c.arc(256, 256, 125, 0, tau);
  c.fill();
  for (let i = 0; i < 950; i++) {
    const theta = rand() * tau;
    const a = 38 + rand() * 72;
    const b = Math.min(124, a + 8 + rand() * 36);
    c.beginPath();
    c.moveTo(256 + Math.cos(theta) * a, 256 + Math.sin(theta) * a);
    c.lineTo(256 + Math.cos(theta + .025) * b, 256 + Math.sin(theta + .025) * b);
    c.strokeStyle = rand() > .48 ? '#d6a5ff58' : '#1a06366a';
    c.lineWidth = .4 + rand() * 1.65;
    c.stroke();
  }
  c.fillStyle = '#090511';
  c.beginPath();
  c.arc(256, 256, 44, 0, tau);
  c.fill();
  const texture = new T.CanvasTexture(image);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function eyeGeometry(radius, depth) {
  const geometry = new T.PlaneGeometry(2, 2, 64, 64);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const sx = x * Math.sqrt(1 - y * y / 2);
    const sy = y * Math.sqrt(1 - x * x / 2);
    const uv = geometry.attributes.uv;
    uv.setXY(i, (sx + 1) / 2, (sy + 1) / 2);
    pos.setXYZ(i, radius * sx, radius * sy, depth * Math.sqrt(Math.max(0, 1 - sx * sx - sy * sy)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function tentacle(points, width, material) {
  const path = new T.CatmullRomCurve3(points.map(point => v(...point)));
  const segments = 72;
  const sides = 14;
  const frames = path.computeFrenetFrames(segments);
  const positions = [];
  const indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const center = path.getPointAt(t);
    const radius = width * Math.max(.02, Math.pow(1 - t, .86)) * (1 + .095 * Math.cos(i * 2.55));
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * tau;
      const point = center.clone()
        .addScaledVector(frames.normals[i], radius * Math.cos(angle))
        .addScaledVector(frames.binormals[i], radius * Math.sin(angle));
      positions.push(point.x, point.y, point.z);
      if (i && j) {
        const k = i * (sides + 1) + j;
        const p = k - (sides + 1);
        indices.push(p - 1, p, k, p - 1, k, k - 1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return new T.Mesh(geometry, material);
}

export function createViewer(container) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(33, 1, .1, 60);
  const capsule = new T.Group();
  scene.add(capsule, new T.HemisphereLight('#d7cbff', '#271047', 1.5));

  const metal = new T.MeshStandardMaterial({ color: '#282536', roughness: .34, metalness: .57 });
  const black = new T.MeshStandardMaterial({ color: '#100f18', roughness: .45, metalness: .48 });
  const trim = new T.MeshStandardMaterial({ color: '#72648a', roughness: .33, metalness: .67 });
  const flesh = new T.MeshStandardMaterial({ color: '#24132f', roughness: .29, metalness: .18, side: T.DoubleSide });
  const led = new T.MeshBasicMaterial({ color: '#c69aff' });
  const ringGlow = new T.MeshBasicMaterial({ color: '#a463ff' });
  function add(geometry, material, x = 0, y = 0, z = 0, parent = capsule) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const cylinder = (top, bottom, height, y, material, x = 0, z = 0) =>
    add(new T.CylinderGeometry(top, bottom, height, 96), material, x, y, z);
  function ring(radius, width, y, material) {
    const mesh = add(new T.TorusGeometry(radius, width, 10, 112), material, 0, y);
    mesh.rotation.x = Math.PI / 2;
  }
  [[1.14, 1.04, .11, -1.92, black], [1.14, 1.14, .43, -1.65, metal], [1.12, 1.14, .11, -1.38, black],
    [1.01, 1.05, .09, 1.34, black], [1.12, 1.08, .27, 1.51, metal], [1.04, 1.12, .09, 1.69, black]]
    .forEach(args => cylinder(...args));
  for (let i = 0; i < 26; i++) {
    const theta = i / 26 * tau;
    const mesh = add(new T.BoxGeometry(.04, .18, .017), black, Math.sin(theta) * 1.105, 1.51, Math.cos(theta) * 1.105);
    mesh.rotation.y = theta;
  }
  for (const theta of [-1.10, 1.10, 3.14]) {
    const x = Math.sin(theta) * .99;
    const z = Math.cos(theta) * .99;
    cylinder(.064, .074, 2.71, .0, metal, x, z);
    cylinder(.095, .104, .11, -1.28, black, x, z);
    cylinder(.093, .074, .1, 1.28, black, x, z);
  }
  ring(1.05, .022, -1.28, trim);
  ring(1.08, .015, 1.654, trim);
  ring(1.11, .016, -1.79, trim);
  ring(.91, .017, -1.215, ringGlow);
  ring(.91, .012, 1.28, ringGlow);
  ring(.57, .013, -1.208, ringGlow);
  cylinder(.27, .27, .028, -1.203, led);

  const plaque = document.createElement('canvas');
  plaque.width = 512;
  plaque.height = 148;
  const ctx = plaque.getContext('2d');
  ctx.fillStyle = '#120e1c';
  ctx.fillRect(0, 0, 512, 148);
  ctx.strokeStyle = '#856aac';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 504, 140);
  ctx.fillStyle = '#e9dcff';
  ctx.font = 'bold 43px monospace';
  ctx.fillText('ANOMALIE LABS', 24, 61);
  ctx.font = '28px monospace';
  ctx.fillText('001 / THE WATCHER', 25, 113);
  const plaqueTexture = new T.CanvasTexture(plaque);
  plaqueTexture.colorSpace = T.SRGBColorSpace;
  add(new T.BoxGeometry(.87, .27, .075), black, 0, -1.63, 1.117);
  add(new T.PlaneGeometry(.82, .237), new T.MeshBasicMaterial({ map: plaqueTexture }), 0, -1.63, 1.157);

  const shell = new T.ShaderMaterial({
    side: T.FrontSide, transparent: true, depthWrite: false,
    uniforms: { glow: { value: 1 } },
    vertexShader: `
      varying vec3 normalView;
      varying vec3 viewPoint;
      varying vec3 localPoint;
      void main() {
        localPoint = position;
        normalView = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position,1.);
        viewPoint = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 normalView;
      varying vec3 viewPoint;
      varying vec3 localPoint;
      uniform float glow;
      void main() {
        float fresnel = pow(1. - max(0., dot(normalize(normalView),normalize(viewPoint))), 2.0);
        float panel = pow(max(0., dot(normalize(normalView), normalize(vec3(-.72,.1,.86)))),24.) * .16;
        float rim = exp(-12. * (localPoint.y + 1.29));
        float alpha = .019 + fresnel*.28 + panel + rim*.23*glow;
        gl_FragColor = vec4(mix(vec3(.71,.66,.82),vec3(.69,.34,1.),rim*glow),alpha);
      }`
  });
  add(new T.CylinderGeometry(.955, .955, 2.58, 112, 1, true), shell, 0, .003).renderOrder = 4;

  const creature = new T.Group();
  creature.position.set(0, .07, .01);
  capsule.add(creature);
  add(new T.SphereGeometry(.55, 52, 36), flesh, 0, .09, -.12, creature).scale.set(1, .91, .81);
  add(eyeGeometry(.405, .21), new T.MeshPhysicalMaterial({
    map: eyeTexture(), roughness: .24, clearcoat: .67, clearcoatRoughness: .24
  }), 0, .11, .259, creature);
  add(new T.TorusGeometry(.416, .047, 18, 88), flesh, 0, .11, .266, creature);
  const arms = [
    [[-.3,.35,0],[-.63,.48,.02],[-.73,.79,-.08],[-.52,1.02,-.08],[-.46,1.13,0]],
    [[.31,.37,0],[.57,.5,.04],[.7,.76,-.07],[.61,.98,-.12],[.45,1.08,-.09]],
    [[-.39,.06,-.07],[-.74,.06,.02],[-.85,-.16,.19],[-.73,-.34,.3]],
    [[.42,.09,-.07],[.73,.01,.03],[.84,-.20,.12],[.72,-.34,.27]],
    [[-.26,-.19,.04],[-.52,-.43,.0],[-.61,-.7,.14],[-.49,-.91,.24],[-.44,-.91,.25]],
    [[.25,-.2,0],[.55,-.49,-.02],[.64,-.71,.14],[.53,-.92,.26]],
    [[-.13,-.24,.12],[-.28,-.48,.21],[-.21,-.67,.31],[-.34,-.94,.39],[-.27,-1.13,.37]],
    [[.12,-.25,.04],[.29,-.5,.14],[.29,-.73,.30],[.12,-.95,.31],[.15,-1.16,.32]]
  ];
  arms.forEach((points, index) => creature.add(tentacle(points, index < 2 ? .138 : .12, flesh)));
  for (let j = 0; j < 68; j++) {
    const theta = j * 2.399963;
    const radius = .22 + ((j * 33) % 70) / 107;
    const size = .005 + (j % 6) * .003;
    const bubble = new T.MeshBasicMaterial({ color: j % 3 ? '#c29cfd' : '#f6e8ff', wireframe: j % 4 === 0, transparent: true, opacity: .21 + (j % 4) * .1 });
    add(new T.SphereGeometry(size, 6, 4), bubble, Math.cos(theta) * radius, -1.18 + ((j * 43) % 102) / 43, Math.sin(theta) * radius);
  }
  function point(color, intensity, distance, x, y, z) {
    const light = new T.PointLight(color, intensity, distance);
    light.position.set(x, y, z);
    scene.add(light);
    return light;
  }
  const underlight = point('#a44dff', 16, 5, 0, -1.13, .45);
  point('#e6dcff', 28, 12, -3, 3.3, 4.2);
  point('#8e61ff', 20, 9, 3, 1.6, -2);
  point('#c0a3ff', 10, 8, 2, 1, 4);

  capsule.rotation.y = -.18;
  let lit = true;
  function draw() { renderer.render(scene, camera); }
  function resize() {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.set(0, .44, Math.max(7.5, 4.85 / camera.aspect));
    camera.lookAt(0, -.11, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  let pointer = null;
  container.addEventListener('pointerdown', event => {
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    container.setPointerCapture(event.pointerId);
  });
  container.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    capsule.rotation.y += (event.clientX - pointer.x) * .011;
    capsule.rotation.x = T.MathUtils.clamp(capsule.rotation.x + (event.clientY - pointer.y) * .007, -.48, .48);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    draw();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    container.addEventListener(type, () => { pointer = null; });
  }
  return {
    resize,
    rotate(amount) { capsule.rotation.y += amount; draw(); },
    toggleLight() {
      lit = !lit;
      led.color.set(lit ? '#c69aff' : '#251b35');
      ringGlow.color.set(lit ? '#a463ff' : '#332641');
      shell.uniforms.glow.value = Number(lit);
      underlight.intensity = lit ? 16 : 0;
      draw();
      return lit;
    }
  };
}

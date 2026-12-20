import * as T from './assets/three.module.min.js';

const cache = new Map();
function loadGeometry(name) {
  if (!cache.has(name)) {
    const path = new URL('assets/' + name + '-mesh.bin', document.baseURI);
    const promise = fetch(path).then(async response => {
      if (!response.ok) throw new Error('Mesh unavailable');
      const buffer = await response.arrayBuffer();
      const data = new DataView(buffer);
      const points = data.getUint32(0, true), indexCount = data.getUint32(4, true);
      if (buffer.byteLength !== 8 + points * 6 + indexCount * 4) throw new Error('Invalid mesh');
      const positions = new Float32Array(points * 3);
      const indices = new Uint32Array(indexCount);
      for (let i = 0; i < positions.length; i++) positions[i] = data.getInt16(8+i*2,true) / 32760;
      for (let i = 0; i < indices.length; i++) indices[i] = data.getUint32(8+positions.length*2+i*4,true);
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(positions,3));
      geometry.setIndex(new T.BufferAttribute(indices,1));
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      return geometry;
    }).catch(error => { cache.delete(name); throw error; });
    cache.set(name,promise);
  }
  return cache.get(name);
}

export function createViewer(container) {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.setClearColor(0,0);
  container.append(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36,1,.1,10);
  const group = new T.Group(); scene.add(group);
  const material = new T.MeshStandardMaterial({color:0x56515d,roughness:.65,metalness:.18,side:T.DoubleSide});
  const mesh = new T.Mesh(new T.BufferGeometry(),material); mesh.visible=false; group.add(mesh);
  scene.add(new T.HemisphereLight(0xdac9eb,0x23182c,1.35));
  const key = new T.DirectionalLight(0xfff0f8,3.1); key.position.set(1.7,2.1,3); scene.add(key);
  const rim = new T.DirectionalLight(0xb34bff,5.0); rim.position.set(-2,.4,-1.7); scene.add(rim);
  const fill = new T.DirectionalLight(0xad82ff,1.2); fill.position.set(2,-.4,1); scene.add(fill);
  const floor = new T.Mesh(new T.RingGeometry(.54,.546,96),new T.MeshBasicMaterial({color:0xb377fc,transparent:true,opacity:.65,side:T.DoubleSide}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-.515; scene.add(floor);
  const outer = new T.Mesh(new T.RingGeometry(.69,.694,96),new T.MeshBasicMaterial({color:0x9567b8,transparent:true,opacity:.30,side:T.DoubleSide})); outer.rotation.x=-Math.PI/2; outer.position.y=-.517; scene.add(outer);
  let progress=0, manual=0, paused=false, request=0, frame;
  let dragging=false, lastX=0;
  let baseRotation=-Math.PI/2;
  function draw() {
    frame=undefined;
    if (!mesh.visible) return;
    group.rotation.y = baseRotation + manual + progress*Math.PI*2.15;
    const angle = .10 + Math.sin(progress*Math.PI)*.17;
    camera.position.set(0,.35+angle,2.25-Math.sin(progress*Math.PI)*.22);
    camera.lookAt(0,-.015,0);
    renderer.render(scene,camera);
  }
  function render() { if (!frame) frame=requestAnimationFrame(draw); }
  function resize() { const w=container.clientWidth,h=container.clientHeight; if (!w||!h) return; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); render(); }
  new ResizeObserver(resize).observe(container); resize();
  container.addEventListener('pointerdown',event => { if (!mesh.visible) return; dragging=true; lastX=event.clientX; container.setPointerCapture(event.pointerId); });
  container.addEventListener('pointermove',event => { if (!dragging) return; manual+=(event.clientX-lastX)*.009; lastX=event.clientX; render(); });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) container.addEventListener(type,()=>{dragging=false;});
  return {
    async setModel(name) {
      const current=++request;
      const geometry=await loadGeometry(name);
      if (request!==current) return;
      mesh.geometry=geometry; mesh.visible=true; manual=0; baseRotation=-Math.PI/2;
      resize(); render();
    },
    setPaused(value) { paused=value; if (paused) progress=0; render(); },
    setScroll(value) { if (!paused) { progress=value; render(); } },
    rotate(amount) { manual+=amount; render(); }
  };
}

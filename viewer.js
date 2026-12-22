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
      if (name === 'relic') {
        const colorsResponse = await fetch(new URL('assets/relic-colors.bin', document.baseURI));
        if (!colorsResponse.ok) throw new Error('Concept colors unavailable');
        const bytes = new Uint8Array(await colorsResponse.arrayBuffer());
        if (bytes.length !== points * 3) throw new Error('Invalid concept colors');
        const colors = new Float32Array(bytes.length);
        const color = new T.Color();
        for (let i=0; i<bytes.length; i+=3) {
          color.setRGB(bytes[i]/255, bytes[i+1]/255, bytes[i+2]/255, T.SRGBColorSpace);
          colors.set([color.r,color.g,color.b],i);
        }
        geometry.setAttribute('color',new T.BufferAttribute(colors,3));
      }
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
  const material = new T.MeshStandardMaterial({color:0x56515d,roughness:.65,metalness:.12,side:T.DoubleSide});
  const mesh = new T.Mesh(new T.BufferGeometry(),material); mesh.visible=false; group.add(mesh);
  scene.add(new T.HemisphereLight(0xdac9eb,0x23182c,1.35));
  const key = new T.DirectionalLight(0xfff0f8,3.9); key.position.set(1.7,2.1,3); scene.add(key);
  const rim = new T.DirectionalLight(0xb34bff,3.3); rim.position.set(-2,.4,-1.7); scene.add(rim);
  const fill = new T.DirectionalLight(0xad82ff,1.2); fill.position.set(2,-.4,1); scene.add(fill);
  let manual=0, request=0, frame;
  let dragging=false, lastX=0;
  const baseRotation=-Math.PI/2+.24;
  camera.position.set(0,.27,2.14);
  camera.lookAt(0,-.015,0);
  function draw() {
    frame=undefined;
    if (!mesh.visible) return;
    group.rotation.y = baseRotation + manual;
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
      mesh.geometry=geometry; mesh.visible=true; manual=0;
      material.vertexColors=geometry.hasAttribute('color');
      material.color.set(material.vertexColors?0xffffff:0x56515d); material.needsUpdate=true;
      resize(); render();
    },
    rotate(amount) { manual+=amount; render(); }
  };
}

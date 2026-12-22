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

// Generic equipment silhouettes, scaled only for this visual concept.
function createEquipment() {
  const gear = new T.Group();
  gear.rotation.y = Math.PI / 2;
  const shell = new T.MeshStandardMaterial({color:0x28272d,roughness:.43,metalness:.18});
  const cushion = new T.MeshStandardMaterial({color:0x141318,roughness:.94});
  const control = new T.MeshStandardMaterial({color:0x4a4650,roughness:.56});
  const add = (geometry,material,x,y,z) => {
    const object = new T.Mesh(geometry,material);
    object.position.set(x,y,z); gear.add(object); return object;
  };

  // Headset headband and elliptical padded ear cups.
  const band = new T.Shape();
  band.moveTo(-.245,.24);
  band.bezierCurveTo(-.264,.68,.264,.68,.245,.24);
  band.lineTo(.21,.24);
  band.bezierCurveTo(.224,.62,-.224,.62,-.21,.24);
  band.closePath();
  add(new T.ExtrudeGeometry(band,{depth:.085,bevelEnabled:true,bevelSize:.009,bevelThickness:.006,bevelSegments:3,steps:1,curveSegments:32}),shell,0,0,-.045);
  for (const side of [-1,1]) {
    const ear = add(new T.SphereGeometry(1,32,24),shell,side*.243,.205,.005);
    ear.scale.set(.066,.123,.093);
    const pad = add(new T.SphereGeometry(1,32,24),cushion,side*.200,.205,.005);
    pad.scale.set(.047,.112,.083);
    const inner = add(new T.SphereGeometry(1,24,16),control,side*.262,.205,.005);
    inner.scale.set(.02,.086,.068);
  }

  // Neutral controller shell, two sticks, directional pad and four action buttons.
  const body = new T.Shape();
  body.moveTo(-.19,.075);
  body.bezierCurveTo(-.22,.060,-.245,-.065,-.20,-.13);
  body.bezierCurveTo(-.18,-.16,-.145,-.125,-.115,-.073);
  body.lineTo(.115,-.073);
  body.bezierCurveTo(.145,-.125,.18,-.16,.20,-.13);
  body.bezierCurveTo(.245,-.065,.22,.060,.19,.075);
  body.bezierCurveTo(.11,.095,-.11,.095,-.19,.075);
  body.closePath();
  const controller = new T.Group(); controller.position.set(0,-.211,.155); controller.rotation.x=-.13; gear.add(controller);
  const surface = new T.Mesh(new T.ExtrudeGeometry(body,{depth:.05,bevelEnabled:true,bevelSize:.021,bevelThickness:.014,bevelSegments:4,steps:1,curveSegments:16}),shell);
  controller.add(surface);
  function button(x,y,r,depth=.009,material=control) {
    const piece=new T.Mesh(new T.CylinderGeometry(r,r,depth,24),material); piece.rotation.x=Math.PI/2; piece.position.set(x,y,.066); controller.add(piece);
  }
  for (const [x,y] of [[-.105,.027],[.058,-.035]]) {
    button(x,y,.036,.013,cushion); button(x,y,.026,.025,control);
  }
  for (const [x,y] of [[.132,.047],[.156,.019],[.108,.019],[.132,-.009]]) button(x,y,.012);
  const cross = new T.Mesh(new T.BoxGeometry(.061,.020,.012),control); cross.position.set(-.079,-.04,.068); controller.add(cross);
  const upright = new T.Mesh(new T.BoxGeometry(.020,.061,.012),control); upright.position.copy(cross.position); controller.add(upright);
  button(0,.053,.011); button(-.022,.025,.006); button(.022,.025,.006);
  return gear;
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
  const equipment = createEquipment(); equipment.visible=false; group.add(equipment);
  scene.add(new T.HemisphereLight(0xdac9eb,0x23182c,1.35));
  const key = new T.DirectionalLight(0xfff0f8,3.9); key.position.set(1.7,2.1,3); scene.add(key);
  const rim = new T.DirectionalLight(0xb34bff,3.3); rim.position.set(-2,.4,-1.7); scene.add(rim);
  const fill = new T.DirectionalLight(0xad82ff,1.2); fill.position.set(2,-.4,1); scene.add(fill);
  const floor = new T.Mesh(new T.RingGeometry(.54,.546,96),new T.MeshBasicMaterial({color:0xb377fc,transparent:true,opacity:.65,side:T.DoubleSide}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-.515; scene.add(floor);
  const outer = new T.Mesh(new T.RingGeometry(.69,.694,96),new T.MeshBasicMaterial({color:0x9567b8,transparent:true,opacity:.30,side:T.DoubleSide})); outer.rotation.x=-Math.PI/2; outer.position.y=-.517; scene.add(outer);
  let progress=0, manual=0, paused=false, request=0, frame;
  let dragging=false, lastX=0;
  let baseRotation=-Math.PI/2, currentModel='relic', equipped=true;
  function draw() {
    frame=undefined;
    if (!mesh.visible) return;
    group.rotation.y = baseRotation + manual + progress*Math.PI*2;
    const angle = .08 + Math.sin(progress*Math.PI)*.12;
    const extraRoom = equipment.visible ? .14 : 0;
    camera.position.set(0,.28+angle,2.25+extraRoom-Math.sin(progress*Math.PI)*.12);
    camera.lookAt(0,equipment.visible ? .035 : -.015,0);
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
      currentModel=name;
      mesh.geometry=geometry; mesh.visible=true; manual=0; baseRotation=-Math.PI/2;
      material.vertexColors=geometry.hasAttribute('color');
      material.color.set(material.vertexColors?0xffffff:0x56515d); material.needsUpdate=true;
      equipment.visible=equipped&&name==='relic';
      resize(); render();
    },
    setGear(value) { equipped=value; equipment.visible=value&&currentModel==='relic'; render(); },
    setPaused(value) { paused=value; if (paused) progress=0; render(); },
    setScroll(value) { if (!paused) { progress=value; render(); } },
    rotate(amount) { manual+=amount; render(); }
  };
}

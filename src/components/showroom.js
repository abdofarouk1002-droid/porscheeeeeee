import { photo } from './photos.js';
export function showroom(box) {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(box).catch(() => fallback(box, '3D could not start on this device.')); } }, { rootMargin: '400px' });
  io.observe(box);
  document.getElementById('file').addEventListener('click', () => io.disconnect());
  let ready;
  document.getElementById('file').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try { const api = await (ready ||= start(box, false)); await api.open(await file.arrayBuffer()); }
    catch { box.querySelector('#status').textContent = 'That file could not be shown. Use a self-contained, uncompressed .glb.'; }
    e.target.value = '';
  };
  async function start(box, auto = true) { return ready || (ready = create(box, auto)); }
}
function fallback(box, why) {
  const status = box.querySelector('#status'), fig = document.createElement('figure');
  status.textContent = `${why} This is a photograph, not a 3D model.`;
  box.querySelector('figure')?.remove(); box.append(fig); photo(fig, 'Porsche 911 992 Turbo S');
}
async function create(box, auto) {
  const [THREE, { GLTFLoader }, { OrbitControls }, { RoomEnvironment }] = await Promise.all([import('three'),
    import('three/addons/loaders/GLTFLoader.js'), import('three/addons/controls/OrbitControls.js'), import('three/addons/environments/RoomEnvironment.js')]);
  const small = innerWidth < 861, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true }), canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.75));
  renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 100), turn = new THREE.Group();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: .5 }));
  floor.rotation.x = -Math.PI/2; floor.receiveShadow = true;
  const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.position.set(3,6,4); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 512 : 1024); sun.shadow.bias = -.0005;
  const rim = new THREE.PointLight(0xdde6ff, 30);
  scene.add(turn, floor, sun, rim);
  camera.position.set(5,2,5); canvas.hidden = true; box.append(canvas);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, enableZoom: false, enablePan: false, maxPolarAngle: 1.5 }); controls.target.y = .6;
  canvas.style.touchAction = 'pan-y';
  let paints = [], pointer = 0, spin = 0;
  box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) pointer = e.clientX / innerWidth - .5; });
  const frame = t => {
    const r = box.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    if (!still) { spin += .002; turn.rotation.y += (spin + p * 2 + pointer - turn.rotation.y) * .06; camera.zoom = .85 + p * .3; camera.updateProjectionMatrix(); rim.position.set(Math.cos(t/1800)*4, 2, Math.sin(t/1800)*4); }
    else rim.position.set(-4,2,-2);
    controls.update(); renderer.render(scene, camera);
  };
  new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w,h); camera.aspect = w/h; camera.fov = w < h ? 55 : 35; camera.updateProjectionMatrix(); }).observe(box);
  new IntersectionObserver(([e]) => renderer.setAnimationLoop(e.isIntersecting ? frame : null)).observe(box);
  const show = ({ scene: car }) => {
    const measure = () => new THREE.Box3().setFromObject(car);
    const size = measure().getSize(new THREE.Vector3()), longest = Math.max(size.x, size.y, size.z);
    if (!longest) throw Error('empty model');
    car.scale.multiplyScalar(4 / longest);
    const b = measure(), c = b.getCenter(new THREE.Vector3());
    car.position.sub(new THREE.Vector3(c.x, b.min.y, c.z));
    paints = [];
    car.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; [o.material].flat().forEach(m => { if (/paint|body/i.test(m.name)) paints.push(m); }); });
    turn.clear(); turn.add(car); canvas.hidden = false; box.querySelector('figure')?.remove();
    box.querySelector('#status').textContent = 'Drag to rotate. Scroll to move the camera.';
    document.getElementById('paint').replaceChildren(...(paints.length ? [['Black','#08080a'],['White','#f1f1ef'],['Silver','#aeb2b8']] : []).map(([name,color]) => {
      const button = document.createElement('button'); button.textContent = name; button.onclick = () => paints.forEach(m => m.color.set(color)); return button;
    }));
  };
  const loader = new GLTFLoader();
  if (auto) loader.load('./models/porsche.glb', show, undefined, () => fallback(box, 'No 3D model has been added yet.'));
  return { open: async data => show(await loader.parseAsync(data, '')) };
}

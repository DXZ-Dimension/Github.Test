const THREE = window.THREE;

const mount = document.querySelector('#cube-view');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(5, 4.2, 6);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 1.35));
const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
keyLight.position.set(-4, 7, 6);
keyLight.castShadow = true;
scene.add(keyLight);

const colors = ['#e5a84b', '#e95f48', '#467b68', '#e5e0d4', '#537b9f', '#d2c8b3'];
const materials = colors.map((color) => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.48,
  metalness: 0.04,
}));
const cube = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.35, 2.35), materials);
cube.castShadow = true;
cube.receiveShadow = true;
scene.add(cube);

const edges = new THREE.LineSegments(
  new THREE.EdgesGeometry(cube.geometry),
  new THREE.LineBasicMaterial({ color: '#262a26', transparent: true, opacity: 0.62 }),
);
cube.add(edges);

const shadow = new THREE.Mesh(
  new THREE.CircleGeometry(2.15, 64),
  new THREE.MeshBasicMaterial({ color: '#817e71', transparent: true, opacity: 0.11, depthWrite: false }),
);
shadow.rotation.x = -Math.PI / 2;
shadow.position.y = -1.57;
scene.add(shadow);

const targetRotation = new THREE.Quaternion();
const displayRotation = new THREE.Quaternion();
const rotationAngles = { x: 0, y: 0, z: 0 };
const readout = document.querySelector('#orientation-readout');

function updateReadout() {
  readout.innerHTML = `X <b>${rotationAngles.x}°</b><i></i> Y <b>${rotationAngles.y}°</b><i></i> Z <b>${rotationAngles.z}°</b>`;
  Object.entries(rotationAngles).forEach(([axis, angle]) => {
    document.querySelector(`#rotation-${axis}`).value = String(angle);
    document.querySelector(`#rotation-${axis}-value`).textContent = `${angle}°`;
  });
}

function applyRotation() {
  const euler = new THREE.Euler(
    THREE.MathUtils.degToRad(rotationAngles.x),
    THREE.MathUtils.degToRad(rotationAngles.y),
    THREE.MathUtils.degToRad(rotationAngles.z),
    'XYZ',
  );
  targetRotation.setFromEuler(euler);
  updateReadout();
}

document.querySelectorAll('.rotation-slider').forEach((slider) => {
  slider.addEventListener('input', () => {
    rotationAngles[slider.dataset.axis] = Number(slider.value);
    applyRotation();
  });
});

document.querySelectorAll('.turn-button').forEach((button) => {
  button.addEventListener('click', () => {
    const axis = button.dataset.axis;
    const direction = Number(button.dataset.direction);
    rotationAngles[axis] = (rotationAngles[axis] + direction * 90 + 360) % 360;
    applyRotation();
  });
});

document.querySelector('#reset-button').addEventListener('click', () => {
  rotationAngles.x = 0;
  rotationAngles.y = 0;
  rotationAngles.z = 0;
  applyRotation();
});

function resize() {
  const { width, height } = mount.getBoundingClientRect();
  if (!width || !height) return;
  camera.aspect = width / height;
  camera.position.z = width < 520 ? 8.5 : 6.8;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}

const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(mount);
resize();

function animate() {
  requestAnimationFrame(animate);
  displayRotation.slerp(targetRotation, 0.09);
  cube.quaternion.copy(displayRotation);
  renderer.render(scene, camera);
}

animate();
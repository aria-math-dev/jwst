// Our tanker, from the site's other 3D kit in index.html. Drawn at the same scale and from the same side as the
// picture webb-above-tanker. lesson_pictures.py runs this inside that page; grip is 0 (jaws open) or 1.
const drawTanker = async grip => {
  await SP.libs();
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setSize(1650, 1650);
  const S = new THREE.Scene(),
    C = new THREE.PerspectiveCamera(20, 1, 0.1, 500),
    K = SP.kit(R, S, C),
    V = K.V;
  S.remove(K.sky);
  R.outputEncoding = THREE.sRGBEncoding;
  R.toneMapping = THREE.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.15;
  S.environment = K.env([
    [V(-0.6, 0.5, 0.8).normalize(), 5, [2.4, 2.3, 2.1]],
    [V(0.8, 0.3, 0.5).normalize(), 4, [0.7, 0.8, 1]],
    [V(0, 1, 0), 2, [0.4, 0.45, 0.55]],
    [V(0, -1, 0), 2, [0.5, 0.45, 0.4]],
  ]);
  const q = K.tanker();
  q.open(1);
  q.turn(1);
  q.jaw(grip);
  q.fire(0, 0, 0);
  K.light(V(-0.6, -0.35, 0.8).normalize(), 8);
  K.sun.intensity = 2.6;
  const at = V(0, 0.2, 0),
    d = V(0.62, -0.16, 0.76).normalize();
  C.position
    .copy(d)
    .multiplyScalar(9 / 2 / Math.tan(Math.PI / 18))
    .add(at);
  C.lookAt(at);
  await new Promise(done => setTimeout(done, 3000)); // the foil textures
  R.shadowMap.needsUpdate = true;
  R.render(S, C);
  return R.domElement.toDataURL();
};

// The small pictures in the unfolding scene's chart: Webb at six steps, and the planets. lesson_pictures.py runs this
// inside site/unfold.html, whose model, lights and maps it uses, and gets back [name, picture] pairs.
window.chartPictures = async () => {
  await loadSky();
  const [venus, neptune] = await Promise.all([load('maps/venus.webp'), load('maps/neptune.webp')]),
    out = [];
  scene.background = null;
  renderer.setClearColor(0, 0);
  sky.visible = light.visible = heat.visible = stars.visible = false;
  renderer.setPixelRatio(1);
  renderer.setSize(480, 450, false);
  const cam = new THREE.PerspectiveCamera(34, 480 / 450, 0.5, 900);
  stageAt.forEach((v, i) => {
    p = v;
    pose();
    rocket.visible = false;
    const mid = V(0, v < 1 ? 4 : 2.2, 0);
    cam.position
      .set(0.62, 0.36, 0.7)
      .normalize()
      .multiplyScalar(v < 1 ? 22 : 30)
      .add(mid);
    cam.lookAt(mid);
    renderer.render(scene, cam);
    out.push([`step-${i}`, renderer.domElement.toDataURL()]);
  });
  const S = new THREE.Scene(),
    lamp = new THREE.DirectionalLight(0xffffff, 3.6);
  lamp.position.set(-5, 3, 4);
  S.add(lamp);
  renderer.setSize(160, 160, false);
  const globes = {
    1: [planet(tMoon, { color: 0xc9b8a4 }), 1.25],
    2: [planet(venus), 1.25],
    3: [makeEarth(), 1.25],
    5: [planet(tMars), 1.25],
    6: [planet(tJup), 1.25],
    7: [makeSaturn(), 2.5],
    8: [planet(null, { color: 0x9fd3da }), 1.25],
    9: [planet(neptune), 1.25],
    earth: [makeEarth(), 1.1],
    moon: [planet(tMoon), 1.1],
  };
  for (const [name, [globe, k]] of Object.entries(globes)) {
    if (globe.userData.air) globe.userData.air.visible = false;
    if (name !== '7') globe.rotation.y = 2.6;
    S.add(globe);
    const c = new THREE.OrthographicCamera(-k, k, k, -k, 0.1, 20);
    c.position.z = 8;
    renderer.render(S, c);
    S.remove(globe);
    out.push([`globe-${name}`, renderer.domElement.toDataURL()]);
  }
  return out;
};

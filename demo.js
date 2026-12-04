import { createMotionStage } from './motion-stage.js?motion=30fps-v1';
import { drawBase, sceneLayers } from './observatory.js';
import { createCoastalArtwork } from './observatory-art.js';

const scene = document.querySelector('#scene');
const slider = document.querySelector('#split');
const divider = document.querySelector('#divider');
const result = document.querySelector('#split-value');
const play = document.querySelector('#play');
const icon = document.querySelector('#play-icon');
const status = document.querySelector('#status');
const label = document.querySelector('#live-label');
const still = document.querySelector('.scene-label.still');
const layers = [...document.querySelectorAll('[data-layer]')];
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let artwork = { drawBase, sceneLayers };
try {
  const image = new Image();
  image.src = new URL('./assets/coastal-observatory-v2.webp', import.meta.url).href;
  await image.decode();
  artwork = createCoastalArtwork(image);
  scene.dataset.artwork = 'cinematic';
} catch {
  scene.dataset.artwork = 'reference-fallback';
  document.querySelector('#artwork-note').hidden = false;
}
const stage = createMotionStage(scene, {
  width: 960, height: 540, drawBase: artwork.drawBase,
  layers: artwork.sceneLayers, maxFrameRate: 30, motionPreference: preference
});
scene.dataset.ready = 'true';
let playing = true;
let reduced = preference.matches;

function update() {
  const motionVisible = !reduced && layers.some(layer => layer.checked);
  const action = playing ? 'Pause motion' : 'Play motion';
  play.disabled = reduced;
  play.title = action;
  play.setAttribute('aria-label', action);
  icon.textContent = playing && !reduced ? '\u275A\u275A' : '\u25B6';
  status.textContent = reduced ? 'Reduced motion / still frame'
    : !motionVisible ? 'All layers off'
      : slider.value === '100' ? 'Still frame only' : playing ? 'Playing' : 'Paused';
  label.textContent = !motionVisible ? 'Still' : playing ? 'Motion' : 'Paused';
}

function setComparison() {
  const value = Number(slider.value);
  stage.setComparison(value / 100);
  divider.style.left = `${value}%`;
  divider.hidden = value === 0 || value === 100;
  still.hidden = value === 0;
  label.hidden = value === 100;
  result.value = `${value}% still`;
  update();
}

slider.addEventListener('input', setComparison);
for (const layer of layers) {
  stage.setLayer(layer.dataset.layer, layer.checked);
  layer.addEventListener('change', () => {
    stage.setLayer(layer.dataset.layer, layer.checked);
    update();
  });
}

play.addEventListener('click', () => {
  playing = !playing;
  stage.setPlaying(playing);
  update();
});
preference.addEventListener('change', event => {
  reduced = event.matches;
  update();
});
setComparison();

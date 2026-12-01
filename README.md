# DreamNet Motion Retrofit

**Keep your website. Bring it to life.**

[Open the interactive demo](https://brandonducar.github.io/dreamnet-motion-retrofit/) · [See it applied on DreamNet.ink](https://dreamnet.ink/)

An open-source reference for adding selective motion to a scene a website already has. The standalone Coastal Observatory demo compares shared artwork pixel-for-pixel, then activates a lighthouse beam, water reflections and workshop activity on the motion side. The composition, desks and UI stay put. Pause the scene, isolate a layer, or scrub between still and motion.

For custom implementation, the demo's **Email about a retrofit** link opens a draft addressed to Ducar Consulting's public GitHub contact. Share a public page URL and the visitor action you want to improve; no credentials, code, or uploads are needed to inquire.

## Use It

Node 22+ is needed only for the local preview and tests. The demo itself is plain HTML, CSS and JavaScript with no runtime dependencies, accounts, telemetry or third-party API calls.

```sh
npm start
# http://127.0.0.1:8174/
```

The static files can also be hosted as-is. To retrofit your own artwork, copy `motion-stage.js`, provide a `drawBase(ctx)` callback plus named `layers`, and connect the controls:

```js
import { createMotionStage } from './motion-stage.js';

// Decode your licensed art before mounting; use its original coordinate space.
const image = new Image();
image.src = './my-art.webp';
await image.decode();
const stage = createMotionStage(document.querySelector('canvas'), {
  width: image.naturalWidth,
  height: image.naturalHeight,
  drawBase: ctx => ctx.drawImage(image, 0, 0),
  layers: {
    indicator(ctx, time) {
      ctx.globalAlpha = 0.13 + (1 + Math.sin(time)) * 0.12;
      ctx.fillStyle = '#ffd394';
      ctx.fillRect(40, 40, 20, 5);
    }
  }
});
stage.setComparison(0); // full live composition
// stage.setPlaying(false); stage.setLayer('indicator', false); stage.destroy();
```

Give the canvas an explicit CSS size/aspect ratio; provide alternate text and keep real content and navigation in HTML. If something needs to move out of the base image, prepare an appropriate clean plate and foreground masks. Reduced motion uses the still frame; rendering stops while offscreen or when there is no visible motion.

## Verify

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
```

Browser checks cover moving regions, stationary landmarks, layer isolation, pause, keyboard comparison and reduced motion on desktop and mobile-sized Chromium. Set `MOTION_WEBKIT=1` after installing WebKit to include iPhone-sized WebKit emulation. Screenshots are written locally under `artifacts/`.

## Scope

This is a compositing reference and a runnable demo, not an automatic site scanner, a source upload service or the private DreamNet production site. No flagship source, credentials, customer data or flagship assets are in this repository. The original demo illustration is generated in-browser by `observatory.js`.

Code and original demo art are MIT licensed. The license does not grant rights to names or marks, or to third-party assets you add. See [LICENSE](LICENSE).

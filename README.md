# DreamNet Motion Retrofit

**Keep your website. Bring it to life.**

[Open the interactive demo](https://brandonducar.github.io/dreamnet-motion-retrofit/) · [See it applied on DreamNet.ink](https://dreamnet.ink/)

An open-source reference for adding selective motion to a scene a website already has. The standalone Coastal Observatory demo now uses a detailed cinematic coastal artwork: weathered stone, copper, warm glass and a textured teal sea. Compare the same composition pixel-for-pixel, then activate a soft lighthouse sweep, water refraction and a gentle workshop glow. The buildings, rocks and UI stay put. Pause the scene, isolate a layer, or scrub between still and motion.

The demo offers a **Motion Blueprint for $350 USD once**, covering one existing page: three annotated motion opportunities, a desktop/mobile storyboard for the strongest idea, measurable public-page performance observations, an implementation quote and one consolidated revision. Implementation, new 3D artwork, hosting and media licences are separate; the blueprint fee is credited toward one implementation booked from the resulting quote.

**Confirm fit & timing by email** opens an email draft to Ducar Consulting's public GitHub contact. Share a public page URL, the visitor action, page authorization, preferred timing and billing location. Fit, availability and the delivery date are confirmed before payment; the target is five business days after payment and complete agreed inputs. **Already confirmed? Pay $350** opens the live Stripe-hosted one-time checkout, limited to one completed session for the first pilot. This first checkout is for Florida-based buyers of bespoke planning only; other locations require review before payment. If the agreed scope cannot be accepted, payment is refunded before work begins. The static site never handles card details or automatically books or fulfills work. No credentials, code, or uploads are needed to inquire.

Payment link: https://buy.stripe.com/6oUfZh66R3BE2TS7SHbQY03 . Payment Link ID: `plink_1UivSiH2WgrmHMGukNu0YmC7`; existing product `dreamnet_motion_blueprint_v1`, price `price_1UigxjH2WgrmHMGuP5evwoN3` ($350 USD, one time). Fulfillment is manual: verify the matching Checkout Session is paid and the PaymentIntent succeeded in Stripe before scheduling work. A return screen, completed-but-unpaid session, or screenshot is not payment proof. Check later refunds/disputes when reconciling collected cash. No recurring schedule or automatic fulfillment is installed. A signature-verified webhook handler for completed, asynchronous-success/failure and refund/risk events is required before introducing automatic fulfillment; do not fulfill from the return page.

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

This is a compositing reference and a runnable demo, not an automatic site scanner, a source upload service or the private DreamNet production site. No flagship source, credentials, customer data or flagship assets are in this repository. The cinematic demo artwork was created for this project with OpenAI image generation; its prompt and source hashes are in `assets/provenance.json`. The browser loads a 238 KB WebP derivative, while the original PNG is retained. The original procedural illustration in `observatory.js` remains an explicit fallback if the new image cannot load. `observatory-art.js` clips its effects to the new image's source coordinates.

Code and original demo art are MIT licensed. The license does not grant rights to names or marks, or to third-party assets you add. See [LICENSE](LICENSE).

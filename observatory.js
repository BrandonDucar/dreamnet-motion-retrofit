// Original, deterministic artwork for the standalone demo.
function random(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function poly(ctx, fill, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, stroke, width, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

function gradient(ctx, x1, y1, x2, y2, stops) {
  const fill = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [position, color] of stops) fill.addColorStop(position, color);
  return fill;
}

function disk(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function workshopLight(ctx, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(639, 260, 238, 106);
  ctx.clip();
  for (const [i, x] of [676, 741, 820].entries()) {
    const head = Math.sin(t * (1.2 + i / 6) + i * 1.5) * 7;
    const reach = Math.sin(t * 3 - i * 1.7) * 7;
    const monitor = ctx.createRadialGradient(x + 43, 316, 1, x + 43, 316, 18);
    monitor.addColorStop(0, 'rgba(153,248,225,0.32)');
    monitor.addColorStop(1, 'rgba(153,248,225,0)');
    disk(ctx, x + 43, 316, 18, monitor);
    line(ctx, '#abb9a4', 3, [[x - 10, 346], [x - 12, 325]]);
    disk(ctx, x + head, 315, 7, ['#d3a587', '#a87868', '#d5b19b'][i]);
    line(ctx, ['#e38e78', '#7ab7a4', '#d7bb76'][i], 12, [[x, 335], [x + head, 328]]);
    line(ctx, ['#f7baa0', '#a1d2bf', '#e8c79a'][i], 4, [[x + head + 3, 328], [x + 14 + reach, 334], [x + 23 + reach, 331]]);
  }
  ctx.restore();
}

function workshopFixtures(ctx) {
  for (const x of [676, 741, 820]) {
    ctx.fillStyle = '#98734f';
    ctx.fillRect(x - 12, 342, 57, 4);
    ctx.fillStyle = '#614c3a';
    ctx.fillRect(x + 42, 346, 3, 17);
    ctx.fillStyle = '#1f3c38';
    ctx.fillRect(x + 29, 318, 15, 12);
    ctx.fillStyle = '#86bdaf';
    ctx.fillRect(x + 31, 320, 11, 7);
    ctx.fillStyle = '#3f6a60';
    ctx.fillRect(x + 32, 322, 7, 1);
    ctx.fillRect(x + 32, 324, 5, 1);
  }
  for (const x of [638, 715, 794, 875]) line(ctx, '#39594f', 4, [[x, 278], [x, 368]]);
  line(ctx, '#b7b89a', 2, [[639, 284], [876, 284]]);
  line(ctx, '#887c5f', 2, [[641, 360], [875, 360]]);
}

export function drawBase(ctx) {
  const rand = random(17309);
  ctx.fillStyle = gradient(ctx, 0, 0, 12, 384, [
    [0, '#1a3330'], [0.37, '#496c60'], [0.72, '#a47e6f'], [1, '#ffc18b']
  ]);
  ctx.fillRect(0, 0, 960, 540);
  const sun = ctx.createRadialGradient(425, 268, 5, 425, 268, 198);
  sun.addColorStop(0, '#ffc992ab');
  sun.addColorStop(1, '#ffc99200');
  disk(ctx, 425, 268, 198, sun);
  disk(ctx, 425, 273, 28, '#ffe0a9');
  for (let i = 0; i < 90; i++) {
    const x = rand() * 960, y = rand() * 140;
    disk(ctx, x, y, 0.24 + rand() * 0.72, '#e6d7aa49');
  }
  for (let i = 0; i < 43; i++) {
    const x = rand() * 1000 - 60, y = 110 + rand() * 174;
    line(ctx, y > 212 ? '#ffd1a63d' : '#bdd3b51e', 1 + rand() * 2.4, [[x, y], [x + 13 + rand() * 119, y]]);
  }
  poly(ctx, '#64786a', [[0, 255], [58, 228], [132, 254], [193, 244], [286, 275], [313, 266], [405, 284], [510, 278], [635, 264], [760, 244], [960, 263], [960, 336], [0, 336]]);
  poly(ctx, '#3a5d57', [[0, 287], [129, 273], [202, 289], [328, 299], [458, 307], [600, 269], [734, 236], [797, 239], [960, 266], [960, 366], [0, 354]]);
  ctx.fillStyle = gradient(ctx, 0, 309, 0, 540, [[0, '#718477'], [0.35, '#315f57'], [1, '#15352f']]);
  ctx.fillRect(0, 313, 960, 227);
  for (let i = 0; i < 250; i++) {
    const y = 316 + rand() * 221, x = rand() * 990 - 30;
    const w = 1 + rand() * (8 + (y - 303) / 4);
    line(ctx, i % 4 ? '#8db1a24d' : '#fbc68e80', .5 + rand(), [[x, y], [x + w, y]]);
  }

  poly(ctx, '#203c33', [[151, 439], [271, 390], [378, 392], [480, 357], [578, 352], [629, 338], [960, 340], [960, 479], [851, 464], [810, 446], [636, 431], [539, 441], [428, 423], [293, 440], [241, 466]]);
  poly(ctx, '#39564a', [[166, 433], [273, 391], [380, 392], [480, 354], [579, 350], [629, 336], [960, 337], [960, 398], [855, 407], [792, 395], [697, 394], [551, 392], [459, 397], [342, 416], [272, 426]]);
  for (let i = 0; i < 180; i++) {
    const x = 274 + rand() * 730, y = 400 + rand() * 27;
    line(ctx, i % 4 ? '#c3b19325' : '#bdc79552', 1 + rand(), [[x, y], [x + 2 + rand() * 7, y - 2]]);
  }
  poly(ctx, '#b7a883', [[390, 397], [509, 367], [613, 362], [960, 361], [960, 382], [601, 379], [492, 384], [394, 409]]);
  line(ctx, '#e2c89e', 2, [[393, 401], [508, 376], [614, 369], [960, 369]]);
  for (let x = 434; x < 958; x += 31) {
    const y = x < 614 ? 401 - (x - 393) * .145 : 369;
    line(ctx, '#493e32', 1.5, [[x, y - 8], [x, y + 3]]);
  }

  poly(ctx, '#c7ba96', [[522, 364], [539, 216], [570, 216], [594, 364]]);
  poly(ctx, '#8b8e70', [[554, 218], [570, 216], [594, 364], [563, 364]]);
  for (const y of [260, 313]) {
    const shift = (y - 217) / 11;
    poly(ctx, '#925e52', [[540 - shift, y], [577 + shift * .55, y], [581 + shift * .56, y + 22], [536 - shift, y + 22]]);
  }
  ctx.fillStyle = '#e8c189'; ctx.fillRect(537, 191, 36, 26);
  for (const x of [538, 550, 564, 572]) line(ctx, '#4c4c3a', 2, [[x, 191], [x, 216]]);
  poly(ctx, '#334c43', [[529, 193], [540, 175], [559, 169], [574, 176], [583, 193]]);
  line(ctx, '#d1ba8b', 2, [[559, 169], [559, 156]]);
  line(ctx, '#435246', 6, [[528, 219], [583, 219]]);
  disk(ctx, 557, 203, 4, '#fff1ba');

  poly(ctx, '#655d49', [[616, 280], [660, 251], [838, 235], [899, 265], [898, 368], [615, 368]]);
  poly(ctx, '#233b35', [[611, 282], [656, 238], [817, 225], [906, 266], [876, 285], [639, 286]]);
  poly(ctx, '#729087', [[649, 275], [671, 249], [812, 237], [871, 265], [846, 274]]);
  for (let i = 0; i < 6; i++) line(ctx, '#aec4a78f', 1.4, [[657 + i * 29, 273], [684 + i * 23, 248]]);
  ctx.fillStyle = gradient(ctx, 0, 284, 0, 366, [[0, '#586f5b'], [.55, '#a7865d'], [1, '#755946']]);
  ctx.fillRect(637, 284, 241, 84);
  for (let i = 0; i < 24; i++) {
    const x = 641 + rand() * 232, y = 290 + rand() * 62;
    ctx.fillStyle = i % 3 ? '#e1c58e21' : '#d1e2ac48';
    ctx.fillRect(x, y, 4 + rand() * 7, 2 + rand() * 5);
  }
  workshopLight(ctx, 0);
  workshopFixtures(ctx);
  line(ctx, '#c8aa76', 3, [[622, 369], [899, 369]]);
  for (let i = 0; i < 110; i++) {
    const x = 930 + rand() * 51, y = 291 + rand() * 91;
    disk(ctx, x, y, 1 + rand() * 8, ['#425f49', '#648071', '#86916e'][i % 3]);
  }

  poly(ctx, '#1a322b', [[0, 492], [62, 474], [134, 476], [198, 499], [263, 508], [341, 540], [0, 540]]);
  for (let i = 0; i < 185; i++) {
    const x = rand() * 273, y = 510 + rand() * 50 - 32 * (1 - x / 273);
    disk(ctx, x, y, 1 + rand() * 4, ['#3a5140', '#4d6e56', '#6f7a55', '#a47466'][i % 4]);
  }
}

export const sceneLayers = {
  light(ctx, t) {
    const wave = Math.sin(t * 1.05);
    const end = 557 + 353 * wave;
    const fade = Math.abs(wave);
    const beam = gradient(ctx, 557, 203, end, 181, [[0, '#ffdb88c4'], [.45, '#ffda8858'], [1, '#ffdc8d00']]);
    poly(ctx, beam, [[557, 199], [end, 160 - fade * 21], [end, 212 + fade * 12], [557, 207]]);
    const glow = ctx.createRadialGradient(557, 203, 2, 557, 203, 25);
    glow.addColorStop(0, '#ffebb5c0');
    glow.addColorStop(1, '#ffbf6600');
    disk(ctx, 557, 203, 25, glow);
  },
  water(ctx, t) {
    for (let i = 0; i < 52; i++) {
      const y = 452 + ((i * 13) % 88), center = 563 + Math.sin(t * .82 + i * 1.73) * (12 + (y - 444) * .7);
      const size = (2 + ((i * 23) % 31)) * (.6 + .4 * Math.sin(t * 2 + i));
      const opacity = .25 + .2 * Math.sin(t * 1.6 + i * 1.37);
      ctx.globalAlpha = opacity;
      line(ctx, i % 5 ? '#f7bd84' : '#89d6b9', 1.1, [[center - size, y], [center + size, y]]);
    }
    ctx.globalAlpha = 1;
  },
  workshop(ctx, t) {
    // Restore the wall behind the moving bodies, then restore the desk foreground.
    for (const [i, x] of [676, 741, 820].entries()) {
      ctx.fillStyle = gradient(ctx, 0, 304, 0, 340, [[0, '#7f7c5e'], [1, '#a1855e']]);
      ctx.fillRect(x - 12, 304, 54, 36);
      ctx.fillStyle = '#ddbe8550';
      ctx.fillRect(x + 11 - i * 8, 307, 6, 3);
    }
    workshopLight(ctx, t);
    workshopFixtures(ctx);
  }
};

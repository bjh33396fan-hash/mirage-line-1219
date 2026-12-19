// ROLE: AI-generated sprite assets (solar glider, oasis
// palms, rock pillar, salt mound, airstrip hut, painted dune-sea backdrop) —
// magenta-keyed, despilled, warm-corrected and sharpened offline; loaded once,
// drawn with Canvas transforms, code-drawn fallback while loading or on error.

const FILES = {
  gliderLevel: 'assets/glider-level.png',
  oasis: 'assets/oasis.png',
  pillar: 'assets/pillar.png',
  saltmound: 'assets/saltmound.png',
  hut: 'assets/hut.png',
  dunes: 'assets/dunes.jpg',
};

export const SPRITES = {};
let pending = 0;
export let spritesReady = false;

for (const [name, src] of Object.entries(FILES)) {
  const img = new Image();
  pending++;
  img.onload = () => { SPRITES[name] = img; if (--pending === 0) spritesReady = true; };
  img.onerror = () => { if (--pending === 0) spritesReady = true; };
  img.src = src;
}

// Draw a sprite centered at (cx, cy) with target width w, integer-aligned
// destination rect and high-quality smoothing so the sharpened art stays crisp.
export function drawSprite(ctx, img, cx, cy, w, alpha = 1) {
  if (!img) return false;
  const h = w * img.height / img.width;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h));
  ctx.restore();
  return true;
}

// Soft radial contact shadow under a sprite sitting on the sand.
export function contactShadow(ctx, cx, cy, rx, ry, strength = 0.34) {
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
  g.addColorStop(0, `rgba(110,58,24,${strength})`);
  g.addColorStop(0.65, `rgba(110,58,24,${strength * 0.45})`);
  g.addColorStop(1, 'rgba(110,58,24,0)');
  ctx.save();
  ctx.translate(cx, cy); ctx.scale(1, ry / rx); ctx.translate(-cx, -cy);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, rx, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

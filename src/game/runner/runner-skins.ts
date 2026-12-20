// Runner sprites: the owner's own illustrations (public/assets/runner/sprites).
// "normal" = black polo + jeans, "armor" = tactical gear with pistol. silver/gold are tinted armor.
export type SpriteKey = 'open' | 'closed' | 'duck' | 'duckB' | 'idleB';
export type SkinId = 'normal' | 'armor' | 'silver' | 'gold';
export type SkinFrame = { img: HTMLCanvasElement | HTMLImageElement; height: number; anchor: number };

export const SPRITE_KEYS: SpriteKey[] = ['open', 'closed', 'duck', 'duckB', 'idleB'];
export const isMetallic = (skin: SkinId) => skin === 'silver' || skin === 'gold';

const PX_PER_UNIT = 4;
// [width px, height px, head-centre x as fraction of width]
const META: Record<string, [number, number, number]> = {"normal-open": [232, 279, 0.674], "normal-closed": [240, 258, 0.704], "normal-idleB": [162, 296, 0.755], "normal-duck": [162, 218, 0.8], "normal-duckB": [196, 222, 0.796], "armor-open": [256, 256, 0.752], "armor-closed": [239, 264, 0.723], "armor-idleB": [184, 288, 0.637], "armor-duck": [166, 195, 0.702], "armor-duckB": [187, 194, 0.727]};
const url = (name: string) => `${import.meta.env.BASE_URL}assets/runner/sprites/${name}.webp`;

function tint(img: HTMLImageElement, skin: 'silver' | 'gold'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  const g = ctx.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, skin === 'gold' ? '#FFF3B0' : '#FFFFFF');
  g.addColorStop(0.5, skin === 'gold' ? '#D9A621' : '#A7B0BA');
  g.addColorStop(1, skin === 'gold' ? '#8A5A00' : '#5B6570');
  ctx.globalCompositeOperation = 'color';
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'destination-in'; // keep original alpha
  ctx.drawImage(img, 0, 0);
  return c;
}

export class RunnerSkins {
  private readonly raw = new Map<string, HTMLImageElement>();
  private readonly frames = new Map<SkinId, Partial<Record<SpriteKey, SkinFrame>>>();
  /** called whenever a sprite finishes loading (so a paused scene can repaint) */
  onReady: () => void = () => undefined;

  // kept for API compatibility with the old procedural renderer
  setPhoto(_photo: HTMLImageElement) {}

  private image(base: 'normal' | 'armor', key: SpriteKey) {
    const name = `${base}-${key}`;
    let img = this.raw.get(name);
    if (!img) {
      img = new Image();
      img.onload = () => {
        this.frames.clear();
        this.onReady();
      };
      img.src = url(name);
      this.raw.set(name, img);
    }
    return img;
  }

  load(skin: SkinId) {
    const base = skin === 'normal' ? 'normal' : 'armor';
    for (const key of SPRITE_KEYS) this.image(base, key);
  }

  isReady(_skin: SkinId) {
    return true;
  }

  frame(skin: SkinId, key: SpriteKey): SkinFrame | undefined {
    const base = skin === 'normal' ? 'normal' : 'armor';
    let set = this.frames.get(skin);
    if (!set) this.frames.set(skin, (set = {}));
    const hit = set[key];
    if (hit) return hit;
    const img = this.image(base, key);
    if (!img.complete || !img.naturalWidth) return undefined;
    const [, h, anchor] = META[`${base}-${key}`];
    const src = isMetallic(skin) ? tint(img, skin as 'silver' | 'gold') : img;
    return (set[key] = { img: src, height: h / PX_PER_UNIT, anchor });
  }

  dispose() {
    this.frames.clear();
    this.raw.clear();
  }
}

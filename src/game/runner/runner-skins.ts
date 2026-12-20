// Runner sprites: the owner's own illustrations (public/assets/runner/sprites).
// "normal" = black polo + jeans, "armor" = tactical gear with pistol. silver/gold are the owner's own metallic sprite sets.
export type SpriteKey = 'open' | 'closed' | 'duck' | 'duckB' | 'idleB';
export type SkinId = 'normal' | 'armor' | 'silver' | 'gold';
export type SkinFrame = { img: HTMLCanvasElement | HTMLImageElement; height: number; anchor: number };

export const SPRITE_KEYS: SpriteKey[] = ['open', 'closed', 'duck', 'duckB', 'idleB'];
export const isMetallic = (skin: SkinId) => skin === 'silver' || skin === 'gold';

const PX_PER_UNIT = 4;
// [width px, height px, head-centre x as fraction of width]
const META: Record<string, [number, number, number]> = {"normal-open": [232, 279, 0.674], "normal-closed": [240, 258, 0.704], "normal-idleB": [162, 296, 0.755], "normal-duck": [162, 218, 0.8], "normal-duckB": [196, 222, 0.796], "armor-open": [256, 256, 0.752], "armor-closed": [239, 264, 0.723], "armor-idleB": [184, 288, 0.637], "armor-duck": [166, 195, 0.702], "armor-duckB": [187, 194, 0.727], "gold-duck": [169, 195, 0.791], "gold-duckB": [139, 194, 0.805], "gold-closed": [217, 264, 0.671], "gold-open": [237, 256, 0.699], "gold-idleB": [158, 288, 0.744], "silver-duck": [169, 195, 0.792], "silver-duckB": [139, 194, 0.805], "silver-closed": [218, 264, 0.671], "silver-open": [237, 256, 0.703], "silver-idleB": [158, 288, 0.749]};
const url = (name: string) => `${import.meta.env.BASE_URL}assets/runner/sprites/${name}.webp`;

export class RunnerSkins {
  private readonly raw = new Map<string, HTMLImageElement>();
  private readonly frames = new Map<SkinId, Partial<Record<SpriteKey, SkinFrame>>>();
  /** called whenever a sprite finishes loading (so a paused scene can repaint) */
  onReady: () => void = () => undefined;

  // kept for API compatibility with the old procedural renderer
  setPhoto(_photo: HTMLImageElement) {}

  private image(base: SkinId, key: SpriteKey) {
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
    for (const key of SPRITE_KEYS) this.image(skin, key);
  }

  isReady(_skin: SkinId) {
    return true;
  }

  frame(skin: SkinId, key: SpriteKey): SkinFrame | undefined {
    const base = skin;
    let set = this.frames.get(skin);
    if (!set) this.frames.set(skin, (set = {}));
    const hit = set[key];
    if (hit) return hit;
    const img = this.image(base, key);
    if (!img.complete || !img.naturalWidth) return undefined;
    const [, h, anchor] = META[`${base}-${key}`];
    return (set[key] = { img, height: h / PX_PER_UNIT, anchor });
  }

  dispose() {
    this.frames.clear();
    this.raw.clear();
  }
}

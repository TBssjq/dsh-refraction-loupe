// Refraction Loupe — client bundle for DeepSeek Harness Web.
// Loaded through the shell module table (window.__ModuleLoader__.load).
// The lens math and SVG filter pipeline are adapted from the MIT-licensed
// Glass-Morphism project; see NOTICE.md and THIRD_PARTY.md.
window.__ModuleLoader__.load({
  id: '@local/refraction-loupe',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    //#region constants
    const NS = 'refraction-loupe';
    const LENS_SIZE = 168;
    const FIELD_SIZE = LENS_SIZE;
    const LUT_N = 256;
    const FILTER_ID_PREFIX = 'rl-lens-';
    const PANEL_WIDTH = 280;
    const PANEL_EST_HEIGHT = 352;
    const OPTICS = Object.freeze({ ior: 1.5, thickness: 24, bezel: 20 });
    const DEFAULT_SETTINGS = Object.freeze({ magnify: 50, frost: 22, saturation: 60 });
    const MODES = Object.freeze({ refract: 'refract', frost: 'frost' });

    // Blue liquid-glass theme layer, tuned around the DeepSeek blue family.
    // Every token carries both palette modes, as ctx.theme.overrideTokens requires.
    const BLUE_GLASS_TOKENS = Object.freeze({
      '--dsw-alias-bg-base': { light: 'rgba(232, 241, 255, 0.3)', dark: 'rgba(8, 14, 28, 0.46)' },
      '--dsw-alias-bg-layer-1': { light: 'rgba(250, 252, 255, 0.3)', dark: 'rgba(17, 27, 45, 0.44)' },
      '--dsw-alias-bg-layer-2': { light: 'rgba(240, 247, 255, 0.26)', dark: 'rgba(20, 31, 52, 0.44)' },
      '--dsw-alias-bg-layer-3': { light: 'rgba(224, 238, 255, 0.34)', dark: 'rgba(26, 39, 64, 0.5)' },
      '--dsw-alias-bg-overlay': { light: 'rgba(244, 249, 255, 0.42)', dark: 'rgba(16, 25, 42, 0.58)' },
      '--dsw-alias-bg-multi-select': { light: 'rgba(196, 221, 255, 0.38)', dark: 'rgba(31, 50, 82, 0.52)' },
      '--dsw-specific-sidebar-fill': { light: 'rgba(180, 212, 255, 0.24)', dark: 'rgba(8, 15, 30, 0.44)' },
      '--dsw-specific-sidebar-nav-item-active': { light: 'rgba(166, 202, 255, 0.58)', dark: 'rgba(36, 66, 118, 0.68)' },
      '--dsw-specific-sidebar-nav-item-active-accent': { light: 'rgba(77, 107, 254, 0.26)', dark: 'rgba(122, 170, 255, 0.3)' },
      '--dsw-specific-sidebar-wash-top': { light: 'rgb(122 155 240 / 0.22)', dark: 'rgb(86 134 254 / 0.2)' },
      '--dsw-specific-sidebar-wash-bottom': { light: 'rgb(122 155 240 / 0.16)', dark: 'rgb(59 130 246 / 0.18)' },
      '--dsw-specific-input-major': { light: 'rgba(250, 253, 255, 0.28)', dark: 'rgba(17, 28, 46, 0.44)' },
      '--dsw-specific-login-input': { light: 'rgba(250, 253, 255, 0.34)', dark: 'rgba(18, 29, 48, 0.48)' },
      '--dsw-menu-surface-fill': { light: 'rgba(246, 250, 255, 0.26)', dark: 'rgba(14, 23, 40, 0.46)' },
      '--dsw-specific-menu': { light: 'rgba(246, 250, 255, 0.34)', dark: 'rgba(14, 23, 40, 0.56)' },
      '--dsw-alias-menu-group-header-fill': { light: 'rgba(236, 245, 255, 0.72)', dark: 'rgba(18, 29, 48, 0.78)' },
      '--dsw-alias-bg-mask-1': { light: 'rgba(8, 22, 54, 0.3)', dark: 'rgba(1, 5, 16, 0.58)' },
      '--dsw-alias-bg-mask-2': { light: 'rgba(8, 22, 54, 0.16)', dark: 'rgba(1, 5, 16, 0.28)' },
      '--dsw-alias-bg-mask-3': { light: 'rgba(8, 22, 54, 0.5)', dark: 'rgba(1, 5, 16, 0.56)' },
      '--dsw-alias-card-fill': { light: 'rgba(248, 252, 255, 0.24)', dark: 'rgba(21, 34, 57, 0.38)' },
      '--dsw-alias-card-fill-hover': { light: 'rgba(236, 246, 255, 0.38)', dark: 'rgba(27, 43, 72, 0.48)' },
      '--dsw-alias-card-tile-fill': { light: 'rgba(242, 248, 255, 0.28)', dark: 'rgba(23, 37, 62, 0.42)' },
      '--dsw-alias-settings-card-fill': { light: 'rgba(244, 250, 255, 0.28)', dark: 'rgba(20, 32, 53, 0.46)' },
      '--dsw-alias-button-floating-fill': { light: 'rgba(250, 253, 255, 0.24)', dark: 'rgba(17, 28, 47, 0.38)' },
      '--dsw-alias-button-floating-hover': { light: 'rgba(226, 240, 255, 0.42)', dark: 'rgba(25, 41, 68, 0.48)' },
      '--dsw-alias-button-elevated-fill': { light: 'rgba(246, 251, 255, 0.24)', dark: 'rgba(19, 31, 52, 0.38)' },
      '--dsw-alias-button-ghost-active-fill': { light: 'rgba(200, 223, 255, 0.32)', dark: 'rgba(36, 61, 104, 0.42)' },
      '--dsw-alias-button-ghost-active-hover': { light: 'rgba(184, 214, 255, 0.48)', dark: 'rgba(44, 74, 122, 0.52)' },
      '--dsw-alias-button-primary-fill': { light: '#365ee6', dark: '#7aaaff' },
      '--dsw-alias-button-primary-hover': { light: '#2b4fd0', dark: '#96beff' },
      '--dsw-alias-label-primary-foreground': { light: '#ffffff', dark: '#0b1324' },
      '--dsw-alias-markdown-code-block': { light: 'rgba(214, 231, 255, 0.3)', dark: 'rgba(10, 20, 36, 0.4)' },
      '--dsw-alias-markdown-code-block-banner': { light: 'rgba(200, 223, 255, 0.36)', dark: 'rgba(14, 26, 46, 0.46)' },
      '--dsw-alias-markdown-inline-code': { light: 'rgba(208, 227, 255, 0.36)', dark: 'rgba(20, 35, 60, 0.46)' },
      '--dsw-alias-interactive-bg-hover': { light: 'rgba(47, 87, 220, 0.1)', dark: 'rgba(122, 170, 255, 0.16)' },
      '--dsw-alias-interactive-bg-active': { light: 'rgba(47, 87, 220, 0.16)', dark: 'rgba(122, 170, 255, 0.24)' },
      '--dsw-alias-state-business-primary': { light: '#2f57dc', dark: '#7aaaff' },
      '--dsw-alias-state-business-tertiary': { light: 'rgba(52, 91, 224, 0.16)', dark: 'rgba(122, 170, 255, 0.22)' },
      '--dsw-alias-link': { light: '#2c50cc', dark: '#9bbcff' },
      '--dsw-specific-bubble': { light: 'rgba(203, 226, 255, 0.32)', dark: 'rgba(22, 42, 78, 0.42)' },
      '--dsw-specific-bubble-highlight': { light: 'rgba(160, 197, 255, 0.4)', dark: 'rgba(44, 74, 126, 0.48)' },
      '--dsw-alias-border-l1': { light: 'rgba(255, 255, 255, 0.42)', dark: 'rgba(190, 214, 255, 0.1)' },
      '--dsw-alias-border-l2': { light: 'rgba(255, 255, 255, 0.55)', dark: 'rgba(190, 214, 255, 0.15)' },
      '--dsw-alias-border-l3': { light: 'rgba(255, 255, 255, 0.68)', dark: 'rgba(190, 214, 255, 0.2)' },
      '--dsw-alias-border-l4': { light: 'rgba(255, 255, 255, 0.82)', dark: 'rgba(190, 214, 255, 0.25)' },
      '--dsw-alias-border-selected': { light: 'rgba(47, 87, 220, 0.75)', dark: 'rgba(122, 170, 255, 0.8)' },
      '--dsw-alias-scrollbar-bg-l1': { light: 'rgba(47, 87, 220, 0.22)', dark: 'rgba(122, 170, 255, 0.26)' },
      '--dsw-alias-scrollbar-bg-l2': { light: 'rgba(47, 87, 220, 0.28)', dark: 'rgba(122, 170, 255, 0.32)' },
      '--dsw-alias-scrollbar-hover-l1': { light: 'rgba(47, 87, 220, 0.4)', dark: 'rgba(122, 170, 255, 0.46)' },
      '--dsw-alias-scrollbar-hover-l2': { light: 'rgba(47, 87, 220, 0.48)', dark: 'rgba(122, 170, 255, 0.54)' },
    });

    function normalize2(x, y) {
      const length = Math.hypot(x, y) || 1;
      return [x / length, y / length];
    }
    const LIGHT = normalize2(-0.45, -0.9);
    //#endregion

    //#region pure optics
    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }

    function clamp01(value) {
      if (!Number.isFinite(value)) return 0;
      return clamp(value, 0, 1);
    }

    /** Signed distance to the lens circle (negative inside). */
    function sdCircle(px, py, radius) {
      return Math.hypot(px, py) - radius;
    }

    /** Round lens cross-section f(t) = sqrt(1 - (1 - t)^2), t in [0, 1]. */
    function lensProfile(t) {
      const u = clamp01(1 - clamp(t, 0, 1));
      return Math.sqrt(Math.max(0, 1 - u * u));
    }

    /** Snell displacement for a surface slope and glass thickness at that point. */
    function refractShift(slope, height, ior) {
      if (!(slope > 0) || !(height > 0)) return 0;
      const eta = Number.isFinite(ior) && ior >= 1 ? ior : 1.5;
      if (eta === 1) return 0;
      const t1 = Math.atan(slope);
      const t2 = Math.asin(Math.min(1, Math.sin(t1) / eta));
      return Math.tan(t1 - t2) * height;
    }

    /** Depth-indexed refraction LUT for the round lens profile. */
    function buildLensLut(optics) {
      const N = LUT_N;
      const ior = optics.ior;
      const thickness = optics.thickness;
      const bezel = Math.max(1, optics.bezel);
      const profile = new Float64Array(N + 1);
      const slopeLut = new Float64Array(N + 1);
      const magLut = new Float64Array(N + 1);
      const e = 1 / N;
      for (let i = 0; i <= N; i += 1) {
        const t = i / N;
        const hi = Math.min(1, t + e);
        const lo = Math.max(0, t - e);
        const span = hi - lo || e;
        const derivative = (lensProfile(hi) - lensProfile(lo)) / span;
        const s = Math.min(40, derivative * thickness / bezel);
        profile[i] = lensProfile(t);
        slopeLut[i] = s;
        magLut[i] = refractShift(s, thickness * profile[i], ior);
      }
      return { N, profile, slopeLut, magLut };
    }

    /**
     * Build the RGBA displacement map and RGBA specular highlight map.
     * Displacement encoding: R = 128 + round(vx / maxShift * 127), same for G.
     * B is 128 and A is 255. Specular pixels are white with alpha = highlight.
     */
    function computeLensField(options = {}) {
      const width = Math.max(2, Math.round(options.width ?? FIELD_SIZE));
      const height = Math.max(2, Math.round(options.height ?? FIELD_SIZE));
      const ior = Number.isFinite(options.ior) ? options.ior : OPTICS.ior;
      const thickness = Number.isFinite(options.thickness) ? options.thickness : OPTICS.thickness;
      const rawBezel = Number.isFinite(options.bezel) ? options.bezel : OPTICS.bezel;
      const magnify = Math.max(0, Number.isFinite(options.magnify) ? options.magnify : 0);
      const specular = clamp01(options.specular === undefined ? 1 : options.specular);
      const hw = width / 2;
      const hh = height / 2;
      const radius = Math.min(hw, hh);
      const bezel = Math.max(1, Math.min(rawBezel, radius));
      const lut = buildLensLut({ ior, thickness, bezel });
      const disp = new Uint8ClampedArray(width * height * 4);
      const spec = new Uint8ClampedArray(width * height * 4);
      const shifts = new Float64Array(width * height * 2);
      let maxShift = 0;

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const px = x + 0.5 - hw;
          const py = y + 0.5 - hh;
          const d = sdCircle(px, py, radius);
          let dx = 0;
          let dy = 0;
          let specAlpha = 0;
          if (d < 0) {
            // Positive magnification coefficient samples farther from the
            // center as the offset grows, so the middle stays put and the
            // surroundings appear enlarged.
            dx = px * magnify;
            dy = py * magnify;
            const depth = -d;
            if (depth < bezel) {
              const gxRaw = sdCircle(px + 0.5, py, radius) - sdCircle(px - 0.5, py, radius);
              const gyRaw = sdCircle(px, py + 0.5, radius) - sdCircle(px, py - 0.5, radius);
              const glen = Math.hypot(gxRaw, gyRaw) || 1;
              const gx = gxRaw / glen;
              const gy = gyRaw / glen;
              const li = Math.min(lut.N, Math.floor((depth / bezel) * lut.N));
              const refraction = lut.magLut[li];
              dx -= gx * refraction;
              dy -= gy * refraction;
              const dot = gx * LIGHT[0] + gy * LIGHT[1];
              const lit = Math.max(dot, 0) + Math.max(-dot, 0) * 0.55;
              const rim = Math.pow(1 - depth / bezel, 2.2);
              const fresnel = Math.min(1, lut.slopeLut[li] / 6);
              specAlpha = Math.min(1, specular * lit * lit * rim * (0.35 + 0.65 * fresnel) * 2);
            }
            // Keep the sample point inside the lens field: clamp the combined
            // offset to the field box rather than letting it sample past it.
            const sampleX = clamp(px + dx, -hw, hw);
            const sampleY = clamp(py + dy, -hh, hh);
            dx = sampleX - px;
            dy = sampleY - py;
          }
          const index = y * width + x;
          shifts[index * 2] = dx;
          shifts[index * 2 + 1] = dy;
          const ax = Math.abs(dx);
          const ay = Math.abs(dy);
          if (ax > maxShift) maxShift = ax;
          if (ay > maxShift) maxShift = ay;
          if (specAlpha > 0.004) {
            const si = index * 4;
            spec[si] = 255;
            spec[si + 1] = 255;
            spec[si + 2] = 255;
            spec[si + 3] = Math.round(specAlpha * 255);
          }
        }
      }

      const safeMax = Math.max(0.0001, maxShift);
      for (let i = 0; i < width * height; i += 1) {
        const di = i * 4;
        const dx = shifts[i * 2];
        const dy = shifts[i * 2 + 1];
        disp[di] = 128 + Math.round((dx / safeMax) * 127);
        disp[di + 1] = 128 + Math.round((dy / safeMax) * 127);
        disp[di + 2] = 128;
        disp[di + 3] = 255;
      }

      return {
        width,
        height,
        disp,
        spec,
        maxShift: safeMax,
        scale: safeMax * 2 * 255 / 254,
        radius,
        bezel,
        optics: { ior, thickness, bezel },
        lut,
      };
    }
    //#endregion

    //#region component refraction fields
    function sdRoundRect(px, py, hw, hh, r) {
      const qx = Math.abs(px) - hw + r;
      const qy = Math.abs(py) - hh + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    }

    /**
     * Rounded-rectangle displacement/specular field used by the component
     * refraction filters. The map is stretched over the element box, so the
     * edge bevel produces real backdrop displacement along every rim.
     */
    function computeRoundedField(options = {}) {
      const width = Math.max(4, Math.round(options.width ?? 144));
      const height = Math.max(4, Math.round(options.height ?? 44));
      const hw = width / 2;
      const hh = height / 2;
      const radius = clamp(options.radius ?? 12, 1, Math.min(hw, hh));
      const bezel = Math.max(1, Math.min(options.bezel ?? 10, Math.min(hw, hh)));
      const thickness = options.thickness ?? 20;
      const ior = Number.isFinite(options.ior) && options.ior >= 1 ? options.ior : 1.5;
      const specular = clamp01(options.specular === undefined ? 0.9 : options.specular);
      const lut = buildLensLut({ ior, thickness, bezel });
      const disp = new Uint8ClampedArray(width * height * 4);
      const spec = new Uint8ClampedArray(width * height * 4);
      const shifts = new Float64Array(width * height * 2);
      let maxShift = 0;

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const px = x + 0.5 - hw;
          const py = y + 0.5 - hh;
          const d = sdRoundRect(px, py, hw, hh, radius);
          let dx = 0;
          let dy = 0;
          let specAlpha = 0;
          if (d < 0) {
            const depth = -d;
            if (depth < bezel) {
              const gxRaw = sdRoundRect(px + 0.5, py, hw, hh, radius) - sdRoundRect(px - 0.5, py, hw, hh, radius);
              const gyRaw = sdRoundRect(px, py + 0.5, hw, hh, radius) - sdRoundRect(px, py - 0.5, hw, hh, radius);
              const glen = Math.hypot(gxRaw, gyRaw) || 1;
              const gx = gxRaw / glen;
              const gy = gyRaw / glen;
              const li = Math.min(lut.N, Math.floor((depth / bezel) * lut.N));
              const m = lut.magLut[li];
              dx = -gx * m;
              dy = -gy * m;
              const dot = gx * LIGHT[0] + gy * LIGHT[1];
              const lit = Math.max(dot, 0) + Math.max(-dot, 0) * 0.55;
              const rim = Math.pow(1 - depth / bezel, 2.2);
              const fresnel = Math.min(1, lut.slopeLut[li] / 6);
              specAlpha = Math.min(1, specular * lit * lit * rim * (0.35 + 0.65 * fresnel) * 2);
            }
            const sx = clamp(px + dx, -hw, hw);
            const sy = clamp(py + dy, -hh, hh);
            dx = sx - px;
            dy = sy - py;
          }
          const index = y * width + x;
          shifts[index * 2] = dx;
          shifts[index * 2 + 1] = dy;
          const ax = Math.abs(dx);
          const ay = Math.abs(dy);
          if (ax > maxShift) maxShift = ax;
          if (ay > maxShift) maxShift = ay;
          if (specAlpha > 0.004) {
            const si = index * 4;
            spec[si] = 255;
            spec[si + 1] = 255;
            spec[si + 2] = 255;
            spec[si + 3] = Math.round(specAlpha * 255);
          }
        }
      }

      const safeMax = Math.max(0.0001, maxShift);
      for (let i = 0; i < width * height; i += 1) {
        const di = i * 4;
        disp[di] = 128 + Math.round((shifts[i * 2] / safeMax) * 127);
        disp[di + 1] = 128 + Math.round((shifts[i * 2 + 1] / safeMax) * 127);
        disp[di + 2] = 128;
        disp[di + 3] = 255;
      }
      return {
        width,
        height,
        disp,
        spec,
        maxShift: safeMax,
        scale: safeMax * 2 * 255 / 254,
        radius,
        bezel,
      };
    }

    const REFRACT_FILTER_SPECS = Object.freeze([
      Object.freeze({ id: 'rl-refract-button', width: 144, height: 44, radius: 13, bezel: 11, thickness: 20, target: 12, blur: 1.2, saturate: 1.55 }),
      Object.freeze({ id: 'rl-refract-composer', width: 360, height: 72, radius: 14, bezel: 14, thickness: 22, target: 22, blur: 4, saturate: 1.68 }),
      Object.freeze({ id: 'rl-refract-card', width: 240, height: 120, radius: 16, bezel: 16, thickness: 22, target: 20, blur: 2.4, saturate: 1.6 }),
      Object.freeze({ id: 'rl-refract-panel', width: 240, height: 240, radius: 14, bezel: 18, thickness: 22, target: 26, blur: 4, saturate: 1.6 }),
    ]);

    const DROP_TARGETS = 'button, [role="button"], [role="tab"], [role="switch"], summary, [data-plugin-package], [data-composer-chip]';
    const DROP_SKIP = '[data-json-expander], .rl-lens';

    /**
     * Elastic click feedback: the pressed component squishes and springs back
     * (Web Animations individual `scale`, preserving host transforms), while a
     * water droplet and expanding rings ripple from the pointer position.
     */
    function installWaterDropFeedback() {
      if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
      let layer = null;
      const timers = new Set();
      const animations = new Set();

      const prefersReduced = () => {
        try {
          return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch {
          return false;
        }
      };

      const ensureLayer = () => {
        if (layer && layer.isConnected) return layer;
        layer = document.createElement('div');
        layer.className = 'rl-drop-layer';
        layer.setAttribute('aria-hidden', 'true');
        (document.body || document.documentElement).appendChild(layer);
        return layer;
      };

      const spawnDrop = (x, y) => {
        try {
          if (!document.body || prefersReduced()) return;
          const host = ensureLayer();
          const anchor = document.createElement('span');
          anchor.className = 'rl-drop';
          anchor.style.left = `${Math.round(x)}px`;
          anchor.style.top = `${Math.round(y)}px`;
          const core = document.createElement('span');
          core.className = 'rl-drop-core';
          const ring = document.createElement('span');
          ring.className = 'rl-drop-ring';
          const lateRing = document.createElement('span');
          lateRing.className = 'rl-drop-ring rl-drop-ring--late';
          anchor.append(core, ring, lateRing);
          host.appendChild(anchor);
          const timer = setTimeout(() => {
            timers.delete(timer);
            if (anchor.parentNode) anchor.parentNode.removeChild(anchor);
          }, 900);
          timers.add(timer);
        } catch {
          // feedback must never break the host interaction
        }
      };

      const squish = (element) => {
        if (!element || prefersReduced() || typeof element.animate !== 'function') return;
        try {
          const animation = element.animate([
            { scale: '1' },
            { scale: '0.93 0.96', offset: 0.2 },
            { scale: '1.045 1.03', offset: 0.52 },
            { scale: '0.985', offset: 0.76 },
            { scale: '1' },
          ], {
            duration: 560,
            easing: 'cubic-bezier(0.22, 1.2, 0.36, 1)',
          });
          animations.add(animation);
          const done = () => animations.delete(animation);
          if (animation.finished && typeof animation.finished.then === 'function') {
            animation.finished.then(done, done);
          } else {
            timers.add(setTimeout(done, 650));
          }
        } catch {
          // individual scale unsupported: keep the ripple only
        }
      };

      const findTarget = (target) => {
        if (!target || typeof target.closest !== 'function') return null;
        try {
          const element = target.closest(DROP_TARGETS);
          if (!element || element.matches(DROP_SKIP)) return null;
          if (element.disabled === true || element.getAttribute('aria-disabled') === 'true') return null;
          return element;
        } catch {
          return null;
        }
      };

      const onPointerDown = (event) => {
        if (!event || (event.button !== undefined && event.button !== 0)) return;
        const element = findTarget(event.target);
        if (!element) return;
        spawnDrop(Number(event.clientX) || 0, Number(event.clientY) || 0);
        squish(element);
      };

      const onKeyDown = (event) => {
        if (!event || event.repeat) return;
        if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
        const element = findTarget(event.target);
        if (!element) return;
        const rect = typeof element.getBoundingClientRect === 'function' ? element.getBoundingClientRect() : null;
        if (!rect) return;
        spawnDrop(rect.left + rect.width / 2, rect.top + rect.height / 2);
        squish(element);
      };

      try {
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
      } catch {
        return () => {};
      }

      return () => {
        try {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
          for (const timer of timers) clearTimeout(timer);
          timers.clear();
          for (const animation of animations) {
            try {
              animation.cancel();
            } catch {
              // already finished
            }
          }
          animations.clear();
          if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
          layer = null;
        } catch {
          // cleanup is best effort
        }
      };
    }

    /** Build one responsive filter definition whose feImage maps stretch over the element box. */
    function buildResponsiveFilterMarkup(filter) {
      const nodes = [
        {
          tag: 'feImage',
          attrs: { href: filter.dispHref, x: '0', y: '0', width: '100%', height: '100%', preserveAspectRatio: 'none', result: 'map' },
        },
        {
          tag: 'feDisplacementMap',
          attrs: {
            in: 'SourceGraphic',
            in2: 'map',
            scale: formatNumber(filter.scale),
            xChannelSelector: 'R',
            yChannelSelector: 'G',
            result: 'disp',
          },
        },
      ];
      let current = 'disp';
      if (filter.blur > 0.02) {
        nodes.push({ tag: 'feGaussianBlur', attrs: { in: current, stdDeviation: formatNumber(filter.blur), edgeMode: 'duplicate', result: 'frost' } });
        current = 'frost';
      }
      if (Math.abs(filter.saturate - 1) > 0.001) {
        nodes.push({ tag: 'feColorMatrix', attrs: { in: current, type: 'saturate', values: formatNumber(filter.saturate), result: 'sat' } });
        current = 'sat';
      }
      if (filter.specHref) {
        nodes.push({
          tag: 'feImage',
          attrs: { href: filter.specHref, x: '0', y: '0', width: '100%', height: '100%', preserveAspectRatio: 'none', result: 'spec' },
        });
        nodes.push({ tag: 'feComposite', attrs: { in: 'spec', in2: current, operator: 'over', result: 'glass' } });
        current = 'glass';
      }
      const filterAttrs = {
        id: filter.id,
        x: '0%',
        y: '0%',
        width: '100%',
        height: '100%',
        filterUnits: 'objectBoundingBox',
        'color-interpolation-filters': 'sRGB',
      };
      const open = `<filter${Object.entries(filterAttrs).map(([key, value]) => ` ${key}="${escapeAttr(value)}"`).join('')}>`;
      const body = nodes.map((node) => {
        const attrs = Object.entries(node.attrs)
          .map(([key, value]) => ` ${key}="${escapeAttr(value)}"`)
          .join('');
        return `<${node.tag}${attrs}/>`;
      }).join('');
      return `${open}${body}</filter>`;
    }

    /** Render the hidden SVG sprite with all component refraction filters. */
    function buildRefractionSpriteMarkup(filters) {
      return `<defs>${filters.map((filter) => buildResponsiveFilterMarkup(filter)).join('')}</defs>`;
    }

    /** Build the filter definitions (PNG maps via canvas) for Chromium backdrop refraction. */
    function buildRefractionFilterDefs(doc) {
      const filters = [];
      for (const spec of REFRACT_FILTER_SPECS) {
        const field = computeRoundedField({
          width: spec.width,
          height: spec.height,
          radius: spec.radius,
          bezel: spec.bezel,
          thickness: spec.thickness,
          ior: 1.5,
          specular: 1,
        });
        const dispHref = rgbaToPngDataUrl(doc, field.disp, field.width, field.height);
        if (!dispHref) return [];
        const specHref = rgbaToPngDataUrl(doc, field.spec, field.width, field.height) || '';
        const strength = spec.target / field.maxShift;
        const scale = field.scale * strength;
        filters.push({
          id: spec.id,
          dispHref,
          specHref,
          scale,
          blur: spec.blur,
          saturate: spec.saturate,
        });
        if (spec.id === 'rl-refract-button') {
          filters.push({
            id: 'rl-refract-button-press',
            dispHref,
            specHref,
            scale: scale * 1.45,
            blur: Math.max(0.4, spec.blur * 0.7),
            saturate: 1.6,
          });
        }
      }
      return filters;
    }

    /** Install the refraction sprite on Chromium; a no-op elsewhere. */
    function installRefractionFilters(mode) {
      if (mode !== MODES.refract || typeof document === 'undefined') return () => {};
      let host = null;
      let svg = null;
      try {
        host = document.body || document.documentElement;
        if (!host || typeof document.createElementNS !== 'function') return () => {};
        const filters = buildRefractionFilterDefs(document);
        if (filters.length === 0) return () => {};
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '0');
        svg.setAttribute('height', '0');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.setAttribute('data-refraction-loupe', 'filters');
        svg.setAttribute('style', 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none');
        svg.innerHTML = buildRefractionSpriteMarkup(filters);
        host.appendChild(svg);
        host.setAttribute('data-rl-refract', 'on');
        return () => {
          try {
            if (svg && svg.parentNode) svg.parentNode.removeChild(svg);
            if (host && host.getAttribute('data-rl-refract') === 'on') host.removeAttribute('data-rl-refract');
          } catch {
            // cleanup is best effort
          }
        };
      } catch {
        if (svg && svg.parentNode) svg.parentNode.removeChild(svg);
        if (host && host.getAttribute('data-rl-refract') === 'on') host.removeAttribute('data-rl-refract');
        return () => {};
      }
    }
    //#endregion

    //#region settings and mode helpers
    function clampSetting(value, fallback) {
      const raw = Number(value);
      if (!Number.isFinite(raw)) return fallback;
      return clamp(Math.round(raw), 0, 100);
    }

    function resolveSettings(raw) {
      const source = raw && typeof raw === 'object' ? raw : {};
      const magnify = clampSetting(source.magnify, DEFAULT_SETTINGS.magnify);
      const frost = clampSetting(source.frost, DEFAULT_SETTINGS.frost);
      const saturation = clampSetting(source.saturation, DEFAULT_SETTINGS.saturation);
      return {
        magnify,
        frost,
        saturation,
        magnifyK: (0.30 * magnify) / 100,
        blurPx: (8 * frost) / 100,
        saturate: 0.5 + saturation / 100,
        fallbackBlurPx: 8 + (10 * frost) / 100,
      };
    }

    /** Locally refract only on Chromium engines; other engines get the frosted fallback. */
    function detectRenderMode(nav) {
      try {
        if (!nav) return MODES.frost;
        const brands = nav.userAgentData && nav.userAgentData.brands;
        if (Array.isArray(brands) && brands.length > 0) {
          return brands.some((entry) => /Chromium/i.test(String(entry && entry.brand ? entry.brand : '')))
            ? MODES.refract
            : MODES.frost;
        }
        const ua = String(nav.userAgent || '');
        if (/Firefox\/|FxiOS\/|CriOS\//i.test(ua)) return MODES.frost;
        if (/(Chrome|Chromium|Edg|OPR|Brave)\/\d+/i.test(ua)) return MODES.refract;
        return MODES.frost;
      } catch {
        return MODES.frost;
      }
    }

    function buildBackdropCss(options = {}) {
      if (options.mode === MODES.refract) {
        const id = typeof options.planId === 'string' ? options.planId : '';
        if (!/^[A-Za-z0-9_-]+$/.test(id)) return 'none';
        return `blur(0px) url(#${id})`;
      }
      const resolved = options.resolved || resolveSettings({});
      return `blur(${resolved.fallbackBlurPx.toFixed(2)}px) saturate(${resolved.saturate.toFixed(2)})`;
    }

    function getViewport() {
      let width = 1024;
      let height = 768;
      try {
        if (typeof window !== 'undefined' && window) {
          const vv = window.visualViewport;
          width = Number(window.innerWidth) || width;
          height = Number(window.innerHeight) || height;
          if (vv && Number.isFinite(vv.width) && vv.width > 0) width = Math.min(width, Math.round(vv.width));
          if (vv && Number.isFinite(vv.height) && vv.height > 0) height = Math.min(height, Math.round(vv.height));
        }
      } catch {
        // keep the safe defaults
      }
      return { width: Math.max(1, width), height: Math.max(1, height) };
    }

    function clampPosition(x, y, viewport, size = LENS_SIZE, margin = 12) {
      const vw = Math.max(1, Number(viewport && viewport.width) || 0);
      const vh = Math.max(1, Number(viewport && viewport.height) || 0);
      const maxX = Math.max(margin, vw - size - margin);
      const maxY = Math.max(margin, vh - size - margin);
      const safeX = Number.isFinite(x) ? x : margin;
      const safeY = Number.isFinite(y) ? y : margin;
      return {
        x: Math.round(clamp(safeX, margin, maxX)),
        y: Math.round(clamp(safeY, margin, maxY)),
      };
    }

    function defaultPosition(viewport, size = LENS_SIZE) {
      const vw = Math.max(1, Number(viewport && viewport.width) || 0);
      const vh = Math.max(1, Number(viewport && viewport.height) || 0);
      const x = vw - size - Math.max(24, Math.round(vw * 0.04));
      const y = Math.round(vh * 0.22);
      return clampPosition(x, y, viewport, size);
    }

    function settingsButtonPosition(pos, viewport, size = LENS_SIZE, button = 32) {
      const cx = pos.x + size / 2;
      const cy = pos.y + size / 2;
      const offset = (size / 2 + 2) * Math.SQRT1_2;
      const rawX = cx + offset - button / 2;
      const rawY = cy - offset - button / 2;
      const vw = Math.max(1, Number(viewport && viewport.width) || 0);
      const vh = Math.max(1, Number(viewport && viewport.height) || 0);
      return {
        x: Math.round(clamp(rawX, 4, Math.max(4, vw - button - 4))),
        y: Math.round(clamp(rawY, 4, Math.max(4, vh - button - 4))),
      };
    }

    function positionSettingsPanel(pos, viewport, panel = { width: PANEL_WIDTH, height: PANEL_EST_HEIGHT }) {
      const vw = Math.max(1, Number(viewport && viewport.width) || 0);
      const vh = Math.max(1, Number(viewport && viewport.height) || 0);
      const gap = 12;
      let x = pos.x - panel.width - gap;
      if (x < gap) x = pos.x + LENS_SIZE + gap;
      x = clamp(x, gap, Math.max(gap, vw - panel.width - gap));
      const y = clamp(pos.y - 24, gap, Math.max(gap, vh - panel.height - gap));
      return { x: Math.round(x), y: Math.round(y) };
    }
    //#endregion

    //#region filter plan
    let filterSequence = 0;

    function nextFilterId() {
      filterSequence += 1;
      return `${FILTER_ID_PREFIX}${Date.now().toString(36)}-${filterSequence.toString(36)}`;
    }

    function formatNumber(value) {
      const n = Number.isFinite(value) ? value : 0;
      return String(Math.round(n * 1000) / 1000);
    }

    function escapeAttr(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    /**
     * Describe the SVG filter graph. Order is fixed:
     * feImage map -> feDisplacementMap -> optional feGaussianBlur ->
     * optional feColorMatrix saturate -> optional specular feImage + over.
     */
    function buildFilterPlan(options = {}) {
      const id = typeof options.id === 'string' && options.id ? options.id : nextFilterId();
      const width = Math.max(2, Math.round(options.width ?? FIELD_SIZE));
      const height = Math.max(2, Math.round(options.height ?? FIELD_SIZE));
      const strength = clamp(Number.isFinite(options.strength) ? options.strength : 1, 0, 8);
      const fieldScale = Math.max(0, Number.isFinite(options.fieldScale) ? options.fieldScale : 0);
      const scale = fieldScale * strength;
      const blur = Math.max(0, Number.isFinite(options.blur) ? options.blur : 0);
      const saturate = Math.max(0, Number.isFinite(options.saturate) ? options.saturate : 1);
      const specular = clamp01(options.specular === undefined ? 1 : options.specular);
      const dispHref = typeof options.dispHref === 'string' ? options.dispHref : '';
      const specHref = typeof options.specHref === 'string' ? options.specHref : '';
      const w = String(width);
      const hgt = String(height);
      const nodes = [];
      let current = 'SourceGraphic';

      nodes.push({
        tag: 'feImage',
        attrs: {
          href: dispHref,
          x: '0',
          y: '0',
          width: w,
          height: hgt,
          preserveAspectRatio: 'none',
          result: 'map',
        },
      });
      nodes.push({
        tag: 'feDisplacementMap',
        attrs: {
          in: 'SourceGraphic',
          in2: 'map',
          scale: formatNumber(scale),
          xChannelSelector: 'R',
          yChannelSelector: 'G',
          result: 'disp',
        },
      });
      current = 'disp';

      if (blur > 0.02) {
        nodes.push({
          tag: 'feGaussianBlur',
          attrs: {
            in: current,
            stdDeviation: formatNumber(blur),
            edgeMode: 'duplicate',
            result: 'frost',
          },
        });
        current = 'frost';
      }

      if (Math.abs(saturate - 1) > 0.001) {
        nodes.push({
          tag: 'feColorMatrix',
          attrs: {
            in: current,
            type: 'saturate',
            values: formatNumber(saturate),
            result: 'sat',
          },
        });
        current = 'sat';
      }

      if (specular > 0.001 && specHref) {
        nodes.push({
          tag: 'feImage',
          attrs: {
            href: specHref,
            x: '0',
            y: '0',
            width: w,
            height: hgt,
            preserveAspectRatio: 'none',
            result: 'spec',
          },
        });
        nodes.push({
          tag: 'feComposite',
          attrs: {
            in: 'spec',
            in2: current,
            operator: 'over',
            result: 'specular',
          },
        });
        current = 'specular';
      }

      const filterAttrs = {
        id,
        x: '0',
        y: '0',
        width: w,
        height: hgt,
        filterUnits: 'userSpaceOnUse',
        primitiveUnits: 'userSpaceOnUse',
        'color-interpolation-filters': 'sRGB',
      };
      const openTag = `<filter${Object.entries(filterAttrs).map(([key, value]) => ` ${key}="${escapeAttr(value)}"`).join('')}>`;
      const body = nodes.map((node) => {
        const attrs = Object.entries(node.attrs)
          .map(([key, value]) => ` ${key}="${escapeAttr(value)}"`)
          .join('');
        return `<${node.tag}${attrs}/>`;
      }).join('');
      const markup = `<defs>${openTag}${body}</filter></defs>`;

      return {
        id,
        width,
        height,
        scale,
        strength,
        blur,
        saturate,
        specular,
        filterAttrs,
        nodes,
        markup,
        lastResult: current,
      };
    }

    /** Browser-only thin adapter: encode an RGBA field as a PNG data URL. */
    function rgbaToPngDataUrl(doc, rgba, width, height) {
      try {
        if (!doc || typeof doc.createElement !== 'function') return null;
        const canvas = doc.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        if (typeof canvas.getContext !== 'function' || typeof canvas.toDataURL !== 'function') return null;
        const ctx = canvas.getContext('2d');
        if (!ctx || typeof ctx.createImageData !== 'function' || typeof ctx.putImageData !== 'function') return null;
        const image = ctx.createImageData(width, height);
        if (!image || !image.data || image.data.length !== rgba.length) return null;
        image.data.set(rgba);
        ctx.putImageData(image, 0, 0);
        const url = canvas.toDataURL('image/png');
        return typeof url === 'string' && url.startsWith('data:image/png') ? url : null;
      } catch {
        return null;
      }
    }
    //#endregion

    //#region store
    function createStore(initialMode) {
      let state = {
        open: false,
        settingsOpen: false,
        mode: initialMode === MODES.refract ? MODES.refract : MODES.frost,
        position: null,
        settings: { ...DEFAULT_SETTINGS },
      };
      let opener = null;
      const listeners = new Set();

      function emit() {
        for (const listener of Array.from(listeners)) {
          try {
            listener();
          } catch {
            // a broken subscriber must not stop the remaining subscribers
          }
        }
      }

      function update(patch) {
        state = { ...state, ...patch };
        emit();
      }

      return {
        getSnapshot() {
          return state;
        },
        subscribe(listener) {
          if (typeof listener !== 'function') return () => {};
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
        setOpener(element) {
          opener = element && typeof element === 'object' ? element : null;
        },
        focusOpener() {
          try {
            if (opener && opener.isConnected !== false && typeof opener.focus === 'function') {
              opener.focus({ preventScroll: true });
            }
          } catch {
            // ignore focus failures on detached elements
          }
        },
        toggleLens() {
          update({ open: !state.open, settingsOpen: false });
        },
        setOpen(open) {
          update({ open: !!open, settingsOpen: false });
        },
        toggleSettings() {
          if (!state.open) return;
          update({ settingsOpen: !state.settingsOpen });
        },
        setSettingsOpen(open) {
          update({ settingsOpen: !!open && state.open });
        },
        setSetting(key, value) {
          if (!Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key)) return;
          const next = clampSetting(value, state.settings[key]);
          if (next === state.settings[key]) return;
          update({ settings: { ...state.settings, [key]: next } });
        },
        resetSettings() {
          update({ settings: { ...DEFAULT_SETTINGS } });
        },
        setPosition(x, y) {
          const next = { x: Math.round(x), y: Math.round(y) };
          if (state.position && state.position.x === next.x && state.position.y === next.y) return;
          update({ position: next });
        },
      };
    }
    //#endregion

    //#region locale
    const ZH = {
      'action.label': '折射放大镜',
      'action.open': '打开折射放大镜',
      'action.close': '关闭折射放大镜',
      'lens.label': '折射放大镜，可拖动或使用方向键移动',
      'settings.open': '放大镜设置',
      'settings.close': '关闭设置',
      'settings.title': '放大镜设置',
      'settings.magnify': '放大强度',
      'settings.frost': '雾化程度',
      'settings.saturation': '颜色饱和度',
      'settings.reset': '恢复默认',
      'settings.privacy': '仅在本机页面内渲染；不读取页面文字，不截图，不持久化内容。',
      'mode.refract': '真折射 · Chromium 位移滤镜',
      'mode.fallback': '雾化备选 · 不折射',
      'mode.error': '无法创建位移贴图，已退回雾化。',
      'mode.magnifyDisabled': '雾化备选下放大强度不生效。',
    };
    const EN = {
      'action.label': 'Refraction loupe',
      'action.open': 'Open refraction loupe',
      'action.close': 'Close refraction loupe',
      'lens.label': 'Refraction loupe. Drag or use the arrow keys to move.',
      'settings.open': 'Loupe settings',
      'settings.close': 'Close settings',
      'settings.title': 'Loupe settings',
      'settings.magnify': 'Magnification strength',
      'settings.frost': 'Frost',
      'settings.saturation': 'Color saturation',
      'settings.reset': 'Reset to defaults',
      'settings.privacy': 'Renders locally in this page; no page text is read, no screenshots are taken, and nothing is persisted.',
      'mode.refract': 'Refraction · Chromium displacement filter',
      'mode.fallback': 'Frosted fallback · no refraction',
      'mode.error': 'Could not build the displacement map; using the frosted fallback.',
      'mode.magnifyDisabled': 'Magnification is inactive in the frosted fallback.',
    };
    //#endregion

    //#region styles and icons
    const GLASS_THEME_CSS = `
/* Blue liquid-glass canvas: vivid body gradient plus translucent surface tokens. */
html body {
  background-color: #dce9ff;
  background-image:
    radial-gradient(1100px 760px at 8% -6%, rgba(77, 107, 254, 0.42), transparent 60%),
    radial-gradient(900px 700px at 92% 8%, rgba(72, 160, 255, 0.34), transparent 58%),
    radial-gradient(1000px 820px at 78% 102%, rgba(59, 130, 246, 0.32), transparent 60%),
    radial-gradient(800px 600px at 20% 92%, rgba(139, 180, 255, 0.28), transparent 64%),
    radial-gradient(circle at center, rgba(255, 255, 255, 0.6) 0 1.4px, transparent 1.9px),
    linear-gradient(155deg, #eaf2ff 0%, #dae8ff 48%, #e5efff 100%);
  background-attachment: fixed;
  background-size: auto, auto, auto, auto, 28px 28px, cover;
  background-repeat: no-repeat, no-repeat, no-repeat, no-repeat, repeat, no-repeat;
  --rl-glass-sheen: radial-gradient(135% 165% at 10% -18%, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.24) 28%, rgba(255, 255, 255, 0) 56%), radial-gradient(85% 110% at 102% 104%, rgba(120, 200, 255, 0.42) 0%, rgba(120, 200, 255, 0) 58%), linear-gradient(140deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0.08) 42%, rgba(120, 180, 255, 0.24) 70%, rgba(255, 255, 255, 0.32) 100%);
  --rl-glass-sheen-hover: radial-gradient(135% 165% at 10% -18%, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.34) 30%, rgba(255, 255, 255, 0) 58%), radial-gradient(85% 110% at 102% 104%, rgba(140, 215, 255, 0.55) 0%, rgba(120, 200, 255, 0) 58%), linear-gradient(140deg, rgba(255, 255, 255, 0.48) 0%, rgba(255, 255, 255, 0.14) 42%, rgba(120, 180, 255, 0.3) 70%, rgba(255, 255, 255, 0.4) 100%);
  --rl-glass-sheen-active: linear-gradient(140deg, rgba(255, 255, 255, 0.32) 0%, rgba(255, 255, 255, 0.08) 45%, rgba(47, 87, 220, 0.2) 100%);
  --rl-glass-rim: inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 0 22px rgba(255, 255, 255, 0.24), inset 0 -1px 0 rgba(47, 87, 220, 0.12);
  --rl-glass-rim-hover: inset 0 1px 0 rgba(255, 255, 255, 1), inset 0 0 26px rgba(177, 215, 255, 0.4), inset 0 -1px 0 rgba(47, 87, 220, 0.2);
  --rl-glass-shadow: 0 12px 28px -6px rgba(20, 50, 160, 0.38), 0 0 22px -6px rgba(90, 145, 255, 0.34);
  --rl-glass-shadow-hover: 0 16px 34px -6px rgba(20, 50, 160, 0.48), 0 0 28px -4px rgba(90, 145, 255, 0.46);
}
html body[data-ds-dark-theme] {
  background-color: #070d1a;
  background-image:
    radial-gradient(1100px 760px at 8% -6%, rgba(86, 134, 254, 0.4), transparent 62%),
    radial-gradient(900px 700px at 92% 8%, rgba(59, 130, 246, 0.28), transparent 60%),
    radial-gradient(1000px 820px at 78% 102%, rgba(37, 99, 235, 0.32), transparent 64%),
    radial-gradient(760px 560px at 18% 88%, rgba(129, 140, 248, 0.22), transparent 66%),
    radial-gradient(circle at center, rgba(180, 210, 255, 0.28) 0 1.3px, transparent 1.8px),
    linear-gradient(155deg, #0d1830 0%, #070d1a 50%, #0b1630 100%);
  background-size: auto, auto, auto, auto, 28px 28px, cover;
  background-repeat: no-repeat, no-repeat, no-repeat, no-repeat, repeat, no-repeat;
  --rl-glass-sheen: radial-gradient(135% 165% at 10% -18%, rgba(255, 255, 255, 0.46) 0%, rgba(255, 255, 255, 0.14) 30%, rgba(255, 255, 255, 0) 55%), radial-gradient(85% 110% at 102% 104%, rgba(140, 200, 255, 0.3) 0%, rgba(140, 200, 255, 0) 58%), linear-gradient(140deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.06) 42%, rgba(122, 170, 255, 0.22) 70%, rgba(255, 255, 255, 0.16) 100%);
  --rl-glass-sheen-hover: radial-gradient(135% 165% at 10% -18%, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0.2) 32%, rgba(255, 255, 255, 0) 57%), radial-gradient(85% 110% at 102% 104%, rgba(140, 200, 255, 0.4) 0%, rgba(140, 200, 255, 0) 58%), linear-gradient(140deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.1) 42%, rgba(122, 170, 255, 0.3) 70%, rgba(255, 255, 255, 0.24) 100%);
  --rl-glass-sheen-active: linear-gradient(140deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.04) 45%, rgba(122, 170, 255, 0.24) 100%);
  --rl-glass-rim: inset 0 1px 0 rgba(255, 255, 255, 0.36), inset 0 0 22px rgba(122, 170, 255, 0.18), inset 0 -1px 0 rgba(122, 170, 255, 0.12);
  --rl-glass-rim-hover: inset 0 1px 0 rgba(255, 255, 255, 0.5), inset 0 0 26px rgba(122, 170, 255, 0.3), inset 0 -1px 0 rgba(122, 170, 255, 0.2);
  --rl-glass-shadow: 0 12px 28px -6px rgba(0, 0, 0, 0.55), 0 0 24px -6px rgba(70, 130, 255, 0.28);
  --rl-glass-shadow-hover: 0 16px 34px -6px rgba(0, 0, 0, 0.65), 0 0 30px -4px rgba(70, 130, 255, 0.4);
}
/* Animated liquid aurora behind the transparent panes. */
html body::before {
  content: '';
  position: fixed;
  inset: -22%;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(26% 32% at 16% 20%, rgba(77, 107, 254, 0.78), transparent 70%),
    radial-gradient(24% 30% at 84% 16%, rgba(56, 189, 248, 0.62), transparent 70%),
    radial-gradient(28% 34% at 76% 82%, rgba(139, 92, 246, 0.58), transparent 72%),
    radial-gradient(24% 28% at 22% 80%, rgba(59, 130, 246, 0.68), transparent 72%);
  filter: blur(30px) saturate(130%);
  opacity: 0.92;
  animation: rl-aurora-drift 16s ease-in-out infinite alternate;
}
html body[data-ds-dark-theme]::before {
  background:
    radial-gradient(26% 32% at 16% 20%, rgba(86, 134, 254, 0.7), transparent 70%),
    radial-gradient(24% 30% at 84% 16%, rgba(34, 211, 238, 0.4), transparent 70%),
    radial-gradient(28% 34% at 76% 82%, rgba(139, 92, 246, 0.52), transparent 72%),
    radial-gradient(24% 28% at 22% 80%, rgba(37, 99, 235, 0.62), transparent 72%);
  opacity: 0.88;
}
@keyframes rl-aurora-drift {
  0% { transform: translate3d(-2%, -1.5%, 0) scale(1); }
  50% { transform: translate3d(2%, 1.5%, 0) scale(1.07); }
  100% { transform: translate3d(-1%, 2%, 0) scale(1.03); }
}
/* Pointer-following soft light that makes the glass surfaces feel alive. */
html body::after {
  content: '';
  position: fixed;
  inset: 0;
  z-index: 2147483646;
  pointer-events: none;
  background: radial-gradient(600px circle at var(--rl-pointer-x, 28vw) var(--rl-pointer-y, 16vh), rgba(255, 255, 255, 0.4), rgba(150, 200, 255, 0.2) 36%, transparent 64%);
  mix-blend-mode: soft-light;
  opacity: 0.95;
}
html body[data-ds-dark-theme]::after {
  background: radial-gradient(620px circle at var(--rl-pointer-x, 28vw) var(--rl-pointer-y, 16vh), rgba(180, 212, 255, 0.36), rgba(96, 150, 255, 0.16) 36%, transparent 64%);
}
/* Water-drop click feedback: an inline droplet highlight and expanding rings. */
.rl-drop-layer {
  position: fixed;
  inset: 0;
  z-index: 2147483645;
  overflow: hidden;
  pointer-events: none;
}
.rl-drop {
  position: fixed;
  left: 0;
  top: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}
.rl-drop-core {
  position: absolute;
  left: 0;
  top: 0;
  width: 36px;
  height: 36px;
  margin: -18px 0 0 -18px;
  border-radius: 50%;
  background: radial-gradient(circle at 34% 28%, rgba(255, 255, 255, 0.98) 0%, rgba(214, 234, 255, 0.88) 20%, rgba(122, 172, 255, 0.5) 46%, rgba(77, 107, 254, 0.22) 66%, rgba(77, 107, 254, 0) 74%);
  box-shadow: 0 0 16px rgba(86, 134, 254, 0.4), inset 0 1px 3px rgba(255, 255, 255, 0.9);
  animation: rl-water-core 620ms cubic-bezier(0.2, 0.9, 0.3, 1.05) forwards;
}
.rl-drop-ring {
  position: absolute;
  left: 0;
  top: 0;
  width: 44px;
  height: 44px;
  margin: -22px 0 0 -22px;
  border-radius: 50%;
  border: 1.5px solid rgba(118, 166, 255, 0.75);
  box-shadow: 0 0 12px rgba(77, 107, 254, 0.35), inset 0 1px 2px rgba(255, 255, 255, 0.65);
  opacity: 0;
  animation: rl-water-ring 680ms cubic-bezier(0.16, 0.8, 0.3, 1) forwards;
}
.rl-drop-ring--late {
  animation-delay: 80ms;
  border-color: rgba(255, 255, 255, 0.7);
}
@keyframes rl-water-core {
  0% { transform: scale(0.2); opacity: 0.95; }
  30% { transform: scale(1.18, 1.06); opacity: 0.9; }
  55% { transform: scale(0.9, 1.04); opacity: 0.65; }
  75% { transform: scale(1.35, 1.2); opacity: 0.3; }
  100% { transform: scale(1.9); opacity: 0; }
}
@keyframes rl-water-ring {
  0% { transform: scale(0.15); opacity: 0.85; }
  45% { transform: scale(1.05); opacity: 0.55; }
  100% { transform: scale(2.1); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .rl-drop-core, .rl-drop-ring {
    animation: none !important;
    display: none;
  }
  html body::before {
    animation: none !important;
  }
}
/* Frosted composer capsule: blur lives on a dedicated layer, like the host's
   own MenuSurface material, so nested menus keep their own blur and fixed layers. */
html body [data-composer-card] {
  isolation: isolate;
  background: transparent;
  box-shadow: var(--dsw-elevation-soft, 0 6px 24px rgba(38, 74, 150, 0.12)),
    inset 0 1px 0 rgba(255, 255, 255, 0.6),
    inset 0 0 0 1px rgba(77, 107, 254, 0.12);
}
html body [data-composer-card]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background: var(--dsw-specific-input-major);
  backdrop-filter: blur(26px) saturate(180%);
  -webkit-backdrop-filter: blur(26px) saturate(180%);
}
html body[data-ds-dark-theme] [data-composer-card] {
  box-shadow: var(--dsw-elevation-soft, 0 6px 24px rgba(0, 0, 0, 0.35)),
    inset 0 1px 0 rgba(255, 255, 255, 0.12),
    inset 0 0 0 1px rgba(122, 170, 255, 0.16);
}
/* Settings modal panel: blur on a dedicated backdrop layer keeps the host grid intact. */
html body [data-shortcut-modal="settings"] {
  isolation: isolate;
  background: transparent;
  box-shadow: var(--dsw-elevation-prominent, 0 24px 60px rgba(15, 35, 80, 0.24)),
    inset 0 1px 0 rgba(255, 255, 255, 0.55),
    inset 0 0 0 1px rgba(77, 107, 254, 0.14);
}
html body [data-shortcut-modal="settings"]::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  background: var(--dsw-alias-bg-layer-2);
  backdrop-filter: blur(32px) saturate(180%);
  -webkit-backdrop-filter: blur(32px) saturate(180%);
}
html body[data-ds-dark-theme] [data-shortcut-modal="settings"] {
  box-shadow: var(--dsw-elevation-prominent, 0 24px 60px rgba(0, 0, 0, 0.5)),
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 0 0 1px rgba(122, 170, 255, 0.18);
}
/* Menus, popovers and dropdowns keep the host's backdrop blur; add a glass rim
   above the material without touching the host elevation shadow. */
html body [data-menu-material]::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.38), inset 0 0 0 1px rgba(77, 107, 254, 0.1);
}
html body[data-ds-dark-theme] [data-menu-material]::after {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), inset 0 0 0 1px rgba(122, 170, 255, 0.14);
}
/* Every button, tab, toggle, input, card and badge gets the liquid-glass material.
   Menu rows stay inside their already-frosted menu surface and are excluded. */
html body button:not(.rl-footer-btn, .rl-settings-btn, .rl-icon-btn, .rl-reset, [role="switch"], [data-menu-material] *, [data-menu-backing] *, [role="menu"] *, [role="listbox"] *, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [data-window-drag] > button, [data-json-expander]),
html body [role="button"]:not(button, [data-menu-material] *, [role="menu"] *, [role="listbox"] *, [data-json-expander]),
html body [role="tab"],
html body summary,
html body [data-plugin-package] {
  backdrop-filter: blur(14px) saturate(150%);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim), var(--rl-glass-shadow);
}
html body button:not(.rl-footer-btn, .rl-settings-btn, .rl-icon-btn, .rl-reset, [role="switch"], [data-menu-material] *, [data-menu-backing] *, [role="menu"] *, [role="listbox"] *, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [data-window-drag] > button, [data-json-expander]):not(:disabled):hover,
html body [role="button"]:not(button, [data-menu-material] *, [role="menu"] *, [role="listbox"] *, [data-json-expander]):not([aria-disabled="true"]):hover,
html body [role="tab"]:not(:disabled):not([aria-disabled="true"]):hover,
html body summary:hover,
html body [data-plugin-package]:hover {
  background-image: var(--rl-glass-sheen-hover);
  box-shadow: var(--rl-glass-rim-hover), var(--rl-glass-shadow-hover);
}
html body button:not(.rl-footer-btn, .rl-settings-btn, .rl-icon-btn, .rl-reset, [role="switch"], [data-menu-material] *, [data-menu-backing] *, [role="menu"] *, [role="listbox"] *, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [data-window-drag] > button, [data-json-expander]):not(:disabled):active,
html body [role="button"]:not(button, [data-menu-material] *, [role="menu"] *, [role="listbox"] *, [data-json-expander]):not([aria-disabled="true"]):active,
html body [role="tab"]:not(:disabled):not([aria-disabled="true"]):active,
html body summary:active {
  background-image: var(--rl-glass-sheen-active);
}
/* Text fields, textareas and search fields. */
html body input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"], [type="submit"], [type="button"], [type="reset"]),
html body textarea,
html body textarea[class],
html body select,
html body select[class] {
  backdrop-filter: blur(12px) saturate(150%);
  -webkit-backdrop-filter: blur(12px) saturate(150%);
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 76%, transparent);
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim);
  border-color: var(--dsw-alias-border-l3);
}
html body span:has(> input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"])),
html body [data-search-field] {
  backdrop-filter: blur(14px) saturate(150%);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent);
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim), var(--rl-glass-shadow);
  border-color: var(--dsw-alias-border-l3);
}
html body span:has(> input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"])) > input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"]),
html body [data-search-field] > input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"]) {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  background-color: transparent;
  background-image: none;
  box-shadow: none;
}
html body input[type="checkbox"] {
  backdrop-filter: blur(8px) saturate(150%);
  -webkit-backdrop-filter: blur(8px) saturate(150%);
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim);
}
/* Switches: glass track, blue glass when checked, host-token glass thumb. */
html body button[role="switch"] {
  backdrop-filter: blur(12px) saturate(160%);
  -webkit-backdrop-filter: blur(12px) saturate(160%);
  background-color: var(--dsw-alias-border-l4);
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim), var(--rl-glass-shadow);
}
html body button[role="switch"][aria-checked="true"] {
  background-color: var(--dsw-alias-button-primary-fill);
  background-image: var(--rl-glass-sheen-hover);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 2px 8px rgba(38, 74, 150, 0.16);
}
html body button[role="switch"][aria-checked="false"][type="button"] > span:only-child {
  box-shadow: 0 1px 3px rgba(15, 35, 80, 0.22);
}
html body button[role="switch"][aria-checked="true"][type="button"] > span:only-child {
  background-color: var(--dsw-alias-label-primary-foreground);
  box-shadow: 0 1px 3px rgba(15, 35, 80, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.6);
}
/* Segmented tabs and selected tabs (tablists with an indicator span). */
html body [role="tablist"]:has(> span[aria-hidden="true"]) {
  backdrop-filter: blur(16px) saturate(155%);
  -webkit-backdrop-filter: blur(16px) saturate(155%);
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 72%, transparent);
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim), var(--rl-glass-shadow);
}
html body [role="tablist"]:has(> span[aria-hidden="true"]) > [role="tab"][aria-selected="true"] {
  background-color: var(--dsw-alias-state-business-tertiary);
  background-image: var(--rl-glass-sheen-hover);
  box-shadow: var(--rl-glass-rim-hover), var(--rl-glass-shadow-hover);
}
/* Menu rows become glass tiles inside the frosted menu without a second blur layer. */
html body [data-menu-material] :is(button, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]),
html body [role="menu"] :is(button, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]) {
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim);
}
html body [data-menu-material] :is(button, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]):not(:disabled):hover,
html body [role="menu"] :is(button, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]):not(:disabled):hover {
  background-image: var(--rl-glass-sheen-hover);
  box-shadow: var(--rl-glass-rim-hover);
}
/* Tags, badges, pills, chips, tooltips, popovers and listboxes. */
html body [class$="_tag"], html body [class*="_tag "],
html body [class$="_badge"], html body [class*="_badge "],
html body [class$="_pill"], html body [class*="_pill "],
html body [data-composer-chip],
html body [data-quote-popover],
html body [data-quote-preview],
html body [role="tooltip"],
html body [role="listbox"]:not([data-menu-material]) {
  backdrop-filter: blur(12px) saturate(150%);
  -webkit-backdrop-filter: blur(12px) saturate(150%);
  background-image: var(--rl-glass-sheen);
  box-shadow: var(--rl-glass-rim);
}
html body input[type="range"] {
  accent-color: var(--dsw-alias-state-business-primary);
}
/* Real optical displacement refraction on Chromium. The filter sprite is
   installed by apply() only when the browser is Chromium (body[data-rl-refract]). */
html body[data-rl-refract="on"] {
  --dsw-menu-backdrop-filter: blur(0px) url(#rl-refract-card);
}
html body[data-rl-refract="on"] button:not(.rl-footer-btn, .rl-settings-btn, .rl-icon-btn, .rl-reset, [role="switch"], [data-menu-material] *, [data-menu-backing] *, [role="menu"] *, [role="listbox"] *, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [data-window-drag] > button, [data-json-expander]),
html body[data-rl-refract="on"] [role="button"]:not(button, [data-menu-material] *, [role="menu"] *, [role="listbox"] *, [data-json-expander]),
html body[data-rl-refract="on"] [role="tab"],
html body[data-rl-refract="on"] summary,
html body[data-rl-refract="on"] input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"], [type="submit"], [type="button"], [type="reset"]),
html body[data-rl-refract="on"] textarea,
html body[data-rl-refract="on"] select,
html body[data-rl-refract="on"] span:has(> input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"])),
html body[data-rl-refract="on"] [data-search-field],
html body[data-rl-refract="on"] button[role="switch"],
html body[data-rl-refract="on"] [role="tablist"]:has(> span[aria-hidden="true"]),
html body[data-rl-refract="on"] input[type="checkbox"],
html body[data-rl-refract="on"] [class$="_tag"], html body[data-rl-refract="on"] [class*="_tag "],
html body[data-rl-refract="on"] [class$="_badge"], html body[data-rl-refract="on"] [class*="_badge "],
html body[data-rl-refract="on"] [class$="_pill"], html body[data-rl-refract="on"] [class*="_pill "],
html body[data-rl-refract="on"] [data-composer-chip],
html body[data-rl-refract="on"] [role="tooltip"],
html body[data-rl-refract="on"] .rl-footer-btn,
html body[data-rl-refract="on"] .rl-settings-btn {
  backdrop-filter: blur(0px) url(#rl-refract-button);
  -webkit-backdrop-filter: blur(0px) url(#rl-refract-button);
}
html body[data-rl-refract="on"] span:has(> input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"])) > input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"]),
html body[data-rl-refract="on"] [data-search-field] > input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"]) {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
html body[data-rl-refract="on"] button:not(.rl-icon-btn, .rl-reset, [role="switch"], [data-menu-material] *, [data-menu-backing] *, [role="menu"] *, [role="listbox"] *, [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [data-window-drag] > button, [data-json-expander]):active,
html body[data-rl-refract="on"] [role="button"]:not(button, [data-menu-material] *, [role="menu"] *, [role="listbox"] *, [data-json-expander]):active,
html body[data-rl-refract="on"] [role="tab"]:not([aria-disabled="true"]):active,
html body[data-rl-refract="on"] summary:active,
html body[data-rl-refract="on"] .rl-footer-btn:active,
html body[data-rl-refract="on"] .rl-settings-btn:active {
  backdrop-filter: blur(0px) url(#rl-refract-button-press);
  -webkit-backdrop-filter: blur(0px) url(#rl-refract-button-press);
}
html body[data-rl-refract="on"] [data-composer-card]::before {
  backdrop-filter: blur(0px) url(#rl-refract-composer);
  -webkit-backdrop-filter: blur(0px) url(#rl-refract-composer);
}
html body[data-rl-refract="on"] [data-shortcut-modal="settings"]::before {
  backdrop-filter: blur(0px) url(#rl-refract-panel);
  -webkit-backdrop-filter: blur(0px) url(#rl-refract-panel);
}
html body[data-rl-refract="on"] [data-plugin-package],
html body[data-rl-refract="on"] [data-quote-popover],
html body[data-rl-refract="on"] [data-quote-preview],
html body[data-rl-refract="on"] [role="listbox"]:not([data-menu-material]),
html body[data-rl-refract="on"] .rl-panel {
  backdrop-filter: blur(0px) url(#rl-refract-card);
  -webkit-backdrop-filter: blur(0px) url(#rl-refract-card);
}
/* Every corner is rounded: soft squircle-like radii on all controls and glass surfaces. */
html body button,
html body [role="button"],
html body [role="tab"],
html body summary,
html body [data-plugin-package],
html body [data-composer-chip],
html body [data-quote-popover],
html body [data-quote-preview],
html body [role="tooltip"],
html body [role="listbox"],
html body [data-search-field],
html body input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"], [type="submit"], [type="button"], [type="reset"]),
html body textarea,
html body select,
html body span:has(> input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"])),
html body [class$="_tag"], html body [class*="_tag "],
html body [class$="_badge"], html body [class*="_badge "],
html body [class$="_pill"], html body [class*="_pill "] {
  border-radius: 16px !important;
}
html body [data-menu-material],
html body [data-menu-backing],
html body [role="listbox"],
html body [data-quote-popover],
html body [data-quote-preview],
html body .rl-panel {
  border-radius: 18px !important;
}
html body button[role="switch"],
html body [role="tablist"]:has(> span[aria-hidden="true"]),
html body [role="tablist"]:has(> span[aria-hidden="true"]) > [role="tab"],
html body [class$="_tag"], html body [class*="_tag "],
html body [class$="_badge"], html body [class*="_badge "],
html body [class$="_pill"], html body [class*="_pill "],
html body button:has(img),
html body input[type="radio"] {
  border-radius: 999px !important;
}
html body button[role="switch"] > span:only-child,
html body .rl-settings-btn,
html body .rl-lens,
html body .rl-drop-core,
html body .rl-drop-ring {
  border-radius: 50% !important;
}
html body input[type="checkbox"] {
  border-radius: 6px !important;
}
html body [data-composer-card],
html body [data-shortcut-modal="settings"] {
  border-radius: 28px !important;
}
html body [data-composer-card]::before,
html body [data-shortcut-modal="settings"]::before {
  border-radius: inherit !important;
}
html body [role="tooltip"],
html body summary {
  border-radius: 12px !important;
}
html body ::-webkit-scrollbar-thumb {
  border-radius: 999px !important;
}
/* Keep text clear of rounded corners by preserving comfortable inner spacing. */
html body [role="tab"] {
  padding-inline: 16px !important;
}
html body button:not(:has(svg)),
html body button:has(span:not(:has(svg))),
html body [role="button"]:not(button):not(:has(svg)):not([data-json-expander]) {
  padding-inline: 14px !important;
}
html body summary {
  padding: 10px 16px !important;
}
html body [class$="_tag"], html body [class*="_tag "],
html body [class$="_badge"], html body [class*="_badge "],
html body [class$="_pill"], html body [class*="_pill "],
html body [data-composer-chip] {
  padding-inline: 10px !important;
}
html body input:not([type="checkbox"], [type="radio"], [type="range"], [type="hidden"], [type="file"], [type="submit"], [type="button"], [type="reset"]) {
  padding-inline: 14px !important;
}
html body textarea,
html body select {
  padding-inline: 14px !important;
}
html body [data-search-field] {
  padding-inline: 12px !important;
}
html body [data-search-field] > input {
  padding-inline: 0 !important;
}
html body [data-composer-input][contenteditable="true"] {
  padding-left: 18px !important;
}
html body .rl-footer-btn {
  padding-inline: 14px;
}
@media (prefers-reduced-transparency: reduce) {
  html body {
    --dsw-alias-bg-base: rgba(240, 246, 255, 0.98) !important;
    --dsw-alias-bg-layer-1: rgba(248, 251, 255, 0.98) !important;
    --dsw-alias-bg-layer-2: rgba(242, 248, 255, 0.98) !important;
    --dsw-alias-bg-layer-3: rgba(228, 240, 255, 0.98) !important;
    --dsw-alias-bg-overlay: rgba(244, 249, 255, 0.98) !important;
    --dsw-specific-sidebar-fill: rgba(224, 237, 255, 0.98) !important;
    --dsw-specific-input-major: rgba(250, 252, 255, 0.98) !important;
    --dsw-menu-surface-fill: rgba(246, 250, 255, 0.98) !important;
    --dsw-specific-menu: rgba(246, 250, 255, 0.98) !important;
    --dsw-alias-card-fill: rgba(247, 251, 255, 0.98) !important;
    --dsw-alias-card-fill-hover: rgba(247, 251, 255, 0.98) !important;
    --dsw-alias-card-tile-fill: rgba(247, 251, 255, 0.98) !important;
    --dsw-alias-settings-card-fill: rgba(244, 250, 255, 0.98) !important;
  }
  html body[data-ds-dark-theme] {
    --dsw-alias-bg-base: rgba(9, 15, 27, 0.98) !important;
    --dsw-alias-bg-layer-1: rgba(17, 27, 45, 0.98) !important;
    --dsw-alias-bg-layer-2: rgba(20, 31, 52, 0.98) !important;
    --dsw-alias-bg-layer-3: rgba(26, 39, 64, 0.98) !important;
    --dsw-alias-bg-overlay: rgba(16, 25, 42, 0.98) !important;
    --dsw-specific-sidebar-fill: rgba(10, 18, 33, 0.98) !important;
    --dsw-specific-input-major: rgba(17, 28, 46, 0.98) !important;
    --dsw-menu-surface-fill: rgba(14, 23, 40, 0.98) !important;
    --dsw-specific-menu: rgba(14, 23, 40, 0.98) !important;
    --dsw-alias-card-fill: rgba(21, 34, 57, 0.98) !important;
    --dsw-alias-card-fill-hover: rgba(21, 34, 57, 0.98) !important;
    --dsw-alias-card-tile-fill: rgba(23, 37, 62, 0.98) !important;
    --dsw-alias-settings-card-fill: rgba(20, 32, 53, 0.98) !important;
  }
  html body[data-rl-refract="on"] {
    --dsw-menu-backdrop-filter: none !important;
  }
  html body [data-composer-card]::before,
  html body [data-shortcut-modal="settings"]::before,
  html body button,
  html body [role="button"],
  html body [role="tab"],
  html body [role="tablist"],
  html body summary,
  html body input,
  html body textarea,
  html body select,
  html body [data-search-field],
  html body span:has(> input),
  html body [data-plugin-package],
  html body [class$="_tag"], html body [class*="_tag "],
  html body [class$="_badge"], html body [class*="_badge "],
  html body [class$="_pill"], html body [class*="_pill "],
  html body [data-composer-chip],
  html body [data-quote-popover],
  html body [data-quote-preview],
  html body [role="tooltip"],
  html body [role="listbox"],
  html body .rl-footer-btn,
  html body .rl-settings-btn,
  html body .rl-panel {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  html body::after {
    display: none;
  }
  html body::before {
    display: none;
  }
}
`;

    const CSS_TEXT = `
${GLASS_THEME_CSS}
.rl-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 20; font-family: inherit; }
.rl-defs { position: absolute; width: 0; height: 0; overflow: hidden; pointer-events: none; }
.rl-lens {
  position: fixed; top: 0; left: 0; width: ${LENS_SIZE}px; height: ${LENS_SIZE}px;
  box-sizing: border-box; border-radius: 50%; overflow: hidden; isolation: isolate;
  pointer-events: auto; touch-action: none; user-select: none; -webkit-user-select: none;
  cursor: grab; will-change: transform; outline: none; border: 1px solid rgba(255, 255, 255, 0.42);
  background: rgba(255, 255, 255, 0.03);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28), inset 0 0 0 1px rgba(255, 255, 255, 0.2);
}
.rl-lens:active { cursor: grabbing; }
.rl-lens:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6); outline-offset: 3px; }
.rl-lens::after {
  content: ''; position: absolute; inset: 0; border-radius: 50%; pointer-events: none;
  background: radial-gradient(120% 120% at 28% 22%, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.04) 38%, rgba(255, 255, 255, 0) 62%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.32), inset 0 0 18px rgba(255, 255, 255, 0.14);
}
.rl-settings-btn {
  position: fixed; top: 0; left: 0; width: 32px; height: 32px; padding: 0; display: inline-flex;
  align-items: center; justify-content: center; border-radius: 50%; cursor: pointer; pointer-events: auto;
  color: var(--dsw-alias-label-primary, #1f2329);
  border: 1px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.3));
  background: var(--dsw-alias-bg-overlay, rgba(255, 255, 255, 0.9));
  backdrop-filter: blur(14px) saturate(150%); -webkit-backdrop-filter: blur(14px) saturate(150%);
  box-shadow: 0 4px 14px rgba(38, 74, 150, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.45);
  will-change: transform; transition: background-color 120ms ease;
}
.rl-settings-btn:hover { background: var(--dsw-alias-button-floating-hover, var(--dsw-alias-bg-layer-2, rgba(240, 240, 240, 0.95))); }
.rl-settings-btn:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6); outline-offset: 2px; }
.rl-panel {
  position: fixed; top: 0; left: 0; width: ${PANEL_WIDTH}px; max-width: calc(100vw - 24px); max-height: calc(100vh - 24px);
  overflow-y: auto; box-sizing: border-box; padding: 14px 16px 16px; pointer-events: auto; z-index: 3;
  border-radius: var(--dsw-radius-lg, 16px);
  border: 1px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.3));
  background: var(--dsw-alias-bg-overlay, rgba(255, 255, 255, 0.94));
  color: var(--dsw-alias-label-primary, #1f2329);
  backdrop-filter: blur(22px) saturate(165%); -webkit-backdrop-filter: blur(22px) saturate(165%);
  box-shadow: 0 18px 48px rgba(15, 35, 80, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.45);
  font-size: 13px; line-height: 1.45; outline: none;
}
.rl-panel-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.rl-panel-title { margin: 0; font-size: 15px; font-weight: 600; line-height: 22px; }
.rl-icon-btn {
  flex: none; width: 32px; height: 32px; padding: 0; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: var(--dsw-radius-md, 10px); background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.rl-icon-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.12)); color: var(--dsw-alias-label-primary, #1f2329); }
.rl-icon-btn:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6); outline-offset: 2px; }
.rl-mode {
  display: flex; align-items: center; gap: 7px; margin: 0 0 12px; padding: 6px 10px; border-radius: 999px;
  font-size: 12px; line-height: 18px; width: fit-content; max-width: 100%; box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.28));
  color: var(--dsw-alias-label-secondary, #4b5563);
  background: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.08));
}
.rl-mode-dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--dsw-alias-label-tertiary, #9ca3af); }
.rl-mode--refract .rl-mode-dot { background: var(--dsw-alias-state-business-primary, #4176e6); }
.rl-field { display: block; margin: 0 0 12px; }
.rl-field-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
.rl-field-label { font-size: 13px; color: var(--dsw-alias-label-primary, #1f2329); }
.rl-field-value { font-size: 12px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary, #6b7280); }
.rl-range { display: block; width: 100%; margin: 0; accent-color: var(--dsw-alias-state-business-primary, #4176e6); cursor: pointer; }
.rl-range:disabled { cursor: not-allowed; opacity: 0.45; }
.rl-range:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6); outline-offset: 4px; border-radius: 4px; }
.rl-hint, .rl-alert, .rl-note { margin: 4px 0 10px; font-size: 12px; line-height: 1.45; color: var(--dsw-alias-label-secondary, #6b7280); }
.rl-alert { color: var(--dsw-alias-label-primary, #b42318); }
.rl-panel-foot { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
.rl-reset {
  appearance: none; border: 1px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.3)); background: transparent;
  color: var(--dsw-alias-label-primary, #1f2329); font: inherit; font-size: 12px; line-height: 18px;
  height: 30px; padding: 0 10px; border-radius: var(--dsw-radius-md, 8px); cursor: pointer;
}
.rl-reset:hover { background: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.12)); }
.rl-reset:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6); outline-offset: 2px; }
.rl-note { margin: 8px 0 0; width: 100%; }
.rl-footer { display: flex; align-items: center; width: 100%; min-width: 0; }
.rl-footer--rail { width: auto; justify-content: center; }
.rl-footer-btn {
  appearance: none; color: var(--dsw-alias-label-primary, #1f2329);
  font: inherit; font-size: 14px; line-height: 22px; cursor: pointer; display: inline-flex; align-items: center;
  gap: 8px; height: 36px; min-width: 36px; padding: 0 10px; border-radius: var(--dsw-radius-md, 10px);
  box-sizing: border-box; backdrop-filter: blur(14px) saturate(150%); -webkit-backdrop-filter: blur(14px) saturate(150%);
  border: 1px solid var(--dsw-alias-border-l3, rgba(127, 127, 127, 0.3));
  background: var(--dsw-alias-button-floating-fill, rgba(255, 255, 255, 0.6));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
.rl-footer--wide .rl-footer-btn { flex: 1 1 auto; justify-content: flex-start; }
.rl-footer--rail .rl-footer-btn { width: 36px; padding: 0; justify-content: center; }
.rl-footer-btn:hover { background: var(--dsw-alias-button-floating-hover, var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.12))); }
.rl-footer-btn:active { background: var(--dsw-alias-bg-layer-3, rgba(127, 127, 127, 0.18)); }
.rl-footer-btn:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6); outline-offset: 2px; }
.rl-footer-btn[aria-pressed="true"] {
  color: var(--dsw-alias-label-primary, #1f2329);
  border-color: var(--dsw-alias-border-selected, rgba(65, 118, 230, 0.7));
  background: var(--dsw-alias-state-business-tertiary, rgba(65, 118, 230, 0.12));
}
.rl-footer-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (prefers-reduced-motion: reduce) {
  .rl-footer-btn, .rl-settings-btn { transition: none; }
}
`;

    function LensIcon({ size = 18 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      },
        h('circle', { cx: 10.5, cy: 10.5, r: 6.5 }),
        h('path', { d: 'M15.4 15.4 20 20' }),
        h('path', { d: 'M8.1 10.6c.1-1.5 1.2-2.6 2.7-2.7', opacity: 0.75 }),
      );
    }

    function GearIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      },
        h('path', { d: 'M4 7h9' }),
        h('circle', { cx: 16, cy: 7, r: 2.2 }),
        h('path', { d: 'M20 17h-9' }),
        h('circle', { cx: 8, cy: 17, r: 2.2 }),
      );
    }

    function CloseIcon({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 2, strokeLinecap: 'round', 'aria-hidden': true, focusable: false,
      },
        h('path', { d: 'M6 6l12 12' }),
        h('path', { d: 'M18 6L6 18' }),
      );
    }
    //#endregion

    //#region components
    function createFooterAction(store) {
      function FooterAction(props) {
        const t = typeof props.t === 'function' ? props.t : (key) => key;
        const wide = props.wide === true;
        const state = React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
        const open = state.open === true;
        const label = String(t('action.label'));
        const hint = String(open ? t('action.close') : t('action.open'));
        return h('div', { className: `rl-footer ${wide ? 'rl-footer--wide' : 'rl-footer--rail'}` },
          h('button', {
            type: 'button',
            className: 'rl-footer-btn',
            'aria-label': label,
            'aria-pressed': open,
            title: hint,
            onClick: (event) => {
              store.setOpener(event.currentTarget);
              store.toggleLens();
            },
          },
            h(LensIcon, { size: 18 }),
            wide ? h('span', { className: 'rl-footer-label' }, label) : null,
          ),
        );
      }
      return FooterAction;
    }

    function createOverlay(store) {
      function Overlay(props) {
        const t = typeof props.t === 'function' ? props.t : (key) => key;
        const state = React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
        const uid = React.useId();
        const lensRef = React.useRef(null);
        const settingsBtnRef = React.useRef(null);
        const panelRef = React.useRef(null);
        const dragRef = React.useRef(null);
        const [plan, setPlan] = React.useState(null);
        const [engineError, setEngineError] = React.useState(null);
        const settings = state.settings;
        const resolved = resolveSettings(settings);
        const open = state.open === true;
        const position = state.position;
        const hasPosition = position !== null && typeof position === 'object';
        const refractActive = state.mode === MODES.refract && engineError === null;
        const effectiveMode = refractActive ? MODES.refract : MODES.frost;

        const ids = React.useMemo(() => ({
          title: `${uid}-title`,
          panel: `${uid}-panel`,
          magnify: `${uid}-magnify`,
          frost: `${uid}-frost`,
          saturation: `${uid}-saturation`,
          magnifyNote: `${uid}-magnify-note`,
        }), [uid]);

        // Keep the lens inside the viewport as the window resizes.
        React.useEffect(() => {
          if (!open) return undefined;
          const applyViewport = () => {
            const viewport = getViewport();
            const current = store.getSnapshot().position;
            const base = current || defaultPosition(viewport, LENS_SIZE);
            const next = clampPosition(base.x, base.y, viewport, LENS_SIZE);
            store.setPosition(next.x, next.y);
          };
          applyViewport();
          window.addEventListener('resize', applyViewport);
          const vv = window.visualViewport;
          if (vv && typeof vv.addEventListener === 'function') vv.addEventListener('resize', applyViewport);
          return () => {
            window.removeEventListener('resize', applyViewport);
            if (vv && typeof vv.removeEventListener === 'function') vv.removeEventListener('resize', applyViewport);
          };
        }, [open]);

        // Move keyboard focus into the lens when it opens.
        React.useEffect(() => {
          if (!open || !hasPosition) return;
          const element = lensRef.current;
          if (element && typeof element.focus === 'function') {
            try {
              element.focus({ preventScroll: true });
            } catch {
              element.focus();
            }
          }
        }, [open, hasPosition]);

        // Rebuild the displacement/specular maps on settings or mode changes.
        React.useEffect(() => {
          if (!open) {
            setPlan((previous) => (previous === null ? previous : null));
            setEngineError(null);
            return undefined;
          }
          if (state.mode !== MODES.refract) {
            setPlan((previous) => (previous === null ? previous : null));
            setEngineError(null);
            return undefined;
          }
          let cancelled = false;
          let rafId = 0;
          const schedule = typeof requestAnimationFrame === 'function'
            ? (fn) => requestAnimationFrame(fn)
            : (fn) => setTimeout(fn, 16);
          const cancel = typeof cancelAnimationFrame === 'function'
            ? (id) => cancelAnimationFrame(id)
            : (id) => clearTimeout(id);
          rafId = schedule(() => {
            if (cancelled) return;
            try {
              const field = computeLensField({
                width: FIELD_SIZE,
                height: FIELD_SIZE,
                ior: OPTICS.ior,
                thickness: OPTICS.thickness,
                bezel: OPTICS.bezel,
                magnify: resolved.magnifyK,
                specular: 1,
              });
              const doc = lensRef.current && lensRef.current.ownerDocument
                ? lensRef.current.ownerDocument
                : document;
              const dispHref = rgbaToPngDataUrl(doc, field.disp, field.width, field.height);
              if (!dispHref) throw new Error('displacement-map-unavailable');
              const specHref = rgbaToPngDataUrl(doc, field.spec, field.width, field.height) || '';
              const nextPlan = buildFilterPlan({
                id: nextFilterId(),
                width: field.width,
                height: field.height,
                fieldScale: field.scale,
                strength: 1,
                blur: resolved.blurPx,
                saturate: resolved.saturate,
                specular: 1,
                dispHref,
                specHref,
              });
              if (cancelled) return;
              setEngineError(null);
              setPlan(nextPlan);
            } catch {
              if (cancelled) return;
              setPlan(null);
              setEngineError('render-failed');
            }
          });
          return () => {
            cancelled = true;
            cancel(rafId);
          };
        }, [open, state.mode, resolved.magnify, resolved.frost, resolved.saturation]);

        // Apply the backdrop filter to the lens element.
        React.useEffect(() => {
          if (!open) return undefined;
          const element = lensRef.current;
          if (!element) return undefined;
          const value = buildBackdropCss({
            mode: refractActive ? MODES.refract : MODES.frost,
            planId: refractActive && plan ? plan.id : '',
            resolved,
          });
          element.style.backdropFilter = value;
          element.style.webkitBackdropFilter = value;
          return () => {
            element.style.backdropFilter = '';
            element.style.webkitBackdropFilter = '';
          };
        }, [open, hasPosition, refractActive, plan, resolved.fallbackBlurPx, resolved.saturate]);

        // Close the settings panel when clicking outside of it.
        React.useEffect(() => {
          if (!state.settingsOpen) return undefined;
          const onPointerDown = (event) => {
            const target = event.target;
            if (panelRef.current && panelRef.current.contains(target)) return;
            if (settingsBtnRef.current && settingsBtnRef.current.contains(target)) return;
            if (lensRef.current && lensRef.current.contains(target)) return;
            store.setSettingsOpen(false);
          };
          document.addEventListener('pointerdown', onPointerDown, true);
          return () => document.removeEventListener('pointerdown', onPointerDown, true);
        }, [state.settingsOpen]);

        // Escape closes the open settings panel from any focus location.
        React.useEffect(() => {
          if (!state.settingsOpen) return undefined;
          const onKeyDown = (event) => {
            if (event.key !== 'Escape' || event.defaultPrevented) return;
            event.preventDefault();
            event.stopPropagation();
            store.setSettingsOpen(false);
            const btn = settingsBtnRef.current;
            if (btn && typeof btn.focus === 'function') {
              try {
                btn.focus({ preventScroll: true });
              } catch {
                btn.focus();
              }
            }
          };
          document.addEventListener('keydown', onKeyDown, true);
          return () => document.removeEventListener('keydown', onKeyDown, true);
        }, [state.settingsOpen]);

        React.useEffect(() => {
          if (!state.settingsOpen) return;
          const panel = panelRef.current;
          if (panel && typeof panel.focus === 'function') {
            try {
              panel.focus({ preventScroll: true });
            } catch {
              panel.focus();
            }
          }
        }, [state.settingsOpen]);

        const closeSettings = () => {
          store.setSettingsOpen(false);
          const btn = settingsBtnRef.current;
          if (btn && typeof btn.focus === 'function') {
            try {
              btn.focus({ preventScroll: true });
            } catch {
              btn.focus();
            }
          }
        };

        const closeLens = () => {
          store.setOpen(false);
          store.focusOpener();
        };

        const onLensPointerDown = (event) => {
          if (event.button !== undefined && event.button !== 0) return;
          if (event.target && typeof event.target.closest === 'function' && event.target.closest('button')) return;
          const current = store.getSnapshot().position;
          if (!current) return;
          dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: current.x,
            originY: current.y,
          };
          try {
            if (typeof event.currentTarget.setPointerCapture === 'function') {
              event.currentTarget.setPointerCapture(event.pointerId);
            }
          } catch {
            // pointer capture is best effort
          }
          try {
            event.currentTarget.focus({ preventScroll: true });
          } catch {
            // focus is best effort
          }
          event.preventDefault();
        };

        const onLensPointerMove = (event) => {
          const drag = dragRef.current;
          if (!drag || drag.pointerId !== event.pointerId) return;
          const next = clampPosition(
            drag.originX + (event.clientX - drag.startX),
            drag.originY + (event.clientY - drag.startY),
            getViewport(),
            LENS_SIZE,
          );
          store.setPosition(next.x, next.y);
        };

        const endDrag = (event) => {
          const drag = dragRef.current;
          if (!drag) return;
          if (event && drag.pointerId !== event.pointerId) return;
          dragRef.current = null;
          try {
            const element = lensRef.current;
            if (element && typeof element.releasePointerCapture === 'function') {
              element.releasePointerCapture(drag.pointerId);
            }
          } catch {
            // the capture may already be gone
          }
        };

        const onLensKeyDown = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            if (store.getSnapshot().settingsOpen) closeSettings();
            else closeLens();
            return;
          }
          const step = event.shiftKey ? 48 : 12;
          let dx = 0;
          let dy = 0;
          if (event.key === 'ArrowLeft') dx = -step;
          else if (event.key === 'ArrowRight') dx = step;
          else if (event.key === 'ArrowUp') dy = -step;
          else if (event.key === 'ArrowDown') dy = step;
          else return;
          const current = store.getSnapshot().position;
          if (!current) return;
          event.preventDefault();
          const next = clampPosition(current.x + dx, current.y + dy, getViewport(), LENS_SIZE);
          store.setPosition(next.x, next.y);
        };

        const onPanelKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          closeSettings();
        };

        const onSettingsClick = () => {
          if (store.getSnapshot().settingsOpen) closeSettings();
          else store.setSettingsOpen(true);
        };

        const renderSlider = (key, labelKey, valueText, disabled, describedBy) => {
          const id = ids[key];
          return h('div', { className: 'rl-field', key },
            h('div', { className: 'rl-field-head' },
              h('label', { htmlFor: id, className: 'rl-field-label' }, String(t(labelKey))),
              h('span', { className: 'rl-field-value', 'aria-hidden': true }, valueText),
            ),
            h('input', {
              id,
              className: 'rl-range',
              type: 'range',
              min: 0,
              max: 100,
              step: 1,
              value: settings[key],
              disabled: disabled === true,
              'aria-describedby': describedBy,
              onChange: (event) => store.setSetting(key, Number(event.target.value)),
            }),
          );
        };

        let content = null;
        if (open && hasPosition) {
          const viewport = getViewport();
          const buttonPos = settingsButtonPosition(position, viewport);
          const panelPos = positionSettingsPanel(position, viewport);
          const showPanel = state.settingsOpen === true;
          const frostValue = `${(refractActive ? resolved.blurPx : resolved.fallbackBlurPx).toFixed(1)} px`;

          content = h('div', { className: 'rl-overlay', key: 'stage' },
            refractActive && plan
              ? h('svg', {
                className: 'rl-defs',
                width: 0,
                height: 0,
                focusable: false,
                'aria-hidden': true,
                dangerouslySetInnerHTML: { __html: plan.markup },
              })
              : null,
            h('div', {
              ref: lensRef,
              className: 'rl-lens',
              role: 'group',
              'aria-label': String(t('lens.label')),
              tabIndex: 0,
              style: { transform: `translate3d(${position.x}px, ${position.y}px, 0)` },
              onPointerDown: onLensPointerDown,
              onPointerMove: onLensPointerMove,
              onPointerUp: endDrag,
              onPointerCancel: endDrag,
              onLostPointerCapture: () => { dragRef.current = null; },
              onKeyDown: onLensKeyDown,
            }),
            h('button', {
              ref: settingsBtnRef,
              type: 'button',
              className: 'rl-settings-btn',
              'aria-label': String(t('settings.open')),
              'aria-haspopup': 'dialog',
              'aria-expanded': showPanel,
              'aria-controls': showPanel ? ids.panel : undefined,
              title: String(t('settings.open')),
              style: { transform: `translate3d(${buttonPos.x}px, ${buttonPos.y}px, 0)` },
              onClick: onSettingsClick,
            }, h(GearIcon, { size: 16 })),
            showPanel
              ? h('div', {
                ref: panelRef,
                id: ids.panel,
                className: 'rl-panel',
                role: 'dialog',
                'aria-modal': false,
                'aria-labelledby': ids.title,
                tabIndex: -1,
                style: { transform: `translate3d(${panelPos.x}px, ${panelPos.y}px, 0)` },
                onKeyDown: onPanelKeyDown,
              },
                h('div', { className: 'rl-panel-head' },
                  h('h2', { id: ids.title, className: 'rl-panel-title' }, String(t('settings.title'))),
                  h('button', {
                    type: 'button',
                    className: 'rl-icon-btn',
                    'aria-label': String(t('settings.close')),
                    title: String(t('settings.close')),
                    onClick: closeSettings,
                  }, h(CloseIcon, { size: 16 })),
                ),
                h('div', {
                  className: `rl-mode ${effectiveMode === MODES.refract ? 'rl-mode--refract' : 'rl-mode--frost'}`,
                  role: 'status',
                },
                  h('span', { className: 'rl-mode-dot', 'aria-hidden': true }),
                  String(t(effectiveMode === MODES.refract ? 'mode.refract' : 'mode.fallback')),
                ),
                state.mode === MODES.refract && engineError
                  ? h('p', { className: 'rl-alert', role: 'alert' }, String(t('mode.error')))
                  : null,
                renderSlider(
                  'magnify',
                  'settings.magnify',
                  refractActive ? String(settings.magnify) : '—',
                  !refractActive,
                  !refractActive ? ids.magnifyNote : undefined,
                ),
                !refractActive
                  ? h('p', { id: ids.magnifyNote, className: 'rl-hint' }, String(t('mode.magnifyDisabled')))
                  : null,
                renderSlider('frost', 'settings.frost', frostValue, false, undefined),
                renderSlider(
                  'saturation',
                  'settings.saturation',
                  `${Math.round(resolved.saturate * 100)}%`,
                  false,
                  undefined,
                ),
                h('div', { className: 'rl-panel-foot' },
                  h('button', {
                    type: 'button',
                    className: 'rl-reset',
                    onClick: () => store.resetSettings(),
                  }, String(t('settings.reset'))),
                  h('p', { className: 'rl-note' }, String(t('settings.privacy'))),
                ),
              )
              : null,
          );
        }

        return content;
      }
      return Overlay;
    }
    //#endregion

    //#region plugin
    const inject = ['slots', 'locale', 'theme'];

    function apply(ctx) {
      const nav = typeof navigator !== 'undefined' ? navigator : undefined;
      const store = createStore(detectRenderMode(nav));
      const FooterAction = createFooterAction(store);
      const Overlay = createOverlay(store);

      ctx.effect(() => {
        try {
          if (typeof document === 'undefined') return () => {};
          const parent = document.head || document.documentElement;
          if (!parent || typeof document.createElement !== 'function') return () => {};
          const style = document.createElement('style');
          style.setAttribute('data-refraction-loupe', 'style');
          style.appendChild(document.createTextNode(CSS_TEXT));
          parent.appendChild(style);
          return () => {
            if (style.parentNode) style.parentNode.removeChild(style);
          };
        } catch {
          return () => {};
        }
      }, 'refraction-loupe: styles');

      ctx.effect(() => {
        try {
          if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};
          const root = document.documentElement;
          if (!root || typeof root.style.setProperty !== 'function') return () => {};
          let raf = 0;
          let px = 0;
          let py = 0;
          let hasPoint = false;
          const apply = () => {
            raf = 0;
            if (!hasPoint) return;
            root.style.setProperty('--rl-pointer-x', `${px.toFixed(1)}px`);
            root.style.setProperty('--rl-pointer-y', `${py.toFixed(1)}px`);
          };
          const onMove = (event) => {
            if (!event || event.pointerType === 'touch') return;
            px = Number(event.clientX) || 0;
            py = Number(event.clientY) || 0;
            hasPoint = true;
            if (raf) return;
            if (typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(apply);
            else apply();
          };
          window.addEventListener('pointermove', onMove, { passive: true });
          return () => {
            window.removeEventListener('pointermove', onMove);
            if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
            root.style.removeProperty('--rl-pointer-x');
            root.style.removeProperty('--rl-pointer-y');
          };
        } catch {
          return () => {};
        }
      }, 'refraction-loupe: pointer light');

      ctx.effect(
        () => installWaterDropFeedback(),
        'refraction-loupe: water drop feedback',
      );

      ctx.effect(
        () => installRefractionFilters(store.getSnapshot().mode),
        'refraction-loupe: refraction filters',
      );

      ctx.effect(
        () => ctx.theme.overrideTokens(`${NS}:blue-glass`, BLUE_GLASS_TOKENS),
        'refraction-loupe: blue glass tokens',
      );

      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'refraction-loupe: dictionaries');

      ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
        name: 'sidebar.footer.action',
        id: 'refraction-loupe.footer',
        order: 30,
        locale: NS,
      }, FooterAction));

      ctx.slots.inject('shell.overlay', () => ctx.slots.register({
        name: 'shell.overlay',
        id: 'refraction-loupe.overlay',
        order: 30,
        locale: NS,
      }, Overlay));
    }

    const internals = {
      NS,
      LENS_SIZE,
      FIELD_SIZE,
      OPTICS,
      DEFAULT_SETTINGS,
      BLUE_GLASS_TOKENS,
      GLASS_THEME_CSS,
      CSS_TEXT,
      LIGHT,
      ZH,
      EN,
      clampPosition,
      defaultPosition,
      settingsButtonPosition,
      positionSettingsPanel,
      sdCircle,
      sdRoundRect,
      lensProfile,
      refractShift,
      buildLensLut,
      computeLensField,
      computeRoundedField,
      REFRACT_FILTER_SPECS,
      buildResponsiveFilterMarkup,
      buildRefractionSpriteMarkup,
      buildRefractionFilterDefs,
      installRefractionFilters,
      installWaterDropFeedback,
      resolveSettings,
      detectRenderMode,
      buildBackdropCss,
      buildFilterPlan,
      serializeFilter: (plan) => plan.markup,
      nextFilterId,
      rgbaToPngDataUrl,
      createStore,
    };

    return { inject, apply, internals };
    //#endregion
  },
});

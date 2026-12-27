"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { figures, type FigureName } from "../figures";
import { breathe, decode, files, program, stage, texture } from "../gl";
import { late } from "../opening";

/** How wide the bars of the print are, in pixels of the photo. The printed picture that shows while this loads has the same. */
const BAR = 11;

const vertex = `
layout(location=0) in vec3 point; // across, down, distance (all 0..1)
layout(location=1) in vec2 slope;
uniform vec4 box, lens, view, turn; uniform vec2 range; uniform float height;
out vec2 at; out float light, row;
void main() {
  vec2 p = box.xy + point.xy * box.zw;
  float z = mix(range.x, range.y, point.z);
  // Undo the camera, turn the person, then photograph them again.
  vec3 q = vec3((p - lens.xy) / lens.z * z, lens.w - z);
  float up = 1. - p.y / height;
  q.x += turn.z * up * up; q.z += turn.w * (1. - up);
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y);
  q = vec3(cy * q.x + sy * q.z, q.y, cy * q.z - sy * q.x);
  q = vec3(q.x, cx * q.y + sx * q.z, cx * q.z - sx * q.y);
  float d = lens.w - q.z;
  gl_Position = vec4((lens.xy + q.xy / d * lens.z) * view.xy + view.zw, (d - .1) / 1.95 - 1., 1.) * d;
  at = point.xy; row = p.y / height;
  light = slope.x * sy * 1.1 - slope.y * sx * .8;
}`;

const fragment = `
in vec2 at; in float light, row; out vec4 color;
uniform sampler2D photo; uniform vec2 scan, look, grain; uniform float dot_, edge;
float grey_(vec2 p) { vec4 c = texture(photo, p); return mix(1., dot(c.rgb, vec3(.3, .59, .11)) / max(c.a, .01), c.a); }
// 1 is a pencil drawing, 2 is a two-colour print of a night.
vec3 dress(vec3 rgb, float a, float which) {
  if (which < .5) return rgb;
  float grey = dot(rgb, vec3(.3, .59, .11)) / max(a, .01);
  if (which > 1.5) {
    grey = smoothstep(.02, .92, grey);
    return mix(mix(vec3(.11, .05, .26), vec3(.93, .29, .30), smoothstep(0., .55, grey)), vec3(1., .82, .52), smoothstep(.5, 1., grey)) * a;
  }
  vec2 x = vec2(grain.x, 0.), y = vec2(0., grain.y);
  float line = length(vec2(grey_(at + x) - grey_(at - x), grey_(at + y) - grey_(at - y)));
  vec2 q = gl_FragCoord.xy / dot_;
  float wobble = sin(q.y * 1.3 + q.x * .4) * .16, first = abs(fract((q.x + q.y) * 1.15 + wobble) - .5) * 2., second = abs(fract((q.x - q.y * .7) * 1.2 - wobble) - .5) * 2.;
  float shade = smoothstep(.62, .3, grey) * smoothstep(.35, .8, first) * .5 + smoothstep(.34, .08, grey) * smoothstep(.3, .8, second) * .5;
  return mix(vec3(.985, .98, .955), vec3(.16, .165, .19), min(1., smoothstep(.07, .3, line) * .92 + shade)) * a;
}
void main() {
  vec4 c = texture(photo, at);
  if (c.a < .01) discard;
  c.rgb *= 1. + clamp(light, -.32, .3);
  // Above the scanner's line somebody already has the new look.
  c.rgb = dress(c.rgb, c.a, scan.y > .0 && row - scan.x - .1 > 0. ? look.x : look.y);
  // The scanner: a band where the photo turns back into printed bars. The first time, everything under its line still is a print.
  float below = row - scan.x - .1;
  float band = scan.y > 1.5 ? below > 0. ? 1. : 1. - smoothstep(.0, .24, -below) : 1. - smoothstep(.0, .2, abs(row - scan.x));
  if (band > .0 && scan.y > .0) {
    float grey = dot(c.rgb, vec3(.3, .59, .11)) / max(c.a, .01);
    float x = abs(fract((gl_FragCoord.x - edge) / dot_) - .5) * 2.;
    float bar = 1. - smoothstep(-.12, .12, x - (1. - grey) * .95);
    vec3 print_ = mix(vec3(1.), vec3(.067, .071, .078), bar);
    float line = smoothstep(.012, .0, abs(below));
    print_ = mix(print_, vec3(1., .29, .18), line);
    c.rgb = mix(c.rgb, print_ * c.a, step(fract(gl_FragCoord.y / dot_ * .5) * .6, band));
  }
  color = c;
}`;

/**
 * A real photo of Ammar with depth. It starts as a print, and the scanner brings it to life once it has loaded.
 * After that it breathes, follows the pointer, can be dragged, and gets scanned again when tapped.
 * `look` is 0 for the photo, 1 for a pencil drawing, 2 for a night print. A new look comes with the scanner.
 * `first` is for the figure a page opens with.
 */
export function PhotoFigure({ name, label, look = 0, first = false }: { name: FigureName; label: string; look?: number; first?: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  const still = useRef<HTMLDivElement>(null);
  const figure = figures[name];
  const wear = useRef<(look: number) => void>(undefined);
  if (first) {
    preload(`/figure/${name}.svg`, { as: "image", fetchPriority: "high" });
    preload(`/figure/${name}.bin`, { as: "fetch", crossOrigin: "anonymous" });
  }

  useEffect(() => {
    const box = holder.current, base = still.current;
    if (!box || !base) return;
    const pointer = { x: 0, y: 0 };
    let held: { x: number; from: number } | undefined, drag = 0, yaw = 0, pitch = 0, scan = -1, seen = false, rescan = false, fresh = !late(), before = 0, after = 0;
    if (fresh) box.dataset.loading = "";
    const note = box.querySelector(".figure-note b")!;

    const running = stage(box, async (gl, heard) => {
      const loading = files([`/figure/${name}.bin`, ...figure.layers.map(({ src }) => `/figure/${src}`)], share => heard(share * .8));
      const [[bytes, ...photos], paint] = await Promise.all([loading, program(gl, vertex, fragment)]);
      const skins = photos.map(decode), depth = new Uint16Array(await bytes.arrayBuffer()), parts: { layer: (typeof figure.layers)[number]; mesh: WebGLVertexArrayObject; count: number; skin: WebGLTexture }[] = [];
      let start = 0;
      for (const [index, layer] of figure.layers.entries()) {
        const { nx, ny } = layer, z = depth.subarray(start, start += nx * ny);
        const points = new Float32Array(nx * ny * 5), faces: number[] = [];
        const range = layer.far - layer.near, cell = figure.cell / figure.f;
        for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) {
          const here = (z[i] - 1) / 65534, span = (a: number, b: number) => z[a] && z[b] ? (z[b] - z[a]) / 65534 * range : 0;
          const near = layer.near + Math.max(0, here) * range;
          const dx = span(i - (x ? 1 : 0), i + (x < nx - 1 ? 1 : 0)) / (2 * cell * near), dy = span(i - (y ? nx : 0), i + (y < ny - 1 ? nx : 0)) / (2 * cell * near);
          const long = Math.hypot(dx, dy, 1);
          points.set([x / (nx - 1), y / (ny - 1), Math.max(0, here), dx / long, dy / long], i * 5);
          if (x < nx - 1 && y < ny - 1 && z[i] && z[i + 1] && z[i + nx] && z[i + nx + 1]) faces.push(i, i + nx, i + 1, i + 1, i + nx, i + nx + 1);
        }
        const mesh = gl.createVertexArray();
        gl.bindVertexArray(mesh);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
        await breathe();
        parts.push({ layer, mesh, count: faces.length, skin: texture(gl, await skins[index]) });
        await breathe();
      }
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      return {
        draw({ now, step, width, height, calm }) {
          const t = now / 1000, sheet = box.querySelector("canvas")!.getBoundingClientRect(), place = base.getBoundingClientRect();
          if (!held) drag *= Math.exp(-step * 1.6);
          const ease = 1 - Math.exp(-step * 5);
          yaw += (pointer.x * (held ? .03 : .2) + drag - yaw) * ease; pitch += (pointer.y * .07 - pitch) * ease;
          // First scan once most of it is on screen.
          if (calm) fresh = false;
          else if ((!seen && place.top < innerHeight * .55 && place.bottom > innerHeight * .4) || rescan) { seen = true; rescan = false; scan = fresh ? -.12 : -.25; }
          if (seen && scan < 1.25) scan += step * .62; else if (seen) fresh = false;
          if (calm || scan >= 1.25) before = after;
          const zoom = place.width / figure.w, live = calm ? 0 : 1;
          gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.useProgram(paint.id);
          paint.set("lens", figure.cx, figure.cy, figure.f, figure.pivot);
          paint.set("view", 2 * zoom / width, -2 * zoom / height, 2 * (place.left - sheet.left) / width - 1, 1 - 2 * (place.top - sheet.top) / height);
          paint.set("height", figure.h);
          paint.set("scan", scan, fresh ? 2 : seen && scan < 1.25 ? 1 : 0);
          paint.set("look", before, after);
          paint.set("dot_", BAR * zoom * gl.canvas.width / width); paint.set("edge", (place.left - sheet.left) * gl.canvas.width / width);
          parts.forEach(({ layer, mesh, count, skin }, index) => {
            // The front layer lags a little behind, the way hands and heads do.
            const lag = index * .5;
            gl.clear(gl.DEPTH_BUFFER_BIT);
            paint.set("box", layer.x, layer.y, layer.w, layer.h);
            paint.set("grain", 1.5 / layer.w, 1.5 / layer.h);
            paint.set("range", layer.near, layer.far);
            paint.set("turn", yaw + live * Math.sin(t * .62 - lag) * .055, pitch + live * Math.sin(t * .9 - lag) * .012, live * Math.sin(t * .62 - lag) * .008, live * Math.sin(t * 1.5 - lag) * .006);
            gl.bindTexture(gl.TEXTURE_2D, skin);
            gl.bindVertexArray(mesh);
            gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
          });
          return !calm;
        },
      };
    }, { first, heard: share => { note.textContent = `${Math.round(share * 100)}%`; } });

    wear.current = next => { if (next === after) return; if (scan >= 1.25 || !seen) before = after; after = next; if (seen) rescan = true; else before = after; running.wake(); };
    const move = (event: PointerEvent) => {
      const place = base.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, (event.clientX - place.left - place.width / 2) / (innerWidth * .5)));
      pointer.y = Math.max(-1, Math.min(1, (event.clientY - place.top - place.height * .25) / (innerHeight * .6)));
      if (held) drag = Math.max(-.17, Math.min(.17, held.from + (event.clientX - held.x) * .0012));
      running.wake();
    };
    const down = (event: PointerEvent) => { held = { x: event.clientX, from: drag }; };
    const up = (event: PointerEvent) => { if (held && Math.abs(event.clientX - held.x) < 5) rescan = seen && scan > 1.2; held = undefined; };
    const drop = () => { held = undefined; };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", up);
    addEventListener("pointercancel", drop);
    box.addEventListener("pointerdown", down);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", drop);
      box.removeEventListener("pointerdown", down);
      running.stop();
    };
  }, [name, figure, first]);
  useEffect(() => { wear.current?.(look); }, [look]);

  return (
    <div ref={holder} className="figure" data-look={look || undefined} role="img" aria-label={label}>
      <div ref={still} className="figure-still" style={{ "--ratio": figure.w / figure.h } as React.CSSProperties}>
        {figure.layers.map(({ src, x, y, w, h }) => (
          // Plain images: they are also the textures, and are already the right size.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} data-layer="" src={`/figure/${src}`} alt="" width={w} height={h} loading={first ? "eager" : "lazy"} decoding="async" draggable={false} style={{ left: `${x / figure.w * 100}%`, top: `${y / figure.h * 100}%`, width: `${w / figure.w * 100}%` }} />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="figure-print" src={`/figure/${name}.svg`} alt="" width={figure.w} height={figure.h} loading={first ? "eager" : "lazy"} draggable={false} />
        <i className="figure-line" aria-hidden="true"><span className="figure-note">scanning<b /></span></i>
      </div>
    </div>
  );
}

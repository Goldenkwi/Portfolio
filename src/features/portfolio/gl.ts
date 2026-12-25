import { quiet } from "./opening";

export type Frame = { now: number; step: number; width: number; height: number; calm: boolean };
/** `draw` says whether it needs another frame. */
export type Scene = { draw(frame: Frame): boolean };

/** Wait for the next frame, so a long job doesn't hold up scrolling. */
export const breathe = () => new Promise<void>(done => requestAnimationFrame(() => done()));

/** How far something has got, from 0 to 1. */
export type Heard = (share: number) => void;

/** Fetches files side by side and tells how much of all of them has arrived. */
export async function files(names: string[], heard: Heard = () => {}) {
  const shares = names.map(() => 0);
  const tell = (index: number, share: number) => { shares[index] = share; heard(shares.reduce((sum, one) => sum + one, 0) / shares.length); };
  return Promise.all(names.map(async (src, index) => {
    const answer = await fetch(src);
    if (!answer.ok || !answer.body) throw new Error(`${src} is missing`);
    const size = Number(answer.headers.get("content-length")), parts: Uint8Array<ArrayBuffer>[] = [], reader = answer.body.getReader();
    for (let got = 0; ;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length;
      if (size) tell(index, Math.min(1, got / size));
    }
    tell(index, 1);
    return new Blob(parts);
  }));
}

/** A picture that is decoded off the main thread and ready to send to the graphics card. */
export const decode = (file: Blob): Promise<TexImageSource> => createImageBitmap(file, { premultiplyAlpha: "premultiply" });

export async function program(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const made = gl.createProgram()!;
  const shaders = ([[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const).map(([kind, source]) => {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\n${source}`);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
    return shader;
  });
  gl.linkProgram(made);
  // Asking too early would block the page until the driver is done.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(made, parallel.COMPLETION_STATUS_KHR)) await breathe();
  if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(shaders.map(shader => gl.getShaderInfoLog(shader)).join("\n") || "Shader failed");
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    id: made,
    set(name: string, ...value: number[]) {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name));
      const place = places.get(name)!;
      if (value.length === 1) gl.uniform1f(place, value[0]);
      else if (value.length === 2) gl.uniform2f(place, value[0], value[1]);
      else if (value.length === 3) gl.uniform3f(place, value[0], value[1], value[2]);
      else gl.uniform4f(place, value[0], value[1], value[2], value[3]);
    },
  };
}

export function texture(gl: WebGL2RenderingContext, source: TexImageSource) {
  const made = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  if (source instanceof ImageBitmap) source.close();
  return made;
}

const idle = () => new Promise<void>(done => {
  if ("requestIdleCallback" in window) requestIdleCallback(() => done(), { timeout: 1000 });
  else setTimeout(done, 200);
});
/** Scenes get ready one after another while the page has nothing else to do, never in the middle of a scroll. */
let queue = Promise.resolve();

/**
 * One canvas inside `holder` that draws only while it is on screen.
 * `data-live` is set while it runs, so the still picture underneath can step in whenever WebGL can't, and `data-flat` when it never will.
 * `heard` follows the loading; it gets a 1 when the first picture stands, or when there won't be one.
 * `first` is for the scene a page opens with: that one doesn't wait until the page is idle.
 */
export function stage(holder: HTMLElement, build: (gl: WebGL2RenderingContext, heard: Heard) => Promise<Scene>, { heard = () => {}, first = false }: { heard?: Heard; first?: boolean } = {}) {
  const canvas = document.createElement("canvas");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let gl: WebGL2RenderingContext | null = null, scene: Scene | undefined, open = true, visible = false, frame = 0, last = 0;
  let width = 0, height = 0, ratio = Math.min(devicePixelRatio, 1.5), pace = 16, late = 0;
  canvas.setAttribute("aria-hidden", "true");

  const size = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
  };
  const render = (now: number) => {
    if (!gl || !scene || !width || gl.isContextLost()) return false;
    const step = Math.min(.1, (now - last) / 1000);
    last = now;
    gl.viewport(0, 0, canvas.width, canvas.height);
    const more = scene.draw({ now, step, width, height, calm });
    if (!("live" in holder.dataset)) holder.dataset.live = "";
    return more;
  };
  const draw = (now: number) => {
    frame = 0;
    if (!visible) return;
    // On a slow machine, drop pixels rather than frames.
    if (now - last < 200) pace += (now - last - pace) * .06;
    if (pace > 23 && ratio > .75 && ++late > 40) { ratio = Math.max(.75, ratio - .25); late = 0; pace = 16; size(); }
    if (render(now)) frame = requestAnimationFrame(draw);
  };
  const wake = () => { if (visible && scene && !frame) frame = requestAnimationFrame(draw); };
  const start = async () => {
    if (!gl) return;
    try {
      const made = await build(gl, share => { if (open) heard(share * .96); });
      if (!open) return;
      scene = made;
      // The first picture is the slowest one, so get it over with now.
      render(performance.now());
      wake();
      heard(1);
    } catch (error) {
      if (!open || gl.isContextLost()) return;
      holder.dataset.flat = "";
      heard(1);
      console.error(error);
    }
  };
  const lost = (event: Event) => { event.preventDefault(); scene = undefined; delete holder.dataset.live; };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", start);
  const resize = new ResizeObserver(() => { if (canvas.clientWidth !== width || canvas.clientHeight !== height) { size(); wake(); } });
  const seen = new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; wake(); }, { rootMargin: "5% 0px" });
  seen.observe(holder);
  queue = (first ? Promise.resolve() : queue.then(idle).then(quiet)).then(() => {
    if (!open) return;
    holder.append(canvas);
    size();
    // Edges are smoothed in the shaders, so this doesn't need antialias. It costs half the frames on an old laptop.
    gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
    if (!gl) { holder.dataset.flat = ""; heard(1); return canvas.remove(); }
    resize.observe(canvas);
    return start();
  });

  return {
    wake,
    stop() {
      open = visible = false;
      cancelAnimationFrame(frame);
      resize.disconnect(); seen.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", start);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      delete holder.dataset.live;
      delete holder.dataset.flat;
    },
  };
}

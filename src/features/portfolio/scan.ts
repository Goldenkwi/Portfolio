import { program, type Frame, type Heard, type Scene } from "./gl";

/** Everything on the glass, painted once at the size of the screen: what moves with the hand, and what stays where it is. */
export type Sheets = { loose: HTMLCanvasElement; still: HTMLCanvasElement };
type Spot = { x: number; y: number };

/** The scanner remembers for this many rows where the paper was when the light passed. */
const ROWS = 1024;

const vertex = `
layout(location=0) in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`;

const fragment = `
uniform sampler2D loose, still, trace; uniform vec2 size, hand; uniform float lamp, px;
out vec4 color;
const vec3 paper = vec3(1., 1., 1.);
vec2 then(float y) {
  float row = clamp(y * ${ROWS}. - .5, 0., ${ROWS - 1}.); int at = int(row);
  return mix(texelFetch(trace, ivec2(at, 0), 0).xy, texelFetch(trace, ivec2(min(at + 1, ${ROWS - 1}), 0), 0).xy, fract(row));
}
vec3 seen(vec2 uv, vec2 moved) {
  vec2 from = uv - moved, inside = step(abs(from - .5), vec2(.5));
  vec4 top = texture(still, uv), low = texture(loose, from) * inside.x * inside.y;
  return top.rgb + (low.rgb + paper * (1. - low.a)) * (1. - top.a);
}
void main() {
  vec2 uv = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;
  float gap = (uv.y - lamp) * size.y / px;
  vec3 c;
  if (gap < 0.) {
    // The three colours are read one after another. Whatever moved in between gets a coloured edge.
    float later = 3.5 * px / size.y;
    c = vec3(seen(uv, then(uv.y - later)).r, seen(uv, then(uv.y)).g, seen(uv, then(min(uv.y + later, lamp))).b);
    c += (vec3(1.02, 1.03, 1.05) - c) * exp(gap / 9.) * .85;
  } else {
    // Nothing but the light of the lamp gets to the rest.
    float reach = exp(-gap / 95.);
    c = seen(uv, hand) * vec3(.7, .88, 1.) * (.035 + .62 * reach * reach + .3 * exp(-gap / 14.));
    c += vec3(.75, .9, 1.) * exp(-gap * gap / 5.);
  }
  color = vec4(c, 1.);
}`;

/** `next` says where the lamp and the hand are; `slip` is how far the paper slides by itself at a given height. */
export async function scanScene(gl: WebGL2RenderingContext, paint: (width: number, height: number, ratio: number) => Sheets, heard: Heard, next: (frame: Frame) => { lamp: number; hand: Spot; slip: (y: number) => Spot; more: boolean; after?: (canvas: HTMLCanvasElement) => void }): Promise<Scene> {
  const made = await program(gl, vertex, fragment), trace = new Float32Array(ROWS * 2), canvas = gl.canvas as HTMLCanvasElement;
  const [loose, still, rows] = [0, 1, 2].map(unit => {
    const id = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, id);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, unit === 2 ? gl.NEAREST : gl.LINEAR);
    return id;
  });
  gl.useProgram(made.id);
  ["loose", "still", "trace"].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(made.id, name), unit));
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  heard(.9);

  let painted = "", before = { lamp: 0, x: 0, y: 0 };
  return {
    draw(frame) {
      const { width, height } = frame;
      if (painted !== `${width} ${height}`) {
        painted = `${width} ${height}`;
        const sheets = paint(width, height, Math.min(devicePixelRatio, 2));
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        [[loose, sheets.loose], [still, sheets.still]].forEach(([id, sheet], unit) => {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, id as WebGLTexture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet as HTMLCanvasElement);
        });
      }
      const { lamp, hand, slip, more, after } = next(frame);
      if (lamp < before.lamp) before = { lamp, ...hand };
      // Between two frames the lamp has passed a few rows. Every one of them gets the place the hand had at that moment.
      const from = Math.max(0, Math.floor(before.lamp * ROWS)), to = Math.min(ROWS, Math.ceil(lamp * ROWS));
      for (let row = from; row < to; row++) {
        const part = Math.min(1, Math.max(0, (row / ROWS - before.lamp) / Math.max(1e-6, lamp - before.lamp))), own = slip(row / ROWS);
        trace[row * 2] = before.x + (hand.x - before.x) * part + own.x;
        trace[row * 2 + 1] = before.y + (hand.y - before.y) * part + own.y;
      }
      before = { lamp, ...hand };
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, rows);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, ROWS, 1, 0, gl.RG, gl.FLOAT, trace);
      const own = slip(lamp);
      gl.useProgram(made.id);
      made.set("size", canvas.width, canvas.height);
      made.set("px", canvas.height / height);
      made.set("lamp", lamp);
      made.set("hand", hand.x + own.x, hand.y + own.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      after?.(canvas);
      return more;
    },
  };
}

import { breathe, decode, files, program, texture, type Heard, type Scene } from "./gl";

/** Where one disc is right now, in CSS pixels and radians. */
export type DiscPose = { x: number; y: number; radius: number; yaw: number; pitch: number; spin: number; depth: number; fade: number };

const vertex = `
layout(location=0) in vec2 corner;
uniform vec2 sheet, middle; uniform vec4 pose; // yaw, pitch, spin, radius
out vec2 p; out vec3 eye; flat out vec3 key, rim, low;
void main() {
  p = corner * 1.06;
  float a = cos(pose.x), b = sin(pose.x), c = cos(pose.y), d = sin(pose.y);
  mat3 turn = mat3(a, b * d, -b * c, 0., c, d, b, -a * d, a * c); // columns: the disc's own axes on screen
  vec3 q = turn * vec3(p, 0.);
  float w = 1. - q.z / 4.6;
  gl_Position = vec4((middle * w + q.xy * pose.w) * 2. / sheet - w, 0., w);
  eye = normalize(vec3(0., 0., 4.6) - q) * turn;
  key = normalize(vec3(-.55, .75, .75)) * turn; rim = normalize(vec3(.95, -.1, .55)) * turn; low = normalize(vec3(-.2, -.9, .6)) * turn;
}`;

const fragment = `
in vec2 p; in vec3 eye; flat in vec3 key, rim, low; out vec4 color;
uniform sampler2D print_; uniform float spin, fade;
vec3 hue(float nm) {
  vec3 x = (vec3(nm) - vec3(615., 535., 455.)) / vec3(62., 52., 44.);
  return max(vec3(0.), 1. - x * x);
}
// Light splits across the grooves, and only in the plane that crosses them.
vec3 split(vec3 light, vec3 view, vec2 out_, float tight) {
  vec3 both = light + view;
  float along = dot(both.xy, vec2(-out_.y, out_.x)), across = abs(dot(both.xy, out_)) * 1500.;
  vec3 sum = hue(across) + hue(across / 2.) * .8 + hue(across / 3.) * .5;
  return (sum + .14) * exp(-along * along * tight);
}
void main() {
  float r = length(p), soft = fwidth(r) * .75;
  vec3 view = normalize(eye);
  vec2 out_ = p / max(r, .001);
  // The far face of the plastic shows as a thin edge.
  float below = length(p - view.xy / max(view.z, .2) * .024);
  float top = (1. - smoothstep(1. - soft, 1. + soft, r)) * smoothstep(.125 - soft, .125 + soft, r);
  float side = (1. - smoothstep(1. - soft, 1. + soft, below)) * smoothstep(.125 - soft, .125 + soft, below);
  if (max(top, side) < .004) discard;
  vec3 rainbow = split(key, view, out_, 26.) * 1.05 + split(rim, view, out_, 34.) * .8 + split(low, view, out_, 30.) * .55;
  float bow = exp(-pow(dot(normalize(key + view).xy, vec2(-out_.y, out_.x)), 2.) * 60.);
  float facing = clamp(dot(vec3(0., 0., 1.), normalize(key + view)), 0., 1.);
  // Bare silver.
  float sky = .5 + .5 * sin(out_.x * 1.7 + view.x * 5. + out_.y * 1.2 + view.y * 4.);
  vec3 silver = mix(vec3(.36, .37, .4), vec3(.86, .88, .92), sky * .75 + bow * .3) + rainbow * .62;
  // Screen print on top.
  float c = cos(spin), s = sin(spin);
  vec2 at = mat2(c, s, -s, c) * p;
  vec4 ink = texture(print_, vec2(at.x, -at.y) * .5 + .5);
  vec3 printed = ink.rgb * (.74 + .34 * facing) + (rainbow * .2 + bow * .15) * ink.a;
  vec3 face = mix(silver, vec3(0.), ink.a) + printed;
  float solid = 1.;
  // Clear hub, moulded rings and the clear lip outside the print.
  float hub = 1. - smoothstep(.355 - soft, .355 + soft, r);
  float rings = exp(-pow((r - .285) * 95., 2.)) + .7 * exp(-pow((r - .345) * 120., 2.)) + .5 * exp(-pow((r - .15) * 80., 2.));
  vec3 plastic = vec3(.8, .84, .88) * (.55 + .5 * sky) + rings * .5 + rainbow * .14;
  float band = smoothstep(.295 - soft, .295 + soft, r);
  face = mix(face, mix(plastic, silver * .9 + rings * .3, band), hub);
  solid = mix(solid, mix(.34 + rings * .5, 1., band), hub);
  float lip = smoothstep(.972 - soft, .972 + soft, r);
  face = mix(face, vec3(.9, .93, .96) * (.6 + .5 * sky) + rainbow * .2, lip);
  solid = mix(solid, .78, lip);
  float edge = clamp(side - top, 0., 1.);
  float a = top * solid + edge * .82;
  vec3 rgb = face * top * solid + vec3(.78, .82, .86) * (.45 + .55 * sky) * edge * .82;
  color = vec4(rgb, a) * fade;
}`;

/** Paints the discs back to front. `poses` is asked for on every frame. */
export async function discScene(gl: WebGL2RenderingContext, prints: Promise<TexImageSource>[], heard: Heard, next: (frame: Parameters<Scene["draw"]>[0]) => { poses: DiscPose[]; more: boolean }): Promise<Scene> {
  const paint = await program(gl, vertex, fragment), skins: WebGLTexture[] = [];
  for (const print of prints) { skins.push(texture(gl, await print)); heard(skins.length / prints.length); await breathe(); }
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {
    draw(frame) {
      const { poses, more } = next(frame);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(paint.id);
      paint.set("sheet", frame.width, frame.height);
      for (const index of poses.map((_, i) => i).sort((a, b) => poses[a].depth - poses[b].depth)) {
        const pose = poses[index];
        if (pose.fade <= 0) continue;
        paint.set("middle", pose.x, frame.height - pose.y);
        paint.set("pose", pose.yaw, pose.pitch, pose.spin, pose.radius);
        paint.set("spin", pose.spin);
        paint.set("fade", pose.fade);
        gl.bindTexture(gl.TEXTURE_2D, skins[index]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      return more;
    },
  };
}

/** The print for a project that has no hand-made disc yet. */
function plainPrint(name: string) {
  const board = document.createElement("canvas"), c = board.getContext("2d")!;
  board.width = board.height = 1024;
  c.translate(512, 512);
  c.fillStyle = "#1c1c1b";
  c.beginPath(); c.arc(0, 0, 495, 0, 7); c.arc(0, 0, 400, 0, 7, true); c.fill();
  c.fillStyle = "#ff432e"; c.rotate(-.07); c.fillRect(-520, 210, 1040, 180);
  c.fillStyle = "#fff1da"; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `800 ${Math.min(140, 1250 / name.length)}px 'Fraunces Variable', serif`; c.fillText(name, 0, 304);
  c.rotate(.07); c.globalCompositeOperation = "destination-out";
  c.beginPath(); c.arc(0, 0, 195, 0, 7); c.fill();
  c.globalCompositeOperation = "destination-in"; c.beginPath(); c.arc(0, 0, 495, 0, 7); c.fill();
  return board;
}

export const madeDiscs = ["laporku", "hollow-vow", "kantin-fit", "notes-rag", "gymflow", "cheva-laundry", "pixmotif", "internship-data", "marcoding"];

export async function loadPrint({ slug, name }: { slug: string; name: string }): Promise<TexImageSource> {
  if (!madeDiscs.includes(slug)) { await document.fonts.load("800 60px 'Fraunces Variable'"); return plainPrint(name); }
  return decode((await files([`/disc/${slug}.webp`]))[0]);
}

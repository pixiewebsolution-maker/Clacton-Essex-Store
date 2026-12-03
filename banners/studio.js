/*
 * Draws one studio picture. scripts/build-banners.mjs puts this code inside a page, along with `D`
 * (the design), and takes a picture when it's ready.
 *
 * The room, stone blocks and shadows are drawn in 3D by the shader below. Each product is a flat cut-out
 * standing in that room, so its real outline casts the shadow. The product photo is then placed on top,
 * which means its label is never redrawn.
 *
 * With a photo background, only the shadows (and any stone blocks) are drawn, on a see-through layer over
 * the photo. The products stand on the photo's worktop or floor, or lie on a floor seen from above.
 *
 * Units are pixels: x goes right, y goes up and z comes towards the viewer.
 */
const TILT = 0.2; // how far the camera looks down, in radians
const SIN = Math.sin(TILT);
const COS = Math.cos(TILT);

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 result;
uniform float uFloor, uSin, uCos, uDepth, uCurve, uWindow, uShadow, uSun, uPhoto;
uniform int uBlocks, uCards;
uniform vec4 uBlock[8];      // centre x, centre z, half width (or radius), half depth
uniform vec2 uBlockShape[8]; // height, 1 if round
uniform vec4 uCard[10];      // left, bottom, width, height
uniform float uCardZ[10];
uniform sampler2D uOutlines;
uniform vec3 uWall, uStone, uKey, uGlow, uTop, uLine;
uniform int uRoom, uBalls;
uniform vec4 uText, uBall[6]; // text box: left, bottom, width, height. Ball: x, z, radius, colour
uniform vec2 uRes;
uniform float uScale;

const float EDGE = 7.0;
const int SAMPLES = 220;

float grain(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// ---- Drawn rooms: tiles, plaster, marble and festive lights --------------------------------------
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(grain(i), grain(i + vec2(1.0, 0.0)), f.x), mix(grain(i + vec2(0.0, 1.0)), grain(i + 1.0), f.x), f.y);
}

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * noise(p);
    p = p * 2.03 + 17.0;
    a *= 0.5;
  }
  return s;
}

// 1 inside the text box, fading to 0 around it, so the room stays quiet behind the words
float textMask(vec2 f) {
  vec2 d = max(max(uText.xy - f, f - uText.xy - uText.zw), 0.0);
  return 1.0 - smoothstep(0.0, 260.0 * uScale, length(d));
}

vec3 tiles(vec2 q, vec2 size, float calm) {
  vec2 g = q / size;
  if (size.x > size.y * 1.5) g.x += mod(floor(g.y), 2.0) * 0.5; // brick pattern for long tiles
  vec2 cell = floor(g), f = fract(g);
  vec2 e = min(f, 1.0 - f) * size;
  float d = min(e.x, e.y);
  float grout = 1.0 - smoothstep(1.4 * uScale + 0.5, 3.4 * uScale + 0.8, d);
  float bevel = smoothstep(0.0, 10.0 * uScale, d);
  float tint = (grain(cell + 3.0) - 0.5) * 0.035;
  float gloss = smoothstep(0.55, 1.0, fbm(q / (520.0 * uScale))) * 0.035;
  vec3 tile = uWall * (0.955 + 0.045 * bevel + tint + gloss);
  return mix(uWall, mix(tile, uWall * 0.84, grout), calm);
}

vec3 plaster(vec2 q, float calm) {
  float m = (fbm(q / (340.0 * uScale)) - 0.5) * 0.12 + (fbm(q / (38.0 * uScale) + 5.0) - 0.5) * 0.03;
  return uWall * (1.0 + m * calm);
}

vec3 marble(vec2 q, vec3 base, float calm) {
  vec2 s = q / uScale;
  float v = fbm(s / vec2(900.0, 360.0) + fbm(s / 520.0) * 1.7);
  float vein = 1.0 - smoothstep(0.0, 0.03, abs(v - 0.5));
  float fine = 1.0 - smoothstep(0.0, 0.012, abs(fbm(s / 240.0 + 7.3) - 0.5));
  vec3 c = base * (0.985 + 0.035 * (fbm(s / 160.0) - 0.5));
  c = mix(c, uLine, (vein * 0.5 + fine * 0.2) * calm);
  return c * (1.0 - step(0.986, grain(floor(s / 2.2) + 11.0)) * 0.07 * calm);
}

vec3 terrazzo(vec2 q, float calm) {
  vec2 s = q / (16.0 * uScale);
  vec2 cell = floor(s), f = fract(s);
  vec2 centre = 0.25 + 0.5 * vec2(grain(cell), grain(cell + 5.0));
  float r = 0.12 + 0.22 * grain(cell + 9.0);
  float chip = smoothstep(r, r - 0.07, length(f - centre)) * step(0.5, grain(cell + 13.0));
  vec3 base = uTop * (0.985 + 0.03 * (fbm(q / (180.0 * uScale)) - 0.5));
  vec3 colour = mix(uLine, uTop * 0.82, grain(cell + 17.0));
  return mix(base, colour, chip * 0.8 * calm);
}

// Soft out-of-focus fairy lights on a deep wall
vec3 lights(vec2 q, float calm) {
  vec3 c = uWall * (0.78 + 0.45 * fbm(q / (760.0 * uScale)));
  vec2 f = gl_FragCoord.xy;
  vec3 glow = vec3(0.0);
  for (int i = 0; i < 46; i++) {
    float k = float(i);
    vec2 at = vec2(grain(vec2(k, 1.0)), 0.25 + 0.8 * grain(vec2(k, 2.0))) * uRes;
    float r = (34.0 + 74.0 * grain(vec2(k, 3.0))) * uScale;
    float d = length(f - at);
    float disc = smoothstep(r, r - 2.5, d) * (0.62 + 0.38 * smoothstep(r * 0.4, r, d));
    float hue = grain(vec2(k, 4.0));
    vec3 warm = hue > 0.78 ? vec3(1.0, 0.36, 0.3) : hue > 0.62 ? vec3(1.0, 0.95, 0.85) : vec3(1.0, 0.74, 0.32);
    glow += warm * disc * (0.3 + 0.4 * grain(vec2(k, 5.0)));
  }
  glow *= (1.0 - 0.92 * textMask(f)) * calm * 0.7;
  return 1.0 - (1.0 - c) * (1.0 - min(glow, 1.0)); // screen blend, so the lights glow instead of tinting the wall
}

vec3 surface(vec3 p, vec3 n) {
  if (uRoom == 0) return uWall;
  float calm = 1.0 - 0.7 * textMask(gl_FragCoord.xy);
  float wall = smoothstep(0.35, 0.8, n.z);
  vec3 w, t;
  if (uRoom == 1) { w = tiles(p.xy, vec2(150.0, 75.0) * uScale, calm); t = marble(p.xz, uTop, calm); }
  else if (uRoom == 2) { w = plaster(p.xy, calm); t = terrazzo(p.xz, calm); }
  else if (uRoom == 3) { w = marble(p.xy, uWall, calm); t = marble(p.xz, uTop, calm); }
  else {
    w = lights(p.xy, calm);
    t = marble(p.xz, uTop, calm) + vec3(1.0, 0.85, 0.5) * step(0.994, grain(floor(p.xz / (3.0 * uScale)))) * 0.45 * calm;
  }
  return mix(t, w, wall);
}

// Christmas baubles resting on the surface
float balls(vec3 p) {
  float d = 1e5;
  for (int i = 0; i < uBalls; i++) {
    vec4 b = uBall[i];
    d = min(d, length(p - vec3(b.x, b.z, b.y)) - b.z);
    vec3 q = p - vec3(b.x, b.z * 2.02, b.y); // the metal cap on top
    d = min(d, max(length(q.xz) - b.z * 0.24, abs(q.y) - b.z * 0.13) - 1.0);
  }
  return d;
}

// The floor curves up into the wall, like a photographer's backdrop
float room(vec3 p) {
  if (uPhoto > 1.5) return p.z + uDepth; // photo: a flat surface behind the products
  if (uPhoto > 0.5) return p.y; // photo: the worktop or floor the products stand on
  float a = p.z + uDepth, b = p.y;
  if (a < uCurve && b < uCurve) return uCurve - length(vec2(uCurve - a, uCurve - b));
  return min(a, b);
}

float block(vec3 p, int i) {
  vec4 b = uBlock[i];
  float h = uBlockShape[i].x * 0.5;
  vec3 q = p - vec3(b.x, h, b.y);
  if (uBlockShape[i].y > 0.5) {
    vec2 d = vec2(length(q.xz) - b.z, abs(q.y) - h) + EDGE;
    return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - EDGE;
  }
  vec3 d = abs(q) - vec3(b.z, h, b.w) + EDGE;
  return min(max(d.x, max(d.y, d.z)), 0.0) + length(max(d, 0.0)) - EDGE;
}

float blocks(vec3 p) {
  float d = 1e5;
  for (int i = 0; i < uBlocks; i++) d = min(d, block(p, i));
  return d;
}

float scene(vec3 p) { return min(min(room(p), blocks(p)), balls(p)); }

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.6, 0.0);
  return normalize(vec3(
    scene(p + e.xyy) - scene(p - e.xyy),
    scene(p + e.yxy) - scene(p - e.yxy),
    scene(p + e.yyx) - scene(p - e.yyx)));
}

// How much light reaches p from direction d: 1 is all of it
float light(vec3 p, vec3 d) {
  for (int i = 0; i < uBlocks; i++) {
    vec4 b = uBlock[i];
    vec2 ty = (vec2(0.0, uBlockShape[i].x) - p.y) / d.y;
    float near = min(ty.x, ty.y), far = max(ty.x, ty.y);
    if (uBlockShape[i].y > 0.5) {
      vec2 o = p.xz - b.xy;
      float qa = dot(d.xz, d.xz), qb = dot(o, d.xz), qc = dot(o, o) - b.z * b.z;
      float disc = qb * qb - qa * qc;
      if (disc < 0.0) continue;
      float s = sqrt(disc);
      near = max(near, (-qb - s) / qa);
      far = min(far, (-qb + s) / qa);
    } else {
      vec2 tx = (b.x + vec2(-b.z, b.z) - p.x) / d.x;
      vec2 tz = (b.y + vec2(-b.w, b.w) - p.z) / d.z;
      near = max(near, max(min(tx.x, tx.y), min(tz.x, tz.y)));
      far = min(far, min(max(tx.x, tx.y), max(tz.x, tz.y)));
    }
    if (far > max(near, 2.0)) return 0.0;
  }
  for (int i = 0; i < uBalls; i++) {
    vec3 o = p - vec3(uBall[i].x, uBall[i].z, uBall[i].y);
    float qb = dot(o, d), qc = dot(o, o) - uBall[i].z * uBall[i].z, disc = qb * qb - qc;
    if (disc > 0.0 && -qb - sqrt(disc) > 2.0) return 0.0;
  }
  float open = 1.0;
  for (int i = 0; i < uCards; i++) {
    float t = (uCardZ[i] - p.z) / d.z;
    if (t < 1.0) continue;
    vec2 uv = (p.xy + t * d.xy - uCard[i].xy) / uCard[i].zw;
    if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) continue;
    vec2 cell = vec2(float(i % 4), float(i / 4));
    vec2 inside = vec2(uv.x, 1.0 - uv.y) * 0.96 + 0.02;
    open *= 1.0 - textureLod(uOutlines, (cell + inside) / vec2(4.0, 3.0), 0.0).a;
  }
  return open;
}

// Soft light through one window behind the products. The text side stays plain.
float windowLight(vec3 p, vec3 side, vec3 up) {
  vec2 g = vec2(dot(p - uGlow, side), dot(p - uGlow, up)) / vec2(400.0, 430.0);
  vec2 bars = smoothstep(vec2(0.0), vec2(0.13), abs(g) - 0.02);
  vec2 frame = smoothstep(vec2(1.0), vec2(0.84), abs(g));
  return bars.x * bars.y * frame.x * frame.y;
}

void main() {
  vec3 back = vec3(0.0, uSin, uCos), up = vec3(0.0, uCos, -uSin);
  vec3 origin = vec3(gl_FragCoord.x, 0.0, 0.0) + up * (gl_FragCoord.y - uFloor) + back * 3000.0;
  float t = 0.0;
  for (int i = 0; i < 220; i++) {
    float d = scene(origin - back * t);
    if (d < 0.05 || t > 12000.0) break;
    t += d;
  }
  vec3 p = origin - back * t;
  vec3 n = normalAt(p);
  float toRoom = room(p), toBlock = blocks(p), toBall = balls(p);
  bool stone = toBlock < toRoom && toBlock < toBall;
  bool ball = toBall < toRoom && toBall < toBlock;

  vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), uKey));
  vec3 top = cross(uKey, side);
  float turn = grain(gl_FragCoord.xy + 7.0) * 6.2831853;
  float open = 0.0;
  vec3 start = p + n * 1.2;
  for (int i = 0; i < SAMPLES; i++) {
    float r = sqrt((float(i) + 0.5) / float(SAMPLES)) * 0.26, a = float(i) * 2.3999632 + turn;
    open += light(start, normalize(uKey + r * (cos(a) * side + sin(a) * top)));
  }
  open /= float(SAMPLES);

  // Corners and the base of each block are a little darker
  float corner = 0.0, weight = 1.0;
  for (int i = 1; i <= 6; i++) {
    float h = float(i * i) * 4.5;
    corner += (h - scene(p + n * h)) / h * weight * 0.22;
    weight *= 0.82;
  }
  float ao = clamp(1.0 - corner, 0.45, 1.0);
  if (!stone) ao = mix(ao, 1.0, 0.75 * smoothstep(150.0, 650.0, toBlock));

  // On a photo, only the shadow is drawn, so the photo shows through everywhere else
  if (uPhoto > 0.5 && !stone) {
    float shade = clamp((1.0 - open) * 0.5 + (1.0 - ao) * 0.55, 0.0, 0.7);
    result = vec4(0.05, 0.035, 0.02, shade);
    return;
  }

  float facing = max(dot(n, uKey), 0.0);
  float beam = mix(1.0, 0.9 + 0.2 * windowLight(p, side, top), uWindow);
  vec3 fill = vec3(0.975, 1.0, 0.99) * mix(0.62, 0.5, uShadow) * ao;
  vec3 sun = vec3(1.0, 0.988, 0.965) * mix(0.57, 0.86, uShadow) * uSun * facing * open * beam;
  vec3 colour = (stone ? uStone : surface(p, n)) * (fill + sun);
  if (ball) {
    int k = 0;
    bool cap = false;
    for (int i = 0; i < uBalls; i++) {
      vec4 b = uBall[i];
      if (abs(p.x - b.x) < b.z * 1.1 && abs(p.z - b.y) < b.z * 1.1) {
        k = int(b.w);
        cap = p.y > b.z * 1.84;
      }
    }
    vec3 paint = cap ? vec3(0.72, 0.66, 0.52) : k == 0 ? vec3(0.62, 0.05, 0.08) : k == 1 ? vec3(0.82, 0.6, 0.24) : vec3(0.9, 0.9, 0.86);
    vec3 view = back;
    float shine = pow(max(dot(reflect(-uKey, n), view), 0.0), 70.0);
    float edge = pow(1.0 - max(dot(n, view), 0.0), 3.0);
    colour = paint * (0.3 * ao + 0.85 * facing * open) + vec3(1.0, 0.95, 0.85) * shine * 0.9 * open + paint * edge * 0.35;
  }
  colour += (grain(gl_FragCoord.xy) + grain(gl_FragCoord.xy + 71.0) - 1.0) * 0.006; // stops smooth areas showing bands
  result = vec4(colour, 1.0);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function drawRoom(cards, blocks, floor, depth, curve, balls = []) {
  const canvas = document.getElementById("room");
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false });
  if (!gl) throw new Error("WebGL 2 isn't available in this browser");
  const compile = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0,1);}"));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  // Every product's outline, in a 4 x 3 grid
  const sheet = document.createElement("canvas");
  sheet.width = 2048;
  sheet.height = 1536;
  const ctx = sheet.getContext("2d");
  cards.forEach((c, i) => {
    const x = (i % 4) * 512 + 10.24;
    const y = Math.floor(i / 4) * 512 + 10.24;
    if (c.round) {
      ctx.beginPath();
      ctx.arc(x + 245.76, y + 245.76, 245.76, 0, 7);
      ctx.fill();
    } else ctx.drawImage(c.img, x, y, 491.52, 491.52);
  });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const at = (name) => gl.getUniformLocation(program, name);
  const key = D.scene === "plates" ? [-0.42, 0.5, 1] : [-0.62, 0.95, 0.85];
  const length = Math.hypot(...key);
  gl.uniform1f(at("uFloor"), floor);
  gl.uniform1f(at("uSin"), SIN);
  gl.uniform1f(at("uCos"), COS);
  gl.uniform1f(at("uDepth"), depth);
  gl.uniform1f(at("uCurve"), curve);
  gl.uniform1f(at("uWindow"), D.photo ? 0 : D.window);
  gl.uniform1f(at("uPhoto"), D.photo ? (D.scene === "stand" ? 1 : 2) : 0);
  gl.uniform1f(at("uShadow"), D.dark ? 1 : 0.25);
  gl.uniform1i(at("uBlocks"), blocks.length);
  gl.uniform1i(at("uCards"), cards.length);
  if (blocks.length) {
    gl.uniform4fv(at("uBlock"), blocks.flatMap((b) => [b.x, b.z, b.w / 2, b.d / 2]));
    gl.uniform2fv(at("uBlockShape"), blocks.flatMap((b) => [b.h, b.round ? 1 : 0]));
  }
  if (cards.length) {
    // Turn each product's position in the picture into its position in the room
    gl.uniform4fv(at("uCard"), cards.flatMap((c) => [c.x, (c.y - floor + c.z * SIN) / COS, c.w, c.h / COS]));
    gl.uniform1fv(at("uCardZ"), cards.map((c) => c.z));
  }
  gl.uniform3fv(at("uWall"), rgb(D.colour));
  gl.uniform3fv(at("uStone"), rgb(D.stone));
  gl.uniform3fv(at("uTop"), rgb(D.top ?? D.stone));
  gl.uniform3fv(at("uLine"), rgb(D.line ?? D.colour));
  gl.uniform1i(at("uRoom"), D.photo ? 0 : D.room ?? 0);
  gl.uniform2f(at("uRes"), D.W, D.H);
  gl.uniform1f(at("uScale"), Math.max(D.W, D.H) / 2400);
  const t = D.text ?? { x: -9999, y: -9999, w: 0, h: 0 };
  gl.uniform4f(at("uText"), t.x, D.H - t.y - t.h, t.w, t.h);
  gl.uniform1i(at("uBalls"), balls.length);
  if (balls.length) gl.uniform4fv(at("uBall"), balls.flatMap((b) => [b.x, b.z, b.r, b.colour]));
  gl.uniform1f(at("uSun"), (0.6 * length) / key[2]); // the wall is equally bright wherever the light is
  const [gx, gy] = D.glow;
  gl.uniform3fv(at("uGlow"), [gx * D.W, (gy * D.H - floor - depth * SIN) / COS, -depth]);
  gl.uniform3fv(at("uKey"), key.map((v) => v / length));

  // Draw in strips so a slower graphics card doesn't time out
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < D.H; y += 60) {
    gl.scissor(0, y, D.W, 60);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
  }
  if (gl.getError() || gl.isContextLost()) throw new Error("The graphics card couldn't draw the room");
}

/** Places products side by side, as large as the space allows. `up` is the height of the block underneath. */
function standing(products, area, floor) {
  const gap = (p) => p.gap ?? 0.04;
  const total = products.reduce((sum, p, i) => sum + p.h * p.r * (i ? 1 + gap(p) : 1), 0);
  const k = Math.min(area.h / Math.max(...products.map((p) => p.h + (p.up ?? 0))), area.w / total);
  let x = area.x + (area.w - total * k) / 2;
  const blocks = [];
  const cards = products.map((p, i) => {
    const h = p.h * k;
    const w = h * p.r;
    if (i) x += gap(p) * w;
    const z = (p.z ?? 0) * k;
    const up = (p.up ?? 0) * k;
    if (up) {
      const width = w * (p.block ?? 1.16);
      const d = p.round ? width : Math.min(Math.max(width * 0.6, 190), 330);
      blocks.push({ x: x + w / 2, z, w: width, d, h: up, round: p.round });
    }
    const base = up ? z + 18 : z;
    const card = { img: p.img, x, w, h, z: base, y: floor + up * COS - base * SIN };
    x += w;
    return card;
  });
  return { cards, blocks };
}

/** Two or three baubles in the free space beside the products, never in front of them. */
function baubles(cards) {
  if (!cards.length) return [];
  const r = Math.round(Math.min(D.W, D.H) * 0.062);
  const first = cards[0];
  const last = cards[cards.length - 1];
  const textEnd = D.text && !D.phone ? D.text.x + D.text.w : 20;
  const left = first.x - textEnd;
  const right = D.W - 30 - (last.x + last.w);
  const out = [];
  if (left > r * 2.6) out.push({ x: first.x - r * 1.3, z: r * 0.8, r, colour: 0 });
  if (left > r * 4.6) out.push({ x: first.x - r * 3.15, z: -r * 0.6, r: r * 0.72, colour: 1 });
  if (right > r * 2.6) out.push({ x: last.x + last.w + r * 1.3, z: r * 0.5, r: r * 0.85, colour: 1 });
  if (right > r * 4.4) out.push({ x: last.x + last.w + r * 3.0, z: -r * 0.5, r: r * 0.62, colour: 0 });
  return out;
}

async function build() {
  await Promise.all(["500", "600", "700"].map((w) => document.fonts.load(`${w} 40px Poppins`)));
  if (!document.fonts.check("700 40px Poppins")) throw new Error("Poppins didn't load");
  const products = await Promise.all(
    D.products.map(async (p) => {
      const img = new Image();
      img.src = p.src;
      await img.decode();
      return { ...p, img, r: img.naturalWidth / img.naturalHeight };
    }),
  );
  const stage = document.getElementById("stage");
  const { area } = D;
  let cards = [];
  let blocks = [];
  let floor = D.floor;
  let depth = D.depth ?? 420;
  let room = area;

  if (D.photo) {
    // Show the photo, and work out where its worktop or floor is in this crop
    const photo = document.getElementById("photo");
    photo.src = D.photo.src;
    await photo.decode();
    const scale = Math.max(D.W / photo.naturalWidth, D.H / photo.naturalHeight);
    const shownH = photo.naturalHeight * scale;
    const top = (D.H - shownH) * D.photo.focus[1];
    photo.style.objectPosition = `${D.photo.focus[0] * 100}% ${D.photo.focus[1] * 100}%`;
    if (D.scene === "stand") {
      floor = D.H - (top + D.photo.surface * shownH);
      room = { ...area, h: Math.min(area.h, D.H - floor - D.H * 0.07) };
    }
  }

  if (D.scene === "stand") {
    ({ cards, blocks } = standing(products, room, floor));
  } else {
    // Products in front of a plain wall, with the floor out of sight
    floor = -4000;
    depth = D.scene === "plates" ? 30 : 130;
    cards = products.map((p) => {
      const [cx, cy] = p.at;
      const round = D.scene === "plates";
      const h = p.h * area.h;
      const w = round ? h : h * p.r;
      return { img: p.img, round, pos: p.pos, zoom: p.zoom, x: area.x + cx * area.w - w / 2, y: area.y + (1 - cy) * area.h - h / 2, w, h, z: round ? 14 : 40 };
    });
  }

  drawRoom(cards, blocks, floor, depth, Math.min(D.curve ?? 360, depth), D.baubles && D.scene === "stand" ? baubles(cards) : []);

  const place = (tag, cls, css) => {
    const e = document.createElement(tag);
    e.className = cls;
    for (const [k, v] of Object.entries(css)) e.style[k] = typeof v === "number" ? `${v}px` : v;
    stage.append(e);
    return e;
  };
  [...cards]
    .sort((a, b) => a.z - b.z)
    .forEach((c) => {
      if (c.round) {
        const plate = place("div", "plate", { left: c.x, bottom: c.y, width: c.w, height: c.h });
        const food = document.createElement("i");
        food.style.backgroundImage = `url("${c.img.src}")`;
        if (c.zoom) food.style.backgroundSize = `${c.zoom}%`;
        if (c.pos) food.style.backgroundPosition = c.pos;
        plate.append(food);
        return;
      }
      if (D.scene === "stand") {
        const t = Math.max(10, c.w * 0.045);
        place("div", "contact", { left: c.x + c.w * 0.04, width: c.w * 0.92, height: t, bottom: c.y - t * 0.55 });
      }
      place("img", "product", { left: c.x, bottom: c.y, width: c.w, height: c.h }).src = c.img.src;
    });

  // Make the headline as large as the space allows
  const copy = document.getElementById("copy");
  if (copy) {
    const box = copy.parentElement;
    const h1 = copy.querySelector("h1");
    const p = copy.querySelector("p");
    for (let size = D.headline; size > 56; size -= 2) {
      h1.style.fontSize = `${size}px`;
      if (p) p.style.fontSize = `${Math.max(D.phone ? 43 : 42, size * 0.31)}px`;
      const lines = Math.round(h1.offsetHeight / (size * 1.08));
      if (copy.offsetHeight <= box.clientHeight && h1.scrollWidth <= box.clientWidth && lines <= 3) break;
    }
  }
  await Promise.all([...document.images].map((i) => i.decode()));
  document.title = "ready";
}

build().catch((e) => {
  document.body.textContent = e.message;
  document.title = "failed";
});

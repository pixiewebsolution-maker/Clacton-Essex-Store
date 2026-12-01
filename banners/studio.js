/*
 * Draws one studio picture. scripts/build-banners.mjs puts this code inside a page, along with `D`
 * (the design), and takes a picture when it's ready.
 *
 * The room, stone blocks and shadows are drawn in 3D by the shader below. Each product is a flat cut-out
 * standing in that room, so its real outline casts the shadow. The product photo is then placed on top,
 * which means its label is never redrawn.
 *
 * Units are pixels: x goes right, y goes up and z comes towards the viewer.
 */
const TILT = 0.2; // how far the camera looks down, in radians
const SIN = Math.sin(TILT);
const COS = Math.cos(TILT);

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 result;
uniform float uFloor, uSin, uCos, uDepth, uCurve, uWindow, uShadow, uSun;
uniform int uBlocks, uCards;
uniform vec4 uBlock[8];      // centre x, centre z, half width (or radius), half depth
uniform vec2 uBlockShape[8]; // height, 1 if round
uniform vec4 uCard[10];      // left, bottom, width, height
uniform float uCardZ[10];
uniform sampler2D uOutlines;
uniform vec3 uWall, uStone, uKey, uGlow;

const float EDGE = 7.0;
const int SAMPLES = 220;

float grain(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}


// The floor curves up into the wall, like a photographer's backdrop
float room(vec3 p) {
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

float scene(vec3 p) { return min(room(p), blocks(p)); }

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
  bool stone = blocks(p) < room(p);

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
  if (!stone && blocks(p) > 400.0) ao = mix(ao, 1.0, 0.75);

  float facing = max(dot(n, uKey), 0.0);
  float beam = mix(1.0, 0.9 + 0.2 * windowLight(p, side, top), uWindow);
  vec3 fill = vec3(0.975, 1.0, 0.99) * mix(0.62, 0.5, uShadow) * ao;
  vec3 sun = vec3(1.0, 0.988, 0.965) * mix(0.57, 0.86, uShadow) * uSun * facing * open * beam;
  vec3 colour = (stone ? uStone : uWall) * (fill + sun);
  colour += (grain(gl_FragCoord.xy) + grain(gl_FragCoord.xy + 71.0) - 1.0) * 0.006; // stops smooth areas showing bands
  result = vec4(colour, 1.0);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function drawRoom(cards, blocks, floor, depth, curve) {
  const canvas = document.getElementById("room");
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false });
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
  gl.uniform1f(at("uWindow"), D.window);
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

  if (D.scene === "stand") {
    ({ cards, blocks } = standing(products, area, floor));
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

  drawRoom(cards, blocks, floor, depth, Math.min(D.curve ?? 360, depth));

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

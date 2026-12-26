// The moving background: "Steel Spectrum Silk", the same wallpaper that comes with Satori Tab.
(function () {
  const canvas = document.getElementById("hero-canvas")
  const gl = canvas && canvas.getContext("webgl", { alpha: false, antialias: false, depth: false })
  if (!gl) return
  const CODE = `precision highp float;
uniform vec2 u_res;
uniform float u_time;
void main() {
vec2 uv = gl_FragCoord.xy / max(u_res, vec2(1.0));
float minSide = max(min(u_res.x, u_res.y), 1.0);
vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / minSide;
float t = u_time * 0.36;
vec2 dir = vec2(0.5547, 0.8321);
vec2 perp = vec2(0.8321, -0.5547);
float along = dot(p, dir);
float across = dot(p, perp);
float sway1 = 0.085 * sin(along * 1.9 - t * 1.05 + across * 0.9);
float sway2 = 0.040 * sin(along * 3.1 - t * 1.45 - across * 1.4 + 1.2);
float sAcross = across * (1.0 - 0.14 * along) - 0.21 * along * along + sway1 + sway2;
float phaseA = sAcross * 6.5 + 0.38 * sin(along * 1.6 - t * 0.85) - t * 0.55;
float phaseB = sAcross * 11.5 - 0.30 * cos(along * 2.1 - t * 1.15) + t * 0.35;
float phaseC = sAcross * 18.0 + 0.24 * sin(along * 2.6 - t * 1.35 + 2.1) - t * 0.45;
float flowA = 0.5 + 0.5 * sin(phaseA + 0.45 * sin(along * 1.4 - t * 0.70));
float flowB = 0.5 + 0.5 * sin(phaseB + 0.35 * sin(along * 1.9 - t * 0.95));
float flowC = 0.5 + 0.5 * sin(phaseC - 0.25 * cos(along * 2.3 - t * 1.10));
float silk = flowA * 0.52 + flowB * 0.32 + flowC * 0.16;
float strands = smoothstep(0.18, 0.86, silk);
float waveFlow = 0.5 + 0.5 * sin(sAcross * 2.6 - along * 0.9 - t * 0.95);
float wavePulse = 0.5 + 0.5 * sin(sAcross * 4.2 + along * 0.6 - t * 1.25 + 1.4);
vec3 cMidnight = vec3(0.055, 0.095, 0.190);
vec3 cCobalt = vec3(0.125, 0.245, 0.435);
vec3 cMauve = vec3(0.420, 0.345, 0.415);
vec3 cSteelMid = vec3(0.355, 0.440, 0.560);
vec3 cSilverMist = vec3(0.640, 0.680, 0.745);
vec3 cWarmPearl = vec3(0.845, 0.828, 0.835);
float cobaltMask = smoothstep(-0.35, 0.75, p.x * 0.82 + p.y * 0.48 + 0.14 * sin(t * 0.55 + sAcross * 1.3));
vec3 col = mix(cMidnight, cCobalt, cobaltMask);
float darkChannel = 1.0 - smoothstep(0.0, 0.60, abs(sAcross + 0.38 + 0.10 * sin(along * 1.4 - t * 0.75)));
col = mix(col, cMidnight * 0.78, darkChannel * 0.68);
float mauveMask = (1.0 - smoothstep(-0.82, 0.08, p.x - 0.10 * sin(p.y * 1.8 - t * 0.65))) * (0.48 + 0.52 * strands);
col = mix(col, cMauve, mauveMask * 0.72);
col = mix(col, cSteelMid, strands * (0.34 + 0.48 * waveFlow));
vec2 glowCenter = vec2(-0.04 + 0.11 * sin(t * 0.50), -0.44 + 0.06 * cos(t * 0.42));
vec2 gp = (p - glowCenter) * vec2(0.80, 1.05);
float streamReach = exp(-dot(gp, gp) * 1.75) * (0.66 + 0.34 * strands);
float plume = smoothstep(-0.55, 0.35, 0.42 - sAcross * sAcross * 1.60 - p.y * 0.50) * (0.45 + 0.55 * waveFlow) * strands;
float mistAmt = clamp(plume * 0.72 + strands * wavePulse * 0.28, 0.0, 1.0);
col = mix(col, cSilverMist, mistAmt * 0.76);
float coreLight = clamp(streamReach * (0.76 + 0.24 * flowC) + plume * flowB * 0.26, 0.0, 1.0);
col = mix(col, cWarmPearl, smoothstep(0.18, 0.94, coreLight) * 0.80);
vec2 vuv = uv - 0.5;
float vig = clamp(1.0 - dot(vuv, vuv) * 0.24, 0.82, 1.0);
col *= vig;
float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
col += (dither - 0.5) / 255.0;
gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`
  const program = gl.createProgram()
  for (const [kind, text] of [[gl.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }"], [gl.FRAGMENT_SHADER, CODE]]) {
    const shader = gl.createShader(kind)
    gl.shaderSource(shader, text)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const place = gl.getAttribLocation(program, "a")
  gl.enableVertexAttribArray(place)
  gl.vertexAttribPointer(place, 2, gl.FLOAT, false, 0, 0)
  const size = gl.getUniformLocation(program, "u_res")
  const time = gl.getUniformLocation(program, "u_time")

  let seconds = 8
  const draw = () => {
    gl.uniform1f(time, seconds)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const resize = () => {
    canvas.width = Math.min(1600, canvas.clientWidth)
    canvas.height = Math.max(1, Math.round((canvas.width * canvas.clientHeight) / Math.max(1, canvas.clientWidth)))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(size, canvas.width, canvas.height)
    draw()
  }
  window.addEventListener("resize", resize)
  resize()
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  // About 48 to 60 pictures a second on every screen, and none while nobody sees it.
  let last = 0
  let request = 0
  const next = (now) => {
    request = requestAnimationFrame(next)
    if (now - last < 15) return
    seconds += last ? Math.min(100, now - last) / 1000 : 0
    last = now
    draw()
  }
  new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(request)
    last = 0
    if (isIntersecting) request = requestAnimationFrame(next)
  }).observe(canvas)
})()

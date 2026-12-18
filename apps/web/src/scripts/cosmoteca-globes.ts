const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function mountGlobe(planet: Element, image: HTMLImageElement, canvas: HTMLCanvasElement, renderVisibleQuarter = false) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return;
  const vertexSource = `
    attribute vec2 a_position;
    varying vec2 v_position;
    void main() {
      v_position = a_position;
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;
  const fragmentSource = `
    precision mediump float;
    uniform sampler2D u_texture;
    uniform float u_rotation;
    varying vec2 v_position;
    const float PI = 3.141592653589793;
    void main() {
      float distanceSquared = dot(v_position, v_position);
      if (distanceSquared > 1.0) discard;
      float depth = sqrt(1.0 - distanceSquared);
      float axisTilt = 0.436332313;
      float sinTilt = sin(axisTilt);
      float cosTilt = cos(axisTilt);
      float latitude = v_position.y * cosTilt + v_position.x * sinTilt;
      float tiltedHorizontal = v_position.x * cosTilt - v_position.y * sinTilt;
      float longitude = atan(tiltedHorizontal, depth);
      float u = fract(0.37 + longitude / (2.0 * PI) + u_rotation);
      float v = 0.5 + asin(clamp(latitude, -1.0, 1.0)) / PI;
      vec4 color = texture2D(u_texture, vec2(u, v));
      vec3 normal = normalize(vec3(v_position, depth));
      float light = 0.66 + 0.34 * max(0.0, dot(normal, normalize(vec3(-0.35, 0.52, 0.78))));
      float edge = 1.0 - smoothstep(0.985, 1.0, sqrt(distanceSquared));
      gl_FragColor = vec4(color.rgb * light, color.a * edge);
    }
  `;

  function compileShader(type: number, source: string) {
    const shader = gl!.createShader(type);
    if (!shader) return undefined;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(shader);
      return undefined;
    }
    return shader;
  }

  const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return;
  const program = gl.createProgram();
  if (!program) return;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);

  const positions = gl.createBuffer();
  if (!positions) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, positions);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const positionLocation = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  const texture = gl.createTexture();
  if (!texture) return;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.uniform1i(gl.getUniformLocation(program, 'u_texture'), 0);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  if (renderVisibleQuarter) {
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), Math.ceil(canvas.width / 2), Math.ceil(canvas.height / 2));
  }

  let rotation = 0;
  let frameRequest: number | undefined;
  let wakeTimer: number | undefined;
  let lastFrame: number | undefined;
  let inView = false;
  const revolutionMs = 60_000;
  const frameInterval = 1000 / 20;
  const frameLead = 1000 / 60;
  const rotationLocation = gl.getUniformLocation(program, 'u_rotation');
  function canRotate() {
    return inView && !document.hidden && !reducedMotion.matches;
  }
  function scheduleFrame(delay: number) {
    if (!canRotate() || frameRequest !== undefined || wakeTimer !== undefined) return;
    if (delay > 0) {
      wakeTimer = window.setTimeout(() => {
        wakeTimer = undefined;
        if (canRotate()) frameRequest = window.requestAnimationFrame(tick);
      }, delay);
    } else {
      frameRequest = window.requestAnimationFrame(tick);
    }
  }
  function tick(now: number) {
    frameRequest = undefined;
    if (!canRotate()) return;
    const elapsed = now - (lastFrame ?? now);
    if (lastFrame !== undefined && elapsed < frameInterval) {
      scheduleFrame(frameInterval - elapsed - frameLead);
      return;
    }
    rotation = (rotation + elapsed / revolutionMs) % 1;
    lastFrame = now;
    gl!.uniform1f(rotationLocation, rotation);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
    scheduleFrame(frameInterval - frameLead);
  }
  function syncMotion() {
    if (canRotate()) {
      scheduleFrame(0);
      return;
    }
    if (frameRequest !== undefined) cancelAnimationFrame(frameRequest);
    if (wakeTimer !== undefined) window.clearTimeout(wakeTimer);
    frameRequest = undefined;
    wakeTimer = undefined;
    lastFrame = undefined;
  }

  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  planet.classList.add('is-projected');
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncMotion();
  });
  observer.observe(planet);
  reducedMotion.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
}

function mountWhenReady(planet: Element, renderVisibleQuarter = false) {
  const image = planet.querySelector('img');
  const canvas = planet.querySelector('canvas');
  if (!(image instanceof HTMLImageElement) || !(canvas instanceof HTMLCanvasElement)) return;
  if (image.complete && image.naturalWidth) mountGlobe(planet, image, canvas, renderVisibleQuarter);
  else image.addEventListener('load', () => mountGlobe(planet, image, canvas, renderVisibleQuarter), { once: true });
}

document.querySelectorAll('.planet-world').forEach(planet => mountWhenReady(planet));
document.querySelectorAll('.planet-preview-sphere').forEach(planet => mountWhenReady(planet, true));

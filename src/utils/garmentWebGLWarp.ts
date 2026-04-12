import type { Mat3 } from "./homography";
import { rowMajorToGlColumnMajor3 } from "./homography";

const VS = `
attribute vec2 a_clip;
void main() {
  gl_Position = vec4(a_clip, 0.0, 1.0);
}
`;

const FS = `
precision highp float;
uniform sampler2D u_tex;
uniform mat3 u_invH;
uniform vec2 u_res;

void main() {
  float px = gl_FragCoord.x;
  float py = u_res.y - gl_FragCoord.y;
  vec3 q = u_invH * vec3(px, py, 1.0);
  if (abs(q.z) < 1e-5) discard;
  vec2 uv = q.xy / q.z;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) discard;
  gl_FragColor = texture2D(u_tex, uv);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function makeProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const v = compile(gl, gl.VERTEX_SHADER, VS);
  const f = compile(gl, gl.FRAGMENT_SHADER, FS);
  if (!v || !f) return null;
  const p = gl.createProgram();
  if (!p) return null;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.deleteProgram(p);
    return null;
  }
  return p;
}

let offscreen: HTMLCanvasElement | null = null;
let offGl: WebGLRenderingContext | null = null;
let program: WebGLProgram | null = null;

function getOffscreenGl(w: number, h: number): WebGLRenderingContext | null {
  if (!offscreen) {
    offscreen = document.createElement("canvas");
    const glRaw =
      offscreen.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
      }) ||
      offscreen.getContext("experimental-webgl", {
        alpha: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
      });
    offGl = glRaw as WebGLRenderingContext | null;
    if (!offGl) return null;
    program = makeProgram(offGl);
    if (!program) return null;
  }
  offscreen!.width = w;
  offscreen!.height = h;
  return offGl;
}

/**
 * Perspective-correct warp: garment texture [0,1]² → quad in device pixels.
 * Writes RGBA into offscreen WebGL canvas; caller composites onto 2D garment layer.
 */
export function renderGarmentHomographyWebGL(
  invHRowMajor: Mat3,
  garmentImg: HTMLImageElement,
  width: number,
  height: number
): HTMLCanvasElement | null {
  const gl = getOffscreenGl(width, height);
  if (!gl || !program || !offscreen) return null;

  gl.viewport(0, 0, width, height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, garmentImg);

  gl.useProgram(program);

  const buf = gl.createBuffer();
  if (!buf) {
    gl.deleteTexture(texture);
    return null;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  const quad = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);
  gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

  const loc = gl.getAttribLocation(program, "a_clip");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uTex = gl.getUniformLocation(program, "u_tex");
  const uInvH = gl.getUniformLocation(program, "u_invH");
  const uRes = gl.getUniformLocation(program, "u_res");

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.uniform1i(uTex, 0);

  gl.uniformMatrix3fv(uInvH, false, rowMajorToGlColumnMajor3(invHRowMajor));
  gl.uniform2f(uRes, width, height);

  gl.drawArrays(gl.TRIANGLES, 0, 6);

  gl.deleteBuffer(buf);
  gl.deleteTexture(texture);

  return offscreen;
}

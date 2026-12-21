import geometry from './maison.bin?url';

// Orthographic mesh sampled from the Blender scene. UVs follow the 8:5 texture.
// The short orbit keeps the camera on the two façades in the projection.
const vertex = `#version 300 es
layout(location=0) in vec3 point;
uniform vec2 angles;
out vec2 uv;
void main() {
  uv = point.xy;
  vec3 p = vec3(uv.x - .5, (.5 - uv.y) * .625, point.z - .5);
  vec2 c = cos(angles), s = sin(angles);
  p.xz = mat2(c.x, -s.x, s.x, c.x) * p.xz;
  p.yz = mat2(c.y, -s.y, s.y, c.y) * p.yz;
  gl_Position = vec4(p.x * 2., p.y * 3.2, -p.z, 1.);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D paint;
in vec2 uv;
out vec4 color;
void main() {
  color = texture(paint, uv);
  if (color.a < .01) discard;
}`;

export async function makeView(canvas) {
  const response = await fetch(geometry);
  if (!response.ok) return null;
  // Little-endian uint16: vertex count, normalized XYZ triplets, triangle indices.
  const data = new Uint16Array(await response.arrayBuffer());
  const end = 1 + data[0] * 3;
  const vertices = data.subarray(1, end);
  const indices = data.subarray(end);
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;

  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  function buffer(target, values) {
    const value = gl.createBuffer();
    gl.bindBuffer(target, value);
    gl.bufferData(target, values, gl.STATIC_DRAW);
    return value;
  }
  const positions = buffer(gl.ARRAY_BUFFER, vertices);
  const faces = buffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 0, 0);
  gl.enableVertexAttribArray(0);

  const color = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, color);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const angles = gl.getUniformLocation(program, 'angles');
  let previous;

  return {
    invalidate() { previous = null; },
    draw(image, yaw, pitch) {
      if (previous !== image) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        previous = image;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angles, yaw, pitch);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteTexture(color);
      gl.deleteBuffer(positions);
      gl.deleteBuffer(faces);
      gl.deleteProgram(program);
    },
  };
}

import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/smoothScroll';

/**
 * "Signal field" — a raw WebGL fragment shader (no Three.js, ~3 KB).
 * Domain-warped noise is drawn as glowing topographic contour lines that bend
 * around the pointer like a data signal. Pauses offscreen / in hidden tabs,
 * caps DPR, and renders a single still frame for reduced-motion users.
 */
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uLight;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes.xy; vec2 p=uv; p.x*=uRes.x/uRes.y;
  vec2 m=uMouse; m.x*=uRes.x/uRes.y;
  float d=distance(p,m);
  float t=uTime*.06;
  vec2 q=vec2(fbm(p*1.6+t),fbm(p*1.6-t+3.1));
  vec2 r=vec2(fbm(p*1.4+q*1.8+vec2(1.7,9.2)+t*.7),fbm(p*1.4+q*1.8+vec2(8.3,2.8)-t*.5));
  float f=fbm(p*1.2+r*1.6);
  f+=.18*exp(-d*d*9.);                       // pointer lifts the field
  float bands=f*22.;
  float line=abs(fract(bands)-.5)/fwidth(bands);
  float contour=1.-min(line,1.);
  float glow=smoothstep(.55,.95,f);
  vec3 signal=vec3(.83,1.,.23);
  vec3 lineCol=mix(signal*.55, signal, glow);
  if(uLight>.5) lineCol=mix(vec3(.28,.38,0.), vec3(.2,.27,0.), glow);
  float vign=smoothstep(1.25,.25,distance(uv,vec2(.62,.5)));
  float a=contour*(.10+.55*glow)*vign + .06*glow*vign;
  a+=contour*.5*exp(-d*d*14.);                // brighter lines near the pointer
  a*=mix(1.,.45,uLight);                      // quieter on paper so text stays crisp
  gl_FragColor=vec4(lineCol,clamp(a,0.,1.)); // lines only: the page's own background shows through
}`;

export default function ShaderCanvas({ light }: { light: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    // The canvas stays invisible until it has really drawn a frame, so a failed or
    // lost GPU context can never cover the page (it used to show up as a white sheet).
    canvas.style.opacity = '0';
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl || gl.isContextLost()) return;
    gl.getExtension('OES_standard_derivatives');

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, type === gl.FRAGMENT_SHADER ? '#extension GL_OES_standard_derivatives : enable\n' + src : src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    let alive = true;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uLight = gl.getUniformLocation(prog, 'uLight');

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = Math.max(1, Math.floor(w * dpr * 0.75)); // render at 75% then upscale: big perf win, invisible on soft lines
      canvas.height = Math.max(1, Math.floor(h * dpr * 0.75));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);

    const mouse = { x: 0.7, y: 0.5, tx: 0.7, ty: 0.5 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const reduced = prefersReducedMotion();
    let visible = true;
    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 12 : (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uLight, document.documentElement.classList.contains('light') ? 1 : 0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!alive) return;
      if (canvas.style.opacity !== '1' && !gl.isContextLost()) canvas.style.opacity = '1';
      if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const restart = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', restart);
    const redraw = () => restart();
    canvas.addEventListener('shader-redraw', redraw);
    ro.disconnect();
    const ro2 = new ResizeObserver(() => { resize(); restart(); });
    ro2.observe(canvas);
    const onLost = (e: Event) => {
      e.preventDefault();
      alive = false;
      cancelAnimationFrame(raf);
      canvas.style.opacity = '0';
    };
    canvas.addEventListener('webglcontextlost', onLost);
    raf = requestAnimationFrame(draw);

    return () => {
      alive = false;
      canvas.removeEventListener('webglcontextlost', onLost);
      cancelAnimationFrame(raf);
      ro2.disconnect();
      io.disconnect();
      canvas.removeEventListener('shader-redraw', redraw);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', restart);
    };
  }, []);

  // Redraw a still frame when theme changes under reduced motion
  useEffect(() => {
    ref.current?.dispatchEvent(new Event('shader-redraw'));
  }, [light]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700" />;
}

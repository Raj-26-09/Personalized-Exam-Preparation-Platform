import React, { useEffect, useRef } from 'react';

/**
 * MoltenMetal — Native WebGL2 React Bits Shader Component
 * Runs fluid molten metal shader directly via WebGL2 with ZERO external package dependencies.
 */
const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return [1, 1, 1];
  return [parseInt(result[1], 16) / 255, parseInt(result[2], 16) / 255, parseInt(result[3], 16) / 255];
};

export default function MoltenMetal({
  color1 = '#22d3ee',
  color2 = '#818cf8',
  color3 = '#FFFFFF',
  speed = 0.35,
  scale = 4,
  detail = 3,
  glow = 1.6,
  coreSize = 0.1,
  swirl = 1,
  fold = -0.2,
  blackPoint = 0.05,
  brightness = 1.3,
  colorMode = 'molten',
  grain = true,
  grainIntensity = 0.05,
  mouseInteraction = true,
  mouseStrength = 0.3,
  opacity = 1.0,
  className = '',
  style = {}
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    
    // Clear container and append canvas
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(canvas);

    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl) return;

    // WebGL2 Shaders
    const vsSource = `#version 300 es
      in vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    const fsSource = `#version 300 es
      precision highp float;
      uniform vec2 iResolution;
      uniform float iTime;
      uniform float uSpeed;
      uniform float uScale;
      uniform float uDetail;
      uniform float uGlow;
      uniform float uCoreSize;
      uniform float uSwirl;
      uniform float uFold;
      uniform float uBlackPoint;
      uniform float uBrightness;
      uniform float uGrainIntensity;
      uniform float uMouseStrength;
      uniform float uOpacity;
      uniform bool uGrain;
      uniform bool uEnableMouse;
      uniform vec2 uMouse;
      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform vec3 uColor3;
      out vec4 fragColor;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }

      void main() {
        float time = iTime * uSpeed;
        vec2 p = uScale * ((gl_FragCoord.xy - 0.5 * iResolution.xy) / min(iResolution.x, iResolution.y));

        if (uEnableMouse) {
          p += (uMouse - 0.5) * uMouseStrength * 1.5;
        }

        vec2 i = p;
        float c = 0.0;
        float r = length(p + vec2(sin(time), sin(time * 0.3 + 5.0)) * 0.5);
        float rot = r + time + p.x * uSwirl;

        float cosRot = cos(rot);
        mat2 warp = mat2(cos(rot - sin(time / 5.0)), sin(rot), -sin(cosRot - time), cosRot) * uFold;
        float glowCore = uGlow * max(uCoreSize, 0.01);

        for (float n = 0.0; n < 8.0; n += 1.0) {
          if (n >= uDetail) break;
          p *= warp;
          float t = r - time / (n + 3.0);
          i -= p + vec2(cos(t - i.x - r) + sin(t + i.y), sin(t - i.y) + cos(t + i.x) + r);
          c += glowCore / max(length(vec2(sin(i.x + t), cos(i.y + t))), 0.001);
        }

        c /= 6.0;
        float intensity = max(c - uBlackPoint, 0.0) * uBrightness;
        float g = clamp(intensity, 0.0, 1.0);

        vec3 col = mix(uColor1, uColor2, smoothstep(0.0, 0.5, g));
        col = mix(col, uColor3, smoothstep(0.5, 1.0, g));

        float a = g;
        if (uGrain) {
          float gr = hash(gl_FragCoord.xy + iTime);
          a += (gr - 0.5) * uGrainIntensity;
        }
        a = clamp(a, 0.0, 1.0) * uOpacity;
        fragColor = vec4(col * a, a);
      }
    `;

    // Compile Shader Helper
    const compileShader = (src, type) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vert = compileShader(vsSource, gl.VERTEX_SHADER);
    const frag = compileShader(fsSource, gl.FRAGMENT_SHADER);
    if (!vert || !frag) return;

    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Program link error:', gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Full screen quad geometry
    const positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1, -1,  1,
      -1,  1,  1, -1,  1,  1
    ]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Uniform Locations
    const uResLoc = gl.getUniformLocation(program, 'iResolution');
    const uTimeLoc = gl.getUniformLocation(program, 'iTime');
    const uSpeedLoc = gl.getUniformLocation(program, 'uSpeed');
    const uScaleLoc = gl.getUniformLocation(program, 'uScale');
    const uDetailLoc = gl.getUniformLocation(program, 'uDetail');
    const uGlowLoc = gl.getUniformLocation(program, 'uGlow');
    const uCoreSizeLoc = gl.getUniformLocation(program, 'uCoreSize');
    const uSwirlLoc = gl.getUniformLocation(program, 'uSwirl');
    const uFoldLoc = gl.getUniformLocation(program, 'uFold');
    const uBlackPointLoc = gl.getUniformLocation(program, 'uBlackPoint');
    const uBrightnessLoc = gl.getUniformLocation(program, 'uBrightness');
    const uGrainIntensityLoc = gl.getUniformLocation(program, 'uGrainIntensity');
    const uMouseStrengthLoc = gl.getUniformLocation(program, 'uMouseStrength');
    const uOpacityLoc = gl.getUniformLocation(program, 'uOpacity');
    const uGrainLoc = gl.getUniformLocation(program, 'uGrain');
    const uEnableMouseLoc = gl.getUniformLocation(program, 'uEnableMouse');
    const uMouseLoc = gl.getUniformLocation(program, 'uMouse');
    const uC1Loc = gl.getUniformLocation(program, 'uColor1');
    const uC2Loc = gl.getUniformLocation(program, 'uColor2');
    const uC3Loc = gl.getUniformLocation(program, 'uColor3');

    // Uniform Values
    gl.uniform1f(uSpeedLoc, speed);
    gl.uniform1f(uScaleLoc, scale);
    gl.uniform1f(uDetailLoc, detail);
    gl.uniform1f(uGlowLoc, glow);
    gl.uniform1f(uCoreSizeLoc, coreSize);
    gl.uniform1f(uSwirlLoc, swirl);
    gl.uniform1f(uFoldLoc, fold);
    gl.uniform1f(uBlackPointLoc, blackPoint);
    gl.uniform1f(uBrightnessLoc, brightness);
    gl.uniform1f(uGrainIntensityLoc, grainIntensity);
    gl.uniform1f(uMouseStrengthLoc, mouseStrength);
    gl.uniform1f(uOpacityLoc, opacity);
    gl.uniform1i(uGrainLoc, grain ? 1 : 0);
    gl.uniform1i(uEnableMouseLoc, mouseInteraction ? 1 : 0);

    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);
    const c3 = hexToRgb(color3);
    gl.uniform3f(uC1Loc, c1[0], c1[1], c1[2]);
    gl.uniform3f(uC2Loc, c2[0], c2[1], c2[2]);
    gl.uniform3f(uC3Loc, c3[0], c3[1], c3[2]);

    let targetMouse = [0.5, 0.5];
    let currentMouse = [0.5, 0.5];

    const handleMouseMove = (e) => {
      if (!mouseInteraction) return;
      const rect = canvas.getBoundingClientRect();
      targetMouse[0] = (e.clientX - rect.left) / rect.width;
      targetMouse[1] = 1.0 - (e.clientY - rect.top) / rect.height;
    };

    container.addEventListener('mousemove', handleMouseMove, { passive: true });

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 600;
      const dpr = Math.min(window.devicePixelRatio || 1, 1);
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        gl.viewport(0, 0, targetW, targetH);
        gl.uniform2f(uResLoc, targetW, targetH);
      }
    };

    window.addEventListener('resize', resize);
    resize();

    let animationId = null;
    let isVisible = true;
    let isRunning = false;
    let lastRenderTime = 0;
    const startTime = performance.now();

    const render = (now) => {
      if (!isVisible) {
        isRunning = false;
        return;
      }

      animationId = requestAnimationFrame(render);
      isRunning = true;

      // Balance GPU & CPU load: Throttle background shader loop to ~30 FPS
      if (now - lastRenderTime < 32) return;
      lastRenderTime = now;

      currentMouse[0] += 0.05 * (targetMouse[0] - currentMouse[0]);
      currentMouse[1] += 0.05 * (targetMouse[1] - currentMouse[1]);
      gl.uniform2f(uMouseLoc, currentMouse[0], currentMouse[1]);

      const elapsed = (now - startTime) * 0.001;
      gl.uniform1f(uTimeLoc, elapsed);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    // IntersectionObserver to pause rendering when offscreen
    let observer = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible && !isRunning) {
            render(performance.now());
          } else if (!isVisible && animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
            isRunning = false;
          }
        },
        { rootMargin: '100px 0px' }
      );
      observer.observe(container);
    } else {
      render(performance.now());
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      window.removeEventListener('resize', resize);
      container.removeEventListener('mousemove', handleMouseMove);
      if (gl) {
        gl.deleteBuffer(positionBuffer);
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
      }
    };
  }, [
    color1, color2, color3, speed, scale, detail, glow, coreSize, swirl, fold,
    blackPoint, brightness, colorMode, grain, grainIntensity, mouseInteraction,
    mouseStrength, opacity
  ]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={{ minHeight: '100%', ...style }}
    />
  );
}

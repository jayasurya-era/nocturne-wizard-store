import * as THREE from 'three';

/**
 * Soft additive Fresnel glow shell material.
 * Delivers an expensive bloom-like aura without any heavy post-processing pass.
 */
export function createFresnelGlowMaterial(
  colorHex: string,
  intensity = 1.15,
  power = 2.6,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
      uIntensity: { value: intensity },
      uPower: { value: power },
      uPulse: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uPower;
      uniform float uPulse;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 viewDir = normalize(vViewPos);
        float ndotv = clamp(abs(dot(normalize(vNormalView), viewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, uPower);
        float breath = 0.88 + 0.12 * sin(uTime * 2.2) + uPulse * 0.9;
        float alpha = clamp(fresnel * uIntensity * breath, 0.0, 1.0);
        gl_FragColor = vec4(uColor * (1.0 + uPulse * 0.8), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

/**
 * Swirling molten-gold shader for the Felix Felicis liquid luck potion.
 */
export function createMoltenGoldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color('#B86D14') },
      uMidColor: { value: new THREE.Color('#FFB84D') },
      uHotColor: { value: new THREE.Color('#FFF0B8') },
      uPulse: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocalPos;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      uniform float uTime;
      void main() {
        vLocalPos = position;
        vec3 pos = position;
        // Gentle liquid surface slosh near the top
        if (pos.y > 0.02) {
          pos.y += sin(pos.x * 16.0 + uTime * 2.4) * 0.012
                 + cos(pos.z * 14.0 - uTime * 1.9) * 0.012;
        }
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        vViewPos = -mvPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uMidColor;
      uniform vec3 uHotColor;
      uniform float uPulse;
      varying vec3 vLocalPos;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float swirlPattern(vec3 p, float t) {
        float angle = p.y * 10.0 - t * 1.3;
        float s = sin(angle);
        float c = cos(angle);
        vec2 rot = mat2(c, -s, s, c) * p.xz;
        float v = sin(rot.x * 18.0 + sin(p.y * 14.0 + t))
                * cos(rot.y * 18.0 - t * 0.9);
        float sparkle = pow(max(0.0, sin(p.y * 34.0 + rot.x * 26.0 - t * 3.1)), 12.0);
        return v * 0.5 + 0.5 + sparkle * 0.85;
      }

      void main() {
        float n = swirlPattern(vLocalPos * 2.1, uTime);
        vec3 col = mix(uDeepColor, uMidColor, smoothstep(0.12, 0.72, n));
        col = mix(col, uHotColor, smoothstep(0.75, 1.25, n));

        vec3 viewDir = normalize(vViewPos);
        float rim = pow(1.0 - clamp(abs(dot(normalize(vNormalView), viewDir)), 0.0, 1.0), 2.0);
        col += uHotColor * rim * (0.45 + uPulse * 0.45);
        col *= (1.0 + 0.14 * sin(uTime * 3.0) + uPulse * 0.45);

        gl_FragColor = vec4(col, 0.96);
      }
    `,
    transparent: true,
    depthWrite: true,
  });
}

/**
 * Soft additive candlelight radial halo plane with organic flickering.
 */
export function createCandleHaloMaterial(
  colorHex = '#FFB84D',
  baseOpacity = 0.48,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uTime: { value: 0 },
      uSeed: { value: Math.random() * 100 },
      uOpacity: { value: baseOpacity },
      uBoost: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime;
      uniform float uSeed;
      uniform float uOpacity;
      uniform float uBoost;
      varying vec2 vUv;
      void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float dist = length(centered);
        // Hard radial vignette mask reaching exact 0.0 well before quad edge (zero rectangular seams)
        float edgeMask = 1.0 - smoothstep(0.46, 0.92, dist);
        float core = exp(-dist * dist * 6.5);
        float outer = exp(-dist * dist * 2.35) * 0.42;
        float flicker = 0.86
          + 0.08 * sin(uTime * 5.2 + uSeed)
          + 0.06 * sin(uTime * 11.7 + uSeed * 1.7);
        float alpha = (core + outer) * edgeMask * uOpacity * flicker * (1.0 + uBoost * 0.72);
        gl_FragColor = vec4(uColor * (1.0 + core * 0.5 + uBoost * 0.35), clamp(alpha, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

/**
 * Delicate translucent gilded feather-wing shader for the Golden Snitch.
 */
export function createWingMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColorA: { value: new THREE.Color('#FFF2CE') },
      uColorB: { value: new THREE.Color('#D9A441') },
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float veins = smoothstep(0.62, 0.95, abs(sin(vUv.x * 38.0 + vUv.y * 10.0)));
        float edge = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
        float tip = 1.0 - smoothstep(0.55, 1.0, vUv.x);
        float shimmer = 0.88 + 0.12 * sin(uTime * 16.0 + vUv.x * 8.0);
        vec3 col = mix(uColorB, uColorA, 0.55 + veins * 0.45) * shimmer;
        float alpha = (0.34 + veins * 0.36) * (0.45 + edge * 0.55) * (0.4 + tip * 0.6);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.82));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
  });
}

// The sky, the light and the haze. The street is always at first light; each city has an hour of its own.
import { BackSide, Color, DirectionalLight, Fog, Group, HemisphereLight, Mesh, ShaderMaterial, SphereGeometry, Vector3 } from "three";

const FIRST_LIGHT = {
  low: [1, 0.68, 0.4],
  mid: [0.93, 0.56, 0.55],
  high: [0.22, 0.42, 0.66],
  top: [0.07, 0.13, 0.33],
  cloud: [1, 0.83, 0.66],
  glow: [0.9, 0.42, 0.12],
  sun: [0.16, 0.15, -1],
  haze: 0xf0a96e,
  fog: [42, 240],
  ambient: [0xcfdcff, 0x9a5a36, 2.1],
  light: [0xffc890, 1.7],
};
/** The skies the cities use. What is not named stays as at first light. */
const HOURS = {
  dawn: {},
  day: { low: [0.86, 0.92, 0.95], mid: [0.62, 0.8, 0.93], high: [0.27, 0.55, 0.83], top: [0.1, 0.3, 0.62], cloud: [1, 1, 1], glow: [0.35, 0.3, 0.2], sun: [-0.45, 0.5, -1], haze: 0xd3e4ea, ambient: [0xeaf4ff, 0x8a8f66, 2.3], light: [0xfff0d0, 1.9] },
  gold: { low: [1, 0.8, 0.5], mid: [0.98, 0.7, 0.5], high: [0.36, 0.56, 0.74], top: [0.13, 0.25, 0.5], cloud: [1, 0.9, 0.74], sun: [-0.3, 0.17, -1], haze: 0xf4c78c },
  sea: { low: [1, 0.78, 0.56], mid: [0.95, 0.66, 0.6], high: [0.27, 0.56, 0.72], top: [0.07, 0.24, 0.45], cloud: [1, 0.88, 0.8], sun: [0.4, 0.12, -1], haze: 0xf2c09a },
  mist: { low: [0.86, 0.89, 0.88], mid: [0.72, 0.81, 0.85], high: [0.45, 0.6, 0.7], top: [0.22, 0.36, 0.5], cloud: [0.97, 0.98, 0.98], glow: [0.18, 0.16, 0.12], sun: [0.4, 0.45, -1], haze: 0xcfdcdc, fog: [26, 190], ambient: [0xe8f2f4, 0x67785e, 2.4], light: [0xfff4e0, 1.4] },
};

export function buildAir(scene) {
  const group = new Group();
  const uniforms = { uTime: { value: 0 }, uLow: { value: new Color() }, uMid: { value: new Color() }, uHigh: { value: new Color() }, uTop: { value: new Color() }, uCloud: { value: new Color() }, uGlow: { value: new Color() }, uSun: { value: new Vector3() } };
  const sky = new Mesh(
    new SphereGeometry(400, 32, 20),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      fog: false,
      uniforms,
      vertexShader: `varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime; uniform vec3 uLow, uMid, uHigh, uTop, uCloud, uGlow, uSun; varying vec3 vDir;
        float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
        float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
        void main(){
          vec3 d=normalize(vDir); float y=max(d.y,0.0);
          vec3 c=mix(uLow, uMid, smoothstep(0.0,0.16,y));
          c=mix(c, uHigh, smoothstep(0.12,0.5,y));
          c=mix(c, uTop, smoothstep(0.45,1.0,y));
          // Laid on a flat ceiling, so there is no seam and far clouds thin into streaks.
          vec2 q=d.xz/(y+0.2)*vec2(1.7,3.4)+vec2(uTime*0.012,0.0);
          float cloud=noise(q)*0.6+noise(q*2.3)*0.4;
          c=mix(c, uCloud, smoothstep(0.56,0.82,cloud)*smoothstep(0.03,0.12,y)*(1.0-smoothstep(0.22,0.46,y))*0.75);
          float k=max(dot(d,uSun),0.0);
          c+=uGlow*pow(k,28.0)*0.55 + vec3(1.0,0.9,0.66)*smoothstep(0.9989,0.9993,k);
          gl_FragColor=vec4(c,1.0);
        }`,
    }),
  );
  sky.renderOrder = -1;
  const ambient = new HemisphereLight();
  const light = new DirectionalLight();
  light.position.set(3, 6, 8);
  group.add(sky, ambient, light);
  scene.add(group);
  scene.fog = new Fog(0xffffff);

  return {
    set(hour) {
      const a = { ...FIRST_LIGHT, ...HOURS[hour] };
      for (const [uniform, tone] of [["uLow", a.low], ["uMid", a.mid], ["uHigh", a.high], ["uTop", a.top], ["uCloud", a.cloud], ["uGlow", a.glow]]) uniforms[uniform].value.setRGB(...tone);
      uniforms.uSun.value.set(...a.sun).normalize();
      scene.fog.color.set(a.haze);
      [scene.fog.near, scene.fog.far] = a.fog;
      ambient.color.set(a.ambient[0]);
      ambient.groundColor.set(a.ambient[1]);
      ambient.intensity = a.ambient[2];
      light.color.set(a.light[0]);
      light.intensity = a.light[1];
    },
    update(time) {
      uniforms.uTime.value = time;
    },
  };
}

import { PLANETS } from '../data/planets.ts';
import { discShare } from '../render/planets.ts';
import { compile, FULLSCREEN, uniforms } from './gl.ts';

const SPHERE = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform sampler2D uMap; uniform sampler2D uRing;
uniform float uRadius; uniform float uTilt; uniform float uLean; uniform float uSpin;
uniform vec3 uLight; uniform vec3 uGlow; uniform float uHasRing; uniform vec2 uBand; uniform float uBoost;
out vec4 o;
const float PI=3.14159265;

mat3 body(){
  float a=uTilt,b=uLean;
  mat3 z=mat3(cos(a),-sin(a),0.,sin(a),cos(a),0.,0.,0.,1.);
  mat3 x=mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b));
  return x*z;
}
vec4 ringAt(float r){
  float t=(r-uBand.x)/(uBand.y-uBand.x);
  float e=fwidth(t);
  float inside=smoothstep(0.,e*1.5,t)*smoothstep(1.,1.-e*1.5,t);
  return texture(uRing,vec2(clamp(t,0.,1.),.5))*inside;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/(.5*min(uRes.x,uRes.y))/uRadius;
  float px=2./(min(uRes.x,uRes.y)*uRadius);
  mat3 M=body();
  vec3 L=normalize(uLight);
  vec3 Lb=M*L;
  float r2=dot(p,p), r=sqrt(r2);
  float z=sqrt(max(0.,1.-r2));
  vec3 n=vec3(p,z);
  vec3 b=M*n;
  vec2 uv=vec2(atan(b.x,b.z)/(2.*PI)+.5+uSpin,asin(clamp(b.y,-1.,1.))/PI+.5);
  vec2 wrapped=vec2(fract(uv.x+.5),uv.y);
  vec2 gx=dFdx(uv), gy=dFdy(uv), hx=dFdx(wrapped), hy=dFdy(wrapped);
  if(abs(hx.x)<abs(gx.x)) gx=hx;
  if(abs(hy.x)<abs(gy.x)) gy=hy;
  vec3 tex=textureGrad(uMap,vec2(uv.x,1.-uv.y),gx*vec2(1.,-1.),gy*vec2(1.,-1.)).rgb;
  tex=pow(tex,vec3(1.9))*uBoost;

  float ndl=dot(n,L);
  float day=smoothstep(-.12,.55,ndl);
  float limb=pow(max(z,0.),.35);
  vec3 col=tex*(day*limb*1.35+.012);
  float rim=pow(1.-z,2.6);
  col+=uGlow*rim*(.08+1.15*smoothstep(-.35,.7,ndl))*.85;
  col+=vec3(.42,.16,.85)*rim*smoothstep(.1,-.8,ndl)*.14;

  if(uHasRing>.5 && Lb.y*b.y<0.){
    vec3 h=b-Lb*(b.y/Lb.y);
    col*=1.-.72*ringAt(length(h.xz)).a;
  }
  float cover=smoothstep(1.+px*.7,1.-px*.7,r);
  vec4 acc=vec4(sqrt(max(col,0.))*cover,cover);

  float halo=exp(-(r-1.)*9.)*(1.-cover)*step(1.-px,r);
  float side=smoothstep(-.9,.9,dot(normalize(p+1e-4),normalize(L.xy+1e-4)));
  float ha=halo*(.06+.5*side);
  acc+=vec4(uGlow*ha,ha*.35)*(1.-cover);

  if(uHasRing>.5){
    vec3 row=vec3(M[0][1],M[1][1],M[2][1]);
    float rz=-(row.x*p.x+row.y*p.y)/row.z;
    vec3 q=vec3(p,rz);
    float rr=length(q);
    vec4 ring=ringAt(rr);
    float along=dot(q,L);
    float gap=length(q-L*along);
    float shade=along<0.?smoothstep(.96,1.05,gap):1.;
    ring.rgb*=(.10+.95*shade);
    bool front=rz>0.||r>1.;
    if(front) acc=ring+acc*(1.-ring.a);
    else acc=acc+ring*(1.-acc.a);
  }
  float edge=min(1.,(1.-length((gl_FragCoord.xy-.5*uRes)/(.5*min(uRes.x,uRes.y))))*14.);
  o=acc*clamp(edge,0.,1.);
}`;

const NAMES = ['uRes', 'uMap', 'uRing', 'uRadius', 'uTilt', 'uLean', 'uSpin', 'uLight', 'uGlow', 'uHasRing', 'uBand', 'uBoost'] as const;

interface Body {
  map: WebGLTexture;
  ring: WebGLTexture;
  ready: boolean;
  radius: number;
  tilt: number;
  lean: number;
  light: [number, number, number];
  glow: [number, number, number];
  hasRing: boolean;
  band: [number, number];
  boost: number;
}

export const RAD = Math.PI / 180;

/** Draws ray-cast planets on one WebGL2 canvas. Callers may copy the result to 2D canvases. */
export class PlanetRenderer {
  readonly canvas: HTMLCanvasElement;
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly u: Record<(typeof NAMES)[number], WebGLUniformLocation | null>;
  private readonly bodies = new Map<string, Body>();
  private readonly waiting = new Map<string, Promise<void>>();

  private constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.canvas = canvas;
    this.gl = gl;
    this.program = compile(gl, FULLSCREEN, SPHERE);
    this.u = uniforms(gl, this.program, NAMES);
    gl.bindVertexArray(gl.createVertexArray());
  }

  static create(canvas: HTMLCanvasElement): PlanetRenderer | null {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true });
    return gl ? new PlanetRenderer(canvas, gl) : null;
  }

  get lost(): boolean {
    return this.gl.isContextLost();
  }

  private texture(wrapS: number, mip: boolean): WebGLTexture {
    const { gl } = this;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    if (aniso && mip) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return tex;
  }

  private async upload(tex: WebGLTexture, src: string, premultiply: boolean, mip: boolean): Promise<void> {
    const { gl } = this;
    const img = new Image();
    img.src = src;
    await img.decode();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  }

  load(id: string, pose: Partial<Pick<Body, 'radius' | 'tilt' | 'lean' | 'light' | 'boost'>> = {}): Promise<void> {
    const known = this.waiting.get(id);
    if (known) return known;
    const planet = PLANETS.find((p) => p.id === id);
    const { gl } = this;
    const body: Body = {
      map: this.texture(gl.REPEAT, true),
      ring: this.texture(gl.CLAMP_TO_EDGE, false),
      ready: false,
      radius: discShare(planet?.look.ring),
      tilt: (planet?.look.tilt ?? 6) * RAD,
      lean: (planet?.look.ring ? 20 : 6) * RAD,
      light: [0.66, 0.42, 0.62],
      glow: planet?.look.glow ?? [0.6, 0.58, 0.56],
      hasRing: Boolean(planet?.look.ring),
      band: [1.24, 2.27],
      boost: id === 'moon' || id === 'mercury' ? 1.5 : 1.25,
      ...pose,
    };
    this.bodies.set(id, body);
    const jobs = [this.upload(body.map, `img/planets/${id}-map.webp`, false, true)];
    if (body.hasRing) jobs.push(this.upload(body.ring, 'img/planets/saturn-ring.png', true, false));
    const done = Promise.all(jobs).then(() => {
      body.ready = true;
    });
    this.waiting.set(id, done);
    return done;
  }

  isReady(id: string): boolean {
    return this.bodies.get(id)?.ready ?? false;
  }

  /** Renders into the bottom-left `w` by `h` pixels of the canvas. */
  draw(id: string, w: number, h: number, spin: number, sway: [number, number] = [0, 0]): boolean {
    const b = this.bodies.get(id);
    if (!b?.ready || this.lost) return false;
    const { gl, u } = this;
    gl.viewport(0, 0, w, h);
    gl.useProgram(this.program);
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, b.ring);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, b.map);
    gl.uniform1i(u.uMap, 0);
    gl.uniform1i(u.uRing, 1);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uRadius, b.radius);
    gl.uniform1f(u.uTilt, b.tilt + sway[0]);
    gl.uniform1f(u.uLean, b.lean + sway[1]);
    gl.uniform1f(u.uSpin, spin);
    gl.uniform3f(u.uLight, ...b.light);
    gl.uniform3f(u.uGlow, ...b.glow);
    gl.uniform1f(u.uHasRing, b.hasRing ? 1 : 0);
    gl.uniform2f(u.uBand, ...b.band);
    gl.uniform1f(u.uBoost, b.boost);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
}

// The Kundalini serpent: coiled three and a half times, then rising past the seven chakras.
// Her body is about 600 overlapping soft discs laid along one path and painted back to front, so the coils overlap properly.
const SNAKE = (() => {
  const pts = [], TURNS = 7 * Math.PI, RISE = 330; // units: 1 is one pixel on a 390 wide phone; y goes up from the ground
  for (let i = 0; i <= 90; i++) { const t = i / 90, k = 1 - t; pts.push([430 * k * k + 120 * k * t, -50 - 26 * k + Math.sin(t * 9) * 15 * k, 130 + 40 * k]); } // in from the side
  for (let i = 0; i <= 420; i++) { const t = i / 420, a = Math.PI / 2 + t * TURNS, r = 128 - 98 * t; pts.push([Math.cos(a) * r, -Math.sin(a) * r * .4 + t * 48, Math.sin(a) * r]); } // the coil
  const y0 = pts.at(-1)[1];
  for (let i = 1; i <= 260; i++) { const t = i / 260; pts.push([Math.sin(t * Math.PI * 3) * 30 * (1 - t * t), y0 + t * (RISE + 60), -26 + 40 * t]); } // the rise, weaving over the spine
  for (let n = 0; n < 14; n++) for (let i = 1; i < pts.length - 1; i++) for (let j = 0; j < 3; j++) pts[i][j] = (pts[i - 1][j] + 2 * pts[i][j] + pts[i + 1][j]) / 4;
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const coil = len[511], at = l => { if (l <= 0) return [pts[0][0] - l, pts[0][1], pts[0][2]]; let a = 0, b = len.length - 1; if (l >= len[b]) return pts[b]; while (b - a > 1) { const m = a + b >> 1; len[m] > l ? b = m : a = m; } const t = (l - len[a]) / (len[b] - len[a]); return pts[a].map((v, i) => v + (pts[b][i] - v) * t); };
  const reach = h => { let i = 511; while (i < pts.length - 1 && pts[i][1] < y0 + h) i++; return len[i]; }; // how far along the path a height is
  return { at, reach, y0, body: reach(42) - len[97], lights: [0, 1, 2, 3, 4, 5, 6].map(i => 24 + i * 49), top: 318 };
})();
function makeSnake(gl, prog, dust, rgb) {
  const N = 620, data = new Float32Array(N * 8), tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 2, 0, gl.RGBA, gl.FLOAT, null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  const ramp = `uniform vec3 uRamp[7],uVivid[7];vec3 at(vec3 c[7],float h){h=clamp(h,0.,1.)*6.;int i=int(min(h,5.));return mix(c[i],c[i+1],smoothstep(0.,1.,h-float(i)));}`;
  const disc = prog(`uniform highp sampler2D uTex;uniform vec2 uView;uniform float uGrow;uniform int uStep;out vec2 vP;flat out vec4 vA;out vec2 vPx;flat out float vR;
void main(){int i=gl_InstanceID*uStep;vec4 a=texelFetch(uTex,ivec2(i,0),0);vA=texelFetch(uTex,ivec2(i,1),0);vR=a.z;vP=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*(a.z*uGrow+1.5);vec2 p=a.xy+vP;vPx=p;gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0,1);}`, `
in vec2 vP,vPx;flat in vec4 vA;flat in float vR;uniform float uNight,uAlpha,uGlow,uT,uU;out vec4 o;${dust}${ramp}
void main(){float d=length(vP);vec3 lit=at(uVivid,vA.w);
 if(uGlow>0.){float g=exp(-d*d/(vR*vR*2.6))-.02;if(g<=0.)discard;vec3 c=mix(vec3(1.,.99,.93)*.10,lit*.05,uNight)*g*uAlpha*uGlow;o=vec4(c,mix(.10*g*uAlpha*uGlow,0.,uNight));return;}
 float edge=smoothstep(vR+.7,vR-.9,d);if(edge<=0.)discard;vec2 n=vA.xy,t=vec2(-n.y,n.x);float v=dot(vP,n)/vR,s=(vA.z+dot(vP,t))/uU,q=abs(v);
 vec3 mid=at(uRamp,vA.w),c=mix(mid,lit*.86,.34*smoothstep(.75,.0,q));float a=abs(fract(s/24.)-.5)*2.,dm=q*1.25+a;c=mix(c,vec3(1.,.985,.9),.62*smoothstep(.86,.6,dm));c=mix(c,lit*.8,.5*smoothstep(.36,.1,dm));
 c=mix(c,vec3(1.,.995,.93),smoothstep(.6,.98,q)*.95);c=powder(c,vPx*1.6);
 vec3 k=vec3(.006,.01,.02)+lit*.05;float g=0.,w=vR/uU;for(int j=0;j<10;j++){float f=float(j)*1.2566+(j<5?s:-s)*.062,e=(v-sin(f))*w/sqrt(1.+pow(.062*w*cos(f),2.));g+=exp(-e*e*2.4)*.8+exp(-e*e*.12)*.07;}
 float rim=exp(-pow((1.-q)*w,2.)*.9);k+=lit*g*.85+mix(lit,vec3(1),.45)*rim*.9+vec3(1)*exp(-v*v*w*w*.8)*.35;
 o=vec4(mix(c,k,uNight),1.)*edge*uAlpha;}`);
  // Everything round: chakra lights, sound rings, and her sleeping face.
  const round = prog(`uniform vec2 uAt,uView,uDir;uniform float uSize;out vec2 vP;void main(){vP=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*uSize;vec2 p=uAt+uDir*vP.y+vec2(-uDir.y,uDir.x)*vP.x;gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0,1);}`, `
in vec2 vP;uniform float uKind,uA,uNight,uT,uSize,uU;uniform vec3 uCol;out vec4 o;
float arc(vec2 p){p.x=abs(p.x)-7.2;float y=p.y-1.+p.x*p.x*.15;return exp(-y*y*1.7)*smoothstep(4.6,3.4,abs(p.x));}
void main(){float d=length(vP)/uSize;if(uKind<.5){float g=exp(-d*d*9.),c=exp(-d*d*90.),s=exp(-abs(vP.x)/uU*1.5)*exp(-abs(vP.y)/uSize*5.)+exp(-abs(vP.y)/uU*1.5)*exp(-abs(vP.x)/uSize*5.);vec3 k=mix(uCol*g*.85+vec3(1.,.99,.93)*c,uCol*g*.75+vec3(1)*(c+s*.8),uNight);o=vec4(k,mix(min(1.,g*.85+c),0.,uNight))*uA;}
 else if(uKind<1.5){float a=0.;for(int i=0;i<4;i++){float r=fract(uT*.11+float(i)*.25),e=(d-r)*uSize/uU;a+=exp(-e*e*.12)*(1.-r)*smoothstep(0.,.16,r);}vec3 k=mix(vec3(1.,.995,.94),uCol,uNight);o=vec4(k*a,mix(a,0.,uNight))*uA*.85;}
 else{vec2 p=vP/uU;float e=arc(p),j=length(vec2(p.x*1.25,p.y+7.));vec3 ink=mix(uCol*.42,vec3(1),uNight);float g=smoothstep(3.2,2.2,j);o=vec4(mix(ink*e,vec3(1.,.99,.92)*g,g),max(e,g))*uA;}}`);
  const widths = [[0, 6], [5, 11.5], [12, 16.5], [21, 19], [31, 17.5], [43, 13], [56, 14.5]], hood = [[50, 0], [68, 9], [86, 14], [110, 10], [142, 2], [164, 0]], walk = (t, x) => { if (x >= t.at(-1)[0]) return t.at(-1)[1]; let i = 0; while (t[i + 1][0] < x) i++; const k = Math.max(0, (x - t[i][0]) / (t[i + 1][0] - t[i][0])), e = k * k * (3 - 2 * k); return t[i][1] + (t[i + 1][1] - t[i][1]) * e; };
  const vivid = h => { const c = rgb(h), hi = Math.max(...c); return c.map(v => (v / hi) ** 1.25); };
  let ramps = null;
  return (s, W, H, dp, detail, chakras) => { ramps ??= [chakras.flatMap(c => rgb(c.pal[1])), chakras.flatMap(c => vivid(c.pal[2])), chakras.flatMap(c => vivid(c.deep))];
    const [bx, by, u] = s.box, { y0, body, at } = SNAKE, order = [], sway = l => Math.sin(l * .021 - s.t * 1.1) * 5 * Math.min(1, Math.max(0, (s.head - body - l + 1700) / 400)), put = l => { const p = at(l), q = at(l + 3), dx = q[0] - p[0], dy = -(q[1] - p[1]), m = Math.hypot(dx, dy) || 1, w = l > SNAKE.reach(0) ? sway(l) : 0; return [bx + (p[0] + w) * u, by - p[1] * u, dy / m, -dx / m, p[2], (p[1] - y0 + 10) / 330]; };
    for (let i = 0; i < N; i++) { const back = (i / (N - 1)) ** 1.0 * body, l = s.head - back, p = put(l), tail = Math.min(1, (body - back) / 300), r = ((back > 52 ? 14.5 : walk(widths, back)) + walk(hood, Math.max(52, back)) * s.hood) * (.12 + .88 * Math.sqrt(tail)) * u * (1 + p[4] / 1100); order.push([p, r, l * u]); }
    order.sort((a, b) => a[0][4] - b[0][4]); order.forEach(([p, r, l], i) => { data.set([p[0], p[1], r, 0], i * 4); data.set([p[2], p[3], l, p[5]], (N + i) * 4); });
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, 2, gl.RGBA, gl.FLOAT, data); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const spot = (kind, x, y, size, a, col, dir = [0, 1]) => { if (a <= .003) return; gl.useProgram(round.p); const r = round.u; gl.uniform2f(r.uView, innerWidth, innerHeight); gl.uniform2f(r.uAt, x, y); gl.uniform2f(r.uDir, ...dir); gl.uniform3f(r.uCol, ...col); for (const [k, v] of Object.entries({ uSize: size, uKind: kind, uA: a * s.snake, uNight: s.night, uT: s.t, uU: u })) gl.uniform1f(r[k], v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    const nose = put(s.head), face = put(s.head - 17);
    spot(1, nose[0], nose[1], 210 * u, s.rings, ramps[1].slice(9, 12));
    gl.useProgram(disc.p); const d = disc.u; gl.uniform1i(d.uTex, 0); gl.uniform2f(d.uView, innerWidth, innerHeight); gl.uniform3fv(d.uRamp, ramps[0]); gl.uniform3fv(d.uVivid, ramps[1]);
    for (const [k, v] of Object.entries({ uNight: s.night, uAlpha: s.snake, uT: s.t, uU: u })) gl.uniform1f(d[k], v);
    gl.uniform1f(d.uGlow, .75 + .5 * s.breath); gl.uniform1f(d.uGrow, 3.1); gl.uniform1i(d.uStep, 6); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N / 6 | 0);
    gl.uniform1f(d.uGlow, 0); gl.uniform1f(d.uGrow, 1); gl.uniform1i(d.uStep, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
    spot(2, face[0], face[1], 24 * u, 1, ramps[2].slice(Math.max(0, Math.min(6, Math.round(face[5] * 6))) * 3).slice(0, 3), [face[3], -face[2]].map(v => v));
    SNAKE.lights.forEach((h, i) => spot(0, bx, by - (y0 + h) * u, (30 + 5 * s.breath) * u, s.lights[i], ramps[1].slice(i * 3, i * 3 + 3)));
  };
}

// The airbrushed liquid and the lotus, drawn with WebGL2 and no library.
function makeScene(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, powerPreference: 'low-power' }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p, u }; };
  const dust = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 powder(vec3 c,vec2 px){float g=(h(floor(px))+h(floor(px)+17.))*.5;vec3 k=mix(2.*c*g,1.-2.*(1.-c)*(1.-g),step(.5,c));return mix(c,k,.25);}`;
  const liquid = prog(`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`, `
uniform vec2 uRes,uPtr,uDrop,uHeart;uniform float uDpr,uRing,uT,uFlood,uBreath,uGlow,uRest,uHalo;uniform vec3 uFrom[4],uTo[4];out vec4 o;${dust}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){return n(p)*.84+n(p*1.9+7.3)*.16;}
vec3 pal(vec3 c[4],float f,vec2 q){vec3 a=mix(c[0],c[1],smoothstep(.22,.74,f));a=mix(a,c[2],smoothstep(.32,.74,q.x)*.9);return mix(a,c[3],smoothstep(.38,.8,q.y)*.85);}
void main(){float m=min(uRes.x,uRes.y);vec2 px=gl_FragCoord.xy,p=px/m*.95;float t=uT*.055;
 vec2 d=(px-uPtr)/m;p+=d*exp(-dot(d,d)*9.)*.35;
 vec2 q=vec2(fbm(p+vec2(t,-t*.7)),fbm(p+vec2(5.2-t*.6,1.3+t)));
 vec2 r=vec2(fbm(p+1.6*q+vec2(1.7,9.2)+t*.8),fbm(p+1.6*q+vec2(8.3,2.8)-t*.6));
 float f=fbm(p+1.4*r);vec2 k=vec2(f*.5+r.x*.5,q.y*.5+r.y*.5);
 vec3 A=pal(uFrom,f,k),B=pal(uTo,f-.10*uBreath,k-.12*uBreath);
 float dist=length(px-uDrop)/length(uRes)+(r.x-.5)*.2,front=uFlood*1.4-.12,in_=smoothstep(front+.03,front-.09,dist);
 vec3 c=mix(A,B,in_),w=vec3(1.,.992,.94);
 c=mix(c,w,exp(-pow((dist-front)*17.,2.))*step(.001,uFlood)*(1.-uFlood)*.6);
 vec2 g=(px-uHeart)/m;c=mix(c,w,exp(-dot(g,g)*7.)*uGlow*(.42+.2*uBreath));
 c=mix(c,mix(uTo[1],uTo[0],exp(-dot(g,g)*mix(5.,1.1,uBreath))),uRest*.72);
 // The aura ring: violet inside to red outside, airbrushed, widening with the breath.
 float R=length(px-uHeart)/uRing-1.-.06*uBreath+(r.x-.5)*.08,b=R/.24+.5;vec3 hue=clamp(abs(fract(mix(.8,.0,clamp(b,0.,1.))+vec3(0,.6667,.3333))*6.-3.)-1.,0.,1.);
 float band=exp(-pow(abs(b-.5)*1.9,2.4));c=mix(c,w,exp(-R*R*16.)*uHalo*.8);c=mix(c,mix(hue,vec3(1.,.97,.95),.42),band*uHalo*(.52+.2*uBreath)*(.75+.5*r.y));
 o=vec4(powder(c,px/uDpr),1);}`);
  // One airbrushed petal: base at 0, tip at 1, cream edge, colour gradient, deep heart.
  const petal = prog(`uniform vec2 uAt,uView,uSize;uniform float uAng,uFlip,uBend;out vec2 vP;out vec2 vPx;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);vP=vec2(mix(-2.1,2.1,q.x),mix(-.14,1.16,q.y));vec2 l=vec2(vP.x*uSize.x,vP.y*uSize.y);
 float C=cos(uAng),S=sin(uAng);l=vec2(C*l.x+S*l.y,-S*l.x+C*l.y);l.y*=uFlip;vec2 px=uAt+l*vec2(1,-1);vPx=px;gl_Position=vec4(px.x/uView.x*2.-1.,1.-px.y/uView.y*2.,0,1);}`, `
in vec2 vP,vPx;uniform vec2 uSize;uniform float uA,uBend,uSoft;uniform vec3 uBase,uDeep,uMid,uTip,uHeart;out vec4 o;${dust}
void main(){float y=vP.y,u=clamp(y,.0,1.),x=(vP.x-uBend*u*u)*uSize.x;float w=uSize.x*2.05*pow(u+.004,.66)*pow(max(1.-u,0.),.72);
 float d=abs(x)-w;d=max(d*.92,max(-y,y-1.)*uSize.y);float s=uSoft,edge=smoothstep(s*1.5,-s*.6,d);
 vec3 c=mix(uBase,uDeep,smoothstep(.0,.32,u));c=mix(c,uMid,smoothstep(.28,.74,u));c=mix(c,uTip,smoothstep(.7,1.,u));
 vec2 e=vec2(x/(uSize.x*.42),(y-.25)/.19);c=mix(c,uHeart,exp(-dot(e,e))*.8);
 c=mix(vec3(1.,.996,.92),c,smoothstep(-s*.4,-s*3.4,d));
 float a=edge*uA;o=vec4(powder(c,vPx*1.6)*a,a);}`);
  const blank = gl.createVertexArray(); gl.bindVertexArray(blank);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a + (b - a) * t, tone = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  // Rows from the back to the front. Each row fans out; the numbers add up to the chakra's petal count.
  const ROWS = { 2: [[2, 1.05, 1, .33]], 4: [[2, 1.12, 1, .31], [2, .42, 1, .3]], 6: [[2, 1.2, .96, .27], [2, .74, 1, .27], [2, .27, 1, .26]],
    10: [[2, 1.24, .96, .24], [2, .84, 1, .25], [2, .42, 1.02, .25], [3, .56, .74, .23], [1, 0, .62, .22]], 12: null,
    16: [[2, 1.32, .94, .2], [2, .98, 1, .21], [2, .62, 1.03, .22], [3, .3, 1.05, .22], [4, .84, .78, .2], [3, .36, .62, .2]],
    72: [[19, 1.5, 1.06, .1], [17, 1.42, .92, .1], [15, 1.34, .77, .1], [12, 1.22, .61, .095], [9, 1.05, .45, .09]] };
  const HEART = [[-.42, .93, .25, 0], [.42, .93, .25, 0], [0, 1, .27, 0], [-.8, .94, .235, 0], [.8, .94, .235, 0], [-1.2, .93, .2, 0], [1.2, .93, .2, 0], [-.27, .73, .22, 1], [.27, .73, .22, 1], [-.66, .69, .2, 1], [.66, .69, .2, 1], [0, .6, .22, 2]];
  const fan = n => n === 12 ? HEART : ROWS[n].flatMap(([k, a, L, w], r) => { const row = []; for (let i = 0; i < k; i++) row.push([k === 1 ? 0 : -a + 2 * a * i / (k - 1), L, w, r]); return row.sort((p, q) => Math.abs(q[0]) - Math.abs(p[0])); });
  const plant = c => { const P = c.pal.map(rgb), d = rgb(c.deep), h = rgb(c.heart), n = c.petals, f = fan(n).map(p => [...p, 1]);
    if (n < 10) f.push([-.3, .56, .2, 3, .9], [.3, .56, .2, 3, .9], [0, .6, .2, 4, .9]); // the small bud every lotus shares
    return { petals: f, base: tone(d, h, .45), deep: d, mid: P[1], tip: P[0], heart: h, n, of: c }; };
  const night = makeNight(gl, prog, dust, rgb), snake = makeSnake(gl, prog, dust, rgb); let detail = 1; const quad = (u, c) => gl.uniform3fv(u, c.map(rgb).flat()), sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  return { plant, easeOff() { detail = Math.max(.45, detail * .8); }, // called when a phone can't keep up
    draw(s) { // t, from, to, flood, drop, ptr, breath, bloom, glow, rest, at [x, y, size], plant
      const dp = Math.min(devicePixelRatio || 1, 2) * detail, W = Math.round(innerWidth * dp), H = Math.round(innerHeight * dp); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const [X, Y, M] = s.at; gl.viewport(0, 0, W, H); if (s.night < 1) day(s, W, H, dp, X, Y, M); if (s.night > 0) night(s, W, H, dp, detail); if (s.snake > 0) snake(s, W, H, dp, detail, CHAKRAS); } };
  function day(s, W, H, dp, X, Y, M) { gl.disable(gl.BLEND); gl.useProgram(liquid.p); const u = liquid.u;
      gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uPtr, s.ptr[0] * dp, H - s.ptr[1] * dp); gl.uniform2f(u.uDrop, s.drop[0] * dp, H - s.drop[1] * dp); gl.uniform2f(u.uHeart, X * dp, H - (Y - M * .3) * dp);
      gl.uniform1f(u.uDpr, Math.max(1, dp * .6)); gl.uniform1f(u.uRing, Math.max(1, s.ring * dp)); gl.uniform1f(u.uT, s.t); gl.uniform1f(u.uFlood, s.flood); gl.uniform1f(u.uBreath, s.breath); gl.uniform1f(u.uGlow, s.glow); gl.uniform1f(u.uRest, s.rest); gl.uniform1f(u.uHalo, s.halo); quad(u.uFrom, s.from); quad(u.uTo, s.to); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!s.plant || s.bloom < .004) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(petal.p); const p = petal.u, f = s.plant, e = sm(s.bloom), z = M * (f.n === 72 ? .9 : 1);
      gl.uniform2f(p.uView, innerWidth, innerHeight); gl.uniform2f(p.uAt, X, Y); const soft = z * (f.n === 72 ? .007 : .015), shut = f.n === 72 ? .34 : .2;
      [['uBase', f.base], ['uDeep', f.deep], ['uMid', f.mid], ['uTip', f.tip], ['uHeart', f.heart]].forEach(([k, v]) => gl.uniform3fv(p[k], v));
      for (const flip of [-.58, 1]) { gl.uniform1f(p.uFlip, flip);
        for (const [a, L, w, r, al] of f.petals) { const o = sm(s.breath * 1.3 - r * .07) * e, sway = Math.sin(s.t * .5 + a * 2.1) * .02;
          gl.uniform1f(p.uAng, a * mix(shut, 1, o) + sway); gl.uniform1f(p.uSoft, soft * mix(.4, 1, e) * mix(.7, 1, o)); gl.uniform2f(p.uSize, z * w * .5 * mix(.66, 1, o) * mix(.3, 1, e), z * .5 * L * mix(.86 - Math.abs(a) * .2, 1, o) * mix(.3, 1, e)); gl.uniform1f(p.uBend, a * .22 * o);
          gl.uniform1f(p.uA, al * mix(f.n === 72 ? Math.max(0, 1 - Math.abs(a) * 1.1) : 1, 1, sm(o * 1.6)) * Math.min(1, e * 3) * (flip < 0 ? .3 : .96) * Math.max(0, 1 - s.night * 1.6)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } } }
}

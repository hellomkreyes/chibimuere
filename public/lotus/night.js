// The night look, laid over the day by a sweep from the moon button. Pink paper hills for the questions, then dark space with a lotus drawn in lines of light.
function makeNight(gl, prog, dust, rgb) {
  const sky = prog(`void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}`, `
uniform vec2 uRes,uDrop,uHeart,uSun,uSpace;uniform vec4 uBank;uniform float uDpr,uT,uFlood,uBreath,uGlow,uHalo,uRing,uOn,uSea,uFig,uDawn,uStar,uSize;uniform vec3 uFrom[4],uTo[4];out vec4 o;${dust}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
const vec3 cream=vec3(1.,.984,.902);
vec3 paper(vec3 c[4],vec2 p,vec2 R){float u=min(R.x,R.y)/390.,X=abs(p.x-R.x*.5)/u,y=p.y/R.y;vec3 k=mix(c[0],c[1],smoothstep(0.,.55,y));k=mix(k,c[3],smoothstep(.55,1.,y)*.7);
 vec2 q=(p-vec2(R.x*.5,R.y*.5))/u/vec2(150.,250.);k=mix(k,vec3(.862,.796,.96),exp(-dot(q,q)*1.2)*uFig*.8);
 vec3 B[4]=vec3[4](c[2],mix(c[2],c[1],.6),mix(c[2],c[3],.35),c[3]);
 for(int i=0;i<4;i++){float f=float(i),e=uBank[i]*R.y/u+sin(X/(38.+7.*f)+f*1.7+uT*.16*(f*.3+1.))*(15.-f),d=p.y/u-e;k=mix(k,mix(B[i],cream,exp(-d*d/46.)*.95),smoothstep(-.7,.7,d));}
 float top=(1.-uSea*.152)*R.y/u,d=p.y/u-top+abs(sin(X/14.+uT*.1))*4.;if(uSea>.01&&d>0.){k=vec3(.70,.21,.39);for(int r=0;r<9;r++){float f=float(r);k=mix(k,vec3(1.,.9,.85),.65*smoothstep(1.6,.4,abs(d-8.-f*15.+abs(sin(X/(13.+f*2.)+mod(f,2.)*1.57+uT*(.12+.02*f)))*5.)));}}
 vec3 g=powder(k,floor(gl_FragCoord.xy/uDpr*.5));return mix(k,g,.55);}
vec3 band(float x){vec3 a[7]=vec3[7](vec3(.42,.14,.95),vec3(.16,.34,.98),vec3(.10,.70,.80),vec3(.28,.80,.45),vec3(.92,.80,.26),vec3(.98,.54,.18),vec3(.90,.20,.22));int i=int(min(x,5.));return mix(a[i],a[i+1],smoothstep(0.,1.,x-float(i)));}
float stars(vec2 p,float s){vec2 i=floor(p/s),f=p/s-i;float a=h(i),b=h(i+31.7);vec2 at=.15+.7*vec2(b,h(i+7.1));float r=length(f-at)*s;return step(.72,a)*exp(-r*r/(.35+b*.7))*(.35+.65*b)*(.7+.3*sin(uT*(.4+b)+a*40.));}
vec3 space(vec3 c[4],vec2 p,vec2 R){vec3 t=c[2]/max(c[2].r,max(c[2].g,c[2].b));t*=t;float m=min(R.x,R.y);vec2 v=p-uHeart;float d2=dot(v,v)/(m*m);
 vec3 k=vec3(.006,.012,.024)+t*(.012+.05*pow(n(p/m*2.2+uT*.01),2.5));k+=t*(.34*exp(-d2*11.)+.11*exp(-d2*3.))*uGlow*(.7+.45*uBreath);
 k+=vec3(.9,.95,1.)*(stars(p,31.)+stars(p+400.,53.)*1.3);
 float l=length(v),q=l/uRing-1.-.06*uBreath,b=q/.17+.5;vec3 hue=band(clamp(b,0.,1.)*6.);
 k+=hue*exp(-pow(abs(b-.5)*2.,2.2))*uHalo*(.72+.25*uBreath);k+=hue*exp(-abs(q)*9.)*.13*uHalo;
 float a=atan(v.y,v.x)/6.28318*72.,id=floor(a+.5),w=abs(a-id)/72.*6.28318*l,len=mod(id,6.)<.5?.2:.145;k+=mix(t,vec3(1),.4)*exp(-w*w*1.8)*smoothstep(.115,.135,q)*smoothstep(len+.02,.13,q)*uHalo*.75;
 float s=0.,z=uSize*(.42+.14*uBreath);for(int i=0;i<4;i++){float g=float(i)*.785398;vec2 e=vec2(cos(g),sin(g));float L=i%2==0?z:z*.55,x=abs(dot(v,e)),y=abs(dot(v,vec2(-e.y,e.x)));s+=exp(-y*y/(.6+z*.02))*exp(-x/L*3.6);}
 k+=(vec3(1)*s*.7+mix(t,vec3(1),.45)*exp(-l*l/(z*z*.016)))*uStar;return k+(h(floor(gl_FragCoord.xy/uDpr))-.5)*.022;}
void main(){vec2 R=uRes/uDpr,p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;float w=(n(p/110.+uT*.05)-.5)*.16;
 float front=uFlood*1.4-.12,dist=length(p-uDrop)/length(R)+w,in_=smoothstep(front+.03,front-.09,dist);vec3 c=vec3(0);
 if(in_<1.)c=uSpace.x>.5?space(uFrom,p,R):paper(uFrom,p,R);if(in_>0.){vec3 b=uSpace.y>.5?space(uTo,p,R):paper(uTo,p,R);c=mix(c,b,in_);}
 c=mix(c,cream,exp(-pow((dist-front)*19.,2.))*step(.001,uFlood)*(1.-uFlood)*.5);
 float g=mix(uOn,1.-uOn,uDawn)*1.3-.1,s=length(p-uSun)/length(R)+w*.6,a=smoothstep(g+.02,g-.05,s);a=uOn>=1.?1.:mix(a,1.-a,uDawn);o=vec4(c*a,a);}`);
  const SEG = 44, line = prog(`uniform int uN,uJ;uniform float uR,uOpen,uBreath,uW,uTurn,uT,uWide;uniform vec2 uAt,uView;out float vS,vF,vJ;out vec2 vP;
vec2 bez(float t,float L,float w){float s=t<.5?-1.:1.,u=t<.5?t*2.:2.-t*2.,v=1.-u;return vec2(s*w*(1.05*3.*v*v*u+1.02*3.*v*u*u),-L*(.66*v*v*u+2.16*v*u*u+1.024*u*u*u));}
void main(){float k=float(gl_InstanceID%uN),j=float(gl_InstanceID/uN)/max(1.,float(uJ-1)),t=float(gl_VertexID>>1)/${SEG}.;vS=float(gl_VertexID&1)*2.-1.;vJ=j;
 float o=clamp(uOpen*1.9-j*.9,0.,1.);o=o*o*(3.-2.*o);float L=uR*(1.-j*.2)*mix(.12,1.,o)*mix(.84,1.,uBreath),w=uR*(.04+j*.29)*uWide*mix(.1,1.,o)*mix(.6,1.,uBreath);
 vec2 p=bez(t,L,w),d=bez(min(t+.004,1.),L,w)-bez(max(t-.004,0.),L,w);d=normalize(d+1e-5);
 float a=(k/float(uN)+uTurn)*6.28318+(j-.4)*(1.-uBreath*o)*1.3/float(uN+2)+sin(uT*.23)*.03;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));vF=length(p)/uR;p=m*(p+vec2(-d.y,d.x)*vS*uW)+uAt;vP=p;gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0,1);}`, `
in float vS,vF,vJ;in vec2 vP;uniform vec2 uView,uDrop,uSpace;uniform float uA,uCore,uFlood;uniform vec3 uMid,uTip,uAlt;out vec4 o;
void main(){vec3 c=mix(vec3(1),mix(uMid,vec3(1),.45),smoothstep(0.,.25,vF));c=mix(c,uMid,smoothstep(.2,.62,vF));c=mix(c,mix(uTip,uAlt,vJ),smoothstep(.5,1.,vF));
 float f=uFlood*1.4-.12,in_=smoothstep(f+.03,f-.09,length(vP-uDrop)/length(uView));o=vec4(c*exp(-vS*vS*4.)*uA*(1.-vJ*.5)*mix(uCore,1.,smoothstep(0.,uCore<.1?.95:.45,vF))*mix(uSpace.x,uSpace.y,in_),0.);}`);
  const LINES = { 2: 20, 4: 17, 6: 15, 10: 12, 12: 11, 16: 9, 72: 5 }, vivid = h => { const c = rgb(h), hi = Math.max(...c); return c.map(v => (v / hi) ** 1.25); };
  return (s, W, H, dp, detail) => { // draws on top of whatever is there, so the sweep can show day and night together
    const [X, Y0, M] = s.at, Y = Y0 - M * .3, e = s.rest * s.rest * (3 - 2 * s.rest), size = M * (.43 + .07 * e + .06 * s.halo), on = s.night * s.night * (3 - 2 * s.night), u = sky.u, open = Math.max(0, Math.min(1, s.bloom));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(sky.p);
    gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uDrop, ...s.drop); gl.uniform2f(u.uHeart, X, Y); gl.uniform2f(u.uSun, ...s.sun); gl.uniform2f(u.uSpace, ...s.space); gl.uniform4f(u.uBank, ...s.banks.slice(0, 4));
    for (const [k, v] of Object.entries({ uDpr: dp, uT: s.t, uFlood: s.flood, uBreath: s.breath, uGlow: s.glow, uHalo: s.halo, uRing: Math.max(1, s.ring), uOn: on, uDawn: s.dawn, uSea: s.banks[4], uFig: s.banks[5], uStar: open * (.55 + .45 * s.breath), uSize: size })) gl.uniform1f(u[k], v);
    gl.uniform3fv(u.uFrom, s.nfrom.map(rgb).flat()); gl.uniform3fv(u.uTo, s.nto.map(rgb).flat()); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!s.plant || open < .004) return; const c = s.plant.of, n = c.petals, l = line.u; gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(line.p);
    gl.uniform2f(l.uAt, X, Y); gl.uniform2f(l.uView, innerWidth, innerHeight); gl.uniform2f(l.uDrop, ...s.drop); gl.uniform2f(l.uSpace, ...s.space); gl.uniform1f(l.uFlood, s.flood); gl.uniform1f(l.uOpen, open); gl.uniform1f(l.uBreath, s.breath); gl.uniform1f(l.uT, s.t);
    gl.uniform3fv(l.uMid, vivid(c.pal[2])); gl.uniform3fv(l.uTip, vivid(c.deep)); gl.uniform3fv(l.uAlt, vivid(c.heart)); gl.uniform1i(l.uN, n); gl.uniform1f(l.uCore, n > 20 ? .06 : n > 9 ? .38 : .7);
    const rows = n < 10 ? [[1, n === 2 ? .25 : 0, 1], [.52, n === 2 ? 0 : .5 / n, .8]] : [[1, 0, 1]];
    for (const [k, turn, al] of rows) for (const [w, a] of detail > .7 ? [[7, .05], [1.25, .5]] : [[1.4, .55]]) { const J = Math.ceil(LINES[n] * (k < 1 ? .6 : 1)); gl.uniform1i(l.uJ, J); gl.uniform1f(l.uR, size * k); gl.uniform1f(l.uTurn, turn); gl.uniform1f(l.uWide, (12 / n) ** (n > 20 ? .62 : .5)); gl.uniform1f(l.uW, w); gl.uniform1f(l.uA, a * al * on * Math.min(1, open * 3) * (n > 20 ? .8 : 1)); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2 + 2, n * J); }
  };
}

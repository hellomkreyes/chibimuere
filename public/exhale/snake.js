// The introduction's one line of light: it glows, then slithers up and away. s.line is its age in seconds; 0 is not there.
function makeSnake(gl, prog, dust, rgb) {
  const p = prog(`void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`, `
uniform vec2 uView;uniform vec3 uCol[7];uniform float uDpr,uAge,uT,uFade;out vec4 o;${dust}
void main(){vec2 v=uView;float u=min(v.x/390.,v.y/700.),L=250.;vec2 p=vec2(gl_FragCoord.x/uDpr-v.x*.5,gl_FragCoord.y/uDpr-v.y*uFade)/u;
 float gone=max(0.,uAge-2.7),up=gone*gone*150.,ph=uT*.9-gone*gone*2.2,k=.058; // it follows its own path as it leaves
 float a=(p.y-up)/L+.5,A=(13.+7.*(1.-clamp(a,0.,1.)))*smoothstep(0.,1.6,uAge),x=A*sin(p.y*k-ph),dx=A*k*cos(p.y*k-ph),d=abs(p.x-x)/sqrt(1.+dx*dx),e=clamp(a,0.,1.);
 d=length(vec2(d,(a-e)*L));float taper=pow(max(0.,sin(3.1416*pow(e,.8))),.55),w=.5+2.7*taper,on=smoothstep(0.,1.8,uAge)*(.86+.14*sin(uT*1.7));
 on*=mix(1.,smoothstep(e-.15,e+.35,uAge*.75),step(uAge,2.4));
 float j=e*6.;int i=int(min(j,5.));vec3 c=mix(uCol[i],uCol[i+1],smoothstep(0.,1.,j-float(i)));
 float core=exp(-pow(d/w,2.)),near=exp(-d/(w*3.2)),far=exp(-(pow(p.x-x*.5,2.)+pow((a-e)*L,2.))/2400.)*(.45+.55*taper);
 vec3 day=c*(near*.62+far*.3);float da=near*.62+far*.3;day=day*(1.-core)+vec3(1.,.995,.96)*core;da=da*(1.-core)+core;
 float g=1.+(h(gl_FragCoord.xy)-.5)*.14;o=vec4(day*g,da)*on;}`);
  const vivid = c => { const v = rgb(c), hi = Math.max(...v); return v.map(x => (x / hi) ** 1.35); }; let cols;
  return (s, W, H, dp, detail, chakras) => { cols ??= chakras.flatMap(c => vivid(c.pal[2])); gl.useProgram(p.p); const q = p.u;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(q.uView, W / dp, H / dp); gl.uniform3fv(q.uCol, cols);
    for (const [k, v] of Object.entries({ uDpr: dp, uAge: s.line, uT: s.t, uFade: s.high })) gl.uniform1f(q[k], v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
}

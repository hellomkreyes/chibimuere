(()=>{
/* Painted plates, plain WebGL (no library).
   Three pictures go to the graphics chip: the ink, the colour, and a "when" map that says at what
   moment the brush reaches each spot. One number, progress 0..1, then paints or un-paints the plate. */
const VS=`attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const FS=`precision highp float;varying vec2 v;uniform sampler2D ink,spot,soft,when;uniform float t;uniform vec3 col;uniform float seed;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){
  vec2 q=v*vec2(1.,1.5)+seed;
  float grain=n(q*420.)*.6+n(q*210.)*.4, big=fbm(q*3.2), mid=fbm(q*11.);
  /* wash: a loose, wobbling edge, pigment pooled at the rim, lighter blooms in the middle */
  vec2 wob=vec2(fbm(q*14.)-.5,fbm(q*14.+9.)-.5)*.013+vec2(n(q*90.)-.5,n(q*90.+5.)-.5)*.0025;
  float m=smoothstep(.35,.65,texture2D(spot,v+wob).a), body=texture2D(soft,v+wob).a;
  float wt=v.y*.62+(big-.5)*.55+.12, wp=t/.42*1.25-.1, wet=smoothstep(wt-.015,wt+.02,wp);
  float front=(1.-smoothstep(.0,.13,wp-wt))*wet*(1.-smoothstep(.36,.5,t));
  float rim=smoothstep(.97,.5,body);
  float dens=.50+.62*(big-.25)+.20*(mid-.5)+.34*rim+.35*front+(grain-.5)*.20*(1.15-big);
  float lift=smoothstep(.60,.78,fbm(q*5.+21.))*.30; dens=clamp(dens-lift,.16,1.18);
  float wa=m*wet;
  vec3 wash=mix(vec3(.992,.992,.984),col,min(dens,1.)); wash*=1.-.34*max(dens-.82,0.);
  /* ink: bristle streaks run along the stroke; the brush lifts and goes dry on rough paper */
  vec4 w=texture2D(when,v); vec2 d=normalize(w.gb*2.-1.+1e-4); vec2 s=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)));
  float br=n(vec2(s.x*7.,s.y*150.))*.6+n(vec2(s.x*16.,s.y*330.))*.4;
  float ip=(t-.2)/.8*1.14, at=w.r+(br-.5)*.085+(grain-.5)*.02;
  float rev=smoothstep(at-.004,at+.022,ip); rev=mix(rev,1.,smoothstep(.985,1.,t));
  float a=texture2D(ink,v+wob*.10).a;
  float dry=smoothstep(.60,.86,br*.62+grain*.38+(big-.5)*.55);
  float ia=a*rev*(1.-.80*dry*smoothstep(.55,1.,a));
  float tone=.80+.20*smoothstep(.25,.7,big)+.08*(grain-.5);
  float fresh=(1.-smoothstep(0.,.10,ip-at))*rev*(1.-smoothstep(.97,1.,t));
  vec3 inkc=mix(vec3(.235,.215,.235),vec3(.055,.048,.06),clamp(tone+fresh*.3,0.,1.));
  float A=ia+wa*(1.-ia); vec3 C=inkc*ia+wash*wa*(1.-ia);
  gl_FragColor=vec4(C,A);
}`;
const svgNS='http://www.w3.org/2000/svg';
async function raster(svg,sel,w,h){
  const s=document.createElementNS(svgNS,'svg');s.setAttribute('viewBox','0 0 2048 3072');s.setAttribute('width',w);s.setAttribute('height',h);
  s.append(svg.querySelector(sel).cloneNode(true));
  const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(s));await i.decode();
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);return c;
}
function whenMap(svg){           // walk every brush stroke backwards, so the earliest pass stays on top
  const c=document.createElement('canvas');c.width=512;c.height=768;const g=c.getContext('2d');g.fillStyle='rgb(255,128,255)';g.fillRect(0,0,512,768);
  const P=[...svg.querySelectorAll('.br')].map(b=>{const p=document.createElementNS(svgNS,'path');p.setAttribute('d',b.getAttribute('d'));return{p,L:p.getTotalLength(),w:+b.getAttribute('stroke-width')}});
  const sum=P.reduce((a,x)=>a+x.L,0);let at=sum;
  for(const {p,L,w} of P.reverse()){at-=L;const n=Math.ceil(L/9);
    for(let i=n;i>=0;i--){const l=i/n*L,a=p.getPointAtLength(l),b=p.getPointAtLength(Math.min(L,l+4)),z=p.getPointAtLength(Math.max(0,l-4));let x=b.x-z.x,y=b.y-z.y,k=Math.hypot(x,y)||1;
      g.fillStyle=`rgb(${Math.round((at+l)/sum*247)},${Math.round((x/k*.5+.5)*255)},${Math.round((y/k*.5+.5)*255)})`;g.beginPath();g.arc(a.x/2,a.y/2,w/4*1.06,0,7);g.fill();}}
  return c;
}
window.painter=async function(canvas,svgText,seed=1){
  const svg=new DOMParser().parseFromString(svgText,'image/svg+xml').documentElement,W=canvas.width,H=canvas.height;
  const gl=canvas.getContext('webgl',{premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
  const [ink,spot]=await Promise.all([raster(svg,'.ink',W,H),raster(svg,'.spot',W/2,H/2)]);
  const soft=document.createElement('canvas');soft.width=40;soft.height=60;soft.getContext('2d').drawImage(spot,0,0,40,60);
  const pr=gl.createProgram();for(const [k,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const s=gl.createShader(k);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(pr,s)}
  gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);const u=n=>gl.getUniformLocation(pr,n);
  [['ink',ink],['spot',spot],['soft',soft],['when',whenMap(svg)]].forEach(([n,c],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);gl.uniform1i(u(n),i)});
  gl.uniform1f(u('seed'),seed);const hex=svg.querySelector('.spot').getAttribute('fill');gl.uniform3f(u('col'),...[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255));
  gl.viewport(0,0,W,H);const ut=u('t');let T=0;
  const ok=()=>!gl.isContextLost();
  return{canvas,color(x){if(!ok())return;gl.uniform3f(u('col'),...[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255));this.t=T},get t(){return T},set t(x){T=x;if(!ok())return;gl.uniform1f(ut,x);gl.drawArrays(gl.TRIANGLES,0,3)},free(){gl.getExtension('WEBGL_lose_context')?.loseContext()}};
}
})();

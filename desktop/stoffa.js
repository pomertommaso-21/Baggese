/* ===== STOFFA: la prima schermata è la maglia, di tessuto (dicembre 2026) =====
   Una tela disegnata una volta (strisce e nome) e uno shader che le dà pieghe, luce e orlo.
   u_in 0→1 cade dall'alto · u_op 0→1 si apre come un sipario · le onde seguono il mouse. */
var ST={dr:[],n:0,good:0};
var ST_FS=`precision highp float;
uniform sampler2D u_tx; uniform vec2 u_r; uniform float u_t,u_in,u_op,u_h,u_c,u_w; uniform vec4 u_d[8];
/* altezza del tessuto: pieghe appese che scendono, più larghe in basso */
float hg(vec2 q){ float d=q.y, a=.30+.95*d, x=q.x;
  float w=x*5.2+sin(d*2.1+u_t*.38)*.55+sin(x*2.3-u_t*.21)*.5;
  float f=sin(w+u_t*.50)*.50+sin(w*2.17-u_t*.62+d*2.4)*.23+sin(x*17.+d*4.2+u_t*.8)*.055+sin(x*9.1-d*6.+u_t*.45)*.10;
  f*=a;
  for(int i=0;i<8;i++){ vec4 o=u_d[i]; if(o.w<=0.) continue; float r=distance(q,o.xy), g=o.z; f+=o.w*exp(-g*1.7)*exp(-pow((r-g*.62)*4.6,2.))*cos((r-g*.62)*15.)*.85; }
  return f; }
void main(){ vec2 p=vec2(gl_FragCoord.x,u_c-gl_FragCoord.y)/u_r.y; float W=u_r.x/u_r.y;
  /* sipario: ogni metà si raccoglie verso il suo lato, il basso arriva in ritardo */
  float s=p.x<W*.5?-1.:1., mx=abs(p.x-W*.5), yn=clamp(p.y/u_h,0.,1.2);
  float o=clamp(u_op*1.32-.32*yn*(1.-u_op*.4),0.,1.); o=o*o*(3.-2.*o); float half_=W*.5, open=o*half_*1.02, k=1.-o*1.02; float hasO=step(.0005,open);
  float ed=open+sin(yn*5.+u_t*1.3)*.010*o; if(mx<ed||k<=.001){ gl_FragColor=vec4(0.); return; }
  float u=(mx-open)/max(k,.02); vec2 q=vec2(W*.5+s*u,p.y);
  /* caduta: il telo si srotola, l'orlo sbatte e si calma */
  float fall=1.-pow(1.-u_in,3.); float len=u_h*mix(.02,1.,fall); float un=1.-fall;
  q.y=p.y+un*u_h*.9*(1.-0.35*p.y);
  float cg=o*(.55+1.1*o);
  vec2 e=vec2(.0032,0.); vec2 z=vec2(q.x,q.y/u_h);
  float h=hg(z), hx=(hg(z+e.xy)-h)/e.x, hy=(hg(z+e.yx)-h)/e.x;
  float fr=26./W*2.; float cf=u*fr+sin(yn*2.6)*.5; h+=cg*sin(cf); hx+=s*cg*fr*cos(cf)*.42;
  hx*=.105; hy*=.05; hx+=sin(p.x*9.-u_t*9.)*.30*un; hy+=cos(p.y*13.-u_t*10.)*.55*un;
  float hem=len+(h*.016+sin(q.x*3.1+u_t*.9)*.006)*(1.+un*3.); float px=1.2/u_r.y;
  float al=smoothstep(hem+px,hem-px,p.y)*mix(1.,smoothstep(ed-px,ed+px,mx),hasO);
  /* ombra dell'orlo su quello che c'è sotto */
  float sh=(1.-al)*smoothstep(hem+.075,hem-.01,p.y)*.30*(1.-u_op);
  vec2 tq=q-vec2(hx,hy)*vec2(.020,.022); vec3 c=texture2D(u_tx,vec2(tq.x/W,tq.y/u_h)).rgb;
  vec3 n=normalize(vec3(-hx,-hy,1.)); vec3 L=normalize(vec3(-.55,-.55,.78)); float df=dot(n,L)/L.z;
  float li=mix(.30,1.,clamp(df,0.,1.35)); li=mix(1.,li,.92); vec3 col=c*li;
  float sp=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),26.); col+=sp*.055*(.4+c);
  /* trama della maglia, appena visibile, e cucitura dell'orlo */
  col*=1.+(mod(floor(gl_FragCoord.x*.5)+floor(gl_FragCoord.y*.5),2.)-.5)*u_w;
  float se=smoothstep(.0022,.0008,abs(p.y-(hem-.016)))*step(.0,sin(q.x*430.))+smoothstep(.0014,.0004,abs(p.y-(hem-.0245))); col*=1.-.20*clamp(se,0.,1.);
  col*=1.-.38*smoothstep(.05,0.,mx-ed)*o;
  gl_FragColor=vec4(col*al,al+sh); }`;
function stGL(cv){ var g=cv.getContext("webgl",{alpha:true,premultipliedAlpha:true,antialias:false}); if(!g) return null;
  var mk=function(t,s){ var h=g.createShader(t); g.shaderSource(h,s); g.compileShader(h); if(!g.getShaderParameter(h,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); return h; };
  var P=g.createProgram(); g.attachShader(P,mk(g.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")); g.attachShader(P,mk(g.FRAGMENT_SHADER,ST_FS)); g.linkProgram(P); g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P,0,"a"); g.vertexAttribPointer(g.getAttribLocation(P,"a"),2,g.FLOAT,false,0,0);
  var U={}; ["u_tx","u_r","u_t","u_in","u_op","u_h","u_c","u_w","u_d"].forEach(function(n){ U[n]=g.getUniformLocation(P,n); });
  var tx=g.createTexture(); g.bindTexture(g.TEXTURE_2D,tx); [[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]].forEach(function(a){ g.texParameteri(g.TEXTURE_2D,a[0],a[1]); });
  return {g:g,U:U}; }
/* il telo occupa il 70% dello schermo; la tela del disegno arriva poco sotto, per l'ombra dell'orlo */
var ST_H=.70, ST_C=.80;
/* una sola tela per tutta la vita della pagina: la Home si ridisegna, il tessuto resta */
function stMount(box){ if(!box) return; if(!ST.cv){ var cv=ST.cv=document.createElement("canvas"); cv.className="st-cv"; cv.setAttribute("aria-hidden","true"); try{ ST.gl=stGL(cv); }catch(e){ ST.gl=null; } if(!ST.gl){ cv=ST.cv=cv.cloneNode(false); ST.c2=cv.getContext("2d"); }
    cv.addEventListener("webglcontextlost",function(){ ST.cv=ST.gl=ST.key=null; }); ST.q=1; }
  if(ST.cv.parentNode!==box) box.appendChild(ST.cv); }
/* il disegno: strisce, fascia sul petto, nome con le sue proporzioni */
function stDraw(W,H,word,c1){ var dp=Math.min(1.5,window.devicePixelRatio||1)*ST.q, key=[W,H,word,c1,dp,ST.f].join(); if(!ST.cv||ST.key===key) return; ST.key=key; var w=Math.round(W*dp), hh=Math.round(H*dp), t=document.createElement("canvas"), x=t.getContext("2d"), h=Math.round(hh*ST_H), n=9; ST.cv.width=w; ST.cv.height=Math.round(hh*ST_C); ST.w=w; ST.h=hh; t.width=w; t.height=h;
  x.fillStyle=c1; x.fillRect(0,0,w,h); x.fillStyle="#fff"; for(var i=1;i<n;i+=2) x.fillRect(Math.round(i*w/n),0,Math.round(w/n),h);
  x.font="800 400px Titoli"; var m=x.measureText(word), tw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight, k=Math.min(w*.8/tw,h*.52/m.actualBoundingBoxAscent), cap=m.actualBoundingBoxAscent*k, mid=h*.55, pad=h*.065; x.fillStyle=c1; x.fillRect(0,mid-cap/2-pad,w,cap+pad*2);
  x.setTransform(k,0,0,k,(w-tw*k)/2+m.actualBoundingBoxLeft*k,mid+cap/2); x.fillStyle="#fff"; x.fillText(word,0,0); ST.tx=t;
  if(ST.gl){ var g=ST.gl.g; g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,t); g.viewport(0,0,w,ST.cv.height); g.uniform2f(ST.gl.U.u_r,w,hh); g.uniform1f(ST.gl.U.u_c,ST.cv.height); g.uniform1f(ST.gl.U.u_h,ST_H); g.uniform1f(ST.gl.U.u_w,dp>=1?.022:0); } }
/* il mouse spinge il tessuto: ogni tocco lascia un'onda che si allarga e si spegne */
function stDrop(px,py,f){ if(!ST.gl) return; var x=px/SC.H, y=py/SC.H/ST_H, l=ST.last; if(f<1&&l&&Math.hypot(x-l[0],y-l[1])<.07) return; ST.last=[x,y]; ST.dr.unshift({x:x,y:y,a:0,f:f}); ST.dr.length=Math.min(8,ST.dr.length); }
function stFrame(dt,it,op){ if(!ST.cv||!ST.key) return; var vis=op<1&&it>0; if(ST.vis!==vis){ ST.vis=vis; ST.cv.style.visibility=vis?"":"hidden"; } if(!vis) return; ST.t=(ST.t||0)+dt;
  if(!ST.gl){ ST.c2.clearRect(0,0,ST.w,ST.cv.height); var o=scIO(op)*ST.w/2, y=-(1-scO(it))*ST.tx.height; ST.c2.drawImage(ST.tx,0,0,ST.w/2,ST.tx.height,-o,y,ST.w/2,ST.tx.height); ST.c2.drawImage(ST.tx,ST.w/2,0,ST.w/2,ST.tx.height,ST.w/2+o,y,ST.w/2,ST.tx.height); return; }
  if(ST.slow&&ST.d0===it+"|"+op&&ST.k0===ST.key) return; ST.k0=ST.key;
  var g=ST.gl.g, U=ST.gl.U, d=ST.buf||(ST.buf=new Float32Array(32)); ST.dr=ST.dr.filter(function(o){ return (o.a+=dt)<3; }); d.fill(0); ST.dr.forEach(function(o,i){ d[i*4]=o.x; d[i*4+1]=o.y; d[i*4+2]=o.a; d[i*4+3]=o.f*Math.min(1,o.a*7); });
  g.uniform1f(U.u_t,ST.t); g.uniform1f(U.u_in,it); g.uniform1f(U.u_op,op); g.uniform4fv(U.u_d,d); g.drawArrays(g.TRIANGLES,0,3);
  ST.d0=it+"|"+op; }
/* computer lento: si misura il tempo vero di ogni fotogramma e si disegnano meno punti; se non basta, il telo a riposo resta fermo */
function stPace(rt){ if(!ST.gl||!ST.vis||ST.slow) return; if(rt>.6) return; ST.n++; ST.s=(ST.s||0)+rt; if(ST.n<8||(ST.n<45&&ST.s<.7)) return; var m=ST.s/ST.n; ST.n=0; ST.s=0; if(m<=.026){ ST.bad=0; if(ST.q<1&&m<.0176&&(ST.up||0)<2&&++ST.good>=3){ ST.good=0; ST.up=(ST.up||0)+1; ST.q=Math.min(1,ST.q*1.6); } return; } ST.good=0; if(m<.05&&!ST.bad){ ST.bad=1; return; } if(ST.q>.36) ST.q=Math.max(.35,ST.q*Math.max(.45,Math.sqrt(.018/m))); else if(m>.04) ST.slow=1; }

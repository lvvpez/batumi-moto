/* Batumi Moto : ce qui gicle sur le masque. Boue, terre sèche ou eau de rivière, simulée sur une toile WebGL2 : elle s'écrase, coule, s'essuie, s'arrache avec le film.
   Boue(toile, {matiere:0|1|2, scene:canvas}) rend null si la carte graphique ne suit pas : la page reste nette et complète. */
window.Boue = function (toile, opt) {
  opt = opt || {};
  var g = toile.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!g) return null;
  var fl = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'), mat = opt.matiere || 0;
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, H = Math.random;

  var VP = '#version 300 es\nout vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=p;gl_Position=vec4(p*2.-1.,0,1);}';
  /* une goutte : bord irrégulier, bourrelet */
  var VS = '#version 300 es\nlayout(location=0)in vec4 a;layout(location=1)in vec4 b;uniform float asp;out vec2 q;out vec2 k;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=c*1.45;k=b.zw;vec2 d=q*a.zw;d=vec2(d.x*b.x-d.y*b.y,d.x*b.y+d.y*b.x);vec2 p=a.xy+d;gl_Position=vec4(p.x/asp*2.-1.,p.y*2.-1.,0,1);}';
  var FS = '#version 300 es\nprecision highp float;in vec2 q;in vec2 k;uniform vec2 canal;uniform float rond;out vec4 o;void main(){float a=atan(q.y,q.x),w=1.+rond*(.11*sin(a*2.+k.y*6.3)+.09*sin(a*3.+k.y*17.)+.05*sin(a*5.+k.y*31.)),r=length(q)*w;if(r>1.)discard;float h=k.x*(pow(1.-r*r,1.3)+.35*smoothstep(.45,.75,r)*smoothstep(1.,.8,r));o=vec4(h*canal,0,1);}';
  /* un pas de coulée, un coup de gant */
  var FE = '#version 300 es\nprecision highp float;in vec2 u;uniform sampler2D E,N;uniform vec2 px;uniform vec4 f;uniform vec4 s;uniform vec2 b;uniform float asp,vide,maxi;out vec4 o;'
    + 'float mob(vec2 p){return smoothstep(.40,.66,texture(N,vec2(p.x*asp*1.7,p.y*.22)).r);}vec2 sort(vec2 h,vec2 p){return clamp((h-f.x)*f.y,vec2(0),h*.5)*mob(p);}'
    + 'void main(){vec2 h=texture(E,u).rg,up=u+vec2(0,px.y),hu=texture(E,up).rg;vec2 n=h-sort(h,u);if(up.y<1.)n+=sort(hu,up);'
    + 'vec2 v=(texture(E,u-vec2(px.x,0)).rg+texture(E,u+vec2(px.x,0)).rg+hu+texture(E,u-vec2(0,px.y)).rg)*.25;n+=(v-h)*f.z*smoothstep(.12,.5,h);n=max(n-f.w*step(n,vec2(.24)),0.);'
    + 'if(b.x>0.){vec2 p=u*vec2(asp,1),d=s.zw-s.xy,e=p-s.xy;float l=dot(d,d),t=l>1e-7?clamp(dot(e,d)/l,0.,1.):0.;vec2 c=e-d*t;float r=length(c)/b.x;vec2 dn=l>1e-7?normalize(d):vec2(1,0);float tr=dot(e,vec2(-dn.y,dn.x));'
    + 'float st=smoothstep(.50,.66,texture(N,vec2(tr*3.1,.37)).g),k=smoothstep(1.,.66,r)*b.y;n=mix(n,n*.05+min(n,vec2(.10))*.7*st,k);float bo=smoothstep(.92,1.08,r)*smoothstep(1.42,1.12,r);if(bo>0.){vec2 a=texture(E,(p-c*.35)/vec2(asp,1)).rg;n+=a*bo*.16*b.y;}}'
    + 'n=min(n,vec2(maxi));n.x*=1.-vide;o=vec4(n,0,1);}';
  /* hauteur et pentes, une fois par image, à la taille de la simulation */
  var FG = '#version 300 es\nprecision highp float;in vec2 u;uniform sampler2D E,F;uniform vec2 px;uniform vec3 q;out vec4 o;float l(vec2 p){vec2 e=texture(E,p).rg;float h=dot(e,q.xy);if(q.z>0.)h+=texture(F,p).r;return h/(1.+.42*h);}void main(){float h=l(u);vec2 a=vec2(px.x,0),b=vec2(0,px.y);o=vec4(h,(l(u+a)-l(u-a))*.5,(l(u+b)-l(u-b))*.5,1.);}';
  /* la lumière */
  var FA = '#version 300 es\nprecision highp float;in vec2 u;uniform sampler2D E,F,N,P;uniform vec2 px,mail;uniform float asp,curl,ray,cadre,bas;uniform int mat;out vec4 o;\n'
    + 'vec2 P0;const vec3 L=normalize(vec3(-.50,.66,.56));'
    + 'vec4 sur(vec4 d,vec4 s){return s+d*(1.-s.a);}'
    + 'vec4 lit(sampler2D s,vec2 p){vec2 q=vec2(p.x/asp,p.y);if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0);return texture(s,q);}'
    + 'vec4 terre(float h,vec2 gr,vec2 p,float ti){vec4 b1=texture(N,p*1.25),b2=texture(N,p*4.3+.3);if(mat==0&&h<.03)return vec4(0);float g0=clamp(h*4.,0.,1.);h+=((b1.g-.5)*.10+(b2.b-.5)*.05)*g0;'
    + 'if(mat==1){float gn=texture(N,p*6.1).b,fi=texture(N,p*13.7+.2).b,vo=smoothstep(.012,.15,h)*(.30+.95*b1.r)*(.50+.75*fi)*.62;vec4 k=vec4(vec3(.690,.585,.450),1.)*min(vo,.80);float a=smoothstep(.20,.36,h+(gn-.5)*.26+(fi-.5)*.12);vec3 n=normalize(vec3(-gr*.040-(b2.rb-.5)*1.1-(texture(N,p*9.3).rg-.5)*.8,1.));float d=max(dot(n,L),0.);vec3 c=mix(vec3(.600,.465,.320),vec3(.415,.300,.200),smoothstep(.26,.60,h+(gn-.5)*.3));c=mix(c,vec3(.285,.198,.130),smoothstep(.62,1.05,h)*.8);c*=.40+.86*d;c*=.80+.42*fi;return sur(k,vec4(c,1.)*a);}'
    + 'float a=smoothstep(.055,.105,h);if(a<=0.)return vec4(0);vec3 n=normalize(vec3(-gr*.062-(texture(N,p*2.1).ra-.5)*.9*g0-(b2.rg-.5)*.30,1.));n.x+=ti;n=normalize(n);'
    + 'float d=max(dot(n,L),0.),s=max(dot(n,normalize(L+vec3(0,0,1))),0.);vec3 c=mix(vec3(.585,.410,.245),vec3(.405,.268,.170),smoothstep(.09,.24,h));c=mix(c,vec3(.228,.147,.095),smoothstep(.34,.80,h));c*=.80+.42*b1.r;c*=.93+.18*b2.b;'
    + 'c*=.42+.90*d;float cl=smoothstep(.05,.85,n.y)*(1.-n.z);c+=vec3(.60,.72,.86)*cl*.55;c+=vec3(1.,.975,.93)*(pow(s,80.)*.80+pow(s,14.)*.12);return vec4(c,1.)*a*(.84+.16*smoothstep(.08,.24,h));}'
    + 'vec4 eau(float h,vec2 gr,vec2 p){float a=smoothstep(.05,.13,h);if(a<=0.)return vec4(0);vec3 n=normalize(vec3(-gr*.085,1.));vec2 q=P0+n.xy*(.10+.16*(1.-n.z));vec2 t=vec2(q.x/asp,q.y);vec3 c=texture(P,clamp(t,.002,.998),1.6).rgb;float s=max(dot(n,normalize(L+vec3(0,0,1))),0.);c*=1.04-.55*smoothstep(.1,.9,n.y)*(1.-n.z)*1.6;c+=vec3(.55,.70,.80)*smoothstep(.0,-.8,n.y)*(1.-n.z)*.75;c=c*1.05+vec3(1)*(pow(s,120.)*1.1+pow(s,24.)*.10);return vec4(min(c,1.),1.)*a;}'
    + 'vec4 couche(vec4 g,vec2 p,float sg,float ti){if(g.r<.02)return vec4(0);vec2 gr=vec2(g.g*sg,g.b)*mail;return mat==2?eau(g.r,gr,p):terre(g.r,gr,p,ti);}'
    + 'void main(){vec2 p=vec2(u.x*asp,u.y);P0=p;vec4 k=vec4(0);if(curl<=-ray){'
    + 'if(mat==0){float so=lit(E,p+L.xy*.011).r;k=vec4(vec3(.05,.03,.02),1.)*smoothstep(.06,.22,so)*.34;}k=sur(k,couche(texture(E,u),p,1.,0.));}'
    + 'else{vec2 e=normalize(vec2(-1.,.13));float s=dot(p-vec2(asp,.42),e),w=(texture(N,vec2(p.y*.6,.2)).r-.5)*.10,c=curl+w*ray*2.;k=couche(texture(F,u),p,1.,0.);'
    /* le film encore collé, puis le rouleau, puis le film qui repasse par-dessus */
    + 'float x=c-s;if(x<ray){float th=x>0.?asin(x/ray):0.,sf=x>0.?c-ray*th:s;if(x<=0.)k=sur(k,vec4(.92,.96,1.,1.)*.035);'
    + 'k=sur(k,couche(lit(E,p+e*(sf-s)),p+e*(sf-s),1.,0.));float o2=smoothstep(ray*.9,0.,abs(x-ray*.2))*.20;k=sur(k,vec4(0.,.01,.03,1.)*o2);'
    + 'float st=c-ray*(3.1416-th);if(x<=0.)st=c-3.1416*ray+x;if(st>0.){float cy=x>0.?x/ray:0.;vec4 m=couche(lit(E,p+e*(st-s)),p+e*(st-s),-1.,-cy*.5);k=sur(k,m);'
    + 'float v=texture(N,vec2(st*.55,p.y*.35)).r,re=pow(max(0.,1.-abs(cy-.62)*3.2),2.)*.75+smoothstep(.55,.72,v)*.16+smoothstep(.93,1.,cy)*.9;k=sur(k,vec4(.93,.965,1.,1.)*(.09+re*.62));float bd=smoothstep(.012,0.,st);k=sur(k,vec4(1.,.62,.22,1.)*bd*.95);}}}'
    /* le bord du masque : caoutchouc, mousse, ombre portée sur le verre */
    + 'if(cadre>-.3){vec2 q=abs(p-vec2(asp*.5,.5))-vec2(asp*.5,.5)+cadre;float rr=.26*min(asp,1.);vec2 z=q+rr;float d=length(max(z,0.))+min(max(z.x,z.y),0.)-rr;vec2 nz=(p-vec2(asp*.5,cadre*.55-.10))/vec2(.21*min(asp*1.1,1.),.215);float dn=(1.-length(nz))*.20,hh=clamp(.5+.5*(d-dn)/.09,0.,1.);d=mix(dn,d,hh)+.09*hh*(1.-hh);'
    + 'float om=exp(min(d,0.)/.075)*.78;k=sur(k,vec4(.012,.02,.05,1.)*om);float gr2=texture(N,p*9.).b;vec3 c=mix(vec3(.052,.085,.185),vec3(.030,.050,.115),smoothstep(0.,.10,d))*(.80+.42*gr2);c+=vec3(.085,.105,.150)*smoothstep(.0,.006,d)*smoothstep(.022,.006,d)*(.15+.85*u.y*u.y);c*=1.-.45*smoothstep(.024,.030,d)*smoothstep(.040,.032,d);k=sur(k,vec4(c,1.)*smoothstep(-px.y,px.y,d));}'
    + 'o=k;}';
  function prog(v, f) {
    var p = g.createProgram();
    [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]].forEach(function (s) { var o = g.createShader(s[0]); g.shaderSource(o, s[1]); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error('boue : ' + g.getShaderInfoLog(o)); g.attachShader(p, o); });
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    var n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS), u = {}; for (var i = 0; i < n; i++) { var a = g.getActiveUniform(p, i).name; u[a] = g.getUniformLocation(p, a); } return { p: p, u: u };
  }
  var pS = prog(VS, FS), pE = prog(VP, FE), pG = prog(VP, FG), pA = prog(VP, FA); if (!pS || !pE || !pG || !pA) return null;
  /* sans carte graphique : toile plus petite, même scène */
  var nom = '', dbg = g.getExtension('WEBGL_debug_renderer_info'); if (dbg) nom = g.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''; var lent = /swiftshader|llvmpipe|software|basic render/i.test(nom);

  /* bruit carrelable : gros, moyen, fin */
  var nT = 256, nd = new Uint8Array(nT * nT * 4);
  (function () {
    function plan(oct) {
      var o = new Float32Array(nT * nT);
      oct.forEach(function (c) { var n = c[0], v = new Float32Array(n * n); for (var i = 0; i < n * n; i++) v[i] = H();
        for (var y = 0; y < nT; y++) for (var x = 0; x < nT; x++) { var fx = x / nT * n, fy = y / nT * n, ix = fx | 0, iy = fy | 0, u = fx - ix, w = fy - iy; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); var jx = (ix + 1) % n, jy = (iy + 1) % n; o[y * nT + x] += c[1] * ((v[iy * n + ix] * (1 - u) + v[iy * n + jx] * u) * (1 - w) + (v[jy * n + ix] * (1 - u) + v[jy * n + jx] * u) * w); } });
      return o;
    }
    var A = plan([[8, .55], [16, .30], [32, .15]]), B = plan([[32, .5], [64, .5]]), C = plan([[128, .5], [256, .5]]);
    for (var i = 0; i < nT * nT; i++) { nd[i * 4] = A[i] * 255; nd[i * 4 + 1] = B[i] * 255; nd[i * 4 + 2] = C[i] * 255; nd[i * 4 + 3] = A[(i + 91 * nT + 57) % (nT * nT)] * 255; }
  })();
  function tex(w, h, int, typ, dat, rep) { var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, int, w, h, 0, g.RGBA, typ, dat || null); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); var r = rep ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, r); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, r); return t; }
  var tN = tex(nT, nT, g.RGBA8, g.UNSIGNED_BYTE, nd, true), tP = tex(1, 1, g.RGBA8, g.UNSIGNED_BYTE, new Uint8Array([120, 150, 120, 255]));
  var A, B, V, G1, G2, sw, sh, asp = 1, vao = g.createVertexArray(), buf = g.createBuffer(), MAX = 1400, D = new Float32Array(MAX * 8), rien = g.createVertexArray();
  g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, D.byteLength, g.DYNAMIC_DRAW);
  [0, 1].forEach(function (i) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 4, g.FLOAT, false, 32, i * 16); g.vertexAttribDivisor(i, 1); });
  function cible(w, h) {
    var c = { t: tex(w, h, fl ? g.RGBA16F : g.RGBA8, fl ? g.HALF_FLOAT : g.UNSIGNED_BYTE), f: g.createFramebuffer() };
    g.bindFramebuffer(g.FRAMEBUFFER, c.f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, c.t, 0);
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE && fl) { fl = null; return cible(w, h); }
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return c;
  }
  function jette(c) { if (c) { g.deleteTexture(c.t); g.deleteFramebuffer(c.f); } }
  var ech = 1, retard = 0, borne = null, un = new Uint8Array(4), lw = 0, lh = 0;
  function taille() {
    var w = toile.clientWidth, h = toile.clientHeight, d = lent ? .5 : Math.min(1.5, window.devicePixelRatio || 1) * ech; if (!w || !h) return false;
    var tw = Math.round(w * d), th = Math.round(h * d); if (toile.width === tw && toile.height === th && A) return false;
    toile.width = tw; toile.height = th; if (A && Math.abs(lw - w) < 2 && Math.abs(lh - h) < 90) { asp = w / h; return true; }
    lw = w; lh = h; asp = w / h; var k = (lent ? 400 : 560) / Math.sqrt(w * h); sw = Math.max(200, Math.round(w * k)); sh = Math.max(200, Math.round(h * k));
    [A, B, V, G1, G2].forEach(jette); A = cible(sw, sh); B = cible(sw, sh); V = cible(sw, sh); G1 = cible(sw, sh); G2 = cible(sw, sh); return true;
  }
  taille();

  var vols = [], poses = [], coups = [], curl = -9, cadre = -1, sale = true, coule = 0, reste = 0, perdu = false;
  toile.addEventListener('webglcontextlost', function (e) { e.preventDefault(); perdu = true; toile.style.display = 'none'; });
  function goutte(x, y, a, b, an, amp, c, t, ox, oy, d) { vols.push({ x: x, y: y, a: a, b: b || a, an: an, h: amp, g: H(), c: c, t: t, ox: ox, oy: oy, d: d }); }
  /* une giclée : le cœur, les langues, la mitraille. x, y en part de l'écran (y vers le haut), u = rayon en part de la hauteur */
  function giclee(x, y, u, o) {
    o = o || {}; x *= asp; var c = o.verre ? 1 : 0, t0 = o.t || 0, ox = o.ox === undefined ? x : o.ox * asp, oy = o.oy === undefined ? y - .1 : o.oy, q = o.densite || 1, f = o.force || 1, i, a, d, z;
    var eau = mat === 2, sec = mat === 1, S = eau ? .80 : 1;
    /* le cœur : des paquets ronds qui se fondent ; les langues : un filet qui s'amincit, une perle au bout ; la mitraille : des gouttes rondes, quelques larmes */
    var px = function (ax, ay, a1, b1, an, amp, d1) { goutte(ax, ay, a1, b1, an, amp * f, c, t0 + d1, ox, oy, .12); };
    for (i = 0; i < 17 * q; i++) { a = H() * 6.283; d = u * (eau ? .6 : .40) * Math.pow(H(), .7); z = u * (.055 + .135 * H() * H()) * (1 - .45 * d / u) * S; px(x + d * Math.cos(a), y + d * Math.sin(a), z * (1 + H() * .3), z, H() * 3, .34 + H() * .14, d * .1); }
    if (sec) for (i = 0; i < 7 * q; i++) { a = H() * 6.283; d = u * .55 * H(); z = u * (.34 + H() * .42); px(x + d * Math.cos(a), y + d * Math.sin(a), z * 1.3, z, H() * 3, .055 + H() * .05, d * .1); }
    for (i = 0; i < (sec ? 8 : 12) * q; i++) {
      a = H() * 6.283; var l = u * (.34 + H() * .44), w0 = u * (.022 + H() * .030), cr = (H() - .5) * .5, e; d = u * .22;
      if (!eau && !sec) while (d < l) { e = (d - u * .22) / (l - u * .22); z = w0 * (1 - .62 * Math.sin(e * 2.2)) * (.85 + H() * .3); px(x + d * Math.cos(a + cr * e), y + d * Math.sin(a + cr * e), z * 1.5, z, a, .40, d * .14); d += z * 1.35; }
      z = w0 * (.95 + H() * .6); px(x + l * Math.cos(a + cr), y + l * Math.sin(a + cr), z * 1.18, z, a, .52, l * .14);
      if (H() < .6) { d = l + w0 * (3 + H() * 5); z *= .55; px(x + d * Math.cos(a + cr), y + d * Math.sin(a + cr), z * 1.3, z, a, .5, d * .15); }
    }
    for (i = 0; i < (sec ? 260 : eau ? 34 : 130) * q; i++) { a = H() * 6.283; d = u * (.30 - Math.log(1 - H() * .97) * .34); z = Math.max(eau ? .0075 : .0034, u * Math.min(.050, .0052 / (H() + .06))); e = H() < .22 && !eau ? 1.8 + H() * 1.2 : 1 + H() * .25; px(x + d * Math.cos(a), y + d * Math.sin(a), z * e, z, a, .54, d * .16); }
  }
  function dessineGouttes(l, n, dest, canal) {
    g.bindFramebuffer(g.FRAMEBUFFER, dest.f); g.viewport(0, 0, sw, sh); if (!n) return;
    g.useProgram(pS.p); g.uniform1f(pS.u.asp, asp); g.uniform1f(pS.u.rond, mat === 2 ? .45 : 1); g.uniform2f(pS.u.canal, canal ? 0 : 1, canal ? 1 : 0);
    g.bindVertexArray(vao); g.bindBuffer(g.ARRAY_BUFFER, buf); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    for (var i = 0; i < n; i += MAX) { var m = Math.min(MAX, n - i); g.bufferSubData(g.ARRAY_BUFFER, 0, l, i * 8, m * 8); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, m); }
    g.disable(g.BLEND); g.bindVertexArray(rien);
  }
  function lie(u, i, t) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(u, i); }
  /* coulée : seuil, débit, lissage, séchage */
  var R = [[.36, .42, .035, 0], [9, 0, 0, 0], [.20, .62, .10, .00006]][mat];
  function pas(vide) {
    g.bindFramebuffer(g.FRAMEBUFFER, B.f); g.viewport(0, 0, sw, sh); g.useProgram(pE.p); g.bindVertexArray(rien); lie(pE.u.E, 0, A.t); lie(pE.u.N, 1, tN);
    g.uniform2f(pE.u.px, 1 / sw, 1 / sh); g.uniform4f(pE.u.f, R[0], R[1], R[2], R[3]); g.uniform1f(pE.u.asp, asp); g.uniform1f(pE.u.vide, vide || 0); g.uniform1f(pE.u.maxi, fl ? 2.4 : 1);
    var coup = coups.shift(); if (coup) { g.uniform4f(pE.u.s, coup[0] * asp, coup[1], coup[2] * asp, coup[3]); g.uniform2f(pE.u.b, coup[4], coup[5]); } else { g.uniform4f(pE.u.s, 0, 0, 0, 0); g.uniform2f(pE.u.b, 0, 0); }
    g.drawArrays(g.TRIANGLES, 0, 3); var t = A; A = B; B = t;
  }
  var tab = [new Float32Array(MAX * 8 * 3), new Float32Array(MAX * 8 * 2), new Float32Array(MAX * 8 * 3)], cpt = [0, 0, 0];
  function range(k, v, x, y, e, h) { var o = tab[k], i = cpt[k]; if (i * 8 + 8 > o.length) return; cpt[k]++; i *= 8; o[i] = x; o[i + 1] = y; o[i + 2] = v.a * e; o[i + 3] = v.b * e; o[i + 4] = Math.cos(v.an); o[i + 5] = Math.sin(v.an); o[i + 6] = h; o[i + 7] = v.g; }
  function relief(dest, r, v, vol) { g.bindFramebuffer(g.FRAMEBUFFER, dest.f); g.viewport(0, 0, sw, sh); g.useProgram(pG.p); g.bindVertexArray(rien); lie(pG.u.E, 0, A.t); lie(pG.u.F, 1, V.t); g.uniform2f(pG.u.px, 1 / sw, 1 / sh); g.uniform3f(pG.u.q, r, v, vol); g.drawArrays(g.TRIANGLES, 0, 3); }
  /* une image : dt en secondes */
  function image(dt, force) {
    if (perdu) return; retard += dt; if (!force) { if (lent && retard < .048) return; if (borne && g.getSyncParameter(borne, g.SYNC_STATUS) !== g.SIGNALED) return; } dt = Math.min(.12, retard); retard = 0;
    if (taille()) sale = true; if (!A) return;
    var bouge = vols.length > 0 || coups.length || coule > 0; if (!bouge && !sale && !force) return;
    cpt[0] = cpt[1] = cpt[2] = 0; var garde = [];
    vols.forEach(function (v) { v.t -= dt; if (v.t <= 0) { range(v.c, v, v.x, v.y, 1, v.h); coule = Math.max(coule, 9); } else { garde.push(v); if (v.t < v.d) { var e = 1 - v.t / v.d; e *= e; range(2, v, v.ox + (v.x - v.ox) * e, v.oy + (v.y - v.oy) * e, .12 + .95 * e, v.h * .9); } } }); vols = garde;
    if (cpt[0]) dessineGouttes(tab[0], cpt[0], A, 0); if (cpt[1]) dessineGouttes(tab[1], cpt[1], A, 1);
    while (coups.length) pas(); if (coule > 0) { reste += dt * 78 * (mat === 2 ? 1.3 : .55 + .45 * lim(coule / 6, 0, 1)); var n = Math.min(6, reste | 0); reste = Math.min(1, reste - n); while (n-- > 0) pas(); coule -= dt; }
    g.bindFramebuffer(g.FRAMEBUFFER, V.f); g.viewport(0, 0, sw, sh); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); dessineGouttes(tab[2], cpt[2], V, 0);
    var film = curl > -api.ray; relief(G1, 1, film ? 0 : 1, film ? 0 : 1); if (film) relief(G2, 0, 1, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, toile.width, toile.height); g.useProgram(pA.p); g.bindVertexArray(rien); lie(pA.u.E, 0, G1.t); lie(pA.u.F, 1, G2.t); g.uniform2f(pA.u.mail, sh, sh); lie(pA.u.N, 2, tN); lie(pA.u.P, 3, tP);
    g.uniform2f(pA.u.px, 1 / toile.width, 1 / toile.height); g.uniform1f(pA.u.asp, asp); g.uniform1f(pA.u.curl, curl); g.uniform1f(pA.u.ray, api.ray); g.uniform1f(pA.u.cadre, cadre); g.uniform1i(pA.u.mat, mat); g.drawArrays(g.TRIANGLES, 0, 3); sale = false;
    /* jamais deux images d'avance sur la carte graphique */
    if (borne) g.deleteSync(borne); borne = null; if (lent) g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, un); else { borne = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); }
  }
  var api = {
    ray: .085, allege: function () { if (ech > .45) { ech *= .75; sale = true; } }, giclee: giclee, image: image, taille: taille,
    asp: function () { return asp; },
    essuie: function (x0, y0, x1, y1, r, f) { var n = coups.length, d = coups[n - 1]; if (n > 9) { d[2] = x1; d[3] = y1; } else coups.push([x0, y0, x1, y1, r, f || 1]); coule = Math.max(coule, 2.5); },
    film: function (c) { curl = c; sale = true; }, masque: function (c) { cadre = c; sale = true; },
    net: function () { vols = vols.filter(function (v) { return v.c; }); pas(1); curl = -9; sale = true; },
    scene: function (c) { g.bindTexture(g.TEXTURE_2D, tP); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); sale = true; },
    vivant: function () { return vols.length > 0 || coule > 0 || sale || coups.length > 0; }, repose: function () { coule = 0; }, perdu: function () { return perdu; }
  };
  return api;
};

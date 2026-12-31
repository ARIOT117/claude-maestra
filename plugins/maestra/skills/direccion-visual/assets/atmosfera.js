/* Atmósfera: un efecto ligero por página, sin librerías. Parte de claude-maestra (MIT).
 *
 *   const a = Atmosfera(document.querySelector('canvas'), {
 *     tipo: 'vapor',            // vapor | humo | brasas | polvo | agua
 *     origen: [0.5, 0.9],       // de dónde sale: fracción del canvas, 0,0 arriba a la izquierda
 *     ancho: 0.16,              // ancho de la fuente, en fracción de la altura
 *     alto: 0.8,                // hasta dónde sube, en fracción de la altura
 *     color: '#fff4e6', fuerza: 0.8, velocidad: 1
 *   });
 *   a.pausar(); a.seguir(); a.quitar();
 *
 * El canvas es decorativo: ponle aria-hidden="true" y pointer-events: none.
 * Se detiene solo fuera de pantalla y en pestañas ocultas. Con movimiento reducido o ahorro de datos
 * dibuja un cuadro fijo. Si el equipo no alcanza, baja la resolución y al final se queda quieto.
 * Sin WebGL no dibuja nada: la página debe verse completa sin él.
 */
(function (raiz) {
  'use strict';

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

  var COMUN = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
    'uniform vec2 r,o;uniform float t,an,al,f,v;uniform vec3 c;',
    'float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}',
    'float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*u*(u*(u*6.-15.)+10.);',
    ' return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}',
    'float b(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}'
  ].join('\n');

  // Cada efecto devuelve la densidad en q: x centrado en la fuente, y hacia arriba, en alturas del canvas.
  var EFECTOS = {
    vapor: [
      'float d(vec2 q){float y=q.y/al;if(y<-.03||y>1.)return 0.;float y0=y;y=max(y,0.);',
      ' float x=q.x-v*y*y*.35;',
      ' x+=(b(vec2(q.y*2.2-t*.22,t*.05))-.47)*.55*y+sin(q.y*5.-t*.7)*.018*y;',
      ' float w=an*(.55+1.5*y);float u=x/w;',
      ' vec2 s=vec2(u*1.15,q.y*2.1-t*.24);',
      ' s+=1.25*(vec2(b(s+vec2(0.,t*.05)),b(s+vec2(5.2,1.3)))-.47);',
      ' float k=b(s*1.35);float hebra=pow(1.-abs(2.*k-.94),5.);float velo=smoothstep(.38,.8,b(s*.8+3.));',
      ' float borde=exp(-u*u*2.4);float vida=smoothstep(-.03,.12,y0)*pow(1.-y,1.35);',
      ' return (hebra*.62+velo*.5)*borde*vida;}'
    ],
    humo: [
      'float d(vec2 q){float y=q.y/al;if(y<-.05||y>1.)return 0.;float y0=y;y=max(y,0.);',
      ' float x=q.x-v*y*.4-.10*y*y;float w=an*(.8+2.6*y);float u=x/w;',
      ' vec2 s=vec2(x*3.2,q.y*2.6-t*.2);',
      ' s+=1.5*(vec2(b(s*.9+t*.04),b(s*.9+vec2(8.1,2.7)))-.47);',
      ' float k=smoothstep(.3,.78,b(s));',
      ' return k*exp(-u*u*1.7)*smoothstep(-.05,.12,y0)*pow(1.-y,1.1);}'
    ],
    brasas: [
      'float d(vec2 q){float s=0.;for(int i=0;i<3;i++){float e=7.+float(i)*5.;',
      '  vec2 g=q*e;g.y-=t*(.9+.35*float(i));g.x+=sin(q.y*6.+t*.8+float(i)*2.)*.35-v*q.y*2.;',
      '  vec2 c0=floor(g);float a=h(c0+float(i)*17.);if(a<.80)continue;',
      '  vec2 m=vec2(.3+.4*h(c0+3.1),.35+.3*h(c0+9.7));float l=length((fract(g)-m)*vec2(1.,.72));',
      '  float late=.55+.45*sin(t*(3.+5.*a)+a*40.);s+=(smoothstep(.085,0.,l)+.28*smoothstep(.24,0.,l))*late;}',
      ' float y=q.y/al;return s*exp(-pow(q.x/(an*(1.+1.6*max(y,0.))),2.))*smoothstep(-.02,.06,y)*smoothstep(1.,.35,y);}'
    ],
    polvo: [
      // Haz de luz que baja desde el origen; el polvo solo se ve dentro.
      'float d(vec2 q){float y=-q.y/al;if(y<0.||y>1.)return 0.;float w=an*(.6+2.*y);',
      ' float haz=exp(-pow((q.x-.38*(-q.y))/w,2.));float s=0.;',
      ' for(int i=0;i<3;i++){float e=9.+float(i)*8.;vec2 g=q*e+vec2(t*.10+float(i)*3.+v*.6,t*.07*(1.+float(i)));',
      '  g+=.5*vec2(sin(t*.3+g.y),cos(t*.23+g.x));vec2 c0=floor(g);float a=h(c0+float(i)*31.);if(a<.62)continue;',
      '  vec2 m=vec2(.25+.5*h(c0+1.7),.25+.5*h(c0+6.1));',
      '  s+=smoothstep(.05+.05*a,0.,length(fract(g)-m))*(.35+.65*sin(t*.8+a*50.)*sin(t*.8+a*50.));}',
      ' return haz*(s*.95+.16+.1*b(q*3.+t*.05))*smoothstep(1.,.45,y);}'
    ],
    agua: [
      // Reflejo de agua: ocupa todo el canvas y se apaga hacia los bordes.
      'float red(vec2 p,float m){p+=.35*vec2(sin(p.y*1.3+t*.5+m),cos(p.x*1.1-t*.4+m));vec2 i=floor(p),g=fract(p);float s=9.;',
      ' for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 z=vec2(float(x),float(y));float a=h(i+z+m)*6.28+t*.6;',
      '  vec2 c0=z+.5+.38*vec2(sin(a),cos(a*1.3))-g;s=min(s,dot(c0,c0));}return s;}',
      'float d(vec2 q){float a=red(q*5.,0.),e=red(q*7.3+2.,11.);float s=pow(a,1.7)*.9+pow(e,1.7)*.7+a*e*1.6;',
      ' return clamp(s,0.,1.)*exp(-dot(q/vec2(an,al),q/vec2(an,al)));}'
    ]
  };

  var FIN = 'void main(){vec2 q=(vec2(gl_FragCoord.x,gl_FragCoord.y)-vec2(o.x,1.-o.y)*r)/r.y;' +
    'float a=clamp(d(q)*f,0.,1.);a+=(h(gl_FragCoord.xy+t)-.5)*.012*step(.004,a);gl_FragColor=vec4(c*a,a);}';

  function aRgb(hex) {
    var s = String(hex).replace('#', '');
    if (s.length === 3) s = s.replace(/./g, '$&$&');
    var x = parseInt(s, 16);
    return [(x >> 16 & 255) / 255, (x >> 8 & 255) / 255, (x & 255) / 255];
  }

  function Atmosfera(canvas, op) {
    op = Object.assign({ tipo: 'vapor', origen: [0.5, 0.9], ancho: 0.16, alto: 0.8, color: '#ffffff', fuerza: 0.8, velocidad: 1, escala: 0.6 }, op);
    var nada = { activa: false, pausar: function () {}, seguir: function () {}, quitar: function () {} };
    if (!canvas || !EFECTOS[op.tipo]) return nada;
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return nada;

    var u = {}, vivo = true, visible = true, pausada = false, raf = 0, antes = 0;
    var tiempo = 40, viento = 0, meta = 0, ultimoX = null, escala = op.escala, lentos = 0, cuadros = 0;
    var red = navigator.connection && navigator.connection.saveData;
    var quieto = raiz.matchMedia('(prefers-reduced-motion: reduce)');

    function programa() {
      function sh(tipo, src) {
        var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
        return s;
      }
      var p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, COMUN + '\n' + EFECTOS[op.tipo].join('\n') + '\n' + FIN));
      gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      ['r', 'o', 't', 'an', 'al', 'f', 'v', 'c'].forEach(function (k) { u[k] = gl.getUniformLocation(p, k); });
      gl.uniform2fv(u.o, op.origen); gl.uniform1f(u.an, op.ancho); gl.uniform1f(u.al, op.alto);
      gl.uniform1f(u.f, op.fuerza); gl.uniform3fv(u.c, aRgb(op.color));
    }
    function medir() {
      var w = Math.max(1, Math.round(canvas.clientWidth * escala)), h = Math.max(1, Math.round(canvas.clientHeight * escala));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(u.r, w, h);
    }
    function dibujar() { gl.uniform1f(u.t, tiempo * op.velocidad); gl.uniform1f(u.v, viento); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    function fija() { return quieto.matches || red; }
    function debe() { return vivo && visible && !pausada && !fija() && !document.hidden; }

    function cuadro(ahora) {
      raf = 0;
      if (!debe()) return;
      var dt = antes ? (ahora - antes) / 1000 : 0.016; antes = ahora;
      // Si va lento de forma sostenida, primero baja la resolución y luego se queda quieto.
      if (++cuadros > 20 && dt < 0.5) {
        lentos = dt > 0.034 ? lentos + 1 : Math.max(0, lentos - 1);
        if (lentos > 40) {
          lentos = 0; cuadros = 0;
          if (escala > 0.3) { escala = Math.max(0.3, escala * 0.65); medir(); }
          else { pausada = true; canvas.dataset.estado = 'quieto'; return; }
        }
      }
      tiempo += Math.min(dt, 0.05);
      meta *= 0.96; viento += (meta - viento) * 0.05;
      dibujar(); raf = requestAnimationFrame(cuadro);
    }
    function arrancar() {
      if (debe()) { if (!raf) { antes = 0; raf = requestAnimationFrame(cuadro); } }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (vivo && fija()) dibujar();
    }
    function mover(e) {
      if (ultimoX !== null) meta = Math.max(-1, Math.min(1, meta + (e.clientX - ultimoX) / 260));
      ultimoX = e.clientX;
    }

    try { programa(); } catch (err) { console.warn('Atmósfera:', err.message); return nada; }
    medir(); dibujar();

    var ro = new ResizeObserver(function () { if (vivo) { medir(); dibujar(); } }); ro.observe(canvas);
    var io = new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; arrancar(); }); io.observe(canvas);
    function perdido(e) { e.preventDefault(); visible = false; }
    function devuelto() { visible = true; programa(); medir(); arrancar(); }
    document.addEventListener('visibilitychange', arrancar);
    quieto.addEventListener('change', arrancar);
    raiz.addEventListener('pointermove', mover, { passive: true });
    canvas.addEventListener('webglcontextlost', perdido);
    canvas.addEventListener('webglcontextrestored', devuelto);
    arrancar();

    return {
      activa: true,
      get enMovimiento() { return debe(); },
      pausar: function () { pausada = true; arrancar(); },
      seguir: function () { pausada = false; lentos = 0; cuadros = 0; arrancar(); },
      quitar: function () {
        vivo = false; arrancar(); ro.disconnect(); io.disconnect();
        document.removeEventListener('visibilitychange', arrancar);
        quieto.removeEventListener('change', arrancar);
        raiz.removeEventListener('pointermove', mover);
        canvas.removeEventListener('webglcontextlost', perdido);
        canvas.removeEventListener('webglcontextrestored', devuelto);
      }
    };
  }

  raiz.Atmosfera = Atmosfera;
})(window);

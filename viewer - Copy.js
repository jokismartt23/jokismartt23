'use strict';
// The six local models use the same compact vertex layout. Classic scripts also work
// when the visitor has extracted the ZIP and opened index.html directly.
(() => {
  const models = new Map(), pending = new Map();
  const byteStride = 14;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const rad = Math.PI/180;
  const still = () => document.documentElement.classList.contains('still');

  window.JokiModel = (model,text) => {
    const id = model.id;
    const start = byteStride * model.count;
    const binary = atob(text);
    const bytes = new Uint8Array(binary.length);
    for (let n=0; n<binary.length; ++n) bytes[n]=binary.charCodeAt(n);
    model.vertex = bytes.subarray(0,start);
    model.faces = new Uint16Array(bytes.buffer,start);
    models.set(id,model);
    pending.get(id)?.resolve(model);
    pending.delete(id);
  };

  function load(id) {
    if (models.has(id)) return Promise.resolve(models.get(id));
    if (pending.has(id)) return pending.get(id).promise;
    const entry = {};
    entry.promise = new Promise((yes,no) => { entry.resolve = yes; entry.reject = no; });
    pending.set(id,entry);
    const script = document.createElement('script');
    script.src='assets/space/'+id+'.js';
    script.async=true;
    script.onload=script.onerror=() => {
      script.remove();
      if (!models.has(id)) {
        pending.delete(id);
        entry.reject(new Error('Model tidak tersedia'));
      }
    };
    document.head.appendChild(script);
    return entry.promise;
  }

  function viewMatrix(pitch,yaw) {
    const x = pitch*rad, y = yaw*rad;
    const cx=Math.cos(x), sx=Math.sin(x), cy=Math.cos(y), sy=Math.sin(y);
    return [cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy];
  }

  // Diffuse soft boxes, rim reflection and a darker, polished visor. The mesh
  // carries ambient occlusion sampled on the original 3D surfaces in Blender.
  const vertex = `
    attribute vec3 position, normal;
    attribute vec4 material;
    attribute float gloss;
    uniform mat3 orbit;
    uniform vec2 scale;
    varying mediump vec3 n;
    varying mediump vec4 paint;
    varying mediump float shine;
    void main() {
      vec3 v = orbit * (position / 4096.);
      gl_Position = vec4(v.xy*scale, -v.z*.125, 1.);
      n = orbit * normal;
      paint = material;
      shine = gloss;
    }`;
  const fragment = `
    precision mediump float;
    varying mediump vec3 n;
    varying mediump vec4 paint;
    varying mediump float shine;
    void main() {
      vec3 base = paint.yzw;
      if (shine>.99) {
        gl_FragColor=vec4(base,1.);
        return;
      }
      vec3 N=normalize(n);
      float occ = paint.x;
      float light = max(0.,dot(N,vec3(-.45,.72,.525)));
      float fill = max(0.,dot(N,vec3(.83,.52,.2)));
      float edge=pow(max(0.,1.-abs(N.z)),3.);
      float key=pow(max(0.,dot(N,vec3(-.41,.41,.8147))),42.);
      float strip=pow(max(0.,dot(N,vec3(.81,.18,.558))),22.);
      vec3 ambient=vec3(.698,.77,.887) + vec3(.094,.084,.060)*N.y;
      vec3 c=base * (ambient + light*vec3(.415,.36,.245) + fill*.132);
      c+=vec3(.83,.91,1.) * (.038+.18*edge+shine*(.42*key+.32*strip));
      if(shine>.94) {
        vec2 u=N.xy;
        vec2 h=(u-vec2(-.28,.4))*vec2(2.53,7.45);
        h.y-=u.x*.67;
        float reflection=(1.-smoothstep(.12,1.,dot(h,h)));
        c=base+vec3(.29,.45,.66)*(.04+edge*.82+key*.25+strip*.32)
          +vec3(.38,.46,.56)*reflection*.57;
      }
      c*=mix(vec3(.02,.125,.27),vec3(1.),occ);
      c-=max(vec3(0.),c-.92)*.67;
      gl_FragColor=vec4(c,1.);
    }`;
  function webgl(canvas) {
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true,depth:true,powerPreference:'low-power'});
    if (!gl) return null;
    const pg=gl.createProgram();
    function add(type,code) {
      const sh=gl.createShader(type);
      gl.shaderSource(sh,code);
      gl.compileShader(sh);
      gl.attachShader(pg,sh);
      gl.deleteShader(sh);
    }
    add(gl.VERTEX_SHADER,vertex); add(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg,gl.LINK_STATUS)) throw new Error('Shader unavailable');
    gl.useProgram(pg);
    gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    for (const [name,size,type,normalized,offset] of [
        ['position',3,gl.SHORT,false,0], ['normal',3,gl.BYTE,true,6],
        ['material',4,gl.UNSIGNED_BYTE,true,9], ['gloss',1,gl.UNSIGNED_BYTE,true,13]
    ]) {
      const a=gl.getAttribLocation(pg,name);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a,size,type,normalized,byteStride,offset);
    }
    const orbit=gl.getUniformLocation(pg,'orbit'), scale=gl.getUniformLocation(pg,'scale');
    let last=null;
    return { maxSize:1700, frame:0, draw(model,rotation,s) {
      if (last!==model.id) {
        gl.bufferData(gl.ARRAY_BUFFER,model.vertex,gl.STATIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,model.faces,gl.STATIC_DRAW);
        last=model.id;
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(orbit,false,rotation);
      gl.uniform2f(scale,s,s*canvas.width/canvas.height);
      gl.drawElements(gl.TRIANGLES,model.indices,gl.UNSIGNED_SHORT,0);
    }};
  }

  // Fallback for browsers without GPU acceleration. Rasterize the same indexed
  // triangles with a z-buffer and interpolated vertex lighting at a lower resolution.
  function raster(canvas) {
    const ctx = canvas.getContext('2d');
    let image, depth, points;
    return {maxSize:1760,frame:32,draw(model,m,s) {
      const w=canvas.width, h=canvas.height;
      if(!image || image.width!==w || image.height!==h) {
        image=ctx.createImageData(w,h);
        depth=new Float32Array(w*h);
      }
      if(!points || points.length<6*model.count) points=new Float32Array(6*model.count);
      const pixels=image.data;
      pixels.fill(0); depth.fill(-1e6);
      const f=model.faces, bytes=model.vertex;
      const normals=new Int8Array(bytes.buffer);
      const verts=new Int16Array(bytes.buffer);
      const scale=w*s/8192;
      const [m0,m1,m2,,m4,m5,m6,m7,m8]=m;
      for(let i=0,j=0,p=0;i<model.count;i++,j+=14,p+=6){
        const idx=j>>1, x=verts[idx], y=verts[idx+1], z=verts[idx+2];
        points[p]=w*.5+scale*(m0*x+m6*z);
        points[p+1]=h*.5-scale*(m1*x+m4*y+m7*z);
        points[p+2]=m2*x+m5*y+m8*z;
        const material=bytes[j+13];
        if(material===255){
          for(let b=0;b<3;b++)points[p+3+b]=bytes[j+10+b];
          continue;
        }
        const a=normals[j+6], b=normals[j+7], c=normals[j+8];
        const nx=(m0*a+m6*c)/127, ny=(m1*a+m4*b+m7*c)/127, nz=(m2*a+m5*b+m8*c)/127;
        const occ=.12+.88*bytes[j+9]/255;
        const rim=1-Math.abs(nz);
        const light=Math.max(0,-.45*nx+.72*ny+.525*nz);
        const fill=Math.max(0,.83*nx+.52*ny+.2*nz);
        let spec=Math.max(0,-.41*nx+.41*ny+.8147*nz);
        spec*=spec;spec*=spec;spec*=spec;spec*=spec;spec*=spec;
        let add=9+45*rim*rim*rim+material*.42*spec;
        if(material===246) {
          const u=(nx+.28)*2.53,v=(ny-.4)*7.45-nx*.67;
          add=3+113*rim*rim*rim+25*spec+Math.max(0,1-u*u-v*v)*60;
        }
        const value=.69+.097*ny+.416*light+.134*fill;
        points[p+3]=(bytes[j+10]*value+add*.86)*occ;
        points[p+4]=(bytes[j+11]*(value+.067-.058*light)+add)*(.12+occ*.88);
        points[p+5]=(bytes[j+12]*(value+.183-.154*light)+add*1.15)*(.27+occ*.73);
        for(let k=p+3;k<=p+5;k++)if(points[k]>232)points[k]=232+.31*(points[k]-232);
      }
      const v=points;
      for(let i=0;i<f.length;i+=3) {
        const a=f[i]*6,b=f[i+1]*6,c=f[i+2]*6;
        const ax=v[a], ay=v[a+1], az=v[a+2];
        const bx=v[b], by=v[b+1], cx=v[c], cy=v[c+1];
        const dx=bx-ax, dy=by-ay, ex=cx-ax,ey=cy-ay;
        const area=dx*ey-dy*ex;
        if(area>-.002)continue;
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.max(ax,bx,cx));
        const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.max(ay,by,cy));
        const du=ey/area,dv=-dy/area,dz=v[b+2]-az,ez=v[c+2]-az;
        for(let y=y0;y<=y1;y++) {
          let u=du*(x0-ax)-ex*(y-ay)/area,t=dv*(x0-ax)+dx*(y-ay)/area;
          for(let x=x0,k=y*w+x;x<=x1;x++,k++,u+=du,t+=dv) {
            if(u<0||t<0||u+t>1)continue;
            const z=az+u*dz+t*ez;
            if(z<=depth[k])continue;
            depth[k]=z;
            const j=k*4,q=1-u-t;
            pixels[j]=q*v[a+3]+u*v[b+3]+t*v[c+3];
            pixels[j+1]=q*v[a+4]+u*v[b+4]+t*v[c+4];
            pixels[j+2]=q*v[a+5]+u*v[b+5]+t*v[c+5];
            pixels[j+3]=255;
          }
        }
      }
      ctx.putImageData(image,0,0);
    }};
  }

  window.ModelStage = class {
    constructor(container, full=false) {
      this.container=container;
      this.full=full;
      this.canvas=container.querySelector('canvas');
      this.poster=container.querySelector('img');
      this.spinButton=full ? document.getElementById('spin') : null;
      this.active=false;
      this.manual=false;
      this.shift=0;
      this.sliding=false;
      this.last=0;
      this.raf=0;
      this.tick=this.tick.bind(this);
      this.bind();
      new ResizeObserver(() => this.request()).observe(container);
      document.addEventListener('visibilitychange', () => this.request());
      new MutationObserver(() => {
        if (still()) { this.stop(); this.request(); }
      }).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    }
    bind() {
      const canvas=this.canvas;
      const fingers=new Map();
      let initial=null;
      const pinchDistance=()=>{
        const [a,b]=[...fingers.values()];
        return Math.hypot(a.x-b.x,a.y-b.y);
      };
      canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); this.container.classList.remove('ready'); });
      canvas.addEventListener('webglcontextrestored',()=>{this.engine=null;this.request();});
      canvas.addEventListener('pointerdown',e=>{
        if(e.button!==0 || !this.model) return;
        this.takeOver();
        if(this.full && e.pointerType==='touch'){
          if(fingers.size>=2)return;
          fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
          if(fingers.size===2) {
            this.pinching=true;
            this.stop();
            canvas.setPointerCapture(e.pointerId);
            initial={zoom:this.zoom,span:Math.max(1,pinchDistance())};
            return;
          }
        }
        if(this.drag) return;
        this.stop();
        this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp};
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove',e=>{
        if(fingers.has(e.pointerId)){
          fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
          if(initial) {
            this.zoom=clamp(initial.zoom*pinchDistance()/initial.span,.65,2.15);
            this.request();
            return;
          }
        }
        const d=this.drag;
        if (!d || d.id!==e.pointerId) return;
        const factor=255/Math.min(canvas.clientWidth,canvas.clientHeight*1.25);
        const delta=(e.clientX-d.x)*factor;
        this.yaw+=delta;
        this.pitch=clamp(this.pitch+(e.clientY-d.y)*factor*.65,-32,78);
        this.velocity=clamp(delta/Math.max(7,e.timeStamp-d.time),-.42,.42);
        d.x=e.clientX; d.y=e.clientY; d.time=e.timeStamp;
        this.request();
      });
      const end=e=>{
        if(fingers.delete(e.pointerId) && initial) {
          initial=null;
          this.pinching=false;
          this.request();
        }
        if(this.drag?.id!==e.pointerId)return;
        if(still() || e.timeStamp-this.drag.time>70 || e.type!=='pointerup') this.velocity=0;
        this.drag=null;
        this.request();
      };
      canvas.addEventListener('pointerup',end);
      canvas.addEventListener('pointercancel',end);
      canvas.addEventListener('lostpointercapture',end);
      canvas.addEventListener('keydown',e=>{
        if(!this.model) return;
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','+','=','-'].includes(e.key))return;
        e.preventDefault();
        this.takeOver();
        this.stop();
        if(e.key==='ArrowLeft')this.yaw-=15;
        if(e.key==='ArrowRight')this.yaw+=15;
        if(e.key==='ArrowUp')this.pitch=Math.min(78,this.pitch+10);
        if(e.key==='ArrowDown')this.pitch=Math.max(-32,this.pitch-10);
        if(e.key==='Home')this.home();
        if(this.full && ['+','=','-'].includes(e.key))this.zoomBy(e.key==='-'?-.2:.2);
        this.request();
      });
    }
    async show(id,label) {
      this.id=id;
      this.manual=false;
      this.stop();
      this.model=null;
      this.container.classList.remove('ready','failed');
      this.poster.src='assets/art/mini-'+id+'.webp';
      this.poster.alt=label;
      this.poster.setAttribute("aria-hidden","true");
      this.canvas.setAttribute("aria-label",label);
      this.container.setAttribute('aria-busy','true');
      try {
        const model=await load(id);
        if(id!==this.id)return;
        this.model=model;
        this.home(true);
        if(!still()) {
          this.yaw-=this.full ? 33:22;
          this.returning=true;
        }
        this.request();
      } catch {
        if (id===this.id) this.container.classList.add('failed');
      } finally {
        if(id===this.id) this.container.removeAttribute('aria-busy');
      }
    }
    // Hand over the current scroll angle without jumping on the first drag.
    takeOver() {
      if(this.manual || this.full)return;
      this.yaw+=this.shift;
      this.shift=0;
      this.manual=true;
    }
    approach(degrees) {
      if(this.full || this.manual || this.shift===degrees)return;
      this.shift=degrees;
      if(!this.active || !this.model)return;
      this.sliding=true;
      clearTimeout(this.sharp);
      this.sharp=setTimeout(()=>{ this.sliding=false; this.request(); },120);
      this.request();
    }
    stop() {
      this.drag=null;
      this.returning=false;
      this.velocity=0;
      this.spin(false);
    }
    home(instant=false) {
      if(!this.model)return;
      if(!instant)this.takeOver();
      this.stop();
      const [pitch,yaw]=this.model.home;
      if(instant || still()) {
        this.yaw=yaw;
        this.pitch=pitch;
        this.zoom=1;
      } else {
        this.yaw=yaw+(this.yaw-yaw)-Math.round((this.yaw-yaw)/360)*360;
        this.returning=true;
      }
      this.request();
    }
    spin(on) {
      this.spinning=on;
      this.spinButton?.setAttribute('aria-pressed',String(on));
      if(on) {
        this.velocity=0;
        this.returning=false;
        this.request();
      }
    }
    zoomBy(delta){
      if(!this.model)return;
      this.returning=false;
      this.zoom=clamp(this.zoom+delta,.65,2.15);
      this.request();
    }
    enable(on){
      this.active=on;
      if(!on) {
        this.stop();
        cancelAnimationFrame(this.raf);
        this.raf=0;
      } else this.request();
    }
    request() {
      if(this.model && this.active && !this.raf && !document.hidden) this.raf=requestAnimationFrame(this.tick);
    }
    tick(now) {
      this.raf=0;
      const canvas=this.canvas;
      if(!this.active || !this.model || document.hidden || !canvas.clientWidth) return;
      if(!this.engine) {
        try { this.engine=webgl(canvas) || raster(canvas); }
        catch {
          const fallback=canvas.cloneNode(false);
          canvas.replaceWith(fallback);
          this.canvas=fallback;
          this.bind();
          this.engine=raster(fallback);
          this.request();
          return;
        }
      }
      if(now-this.last<this.engine.frame) { this.request(); return; }
      const delta=Math.min(48,now-this.last);
      this.last=now;
      if(this.returning) {
        const [x,y]=this.model.home, rate=Math.exp(-delta/151);
        this.yaw=y+(this.yaw-y)*rate;
        this.pitch=x+(this.pitch-x)*rate;
        this.zoom=1+(this.zoom-1)*rate;
        if(Math.abs(this.yaw-y)+Math.abs(this.pitch-x)+Math.abs(this.zoom-1)*80>.04)this.request();
        else this.returning=false;
      } else if(this.spinning) {
        this.yaw=(this.yaw+delta*.035)%360;
        this.request();
      } else if(!this.drag && Math.abs(this.velocity)>.004) {
        this.velocity*=Math.exp(-delta/195);
        this.yaw+=this.velocity*delta;
        this.request();
      }
      const w=canvas.clientWidth,h=canvas.clientHeight;
      // Hardware MSAA when available. For software drawing, keep manipulation
      // responsive and supersample one last frame when the model comes to rest.
      const moving=this.drag || this.raf || this.sliding || this.pinching;
      const soft=this.engine.frame>0;
      const budget=soft && moving?750:this.engine.maxSize;
      const sampling=soft && !moving?2.2:Math.min(window.devicePixelRatio||1,2);
      const dpi=Math.min(budget/Math.max(w,h),sampling);
      const width=Math.round(w*dpi),height=Math.round(h*dpi);
      if(canvas.width!==width || canvas.height!==height) {
        canvas.width=width;canvas.height=height;
      }
      // Maintain the same composition on portrait phones and landscape displays.
      const mascot=this.id==='mascot';
      const minSpan=this.model.span*(this.full && w>h ? 1.13 : 1);
      const span=Math.max(minSpan,(mascot?7.71:6.52)*w/h);
      this.engine.draw(this.model,viewMatrix(this.pitch,this.yaw+this.shift),2*this.zoom/span);
      this.container.classList.add('ready');
    }
  };
})();

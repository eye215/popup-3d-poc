// Adapted from 3D 소셜 오락실 / lips.
import * as T from "../../vendor/three.module.min.js";
import { size } from "./surface-2.js";
export function balmShader(field, lips = false) {
  return new T.ShaderMaterial({
    defines: lips ? { LIPS: 1 } : {},
    uniforms: {
      field: { value: field },
      alpha: { value: 1 },
      tint: { value: new T.Color() },
      time: { value: 0 },
      complete: { value: 0 },
      polished: { value: 0 },
      stepSize: { value: 1 / size }
    },
    vertexShader: `
      uniform sampler2D field;
      uniform float stepSize,polished;
      varying vec3 n;
      varying vec2 p;
      float relief(vec2 v) {
        vec3 f=texture2D(field,v).rgb;
        #ifdef LIPS
          return (f.r*.022 + f.g*.054)*(1.-max(f.b,polished));
        #else
          return -.21*f.r+.11*f.g;
        #endif
      }
      void main(){
        p=uv;
        vec2 d=vec2(stepSize,0.);
        float h=relief(uv);
        vec2 grad=vec2(relief(uv+d)-relief(uv-d),relief(uv+d.yx)-relief(uv-d.yx))/(4.*stepSize);
        n=normalMatrix*normalize(normal-vec3(grad,0.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(0.,0.,h),1.);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      uniform float time,polished,alpha;
      uniform sampler2D field;
      varying vec3 n;
      varying vec2 p;
      float softbox(vec2 pos,vec2 centre,vec2 width){
        vec2 a=(pos-centre)/width;
        return exp(-dot(a,a));
      }
      float wedge(float angle, float radius, float a, float b, float inner) {
        float d=abs(mod(angle-(a+b)/2.+3.14159265,6.2831853)-3.14159265);
        float width=(b-a)/2.*pow(smoothstep(inner-.18,1.05,radius),.7);
        return (1.-smoothstep(-.16,.13,d-width))*smoothstep(inner-.1,inner+.12,radius);
      }
      uniform float complete;
      void main(){
        vec2 q=p*2.-1.;
        vec3 f=texture2D(field,p).rgb;
        vec3 N=normalize(n);
        float shift=sin(time*.9)*.045;
        float wet;
        vec3 col;
        #ifdef LIPS
          float seam=(1.-q.x*q.x)*(-.028-.028*cos(q.x*10.))+.035*q.x*q.x;
          float v=q.y-seam;
          float roll=max(polished,f.b);
          float coat=max(complete,max(f.r,roll));
          float fresh=f.g*(1.-roll);
          float u=q.x*(1.-v*.27)+.006*sin(31.*q.x+v*7.);
          float lines=sin(u*176.+2.*sin(u*45.))*.52+sin(317.*u+q.y*4.)*.21+sin(92.*u)*.27;
          float wrinkle=.07*lines*(1.-coat*.74)*(1.-roll*.65);
          N.xy+=vec2(.084*wrinkle,.02*sin(u*101.));
          vec3 base=mix(vec3(.83,.38,.48),vec3(1.,.65,.69),smoothstep(0.,.26,abs(v)));
          base+=.035*wrinkle+.024*cos(u*18.);
          base=mix(base,vec3(.99,.58,.65),.22*roll);
          col=mix(base,tint,(.26*coat+.36*fresh*(1.-complete))*(1.-roll));
          col*=.85+.22*max(0.,dot(N,normalize(vec3(-.4,.65,1.))));
          col*=1.-.18*exp(-abs(v)*52.);
          wet=mix(mix(.08,.78,coat)*(1.-.48*complete),.97,roll);
        #else
          float edge=smoothstep(.84,1.,length(q));
          float grain=sin(46.*q.x+14.*q.y)*sin(61.*q.y);
          N.xy+=vec2(.008,.013)*grain*f.r;
          float radius=length(q), angle=atan(q.x,q.y);
          float fold=angle+2.*radius-.9+.2*sin(3.*angle+1.);
          float yellow=max(wedge(fold,radius,.55,1.75,.30),
            max(wedge(fold,radius,2.55,3.6,.32),wedge(fold,radius,-2.,-1.25,.42)));
          float milk=max(wedge(fold,radius,1.85,2.35,.35),
            max(wedge(fold,radius,-1.15,-.55,.4),wedge(fold,radius,-2.75,-2.25,.42)));
          vec3 marble=mix(mix(tint,vec3(.99,.78,.38),yellow*.95),vec3(.985,.86,.81),milk*.95);
          col=marble*(1.03-.2*edge-.34*f.r+.12*f.g);
          col+=.18*(dot(N,normalize(vec3(-.45,.78,.8)))-.8);
          col+=vec3(.14,.08,.045)*softbox(q,vec2(-.4,.28),vec2(.66,.84));
          wet=.92;
        #endif
        N=normalize(N);
        vec2 a=N.xy;
        float glow=softbox(a,vec2(-.22+shift,.46),vec2(.45,.26));
        float shine=softbox(a,vec2(-.24+shift,.41),vec2(.16,.07))
          +.94*softbox(a,vec2(.39+shift,.24),vec2(.052,.18))
          +.52*softbox(a,vec2(-.1,-.53),vec2(.37,.055));
        #ifdef LIPS
          shine*=.52+.14*sin(q.x*42.+sin(q.y*28.));
          shine+=.94*softbox(a,vec2(-.08+shift,.25),vec2(.29,.049))*(.67+.08*sin(q.x*139.));
          float gloss=softbox(q,vec2(-.12+shift,-.183),vec2(.33,.033))
             +.65*softbox(q,vec2(.23+shift,.216),vec2(.13,.037));
          shine+=gloss*(.39+.29*lines)+.6*pow(gloss,4.);
          shine*=1.-.6*smoothstep(.55,.96,abs(q.x));
        #else
          shine+=.55*softbox(a,vec2(.04+shift,.56),vec2(.074,.033));
          shine+=.39*softbox(q,vec2(-.47+shift,.56),vec2(.26,.056))*(1.-f.r);
        #endif
        col=mix(col,vec3(1.,.993,.969),clamp(.13*glow+wet*(shine+.14*glow+.22*pow(1.-abs(N.z),2.)),0.,1.));
        gl_FragColor=vec4(col,alpha);
      }`
  });
}

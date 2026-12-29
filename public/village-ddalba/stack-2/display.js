import * as T from '../../jjim/vendor/three.module.min.js';
import {createLipMasks,HEIGHT} from './product.js';

// Share the village depth buffer. Only the two product passes use these VAOs.
// Called immediately after the counter, with texture unit 0 and culling off.
export function display(gl,prog,JB){
  const masks=createLipMasks(T,1,48);
  const instances=gl.createBuffer(), ink=gl.createTexture();
  const passes=masks.view.children.map(({material})=>{
    const vertex='in vec3 position,normal; in vec2 uv; in mat4 instanceMatrix; uniform mat4 modelViewMatrix,projectionMatrix; const bool isOrthographic=false;\n'
      +material.vertexShader.replaceAll('attribute','in').replaceAll('varying','out');
    const fragment='out vec4 colorOut;\n'+material.fragmentShader.replaceAll('varying','in')
      .replaceAll('gl_FragColor','colorOut').replaceAll('texture2D','texture');
    return {...prog(vertex,fragment),levels:new Map()};
  });
  const image=masks.view.children[1].material.uniforms.ink.value.image;
  // Flip on the CPU so map texture upload state is untouched.
  const rows=new Uint8Array(image.data.length);
  for(let i=0;i<image.height;i++)rows.set(image.data.subarray(i*image.width,(i+1)*image.width),(image.height-1-i)*image.width);
  let ready=false,previous,count,scale;
  const {x,z}=JB.at(0,.39), y=.39*JB.k;
  const base=new T.Matrix4().makeRotationY(JB.yaw).setPosition(x,y,z);
  function geometry(pass,geo){
    if(pass.levels.has(geo))return pass.levels.get(geo);
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    for(const [name,a] of Object.entries(geo.attributes)){
      const loc=gl.getAttribLocation(pass.p,name);
      if(loc<0)continue;
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,a.array,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,a.itemSize,gl.FLOAT,false,0,0);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,instances);
    const start=gl.getAttribLocation(pass.p,'instanceMatrix');
    for(let i=0;i<4;i++){
      gl.enableVertexAttribArray(start+i);
      gl.vertexAttribPointer(start+i,4,gl.FLOAT,false,64,i*16);
      gl.vertexAttribDivisor(start+i,1);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,geo.index.array,gl.STATIC_DRAW);
    pass.levels.set(geo,vao);
    return vao;
  }
  return (P,V,record)=>{
    if(!ready){
      gl.bindTexture(gl.TEXTURE_2D,ink);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,image.width,image.height,0,gl.RED,gl.UNSIGNED_BYTE,rows);
      gl.generateMipmap(gl.TEXTURE_2D);
      ready=true;
    }
    if(previous!==record){
      previous=record;
      const layers=record?.layers??[[0,0,0,0,0,0]];
      count=layers.length;
      const width=1+2*Math.max(...layers.map(a=>Math.abs(a[0])));
      scale=Math.min(.68,1.65/(HEIGHT*count),1.42/width);
      const world=base.clone().scale(new T.Vector3(scale,scale,scale));
      const matrices=new Float32Array(count*16);
      layers.forEach(([x,y,z,rx,ry,rz],i)=>{
        const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
        m.premultiply(world).toArray(matrices,i*16);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER,instances);
      gl.bufferData(gl.ARRAY_BUFFER,matrices,gl.DYNAMIC_DRAW);
    }
    const distance=Math.max(.1,-(V[2]*x+V[6]*y+V[10]*z+V[14]));
    masks.setProjectedWidth(scale*P[5]*gl.drawingBufferHeight/(2*distance));
    gl.enable(gl.CULL_FACE);
    passes.forEach((pass,i)=>{
      const geo=masks.view.children[i].geometry;
      gl.useProgram(pass.p);
      gl.uniformMatrix4fv(pass.u.modelViewMatrix,false,V);
      gl.uniformMatrix4fv(pass.u.projectionMatrix,false,P);
      if(i){
        gl.bindTexture(gl.TEXTURE_2D,ink);
        gl.uniform1i(pass.u.ink,0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      }
      gl.bindVertexArray(geometry(pass,geo));
      gl.drawElementsInstanced(gl.TRIANGLES,geo.index.count,gl.UNSIGNED_SHORT,0,count);
    });
    gl.bindVertexArray(null);
    gl.disable(gl.BLEND);
  };
}

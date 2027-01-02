/* B-only reviewed model patch. Apply before the game's runtime sleeve and cup fitting.
 * Guard the base model identity; never partially mutate a model on a mismatch. */
(()=>{
  const data=window.GARMENT_FIT_DATA||{},dims={p:12,n:4,c:4,i:6,w:8},loaded={},aliases={};
  const bytes=v=>typeof v==='string'?Uint8Array.from(atob(v),c=>c.charCodeAt(0)):new Uint8Array(v);
  const idhash=b=>{let h=2166136261;const v=new Uint16Array(b.buffer,b.byteOffset,b.byteLength/2);for(const x of v)h=Math.imul(h^x,16777619);return h>>>0};
  function apply(k,m){
    const d=data[k];if(!d||!m||loaded[k])return m;
    try {
      const p=bytes(m.p),i=bytes(m.i);
      if(p.length!==d.v*12||i.length!==d.f*2||idhash(i)!==d.h)throw Error('base topology changed');
      const copy={...m};let w;
      for(const [field,v] of Object.entries(d.fields)){
        const original=field==='w'?(m.w||RIG.w[k]):m[field];
        if(original==null)throw Error('missing '+field);
        const size=dims[field],old=bytes(original),out=new Uint8Array(v[0]*size);
        if(v.length===2){const all=bytes(v[1]);if(all.length!==out.length)throw Error('bad '+field);out.set(all)}
        else{
          const row=bytes(v[1]),val=bytes(v[2]),ix=new Uint16Array(row.buffer,row.byteOffset,row.byteLength/2);
          if(old.length>out.length||val.length!==ix.length*size)throw Error('bad sparse '+field);
          out.set(old);for(let j=0;j<ix.length;j++){if(ix[j]>=v[0])throw Error('row out of range');out.set(val.subarray(j*size,(j+1)*size),ix[j]*size)}
        }
        if(field==='w'){
          if(out.length!==d.nv*8)throw Error('weight count');
          for(let j=0;j<out.length;j+=8)if(out[j+4]+out[j+5]+out[j+6]+out[j+7]!==255)throw Error('weight sum');
          w=out.buffer;
        }else copy[field]=out.buffer;
      }
      if(bytes(copy.p).length!==d.nv*12||bytes(copy.n).length!==d.nv*4||bytes(copy.c).length!==d.nv*4)throw Error('vertex count');
      if(w){if(m.w)copy.w=w;else RIG.w[k]=w}
      if(d.lod)aliases[d.lod[0]]=d.lod[1];
      loaded[k]=true;return copy;
    }catch(e){console.warn('Garment fit skipped',k,e.message);loaded[k]=false;return m}
  }
  window.GARMENT_FIT={apply,loaded,lodAliases:aliases};
  for(const k of Object.keys(data))if(MODELS[k])MODELS[k]=apply(k,MODELS[k]);
})();

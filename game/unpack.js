import * as T from 'three'
import { MeshoptDecoder } from 'meshoptimizer/decoder'
export async function unpack(bytes){
 await MeshoptDecoder.ready
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),size=d.getUint32(0,true),data=bytes.subarray(4+size),pack=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+size)))
 const images=await Promise.all(pack.images.map(async b=>{
 let url=URL.createObjectURL(new Blob([data.subarray(...b)],{type:'image/webp'}))
 try{
 let texture=await new T.TextureLoader().loadAsync(url)
 texture.colorSpace=T.SRGBColorSpace;texture.flipY=false;texture.anisotropy=4
 return texture
 }finally{URL.revokeObjectURL(url)}
 }))
 const mats=pack.materials.map(mt=>{
 let desc=mt.pbrMetallicRoughness,tex=images[desc.baseColorTexture.index],mat=new T.MeshStandardMaterial({name:mt.name,roughness:desc.roughnessFactor,metalness:desc.metallicFactor,map:tex,side:T.DoubleSide,vertexColors:mt.name.endsWith('fibers')})
 if(mt.emissiveFactor){mat.emissiveMap=tex;mat.emissive.fromArray(mt.emissiveFactor)}
 return mat
 })
 const nodes=pack.nodes.map(desc=>{
 let nd=new T.Group();nd.name=desc.name
 if(desc.translation)nd.position.fromArray(desc.translation)
 if(desc.mesh!==undefined)for(let p of pack.meshes[desc.mesh]){
 let vtx=new Uint8Array(p.n*16),a=new Uint16Array(vtx.buffer),idx=p.n>65535?new Uint32Array(p.c):new Uint16Array(p.c)
 MeshoptDecoder.decodeVertexBuffer(vtx,p.n,16,data.subarray(...p.v))
 MeshoptDecoder.decodeIndexBuffer(new Uint8Array(idx.buffer),p.c,idx.BYTES_PER_ELEMENT,data.subarray(...p.i))
 const g=new T.BufferGeometry(),P=new Float32Array(p.n*3),N=new Int8Array(p.n*3),uv=new Uint16Array(p.n*2),col=new Uint8Array(p.n*3)
 for(let i=0;i<p.n;i++){
 for(let j=0;j<3;j++){
 P[i*3+j]=(a[i*8+j]-16384)/16384;N[i*3+j]=vtx[i*16+6+j]-127;col[i*3+j]=vtx[i*16+9+j]
 }
 uv[i*2]=a[i*8+6];uv[i*2+1]=a[i*8+7]
 }
 g.setAttribute('position',new T.BufferAttribute(P,3))
 g.setAttribute('normal',new T.BufferAttribute(N,3,true))
 g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
 if(mats[p.mat].vertexColors)g.setAttribute('color',new T.BufferAttribute(col,3,true))
 g.setIndex(new T.BufferAttribute(idx,1))
 let mesh=new T.Mesh(g,mats[p.mat]);mesh.name=desc.name+' '+mesh.material.name.split(' / ')[1]
 nd.add(mesh)
 }
 return nd
 })
 for(let [i,source] of pack.nodes.entries())for(let c of source.children||[])nodes[i].add(nodes[c])
 const group=new T.Group()
 for(let nd of nodes)if(!nd.parent)group.add(nd)
 return group
}
export const readBytes=element=>{
 let text=element.textContent.trim()
 element.remove()
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
 let raw=atob(text),data=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i)
 return data
}

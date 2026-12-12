import * as T from 'three'

// The waist pose hides the far paw in the original sculpt. The other paw
// supplies the matching small finger pieces for wide and airborne gestures.
export function matchPaw(g,fox,where,bone){
 let a=g.attributes.position,idx=g.index.array,n=a.count
 let parent=Int32Array.from({length:n},(_,i)=>i),keep=new Uint8Array(n).fill(1)
 const root=i=>{while(parent[i]!==i)i=parent[i]=parent[parent[i]];return i}
 for(let i=0;i<idx.length;i+=3){
 let p=root(idx[i])
 parent[root(idx[i+1])]=p;parent[root(idx[i+2])]=p
 }
 let size=new Uint32Array(n)
 for(let j=0;j<n;j++){
 let k=root(j);size[k]++
 if(fox){
 let X=594+a.getX(j)*500,Y=933-a.getY(j)*496.137+a.getZ(j)*62
 if(X<478||X>572||Y<516||Y>604)keep[k]=0
 }
 }
 let orig=fox?where(522,558,87):where(898,347,84)
 let dest=fox?where(694,561,8):where(1021,576,-54)
 let start0=fox?where(494,468,40):where(873,443,132)
 let start1=fox?where(761,483,-20):where(1068,488,-32)
 let a0=orig.clone().sub(start0).normalize();a0.x*=-1
 let a1=dest.clone().sub(start1).normalize()
 let q=new T.Quaternion().setFromUnitVectors(a0,a1)
 let v=new T.Vector3(),p=[],normal=[],uv=[],joints=[],weight=[],inds=[],map=new Map()
 for(let j=0;j<n;j++){
 let k=root(j)
 if(!keep[k]||fox&&size[k]>139)continue
 map.set(j,p.length/3)
 v.fromBufferAttribute(a,j).sub(orig);v.x*=-1
 v.applyQuaternion(q).multiplyScalar(fox?.946:1.017).add(dest)
 p.push(...v.toArray())
 v.fromBufferAttribute(g.attributes.normal,j);v.x*=-1;v.applyQuaternion(q).normalize()
 normal.push(...v.toArray().map(x=>Math.round(x*127)))
 uv.push(g.attributes.uv.array[2*j],g.attributes.uv.array[2*j+1])
 joints.push(bone,0,0,0);weight.push(1,0,0,0)
 }
 for(let i=0;i<idx.length;i+=3)if(map.has(idx[i]))inds.push(map.get(idx[i]),map.get(idx[i+2]),map.get(idx[i+1]))
 if(!inds.length)throw new Error('No paw detail')
 let geom=new T.BufferGeometry()
 geom.setIndex(inds)
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geom.setAttribute('normal',new T.Int8BufferAttribute(normal,3,true))
 geom.setAttribute('uv',new T.Uint16BufferAttribute(uv,2,true))
 geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geom.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
 return geom
}

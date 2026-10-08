import React,{useRef,useState} from 'react';
import {Upload,ImagePlus,X,Check} from 'lucide-react';
import {picture} from './store';
export default function PhotoUploader({editor,field,api,run,busy}){
 const input=useRef(null),[error,setError]=useState(''),[uploading,setUploading]=useState(false);
 const photos=[...new Set([editor.image,...editor.images||[]])].filter(Boolean);
 function setPhotos(next){field('image',next[0]||'');field('images',next.slice(1));}
 async function upload(files){
  setError('');const chosen=Array.from(files||[]);if(!chosen.length)return;
  if(photos.length+chosen.length>8){setError('Keep up to 8 product photos. Remove an existing photo first.');return;}
  if(chosen.some(file=>!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)){setError('Choose JPG, PNG or WebP photos, up to 5 MB each.');return;}
  setUploading(true);
  await run(async()=>{try{const body=new FormData();for(const file of chosen)body.append('images',file);const result=await api('/admin/uploads',{method:'POST',body});setPhotos([...photos,...result.images]);}catch(e){setError(e.message);throw e;}finally{setUploading(false);if(input.current)input.current.value='';}});
 }
 return <section className="photo-uploader"><div className="photo-upload-heading"><h3>Product photos</h3><span>{photos.length} / 8</span></div><input ref={input} className="photo-file-input" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>upload(e.target.files)} aria-label="Choose shoe photos from your device"/><button className="photo-dropzone" type="button" disabled={busy||uploading} onClick={()=>input.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!busy&&!uploading)upload(e.dataTransfer.files);}}><Upload size={26}/><strong>{uploading?'Uploading shoe photos…':'Upload from your device'}</strong><span>Click to select or drag photos here</span><small>JPG, PNG or WebP · 5 MB per photo · Up to 8 photos</small></button>{error&&<p className="delivery-error" role="alert">{error}</p>}{photos.length>0&&<><div className="uploaded-photo-grid">{photos.map((photo,index)=><div key={photo}><img src={picture({image:photo})} alt={'Shoe photo '+(index+1)}/><button type="button" className="remove-photo" aria-label={'Remove shoe photo '+(index+1)} disabled={busy} onClick={()=>setPhotos(photos.filter(p=>p!==photo))}><X size={13}/></button>{index===0?<span className="primary-photo"><Check size={10}/> Main photo</span>:<button type="button" className="make-primary" disabled={busy} onClick={()=>setPhotos([photo,...photos.filter(p=>p!==photo)])}>Set as main</button>}</div>)}</div><small className="photo-help">The main photo appears on the product card. Other photos appear in the gallery. Save the product to apply changes.</small></>}</section>;
}

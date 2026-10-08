import multer from 'multer';
import sharp from 'sharp';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile,unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

export const uploadDirectory=process.env.UPLOAD_DIR?path.resolve(process.env.UPLOAD_DIR):fileURLToPath(new URL('../uploads/',import.meta.url));
export const imageUpload=multer({storage:multer.memoryStorage(),limits:{files:8,fileSize:5*1024*1024,fields:0},fileFilter:(req,file,cb)=>{
 if(!['image/jpeg','image/png','image/webp'].includes(file.mimetype))return cb(Error('Choose JPG, PNG or WebP photos only.'));
 cb(null,true);
}}).array('images',8);

export async function encodePhoto(buffer){
 const source=sharp(buffer,{limitInputPixels:25000000,failOn:'error'});
 const metadata=await source.metadata();
 if(!['jpeg','png','webp'].includes(metadata.format)||metadata.pages>1)throw Error('Upload a still JPG, PNG or WebP image.');
 return source.rotate().resize({width:2000,height:2000,fit:'inside',withoutEnlargement:true}).webp({quality:85}).toBuffer();
}
export async function savePhotos(req,res){
 if(!req.files?.length)return res.status(400).json({message:'Select at least one shoe photo.'});
 const written=[];
 try{
  // Decode all images before saving. MIME labels alone are not trusted.
  const encoded=[];for(const file of req.files)encoded.push(await encodePhoto(file.buffer));
  await mkdir(uploadDirectory,{recursive:true});
  const images=[];
  for(const buffer of encoded){const name=randomUUID()+'.webp';const target=path.join(uploadDirectory,name);await writeFile(target,buffer,{flag:'wx'});written.push(target);images.push('/uploads/'+name);}
  res.status(201).json({images});
 }catch{
  await Promise.allSettled(written.map(target=>unlink(target)));
  res.status(400).json({message:'Unable to upload photos. Use valid JPG, PNG or WebP images up to 5 MB each.'});
 }
}

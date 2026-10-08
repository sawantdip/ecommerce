import {test} from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import path from 'node:path';
import {readFile,unlink} from 'node:fs/promises';
import {encodePhoto,savePhotos,uploadDirectory} from './uploads.js';
import {validImageReference} from './image-reference.js';
test('actual photo encoding converts and downsizes images, rejecting disguised non-images',async()=>{
 const jpeg=await sharp({create:{width:2200,height:10,channels:3,background:'#ffffff'}}).jpeg().toBuffer();
 const encoded=await encodePhoto(jpeg);const metadata=await sharp(encoded).metadata();
 assert.equal(metadata.format,'webp');assert.equal(metadata.width,2000);
 await assert.rejects(()=>encodePhoto(Buffer.from('<script>alert(1)</script>')));
});
test('uploaded photos are saved under generated names and can be decoded',async()=>{
 const buffer=await sharp({create:{width:10,height:10,channels:3,background:'#eeeeee'}}).png().toBuffer();
 const res={status(n){this.code=n;return this;},json(body){this.body=body;return this;}};
 await savePhotos({files:[{buffer}]},res);
 assert.equal(res.code,201);const url=res.body.images[0];assert.equal(validImageReference(url),true);
 const file=path.join(uploadDirectory,path.basename(url));
 try{assert.equal((await sharp(await readFile(file)).metadata()).format,'webp');}finally{await unlink(file);}
});
test('invalid batches fail and local image references cannot escape uploads',async()=>{
 const res={status(n){this.code=n;return this;},json(body){this.body=body;return this;}};
 await savePhotos({files:[{buffer:Buffer.from('not a photo')}]},res);assert.equal(res.code,400);assert.equal(res.body.images,undefined);
 for(const url of ['/uploads/../.env','/uploads/fake.svg','javascript:alert(1)','data:image/svg+xml,test'])assert.equal(validImageReference(url),false);
});

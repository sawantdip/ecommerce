import {validImageReference} from './image-reference.js';
export const shoeCategories=['Sneakers','Running','Casual','Formal','Sandals'];
export const shoeSizes=['UK 4','UK 5','UK 6','UK 7','UK 8','UK 9','UK 10','UK 11','UK 12'];
export function validateSizes(sizes) {
  if(!Array.isArray(sizes)||!sizes.length||sizes.length>shoeSizes.length) throw Error('Add at least one UK shoe size');
  const seen=new Set();
  for(const row of sizes){if(!shoeSizes.includes(row.size)||seen.has(row.size)||!Number.isInteger(row.stock)||row.stock<0)throw Error('Sizes must be unique UK 4–12 with nonnegative whole-number stock');seen.add(row.size);}
  return sizes.map(({size,stock})=>({size,stock}));
}
export function productInput(body, existing={}) {
  const p={...existing,...body};
  if(typeof p.name!=='string'||!p.name.trim()||typeof p.brand!=='string'||!p.brand.trim()||!shoeCategories.includes(p.category)||!Number.isFinite(p.price)||p.price<=0)throw Error('Shoe name, brand, valid category and positive price required');
  const sizes=validateSizes(p.sizes);
  if(p.image && !validImageReference(p.image))throw Error('Use an uploaded photo, HTTPS image URL or Unsplash photo ID');
  if(p.originalPrice!==undefined && (!Number.isFinite(p.originalPrice)||p.originalPrice<0))throw Error('Invalid original price');
  if(p.active!==undefined&&typeof p.active!=='boolean')throw Error('Active status must be a boolean');
  if(p.tag && !['Bestseller','New arrival'].includes(p.tag))throw Error('Invalid product badge');
  const policy={codAvailable:p.codAvailable??true,returnDays:p.returnDays??7,replacementDays:p.replacementDays??7,deliveryMinDays:p.deliveryMinDays??3,deliveryMaxDays:p.deliveryMaxDays??7};
  if(typeof policy.codAvailable!=='boolean')throw Error('COD availability must be a boolean');
  for(const key of ['returnDays','replacementDays','deliveryMinDays','deliveryMaxDays'])if(!Number.isInteger(policy[key])||policy[key]<0||policy[key]>30)throw Error('Policy days must be whole numbers from 0 to 30');
  if(policy.deliveryMinDays<1||policy.deliveryMaxDays<policy.deliveryMinDays)throw Error('Delivery estimate must be a valid range');
  const pins=p.serviceablePincodes||[];
  if(!Array.isArray(pins)||pins.length>500||pins.some(pin=>typeof pin!=='string'||!/^[1-9]\d{5}$/.test(pin)))throw Error('Use valid 6-digit serviceable pincodes');
  const images=p.images||[];
  if(!Array.isArray(images)||images.some(url=>!validImageReference(url))||new Set([p.image,...images].filter(Boolean)).size>8)throw Error('Use up to eight valid product photos');
  const specs=Object.fromEntries(['material','soleMaterial','closure','fit','colorName','seller'].map(key=>[key,String(p[key]||'').slice(0,150)]));
  return {name:p.name.trim(),brand:p.brand.trim(),category:p.category,price:p.price,originalPrice:p.originalPrice||0,sizes,stock:sizes.reduce((s,r)=>s+r.stock,0),description:String(p.description||'').slice(0,2000),image:p.image||'',images,...specs,...policy,serviceablePincodes:pins,tag:p.tag||'',color:p.color||'#ecece8',active:p.active!==false};
}

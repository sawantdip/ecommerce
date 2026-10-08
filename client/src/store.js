import {assetUrl} from './api-origin.js';
export const money=n=>'₹'+Number(n).toLocaleString('en-IN');
export const picture=p=>(p.image?.startsWith('https://')||p.image?.startsWith('/uploads/'))?assetUrl(p.image):`https://images.unsplash.com/${p.image||'photo-1549298916-b41d501d3772'}?auto=format&fit=crop&w=900&q=85`;
export const categories=['Sneakers','Running','Casual','Formal','Sandals'];
export const sizes=['UK 4','UK 5','UK 6','UK 7','UK 8','UK 9','UK 10','UK 11','UK 12'];
export function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}

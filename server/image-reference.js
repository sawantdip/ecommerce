export function validImageReference(value){
 return typeof value==='string'&&(
  /^https:\/\//.test(value)||/^photo-[a-z0-9-]+$/.test(value)||
  /^\/uploads\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.webp$/.test(value)
 );
}

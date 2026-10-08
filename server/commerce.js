export const validPincode=value=>typeof value==='string'&&/^[1-9]\d{5}$/.test(value);
export function deliveryFor(product,pincode){
 if(!validPincode(pincode))throw Error('Enter a valid 6-digit Indian pincode');
 const available=product.active!==false&&(!product.serviceablePincodes?.length||product.serviceablePincodes.includes(pincode));
 return {pincode,available,codAvailable:available&&product.codAvailable!==false,minDays:product.deliveryMinDays??3,maxDays:product.deliveryMaxDays??7,returnDays:product.returnDays??7,replacementDays:product.replacementDays??7};
}
export function policySnapshot(product){return {returnDays:product.returnDays??7,replacementDays:product.replacementDays??7,codAvailable:product.codAvailable!==false};}

export function trackingInput(body){
 if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Invalid tracking details');
 const result={};
 for(const key of ['courier','trackingNumber','url','note']){if(body[key]!==undefined&&typeof body[key]!=='string')throw Error('Tracking fields must be text');result[key]=(body[key]||'').trim().slice(0,key==='note'?1000:500);}
 if(result.trackingNumber&&!result.courier)throw Error('Courier name is required with a tracking number');
 if(result.url){let parsed;try{parsed=new URL(result.url);}catch{throw Error('Enter a valid HTTPS tracking link');}if(parsed.protocol!=='https:'||parsed.username||parsed.password)throw Error('Tracking link must use HTTPS without embedded credentials');result.url=parsed.href;}
 if(body.expectedDelivery){if(typeof body.expectedDelivery!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(body.expectedDelivery))throw Error('Use YYYY-MM-DD for the expected delivery date');const date=new Date(body.expectedDelivery+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==body.expectedDelivery)throw Error('Invalid expected delivery date');result.expectedDelivery=date;}
 else result.expectedDelivery=null;
 return result;
}
export const historyEvent=(status,actor='Admin',note='')=>({status,actor,note:String(note).slice(0,1000),at:new Date()});
export function validatedRefund(refund,order){
 if(refund.payment_id!==order.paymentId||refund.amount!==order.total||refund.currency!=='INR'||!['processed','pending','failed'].includes(refund.status))throw Error('Refund does not match this order payment and amount');
 return {paymentStatus:refund.status==='processed'?'Refunded':'Refund pending',returnStatus:refund.status==='processed'?'Refunded':refund.status==='failed'?'Refund failed':'Refund processing'};
}

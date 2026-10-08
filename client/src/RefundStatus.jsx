import React,{useState} from 'react';
import {RefreshCw,IndianRupee} from 'lucide-react';
import {money} from './store';
export default function RefundStatus({order:o,isAdmin,api,run,refresh,busy}){
 const [reference,setReference]=useState('');
 if(!o.returnRequest||o.returnRequest.type==='Replacement'||!o.returnRequest.status.startsWith('Refund'))return null;
 const canCheck=o.paymentMethod==='Razorpay'&&['Refund processing','Refund review required','Refund failed','Refunded'].includes(o.returnRequest.status);
 return <div className="refund-summary"><strong><IndianRupee size={14}/> Refund · {money(o.total/100)}</strong><p>Status: {o.returnRequest.status}</p>{o.refundId&&<p className="refund-reference">{o.paymentMethod==='COD'?'Bank transfer reference':'Razorpay refund ID'}: {o.refundId}</p>}{isAdmin&&canCheck&&<form onSubmit={e=>{e.preventDefault();run(async()=>{await api('/admin/orders/'+o._id+'/refund-status',{method:'POST',body:JSON.stringify({refundId:reference})});await refresh();});}}>{!o.refundId&&<label className="field">Razorpay refund ID from dashboard<input required pattern="rfnd_[a-zA-Z0-9]+" placeholder="rfnd_…" value={reference} onChange={e=>setReference(e.target.value)}/></label>}<button className="secondary" disabled={busy}><RefreshCw size={13}/> Check refund status with Razorpay</button></form>}</div>;
}

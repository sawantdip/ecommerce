export function canReturn(order, now = Date.now(), type='Return') {
 const key=type==='Replacement'?'replacementDays':'returnDays';
 const days=order.items?.length?Math.min(...order.items.map(i=>i[key]??7)):7;
 const elapsed=now-new Date(order.deliveredAt).getTime();
 return order.status==='Delivered'&&!!order.deliveredAt&&elapsed>=0&&days>0&&elapsed<=days*86400000&&!order.returnRequest;
}
export function serviceTransitions(request){return {Requested:['Approved','Rejected'],Approved:['Pickup scheduled'],'Pickup scheduled':['Received'],Received:request?.type==='Replacement'?['Replacement shipped']:['Refund pending'],'Replacement shipped':['Replaced']};}
export const transitions = {Placed:['Processing','Cancelled'],Processing:['Shipped','Cancelled'],Shipped:['Out for delivery','Delivered'],'Out for delivery':['Delivered']};

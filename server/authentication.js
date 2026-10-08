export function createAuth({configured,getFirebase,users,adminUid=process.env.ADMIN_FIREBASE_UID||''}) {
 const ownerUid=typeof adminUid==='string'?adminUid.trim():'';
 return async(req,res,next)=>{
  if(!configured)return res.status(503).json({message:'Connect MongoDB to use orders and the admin dashboard.'});
  let firebase;
  try{firebase=getFirebase();}catch{return res.status(503).json({message:'Firebase Admin credentials are not configured correctly.'});}
  if(!firebase)return res.status(503).json({message:'Configure Firebase Admin credentials first.'});
  let decoded;
  try{const token=req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];if(!token)throw Error();decoded=await firebase.verifyIdToken(token,true);}catch{return res.status(401).json({message:'Please sign in again.'});}
  if(!decoded.email)return res.status(401).json({message:'A Firebase email account is required.'});
  const role=!!ownerUid && decoded.uid===ownerUid && decoded.email_verified===true && decoded.admin===true?'admin':'customer';
  try{
   const email=decoded.email.toLowerCase();
   const existing=await users.findOne({email});
   if(existing?.firebaseUid && existing.firebaseUid!==decoded.uid)return res.status(409).json({message:'Account identity mismatch. Contact the store.'});
   if(existing&&!existing.firebaseUid&&!decoded.email_verified)return res.status(403).json({message:'Verify your Firebase email before linking your previous store account.'});
   req.user=await users.findOneAndUpdate({email},{$set:{firebaseUid:decoded.uid,name:decoded.name||email.split('@')[0],role}},{upsert:true,new:true});
   next();
  }catch(error){next(error);}
 };
}
export const requireAdmin=(req,res,next)=>req.user?.role==='admin'?next():res.status(403).json({message:'Admin access required.'});

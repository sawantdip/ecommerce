import dotenv from 'dotenv';
import {fileURLToPath} from 'node:url';
import Razorpay from 'razorpay';
dotenv.config({path:fileURLToPath(new URL('../.env',import.meta.url))});
const id=process.env.RAZORPAY_KEY_ID?.trim(),secret=process.env.RAZORPAY_KEY_SECRET?.trim();
if(!id||!secret){console.error('Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env first.');process.exitCode=1;}
else if(!/^rzp_(test|live)_[A-Za-z0-9]+$/.test(id)){console.error('Key ID format is invalid. Copy the Razorpay API Key ID from the dashboard.');process.exitCode=1;}
else{
 console.log('Mode: '+(id.startsWith('rzp_test_')?'Test':'Live'));
 try{
  const gateway=new Razorpay({key_id:id,key_secret:secret});
  await gateway.orders.all({count:1});
  console.log('Razorpay API credentials: accepted. No order or charge was created.');
  console.log('Webhook secret: '+(process.env.RAZORPAY_WEBHOOK_SECRET?'configured':'missing'));
 }catch(error){console.error('Razorpay API check failed (HTTP '+(error.statusCode||'unavailable')+'). Check the key pair and network connection.');process.exitCode=1;}
}

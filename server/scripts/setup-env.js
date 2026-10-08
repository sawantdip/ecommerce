import fs from 'node:fs';
if (!fs.existsSync('.env')) {
  const template = fs.readFileSync('.env.example','utf8')
    .replace('MONGODB_URI=mongodb://127.0.0.1:27017/everyday','MONGODB_URI=');
  fs.writeFileSync('.env',template,{flag:'wx'});
  console.log('Created private server/.env. Add MongoDB, Firebase Admin and Razorpay credentials locally.');
} else console.log('Existing .env preserved.');

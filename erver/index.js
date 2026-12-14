import express from 'express';
import {MongoClient} from 'mongodb';
import {fileURLToPath} from 'node:url';
import {makeApi} from './api.js';
import {mongoRepository} from './mongo.js';
const uri=process.env.MONGODB_URI??'mongodb://127.0.0.1:27017';
const mongo=new MongoClient(uri,{serverSelectionTimeoutMS:5000});
try {
 await mongo.connect();
 const repository=await mongoRepository(mongo.db(process.env.MONGODB_DB??'mandi_margin').collection('trips'));
 const app=express(); app.disable('x-powered-by');
 app.use('/api',makeApi(repository));
 app.use(express.static(fileURLToPath(new URL('../dist/',import.meta.url))));
 const port=Number(process.env.PORT??3000);
 const server=app.listen(port,process.env.HOST??'127.0.0.1',()=>console.log('Mandi Margin is ready on port '+port));
 for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>server.close(()=>mongo.close()));
} catch(err){console.error('Unable to start Mandi Margin:',err.message); await mongo.close();process.exitCode=1;}

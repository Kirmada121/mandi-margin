import express from 'express';
import { randomUUID } from 'node:crypto';
import { addBooking, compare, DomainError, newTrip, removeBooking } from '../shared/domain.js';
export function makeApi(repository){
 const api=express.Router(); api.use(express.json({limit:'12kb'}));
 api.get('/trips',async(req,res)=>res.json(await repository.list()));
 api.post('/compare',async(req,res)=>res.json(compare(req.body??{},await repository.list())));
 api.post('/trips',async(req,res)=>res.status(201).json(await repository.insert(newTrip(req.body??{},randomUUID()))));
 api.post('/trips/:id/bookings',async(req,res)=>res.status(201).json(await repository.change(req.params.id,t=>addBooking(t,req.body??{}))));
 api.delete('/trips/:id/bookings/:farmer',async(req,res)=>res.json(await repository.change(req.params.id,t=>removeBooking(t,req.params))));
 api.use((req,res)=>res.status(404).json({error:'API route not found.'}));
 api.use((err,req,res,next)=>{
  if(err instanceof DomainError)return res.status(err.status).json({error:err.message});
  if(err.status===400||err.status===413)return res.status(err.status).json({error:'Invalid or oversized JSON request.'});
  console.error(err); res.status(500).json({error:'The server could not finish that request.'});
 });
 return api;
}

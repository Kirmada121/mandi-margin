import {DomainError,seedTrip} from '../shared/domain.js';
export async function mongoRepository(collection){
 await collection.createIndex({id:1},{unique:true});
 await collection.updateOne({id:seedTrip.id},{$setOnInsert:seedTrip},{upsert:true});
 const projection={_id:0};
 return {
  list:()=>collection.find({},{projection}).sort({createdAt:1,id:1}).limit(100).toArray(),
  async insert(trip){await collection.insertOne({...trip,createdAt:new Date()});return trip;},
  async change(id,edit){
   for(let attempt=0;attempt<8;attempt++){
    const current=await collection.findOne({id},{projection});
    if(!current)throw new DomainError('Truck not found.',404);
    const next=edit(current);
    const result=await collection.updateOne({id,rev:current.rev},{$set:{bookings:next.bookings,rev:next.rev}});
    if(result.modifiedCount===1)return next;
   }
   throw new DomainError('This truck just changed. Refresh and try again.',409);
  }
 };
}

export const crops={tomato:{label:'Tomato',emoji:'🍅'},potato:{label:'Potato',emoji:'🥔'},onion:{label:'Onion',emoji:'🧅'}};
export const markets=[
 {id:'dehradun',name:'Dehradun Mandi',area:'Niranjanpur',km:12,truck:150,prices:{tomato:27,potato:23,onion:34}},
 {id:'rishikesh',name:'Rishikesh Mandi',area:'Rishikesh',km:47,truck:650,prices:{tomato:30,potato:24,onion:40}},
 {id:'vikasnagar',name:'Vikasnagar Mandi',area:'Vikasnagar',km:38,truck:450,prices:{tomato:28,potato:21,onion:37}}
];
export const farmers={hari:'Hari',meera:'Meera'};
export const seedTrip={id:'rishikesh-demo',market:'rishikesh',capacity:300,truck:650,bookings:[{farmer:'hari',kg:100}],rev:0};
export const used=trip=>trip.bookings.reduce((sum,b)=>sum+b.kg,0);
export const money=(rupees)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2,minimumFractionDigits:0}).format(rupees);
export class DomainError extends Error { constructor(message,status=400){super(message);this.status=status;} }
export function integer(x,min,max,label){
 if(!Number.isSafeInteger(x)||x<min||x>max) throw new DomainError(label+' must be a whole number from '+min+' to '+max+'.'); return x;
}
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
export function addBooking(trip,{farmer,kg}){
 if(!own(farmers,farmer)) throw new DomainError('Choose a demo farmer.');
 integer(kg,1,2000,'Load');
 if(trip.bookings.some(b=>b.farmer===farmer)) throw new DomainError(farmers[farmer]+' already has a booking on this truck.',409);
 if(used(trip)+kg>trip.capacity) throw new DomainError('Only '+(trip.capacity-used(trip))+' kg remains on this truck.',409);
 return {...trip,rev:trip.rev+1,bookings:[...trip.bookings,{farmer,kg}]};
}
export function newTrip({market,capacity,truck},id){
 if(!markets.some(m=>m.id===market)) throw new DomainError('Choose a mandi.');
 integer(capacity,1,2000,'Truck capacity'); integer(truck,1,10000,'Truck cost');
 return {id,market,capacity,truck,bookings:[],rev:0};
}
export function removeBooking(trip,{farmer}){
 if(!own(farmers,farmer)) throw new DomainError('Choose a demo farmer.');
 if(!trip.bookings.some(b=>b.farmer===farmer)) throw new DomainError('No booking to remove.',404);
 return {...trip,rev:trip.rev+1,bookings:trip.bookings.filter(b=>b.farmer!==farmer)};
}
const round=x=>Math.round(x*100)/100;
export function share(total,kg,allKg){return round(total*kg/allKg);}
export function compare({crop,kg,fee,farmer,mode},trips){
 if(!own(crops,crop)) throw new DomainError('Choose a crop.');
 integer(kg,1,2000,'Harvest weight');
 if(!Number.isFinite(fee)||fee<0||fee>20) throw new DomainError('Market fee must be between 0 and 20%.');
 if(!own(farmers,farmer)) throw new DomainError('Choose a demo farmer.');
 if(!['solo','share'].includes(mode)) throw new DomainError('Choose a transport option.');
 return markets.map(m=>{
  const offers=mode==='share'?trips.filter(t=>t.market===m.id).flatMap(t=>{
   const others=t.bookings.filter(b=>b.farmer!==farmer).reduce((sum,b)=>sum+b.kg,0);
   const ownBooking=t.bookings.find(b=>b.farmer===farmer);
   if(!others||others+kg>t.capacity||(ownBooking&&ownBooking.kg!==kg))return [];
   return [{cost:share(t.truck,kg,others+kg),tripId:t.id,booked:!!ownBooking}];
  }).sort((a,b)=>a.cost-b.cost):[];
  const offer=offers[0]?.cost<m.truck?offers[0]:null;
  const gross=m.prices[crop]*kg, fees=round(gross*fee/100), transport=offer?.cost??m.truck;
  return {...m,price:m.prices[crop],gross,fees,transport,net:round(gross-fees-transport),offer};
 }).sort((a,b)=>b.net-a.net||a.km-b.km);
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { addBooking, compare, newTrip, removeBooking, seedTrip, share } from '../shared/domain.js';
const form={crop:'tomato',kg:100,fee:0,farmer:'hari',mode:'solo'};
test('highest quoted price does not win solo; two equal bookings flip winner',()=>{
 const solo=compare(form,[seedTrip]);
 assert.equal(solo[0].id,'dehradun');
 assert.equal(solo[0].net,2550);
 assert.equal(solo.find(x=>x.id==='rishikesh').net,2350);
 const trip=addBooking(seedTrip,{farmer:'meera',kg:100});
 const best=compare({...form,mode:'share'},[trip])[0];
 assert.equal(best.id,'rishikesh'); assert.equal(best.transport,325); assert.equal(best.net,2675);
 assert.equal(best.offer.booked,true);
 assert.equal(compare({...form,mode:'share',kg:101},[trip])[0].id,'dehradun');
 const restored=removeBooking(trip,{farmer:'meera'});
 assert.equal(compare({...form,mode:'share'},[restored])[0].id,'dehradun');
});
test('shared quotes can be estimated for a farmer not yet booked',()=>{
 const result=compare({...form,farmer:'meera',mode:'share'},[seedTrip])[0];
 assert.equal(result.net,2675);
 assert.equal(result.offer.booked,false);
});
test('fees and unequal weights',()=>{
 assert.equal(compare({...form,fee:2},[])[0].net,2496);
 assert.equal(share(650,50,200),162.5);
});
test('enforces capacity, integer weight and no duplicate booking',()=>{
 assert.throws(()=>addBooking(seedTrip,{farmer:'meera',kg:201}),/200 kg remains/);
 assert.throws(()=>addBooking(seedTrip,{farmer:'meera',kg:12.2}),/whole number/);
 assert.throws(()=>addBooking(seedTrip,{farmer:'hari',kg:90}),/already/);
 assert.throws(()=>newTrip({market:'invalid',capacity:300,truck:650},'a'),/Choose a mandi/);
 assert.throws(()=>compare({...form,crop:'toString'},[]),/Choose a crop/);
});

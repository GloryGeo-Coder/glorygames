import test from "node:test";
import assert from "node:assert/strict";
import { rehearsal } from "./trial.mjs";
const a="fixture-a",b="fixture-b",paddle="brick-blaster/aurora-paddle",trail="word-dash/comet-trail";
function setup(t){
  const w=rehearsal();t.after(()=>w.close());w.addFixture(a);w.addFixture(b);
  const paid={...w.order(a,"sample"),domain:"test",merchant:"wga-fixture",payment:"pay-1",status:"success"};
  return {w,paid,refund:{...paid,status:"refund.processed"}};
}
test("no implicit guest balance or browser-defined prices",t=>{
  const {w}=setup(t);assert.throws(()=>w.order("guest","sample"));assert.throws(()=>w.order(a,"free"));
  assert.throws(()=>w.buy(a,"custom","one"));assert.equal(w.state(a).balance,0);
});
test("one paid pack credits its original account exactly once",t=>{
  const {w,paid}=setup(t);w.settle({...paid,units:99999});w.settle(paid);
  assert.equal(w.state(a).balance,100);assert.equal(w.state(b).balance,0);
  assert.throws(()=>w.settle({...paid,...w.order(b,"sample")}));
  assert.equal(w.state(b).balance,0);
});
test("wrong owner, merchant, currency, mode, amount or status never credits",t=>{
  const {w,paid}=setup(t);
  for(const change of [{owner:b},{merchant:"other"},{currency:"USD"},{domain:"live"},{cents:999},{status:"pending"},{payment:""}])
    assert.throws(()=>w.settle({...paid,...change}));
  assert.equal(w.state(a).history.length,0);
});
test("one account spends across games and keeps permanent items without duplicate charges",t=>{
  const {w,paid}=setup(t);w.settle(paid);w.buy(a,paddle,"one");w.buy(a,paddle,"one");
  assert.throws(()=>w.buy(a,paddle,"two"));assert.throws(()=>w.buy(a,trail,"one"));
  assert.throws(()=>w.buy(a,trail,"three"));assert.equal(w.state(a).balance,60);
  w.settle({...paid,...w.order(a,"sample"),payment:"pay-2"});w.buy(a,trail,"three");
  assert.equal(w.state(a).balance,90);assert.deepEqual(w.state(a).owned,[paddle,trail]);
  assert.deepEqual(w.state(b).owned,[]);
});
test("full refunds reverse once and later payment notices cannot restore credits",t=>{
  const {w,paid,refund}=setup(t);assert.throws(()=>w.reverse(refund));w.settle(paid);
  assert.throws(()=>w.reverse({...refund,status:"refund.pending"}));assert.throws(()=>w.reverse({...refund,cents:500}));
  w.reverse(refund);w.reverse(refund);w.settle(paid);
  assert.equal(w.state(a).balance,0);assert.equal(w.state(a).history.length,2);
});
test("spent refund creates a review hold without debiting money or another account",t=>{
  const {w,paid,refund}=setup(t);w.settle(paid);w.buy(a,paddle,"one");w.reverse(refund);
  assert.equal(w.state(a).held,true);assert.equal(w.state(a).spendable,0);
  assert.throws(()=>w.order(a,"sample"));assert.throws(()=>w.buy(a,trail,"two"));
  assert.equal(w.state(b).held,false);
});

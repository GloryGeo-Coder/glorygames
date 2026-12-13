// Offline accounting model only. No HTTP handlers, real identities, merchant keys or live orders.
// The server would derive the account from a signed-in session and verify payment independently.
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

const packs = new Map([["sample", { cents: 1000, units: 100 }]]);
const items = new Map([["brick-blaster/aurora-paddle", 40], ["word-dash/comet-trail", 70]]);
const check = (condition, reason) => { if (!condition) throw Error(reason); };
export function rehearsal() {
  const db = new DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE accounts(id TEXT PRIMARY KEY, held INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE TABLE orders(ref TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts,
      cents INTEGER NOT NULL CHECK(cents>0), units INTEGER NOT NULL CHECK(units>0),
      payment TEXT UNIQUE, reversed INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE TABLE entries(id INTEGER PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts,
      kind TEXT NOT NULL, ref TEXT NOT NULL, item TEXT, delta INTEGER NOT NULL,
      UNIQUE(owner,kind,ref), UNIQUE(owner,item)) STRICT;
  `);
  const one=(sql,...args)=>db.prepare(sql).get(...args);
  const run=(sql,...args)=>db.prepare(sql).run(...args);
  const atomic=fn=>{
    db.exec("BEGIN IMMEDIATE");
    try { const result=fn(); db.exec("COMMIT"); return result; }
    catch(error){ db.exec("ROLLBACK"); throw error; }
  };
  function account(owner){
    const row=one("SELECT * FROM accounts WHERE id=?",owner);
    check(row,"Eligible signed-in account required");
    return row;
  }
  function state(owner){
    const held=!!account(owner).held;
    const history=db.prepare("SELECT kind,ref,item,delta FROM entries WHERE owner=? ORDER BY id").all(owner);
    const balance=history.reduce((n,e)=>n+e.delta,0);
    return {balance,held,spendable:held?0:Math.max(0,balance),
      owned:history.filter(e=>e.item).map(e=>e.item),history};
  }
  function receipt(r){
    check(r.domain==="test" && r.merchant==="wga-fixture" && r.currency==="ZAR","Wrong merchant, mode or currency");
    const order=one("SELECT * FROM orders WHERE ref=?",r.ref);
    check(order && order.owner===r.owner && order.cents===r.cents && typeof r.payment==="string" && r.payment.trim(),"Receipt mismatch");
    return order;
  }
  return {
    // Only synthetic participants exist. There is no public account creation or age check here.
    addFixture(owner){
      check(/^fixture-[ab]$/.test(owner),"Synthetic accounts only");
      run("INSERT INTO accounts(id) VALUES(?)",owner);
    },
    order(owner,pack){
      check(!account(owner).held,"Account on hold");
      const price=packs.get(pack); check(price,"Unknown pack");
      const ref=randomUUID();
      run("INSERT INTO orders(ref,owner,cents,units) VALUES(?,?,?,?)",ref,owner,price.cents,price.units);
      return {ref,owner,...price,currency:"ZAR"};
    },
    settle(r){return atomic(()=>{
      check(r.status==="success","Unsettled payment");
      const order=receipt(r);
      if(order.payment){check(order.payment===r.payment,"Payment mismatch");return state(order.owner)}
      run("UPDATE orders SET payment=? WHERE ref=?",r.payment,r.ref);
      run("INSERT INTO entries(owner,kind,ref,delta) VALUES(?,'top-up',?,?)",order.owner,r.ref,order.units);
      return state(order.owner);
    })},
    buy(owner,item,request){return atomic(()=>{
      check(typeof request==="string" && request.trim(),"Purchase reference required");
      const cost=items.get(item);check(cost,"Unknown upgrade");
      const before=state(owner);
      const previous=one("SELECT item FROM entries WHERE owner=? AND kind='purchase' AND ref=?",owner,request);
      if(previous){check(previous.item===item,"Conflicting retry");return before}
      check(!before.held,"Account on hold");
      check(!before.owned.includes(item),"Already owned");
      check(before.spendable>=cost,"Insufficient ArenaXp");
      // A single committed row both charges the account and grants the permanent item.
      run("INSERT INTO entries(owner,kind,ref,item,delta) VALUES(?,'purchase',?,?,?)",owner,request,item,-cost);
      return state(owner);
    })},
    reverse(r){return atomic(()=>{
      check(r.status==="refund.processed","Only completed full refunds in this model");
      const order=receipt(r);check(order.payment===r.payment,"No matching payment");
      if(order.reversed)return state(order.owner);
      run("UPDATE orders SET reversed=1 WHERE ref=?",r.ref);
      run("INSERT INTO entries(owner,kind,ref,delta) VALUES(?,'refund',?,?)",order.owner,r.ref,-order.units);
      // Keep the audit trail. A shortfall needs human review, never an automatic charge.
      if(state(order.owner).balance<0)run("UPDATE accounts SET held=1 WHERE id=?",order.owner);
      return state(order.owner);
    })},
    state,close(){db.close()}
  };
}

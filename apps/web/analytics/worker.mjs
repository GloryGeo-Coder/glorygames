import { DurableObject } from 'cloudflare:workers';
import { init, add, read, prune } from './totals.mjs';

const day = () => new Date().toISOString().slice(0,10);
export class GameTotals extends DurableObject {
  constructor(ctx, env) {
    super(ctx,env);
    this.sql = ctx.storage.sql;
    init(this.sql);
  }
  async count(kind,game,seconds) {
    if (await this.ctx.storage.getAlarm() === null) await this.schedule();
    add(this.sql,day(),kind,game,seconds);
  }
  report(days) { return read(this.sql,day(),days); }
  async schedule() {
    await this.ctx.storage.setAlarm(Date.parse(day()+'T00:00:00Z')+86400000);
  }
  async alarm() {
    prune(this.sql,day());
    if ([...this.sql.exec('SELECT 1 FROM daily LIMIT 1')].length) await this.schedule();
  }
}

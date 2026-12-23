export function init(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS daily(day TEXT, game TEXT, visits INTEGER DEFAULT 0, launches INTEGER DEFAULT 0, starts INTEGER DEFAULT 0, seconds INTEGER DEFAULT 0, PRIMARY KEY(day,game))');
}
export function add(sql, day, kind, game, seconds) {
  sql.exec('INSERT INTO daily VALUES(?,?,?,?,?,?) ON CONFLICT(day,game) DO UPDATE SET visits=visits+excluded.visits, launches=launches+excluded.launches, starts=starts+excluded.starts, seconds=seconds+excluded.seconds',
    day,game,Number(kind==='visit'),Number(kind==='launch'),Number(kind==='start'),kind==='time'?seconds:0);
}
export function prune(sql, day) {
  sql.exec("DELETE FROM daily WHERE day < date(?, '-29 days')",day);
}
export function read(sql, day, days) {
  prune(sql,day);
  return [...sql.exec("SELECT game,SUM(visits) visits,SUM(launches) launches,SUM(starts) starts,SUM(seconds) seconds FROM daily WHERE day >= date(?, ?) GROUP BY game ORDER BY starts DESC,seconds DESC,game",day,'-'+(days-1)+' days')];
}

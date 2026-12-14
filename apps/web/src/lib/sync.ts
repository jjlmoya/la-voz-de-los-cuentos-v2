import { parseBackup } from './backup.ts';

const union = (a: string[] = [], b: string[] = []) => [...new Set([...a,...b])];
type Row = {id:string;storyId:string;state?:string;status?:string};
function mergeRows(left:Row[], right:Row[]) {
  const rows = new Map<string,Row>();
  for (const row of [...left,...right]) {
    const id = row.id ?? row.storyId;
    const previous = rows.get(id);
    if (!previous || row.state === 'delivered' || row.status === 'completed') rows.set(id,row);
  }
  return [...rows.values()];
}

// The device keeps its current page. Both route histories survive a concurrent edit.
export function mergeSnapshots(local: string, remote: string) {
  const left = parseBackup(local);
  const right = parseBackup(remote);
  const data = {...right,...left};
  for (const [key,value] of Object.entries(left)) {
    if (!Object.hasOwn(right,key) || right[key] === value) continue;
    if (key === 'cuentos:juegos:idioma') continue;
    const a = JSON.parse(value), b = JSON.parse(right[key]);
    if (key.startsWith('cuentos:libro:')) {
      const routes = union([...(a.routesSeen ?? []),a.route], [...(b.routesSeen ?? []),b.route]).filter(Boolean);
      data[key] = JSON.stringify({...a, memories:{...b.memories,...a.memories}, routesSeen:routes,
        finished:!!(a.finished || b.finished), readThrough:!!(a.readThrough || b.readThrough),
        saved:!!(a.saved || b.saved), givenItems:union(a.givenItems,b.givenItems)});
    } else if (['cuentos:inventario:v1','cuentos:historias-iniciadas:v1','cuentos:misiones:v2'].includes(key)) {
      data[key] = JSON.stringify(mergeRows(a,b));
    } else if (/^cuentos:(album|secretos|preguntas):/.test(key)) {
      data[key] = JSON.stringify(union(a,b));
    } else if (key === 'cuentos:universo:v1') {
      data[key] = JSON.stringify(Object.fromEntries(['worlds','places','laws','games'].map(group => [group,union(a[group],b[group])])));
    } else if (key.endsWith(':completed')) data[key] = String(Math.max(a,b));
  }
  return JSON.stringify({app:'cuentos',version:1,data});
}

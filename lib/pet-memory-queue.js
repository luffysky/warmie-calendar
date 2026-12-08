export function sortOps(rows){return [...rows].sort((a,b)=>a.time-b.time||a.opId.localeCompare(b.opId))}
export function projectMemory(items,ops){const map=new Map(items.map(x=>[x.id,x]));for(const op of sortOps(ops)){const p=op.payload;if(op.method==='POST')map.set(p.id,p);else if(op.method==='DELETE'){if(p.reset)map.clear();else map.delete(p.id)}else if(op.method==='PATCH'&&map.has(p.id))map.set(p.id,{...map.get(p.id),action:p.action})}return [...map.values()].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))}

// Group only consecutive appends with the same epoch and reset dependency.
export function appendBatch(ops,start){const first=ops[start];if(!first||first.method!=='POST')return [];const out=[];for(let i=start;i<ops.length&&out.length<30;i++){const x=ops[i];if(x.method!=='POST'||x.epoch!==first.epoch||(x.afterReset||null)!==(first.afterReset||null))break;out.push(x)}return out}

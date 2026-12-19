import { lstatSync, readFileSync } from 'node:fs';

const helpers = function helpers() {
  const norm=(value)=>typeof value==='string'?value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase():'';
  const is=(actual,expected)=>typeof expected==='string'?norm(actual)===norm(expected):actual===expected;
  const record=(value)=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  const rows=(items,expectedIds)=>{
    if(!Array.isArray(items))throw new Error('Rows missing');
    const map=new Map();
    for(const row of items){
      const id=norm(row?.id);
      if(!id||map.has(id))throw new Error('Duplicate or missing ID');
      map.set(id,row);
    }
    if(expectedIds&& (map.size!==expectedIds.length||!expectedIds.every((id)=>map.has(norm(id)))))throw new Error('Unsupported or missing row ID');
    return map;
  };
  const match=(row,fields)=>!!row&&Object.entries(fields).every(([key,value])=>
    Array.isArray(value)?value.some((allowed)=>is(row[key],allowed)):is(row[key],value));
  const rowMatches=(items,expected,exact=true)=>{
    const map=rows(items,exact?Object.keys(expected):undefined);
    return Object.entries(expected).every(([id,fields])=>match(map.get(norm(id)),fields));
  };
  const strings=(list)=>Array.isArray(list)?list.map(norm):[];
  return {norm,is,record,rows,match,rowMatches,strings};
};
const check = function navigation(answer,h,p) {
  const expectedPanels=Object.keys(p.panels);
  const panels=h.rows(answer.panels,expectedPanels);
  const grid=p.grid;
  return expectedPanels.every((key)=>{
    const enabled=p.panels[key],row=panels.get(key);
    if(!['fern','moss'].includes(h.norm(row?.entry)))return false;
    const moves=h.rows(row.navigation,enabled);
    return enabled.every((id)=>{
      const currentRow=grid.findIndex((column)=>column.includes(id)),x=grid[currentRow].indexOf(id);
      const circle=(delta)=>[1,2,3].map((step)=>grid[currentRow][(x+delta*step+6)%3]).find((candidate)=>enabled.includes(candidate))??id;
      const vertical=(delta)=>{
        const next=grid[currentRow+delta];
        if(!next)return id;
        const candidate=next.map((place,col)=>({place,col})).filter(({place})=>enabled.includes(place))
          .sort((a,b)=>Math.abs(a.col-x)-Math.abs(b.col-x)||a.col-b.col)[0];
        return candidate?.place??id;
      };
      return h.match(moves.get(id),{left:circle(-1),right:circle(1),up:vertical(-1),down:vertical(1)});
    });
  });
};
const parameters = {"grid":[["fern","clay","moss"],["sun","dew","ash"]],"panels":{"open":["fern","clay","moss","sun","dew","ash"],"clay-locked":["fern","moss","sun","dew","ash"],"dew-and-sun-locked":["fern","clay","moss","ash"]}};
const paths = [];
function readData(file) {
  const stat=lstatSync(file);
  if(!stat.isFile()||stat.size>200000)throw new Error('Invalid data file');
  return JSON.parse(readFileSync(file,'utf8'));
}
try {
  if(!lstatSync('project').isDirectory())throw new Error('Invalid project directory');
  const input=readData("project/answer.json");
  const passed=check(input,helpers(),parameters,paths.map(readData))===true;
  console.log(JSON.stringify({passed}));
} catch {
  console.log(JSON.stringify({passed:false}));
}

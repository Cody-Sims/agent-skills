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
const check = function reading(answer,h,p) {
  const rows=h.rows(answer.profiles);
  return Object.entries(p).every(([id,s])=>{
    const {caption:c,alarm:a}=rows.get(id)??{};
    return !!c&&!!a&&[c,a].every((box)=>Number.isFinite(box.font)&&box.font>=s.minimum&&Number.isInteger(box.maxLines)
      &&box.height>=box.maxLines*box.font*1.25)
      &&c.maxLines<=3&&c.maxLines>=Math.ceil(s.captionUnits*c.font/c.width)&&c.width>=s.wordUnits*c.font
      &&a.maxLines===1&&a.width>=s.alarmUnits*a.font&&['icon-text','spoken-icon'].includes(h.norm(a.cue));
  });
};
const parameters = {"bench":{"width":720,"height":384,"alarmBandBottom":122,"minimum":24,"captionUnits":27,"alarmUnits":11,"wordUnits":11},"loft":{"width":1440,"height":810,"alarmBandBottom":222,"minimum":46,"captionUnits":27,"alarmUnits":11,"wordUnits":11}};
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

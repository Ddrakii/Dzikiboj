'use strict';
// A cosmetic profile consists entirely of small palette and style indexes.
// Never use submitted HTML, canvas colours or arbitrary CSS from another client.
const Looks=(()=>{
 const fields={sex:2,skin:6,hair:6,tint:8,coat:5,dye:8,trim:8,hat:6,face:5};
 const base={sex:0,skin:1,hair:0,tint:1,coat:0,dye:0,trim:0,hat:1,face:0};
 const keys=Object.keys(fields);
 function valid(o){return !!o&&keys.every(k=>Number.isInteger(o[k])&&o[k]>=0&&o[k]<fields[k])}
 function clean(o){
   const profile={...base};
   if(valid(o))for(const k of keys)profile[k]=o[k];
   return profile
 }
 const pack=o=>keys.map(k=>o[k]).join('');
 function unpack(str){
   if(typeof str!=='string'||!/^\d{9}$/.test(str))return null;
   const o=Object.fromEntries(keys.map((k,i)=>[k,+str[i]]));return valid(o)?o:null
 }
 return {fields,keys,base,valid,clean,pack,unpack}
})();
module.exports=Looks;

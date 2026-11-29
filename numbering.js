// numbering.js - WHS + 6 digits | Learner Grade+Class + 3 digits
// Uses Firestore Transaction = NO duplicate, NO skipping
import { doc, runTransaction, setDoc } from 'firebase/firestore';
window.getSchoolPrefix = function(schoolName){ if(!schoolName) return 'WHS'; return schoolName.trim().split(/\s+/).map(w=>w[0]).join('').toUpperCase().replace(/[^A-Z]/g,''); };
window.nextTextbookNumber = async function(fdb, emis, schoolName){
  let prefix = window.getSchoolPrefix(schoolName);
  let ref = doc(fdb,'counters','textbook_'+emis);
  let next = await runTransaction(fdb, async(tx)=>{ let snap=await tx.get(ref); let cur= snap.exists()? (snap.data().current||0):0; let nv=cur+1; tx.set(ref,{emis,school:schoolName,prefix,current:nv,lastIssued:prefix+String(nv).padStart(6,'0'),updatedAt:new Date().toISOString()},{merge:true}); return nv; });
  return prefix + String(next).padStart(6,'0');
};
window.nextLearnerId = async function(fdb, emis, grade, className){
  let g=String(grade||'').replace(/[^0-9Rr]/g,'').toUpperCase(); let c=String(className||'').replace(/[^A-Za-z]/g,'').toUpperCase().slice(0,1)||'A';
  if(/^[0-9]+[A-Z]$/.test(String(className).trim())) c=String(className).trim().slice(-1);
  let key=`${emis}_${g}${c}`; let ref=doc(fdb,'counters','learner_'+key);
  let next=await runTransaction(fdb, async(tx)=>{ let snap=await tx.get(ref); let cur=snap.exists()?(snap.data().current||0):0; let nv=cur+1; tx.set(ref,{emis,grade:g,class:c,gradeClass:g+c,current:nv,lastIssued:g+c+String(nv).padStart(3,'0'),updatedAt:new Date().toISOString()},{merge:true}); return nv; });
  return g+c+String(next).padStart(3,'0');
};
window.syncTextbookCounter = async function(fdb, emis, schoolName, count){ await setDoc(doc(fdb,'counters','textbook_'+emis),{emis,school:schoolName,prefix:window.getSchoolPrefix(schoolName),current:count,lastIssued:window.getSchoolPrefix(schoolName)+String(count).padStart(6,'0'),updatedAt:new Date().toISOString()},{merge:true}); return count+1; };

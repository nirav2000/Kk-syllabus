import fs from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, collection, setDoc, getDoc, getDocs, deleteDoc, serverTimestamp } from 'firebase/firestore';
const uid='2AJSfYdtg5URWHv7HCzpNMmKIlg2';
const test=await initializeTestEnvironment({projectId:'demo-sailing-diary',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
const path='sailingDiary/'+uid+'/races/';
const owner=test.authenticatedContext(uid).firestore(), other=test.authenticatedContext('another-account').firestore(), anon=test.unauthenticatedContext().firestore();
const payload={"date":"2027-01-01","startTime":"","venue":"","raceName":"Emulator test","boatClass":"","sailNumber":"","role":"","partner":"","direction":"","windSource":"","resultStatus":"","resultSource":"","rule":"","protest":"","objective":"","objectiveResult":"","nextGoal":"","criterion":"","rigTension":"","mastRake":"","kicker":"","cunningham":"","outhaul":"","jibSetting":"","centreboard":"","setupNotes":"","startTiming":"","startSpeed":"","startAir":"","incident":"","cause":"","notes":"","success":"","wind":null,"gust":null,"fleet":null,"firstMark":null,"finish":null,"corrected":null,"correctedFleet":null,"capsizes":null,"placesLost":null,"conditions":[],"mistakes":[],"ratings":{"Start":"","Upwind speed":"","Downwind speed":"","Tactics":"","Mark roundings":"","Boat handling":"","Crew communication":"","Rules application":""},"recordCreatedAt":"2027-01-01T12:00:00.000Z","recordUpdatedAt":"2027-01-01T12:00:00.000Z","audioManifest":"[]","weatherMeta":"null"};
const id='race-test-001', record=(id,rev=1,overrides={})=>({app:'lets-get-sailing',schema:1,ownerUid:uid,id,revision:rev,clientVersion:'edit-'+rev,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),deleted:false,data:payload,...overrides});
try {
 await assertFails(setDoc(doc(other,path+id),record(id)));
 await assertFails(setDoc(doc(anon,path+id),record(id)));
 await assertFails(setDoc(doc(owner,'sailingDiary/another-account/races/'+id),record(id,1,{ownerUid:'another-account'})));
 await assertFails(setDoc(doc(owner,path+'invalid-01'),record('invalid-01',1,{unexpected:true})));
 await assertFails(setDoc(doc(owner,path+'invalid-02'),record('invalid-02',1,{data:{...payload,notes:'x'.repeat(4001)}})));
 await assertSucceeds(setDoc(doc(owner,path+id),record(id)));
 await assertFails(getDoc(doc(other,path+id)));
 await assertFails(getDoc(doc(anon,path+id)));
 await assertFails(getDocs(collection(other,path.slice(0,-1))));
 await assertSucceeds(getDocs(collection(owner,path.slice(0,-1))));
 const snap=await assertSucceeds(getDoc(doc(owner,path+id)));
 const createdAt=snap.data().createdAt;
 await assertFails(setDoc(doc(owner,path+id),record(id,1,{createdAt})));
 await assertSucceeds(setDoc(doc(owner,path+id),record(id,2,{createdAt,data:{...payload,finish:2,fleet:4}})));
 await assertFails(deleteDoc(doc(owner,path+id)));
 await assertSucceeds(setDoc(doc(owner,path+id),record(id,3,{createdAt,deleted:true,data:null})));
 console.log('Sailing diary security checks passed');
} finally { await test.cleanup(); }

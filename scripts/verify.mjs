import { build } from 'esbuild';
import { unlink } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const target = new URL('../.verify-runtime.mjs', import.meta.url);
try {
 await build({ stdin: { contents: `import { handlers } from './src/shared/api/handlers'; export { handlers };`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', packages: 'external', outfile: fileURLToPath(target) });
 globalThis.location = new URL('http://localhost/');
 const { handlers } = await import(target.href);
 const { setupServer } = await import('msw/node');
 const { default: assert } = await import('node:assert/strict');
 const server = setupServer(...handlers); server.listen({onUnhandledRequest:'error'});
 let passed=0;
 async function request(path, expected, method='GET', body) {
  const response=await fetch('http://localhost/api/'+path,{method,headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  assert.equal(response.status,expected,`${method} ${path}`); passed++; return response.json();
 }
 const login=role=>request('auth/login',200,'POST',{email:role+'@mindtrace.demo',password:'mindtrace-demo'});
 try {
  await request('tasks',401);
  await request('auth/login',401,'POST',{email:'researcher@mindtrace.demo',password:'wrong'});
  await login('participant');
  await request('dataset/summary',403); await request('users',403); await request('models/comparison',403);
  await request('participants/MT-002/trajectory',403); await request('participants/MT-001/trajectory',200);
  await request('tasks',403,'POST',{title:'forbidden'});
  const own=await request('tasks',200);assert(own.every(t=>t.assigneeId==='u1'));
  await request('tasks/t2',403,'PATCH',{status:'Done'});
  await request('tasks/t1',200,'PATCH',{status:'Done'});
  await request('dashboard?demoError=1',503);
  const personal=await request('dashboard',200);assert.equal(personal.participants,1);assert.equal(personal.completed,1);
  await login('researcher');
  await request('users/u1',403,'PATCH',{role:'admin'});
  await request('dataset/summary',200);
  const empty=await request('participants?search=nonexistent',200);assert.equal(empty.rows.length,0);
  const model=await request('models/comparison',200);assert(model);
  const task=await request('tasks',201,'POST',{title:'New assignment',assigneeId:'u1',dueDate:'2026-12-25'});
  await request('tasks',400,'POST',{title:'',assigneeId:'u1',dueDate:'bad'});
  const overview=await request('dashboard',200);assert.equal(overview.tasks,3);
  await login('participant');
  const assigned=await request('tasks',200);assert(assigned.some(t=>t.id===task.id));
  const notices=await request('notifications',200);assert(notices.some(n=>n.title.includes('New assignment')));
  await request('notifications/'+notices[0].id,200,'PATCH');
  await request('notifications/nu2',404,'PATCH');
  await request('profile',200,'PATCH',{name:'Updated Participant'});
  const session=await request('auth/session',200);assert.equal(session.name,'Updated Participant');
  await request('settings',200,'PATCH',{theme:'dark',reminders:false});
  const prefs=await request('settings',200);assert.equal(prefs.theme,'dark');
  await request('auth/logout',200,'POST');await request('tasks',401);
  await login('admin');
  await request('users',200);await request('users/u2',200,'PATCH',{role:'admin'});
  await request('users/u3',400,'PATCH',{role:'researcher'});
  await request('users/u2',400,'PATCH',{role:'participant'});
  console.log(`Passed ${passed} mock API checks: auth, access, tasks, notifications, profile, settings and error recovery.`);
 } finally { server.close(); }
} finally {await unlink(target).catch(()=>{});}

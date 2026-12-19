import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,run,judge,history,head,tree,staged,unstaged,dirty,sync,teammate,advice,lessons,validFile} from '../git.mjs'
const git=(s,x)=>{const r=run(s,'git '+x);assert.ok(!r.error,r.text);return r}
const reject=(s,x)=>{const before=structuredClone(s);const r=run(s,x);assert.ok(r.error&&r.tip,x+' should fail gracefully');assert.deepEqual(s,before)}
for(const [i,l] of lessons.entries()){
  test(l.name+' has a solvable hint, rejects unrelated actions, and can be replayed',()=>{
    const s=seed(i),before=structuredClone(s)
    assert.equal(judge(i,s,run(s,'git log')).pass,false)
    if(i===5)assert.equal(judge(i,s,run(s,advice(i,s)[1])).pass,false)
    const r=run(s,advice(i,s)[1])
    assert.equal(judge(i,s,r)?.pass,true)
    assert.deepEqual(seed(i),before)
  })
}
test('snapshot, staged and unstaged versions are independent',()=>{
  const s=seed(-1)
  git(s,'add index.html')
  assert.equal(judge(1,s,{op:'add'}).pass,false)
  const first=s.files['index.html']
  s.files['index.html']='second'
  assert.ok(unstaged(s).includes('index.html')&&staged(s).includes('index.html'))
  git(s,'commit -m "寫入 第 1 版"')
  assert.equal(tree(s)['index.html'],first)
  assert.equal(s.files['index.html'],'second')
  assert.equal(s.commits[head(s)].msg,'寫入 第 1 版')
  assert.equal(s.remote.main,'e4f5a6b')
  assert.equal(staged(s).length,0)
  git(s,'add -A');assert.equal(staged(s).length,3)
  git(s,'restore --staged .');assert.ok(!staged(s).length)
  git(s,'commit -am "test"')
  assert.deepEqual(unstaged(s),['app.js'])
})
test('fast-forward merge, new branch push and local/remote separation',()=>{
  const s=seed(3),main=head(s)
  git(s,'switch -c ui')
  s.files['test file.txt']='new feature'
  git(s,'add "test file.txt"');git(s,"commit -m 'add file'")
  const ui=head(s)
  git(s,'push -u origin ui')
  assert.equal(s.remote.ui,ui)
  git(s,'switch main');assert.equal(head(s),main);assert.equal(s.files['test file.txt'],undefined)
  git(s,'merge ui');assert.equal(head(s),ui)
  assert.equal(s.files['test file.txt'],'new feature')
  assert.notEqual(head(s),s.remote.main)
  git(s,'push');assert.deepEqual(sync(s),{linked:true,ahead:[],behind:[]})
})
test('three-way merge preserves both histories and work',()=>{
  const s=seed(5)
  const first=s.branches.main,second=s.branches.feature
  git(s,'switch main');git(s,'merge feature')
  assert.deepEqual(s.commits[head(s)].parents,[first,second])
  assert.ok(s.files['search.js']&&s.files['index.html'].includes('搜尋'))
  assert.equal(history(s).length,6)
})
test('divergence, pull resolution, push',()=>{
  const s=seed(-1)
  git(s,'add .');git(s,'commit -m home');teammate(s)
  assert.equal(sync(s).ahead.length,1);assert.equal(sync(s).behind.length,1)
  reject(s,'git push');reject(s,'git pull --ff-only')
  git(s,'pull');assert.ok(s.files['README.md']&&s.files['app.js'])
  git(s,'push');assert.equal(head(s),s.remote.main)
})
test('same-file conflict has no side effects',()=>{
  const s=seed(7);teammate(s)
  s.files['README.md']='local'
  git(s,'add .');git(s,'commit -m local')
  reject(s,'git pull')
})
test('errors never mutate state, arbitrary shell input cannot run',()=>{
  const s=seed(0)
  for(const t of ['git add','git add app.js badfile','git switch fake','git commit -m "empty"','git push github main','git merge','git commit -m "unclosed','git branch __proto__','git push --force','git status && pwd','git add .;ls','git switch constructor','git pull origin foo','echo hello','status','touch a','git pull origin constructor'])reject(s,t)
  assert.equal(validFile('__proto__'),false)
  assert.equal(validFile('index.html'),true)
  assert.equal(run(s,' git status -s ').text,' M index.html\n M style.css\n?? app.js')
})
test('simulation contains no direct network, browser shell or dynamic evaluation calls',async()=>{
  const {readFile}=await import('node:fs/promises')
  for(const file of ['git.mjs','app.mjs','icons.mjs']){
    const code=await readFile(new URL('../'+file,import.meta.url),'utf8')
    assert.doesNotMatch(code,/\b(fetch|eval|WebSocket|XMLHttpRequest|Function|sendBeacon)\s*\(|child_process|node:fs/)
  }
})


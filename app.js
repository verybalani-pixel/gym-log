'use strict';

const key = 'gym-log-v1';
const groups = ['Chest','Back','Legs','Shoulders','Arms','Core','Full body','Other'];
const screen = document.querySelector('#screen');
const status = document.querySelector('#status');
const initial = () => ({version:1, exercises:structuredClone(starterExercises), routines:[], history:[], active:null});
let state = initial();
try {
  const stored = localStorage.getItem(key);
  if (stored) state = JSON.parse(stored);
} catch {
  status.textContent = 'Saved data could not be loaded.';
}
let tab = state.active ? 'log' : 'plan';
let filters = new Set();
let planned = [];
let editing = null;
let report = '';
const find = id => state.exercises.find(exercise => exercise.id === id);
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nameOf = id => escape(find(id)?.name || 'Exercise');
const dateLabel = date => new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(date));
const setLabel = set => [set.reps === null ? '' : set.reps+' reps',set.kg === null ? '' : set.kg+' kg',set.seconds === null ? '' : set.seconds+' sec'].filter(Boolean).join(' · ');

function save(change, message = '', rerender = true) {
  const next = structuredClone(state);
  change(next);
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    status.textContent = 'Storage unavailable or full. Your change was not saved.';
    return false;
  }
  state = next;
  if (rerender) render();
  status.textContent = message;
  return true;
}

function planView() {
  const available = state.exercises.filter(x => !x.archived && (!filters.size || filters.has(x.group)));
  return `<h1>Plan your workout</h1>
  ${state.routines.length ? `<section class="panel"><h2>Saved routines</h2>${state.routines.map((routine,i) => `<div class="row between"><span>${escape(routine.name)}</span><div class="actions"><button data-action="routine" data-index="${i}">Load</button><button data-action="delete-routine" data-index="${i}">Remove</button></div></div>`).join('')}</section>` : ''}
  <section class="panel"><h2>Muscle groups</h2><div class="chips">${groups.map(group => `<button data-action="filter" data-id="${group}" aria-pressed="${filters.has(group)}">${group}</button>`).join('')}</div></section>
  <section class="panel"><h2>Exercise library</h2>
  ${available.map(exercise => `<label class="pick"><input type="checkbox" data-pick="${escape(exercise.id)}" ${planned.includes(exercise.id) ? 'checked' : ''}><span>${escape(exercise.name)}</span><small>${exercise.group}</small></label>`).join('') || '<p class="muted">No exercises in this selection.</p>'}</section>
  <section class="panel"><h2>Workout order · ${planned.length}</h2>
  ${planned.map((id,i) => `<div class="record"><span>${i+1}. ${nameOf(id)}</span><button data-action="up" data-index="${i}" aria-label="Move ${nameOf(id)} up" ${!i ? 'disabled' : ''}>↑</button><button data-action="down" data-index="${i}" aria-label="Move ${nameOf(id)} down" ${i===planned.length-1 ? 'disabled' : ''}>↓</button></div>`).join('') || '<p class="muted">Choose exercises to put them in your workout.</p>'}
  <div class="actions"><button class="primary" data-action="start" ${!planned.length && !state.active ? 'disabled' : ''}>${state.active ? 'Resume workout' : 'Start workout'}</button>
  <button data-action="save-routine" ${!planned.length ? 'disabled' : ''}>Save routine</button></div></section>`;
}

function logView() {
  const workout = state.active;
  if (!workout) return '<h1>Workout</h1><p class="muted">Start a workout from your plan to log sets.</p><button class="primary" data-tab="plan">Plan workout</button>';
  const {items,index} = workout;
  const item = items[index];
  const exercise = find(item.id);
  const previous = [...state.history].reverse().map(session => session.items.find(x => x.id === item.id && x.sets.length)).find(Boolean);
  const prior = item.sets.at(-1) || previous?.sets[0] || {};
  return `<div class="row between"><small>Exercise ${index+1} of ${items.length}</small><button data-action="finish">Finish workout</button></div>
  <h1>${nameOf(item.id)}</h1>
  <div class="row between"><button data-action="prev" ${index===0 ? 'disabled' : ''}>← Previous</button><button data-action="next" ${index===items.length-1 ? 'disabled' : ''}>Next →</button></div>
  <section class="panel">
  ${exercise.photo ? `<img class="photo" src="${escape(exercise.photo)}" alt="${nameOf(item.id)} demonstration">` : ''}
  <details><summary>How to do it</summary><div class="instructions">${escape(exercise.instructions || 'Add instructions in Progress & Admin.')}</div></details></section>
  <section class="panel"><h2>Log a set</h2><small>${previous ? 'Last workout · '+previous.sets.map(setLabel).map(escape).join(' / ') : 'First time logging this exercise'}</small>
  <form id="set-form">
  <div class="fields">
  <label>Reps<input name="reps" type="number" inputmode="numeric" min="1" max="9999" value="${item.draft?.reps ?? prior.reps ?? ''}"></label>
  <label>Weight (kg)<input name="kg" type="number" inputmode="decimal" min="0" max="9999" step="any" value="${item.draft?.kg ?? prior.kg ?? ''}"></label>
  <label>Time (sec)<input name="seconds" type="number" inputmode="numeric" min="1" max="86400" value="${item.draft?.seconds ?? ''}"></label>
  </div>
  <div class="row"><button class="primary">Log set</button><button type="button" data-action="timer">${item.timer ? 'Stop timer' : 'Start timer'}</button>
  <span class="timer" id="timer-display"></span></div>
  </form>
  ${item.sets.length ? `<ol class="set-list">${item.sets.map((set,i) => `<li>${escape(setLabel(set))}<button class="danger" data-action="remove-set" data-index="${i}" aria-label="Remove set ${i+1}">Remove</button></li>`).join('')}</ol>` : ''}
  </section>`;
}

function progressView() {
  const all = state.exercises;
  const exercise = find(report);
  const entries = state.history.flatMap(session => session.items.filter(item => item.id===report && item.sets.length).map(item => ({...item,date:session.finished})));
  const maximum = Math.max(0,...entries.flatMap(item => item.sets.map(set => set.kg ?? 0)));
  const edit = find(editing);
  const editor = editing === null ? '' : `<form id="exercise-form" class="form panel">
  <h2>${edit ? 'Edit exercise' : 'Add exercise'}</h2>
  <label>Exercise name<input name="name" maxlength="90" required value="${escape(edit?.name)}"></label>
  <label>Muscle group<select name="group">${groups.map(group => `<option ${edit?.group===group ? 'selected' : ''}>${group}</option>`).join('')}</select></label>
  <label>Form instructions<textarea name="instructions" maxlength="6000">${escape(edit?.instructions)}</textarea></label>
  <label>${edit?.photo ? 'Replace picture' : 'Exercise picture'}<input name="photo" type="file" accept="image/*"></label>
  <div class="actions"><button class="primary">Save exercise</button><button type="button" data-action="cancel-edit">Cancel</button></div></form>`;
  return `<h1>Progress &amp; Admin</h1>
  <section class="panel"><h2>Workout history · ${state.history.length}</h2>
  ${[...state.history].reverse().map(workout => `<details><summary>${dateLabel(workout.finished)} · ${workout.items.reduce((n,item)=>n+item.sets.length,0)} sets · ${Math.max(1, Math.round((workout.finished-workout.started)/60000))} min</summary>${workout.items.filter(x=>x.sets.length).map(item=>`<p><strong>${nameOf(item.id)}</strong><br>${item.sets.map(setLabel).map(escape).join(' / ')}</p>`).join('')}</details>`).join('') || '<p class="muted">Completed workouts will appear here.</p>'}</section>
  <section class="panel"><h2>Exercise progress</h2><label>Exercise<select id="report"><option value="">Select exercise</option>${all.map(x=>`<option value="${escape(x.id)}" ${x.id===report ? 'selected' : ''}>${escape(x.name)}</option>`).join('')}</select></label>
  ${exercise ? (entries.length ? `<p>${entries.length} workouts${maximum ? ' · Heaviest set '+maximum+' kg' : ''}</p>${entries.slice(-12).reverse().map(item=>{
    const best = Math.max(0,...item.sets.map(set=>set.kg ?? 0));
    return `<div><strong>${dateLabel(item.date)}</strong><br><small>${item.sets.map(setLabel).map(escape).join(' / ')}</small>${best ? `<div class="bar" aria-hidden="true" style="width:${best/maximum*100}%"></div>` : ''}</div>`;
  }).join('')}` : '<p class="muted">No completed sets for this exercise.</p>') : ''}</section>
  <section class="panel"><div class="row between"><h2>Exercise library</h2><button class="primary" data-action="add-exercise">Add exercise</button></div>${editor}
  ${all.map(x=>`<div class="record"><span>${escape(x.name)}<br><small>${x.group}${x.archived ? ' · Archived' : ''}</small></span><button data-action="edit" data-id="${escape(x.id)}">Edit</button><button data-action="archive" data-id="${escape(x.id)}">${x.archived ? 'Restore' : 'Archive'}</button></div>`).join('')}</section>
  <section class="panel"><h2>Backup</h2><div class="actions"><button data-action="export">Export backup</button><button data-action="import">Restore backup</button><input type="file" id="backup" accept=".json,application/json" hidden></div></section>`;
}

function render() {
  screen.innerHTML = {plan:planView,log:logView,admin:progressView}[tab]();
  document.querySelectorAll('nav [data-tab]').forEach(button => {
    if (button.dataset.tab===tab) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  updateTimer();
}

function show(next) {
  tab = next;
  render();
  window.scrollTo(0,0);
}

const elapsed = started => Math.max(1,Math.round((Date.now()-started)/1000));
function updateTimer() {
  const timer = document.querySelector('#timer-display');
  const started = state.active?.items[state.active.index]?.timer;
  if (timer && started) {
    const seconds = elapsed(started);
    timer.textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  }
}
setInterval(updateTimer,500);

function editExercise(id) {
  editing = id;
  render();
  document.querySelector('#exercise-form').scrollIntoView({block:'start'});
  document.querySelector('#exercise-form input').focus({preventScroll:true});
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {action,id,index} = button.dataset;
  const i = Number(index);
  if (button.dataset.tab) return show(button.dataset.tab);
  if (action==='filter') {
    if (filters.has(id)) filters.delete(id);
    else filters.add(id);
    render();
  }
  if (action==='up' || action==='down') {
    const j = i+(action==='up' ? -1 : 1);
    [planned[i],planned[j]] = [planned[j],planned[i]];
    render();
  }
  if (action==='routine') {
    planned = state.routines[i].ids.filter(id => find(id) && !find(id).archived);
    filters = new Set();
    render();
  }
  if (action==='delete-routine' && confirm('Remove this saved routine?')) save(next=>next.routines.splice(i,1),'Routine removed');
  if (action==='save-routine') {
    const name = prompt('Name this routine')?.trim();
    if (name) save(next=>next.routines.push({name,ids:[...planned]}),'Routine saved');
  }
  if (action==='start') {
    if (state.active || save(next=>{
      next.active = {started:Date.now(),index:0,items:planned.map(id=>({id,sets:[],timer:null,draft:null}))};
    })) show('log');
  }
  if (action==='prev' || action==='next') save(next=>{next.active.index+=action==='prev' ? -1 : 1;});
  if (action==='remove-set') save(next=>next.active.items[next.active.index].sets.splice(i,1),'Set removed');
  if (action==='timer') save(next=>{
    const item = next.active.items[next.active.index];
    if (item.timer) {
      item.draft = {...item.draft,seconds:Math.min(86400,elapsed(item.timer))};
      item.timer = null;
    } else item.timer = Date.now();
  });
  if (action==='finish') {
    const hasSets = state.active.items.some(item=>item.sets.length);
    if (!confirm(hasSets ? 'Finish and save this workout?' : 'End this workout without saving any sets?')) return;
    if (save(next=>{
      if (hasSets) next.history.push({started:next.active.started,finished:Date.now(),items:next.active.items.map(({id,sets})=>({id,sets}))});
      next.active = null;
    },hasSets ? 'Workout saved' : 'Workout ended')) show(hasSets ? 'admin' : 'plan');
  }
  if (action==='add-exercise' || action==='edit') editExercise(id || '');
  if (action==='cancel-edit') { editing=null; render(); }
  if (action==='archive') {
    if (save(next=>{
      const exercise = next.exercises.find(x=>x.id===id);
      exercise.archived = !exercise.archived;
    })) {
      planned = planned.filter(id=>!find(id).archived);
      status.textContent = find(id).archived ? 'Exercise archived' : 'Exercise restored';
    }
  }
  if (action==='export') {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gym-log-backup-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  if (action==='import') document.querySelector('#backup').click();
});

screen.addEventListener('input',event=>{
  const field = event.target;
  if (field.form?.id==='set-form' && field.validity.valid) save(next=>{
    const item = next.active.items[next.active.index];
    item.draft = Object.fromEntries([...new FormData(field.form)].map(([key,value])=>[key,value==='' ? '' : (Number.isFinite(Number(value)) ? Number(value) : '')]));
  },'',false);
});
screen.addEventListener('change',async event=>{
  const input = event.target;
  if (input.dataset.pick) {
    const id = input.dataset.pick;
    planned = input.checked ? [...planned,id] : planned.filter(x=>x!==id);
    render();
    [...screen.querySelectorAll('[data-pick]')].find(x=>x.dataset.pick===id)?.focus({preventScroll:true});
  }
  if (input.id==='report') {report=input.value; render();}
  if (input.id==='backup' && input.files[0]) {
    try {
      const restored = JSON.parse(await input.files[0].text());
      if (!validBackup(restored)) throw new Error('Invalid backup');
      if (confirm('Replace the current log with this backup?')) {
        if (save(next=>Object.assign(next,restored),'Backup restored',false)) {
          editing=null; planned=[]; report=''; filters=new Set(); show(state.active ? 'log' : 'admin');
        }
      }
    } catch { status.textContent = 'This file is not a valid Gym Log backup.'; }
    input.value='';
  }
});

const numberOrNull = (x,min,max) => x===null || (typeof x==='number' && x>=min && x<=max);
function validBackup(data) {
  if (data?.version!==1 || ![data.exercises,data.history,data.routines].every(Array.isArray)) return false;
  const ids = new Set(data.exercises.map(x=>x?.id));
  if (ids.size!==data.exercises.length || !data.exercises.every(x=>x && typeof x.id==='string' && typeof x.name==='string' &&
    typeof x.instructions==='string' && typeof x.archived==='boolean' && groups.includes(x.group) && typeof x.photo==='string' &&
    (!x.photo || /^(?:images\/)?[\w.-]+\.jpg$/.test(x.photo) || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(x.photo)))) return false;
  const validSets = items => Array.isArray(items) && items.every(x=>x && ids.has(x.id) && Array.isArray(x.sets) &&
    x.sets.every(set=>set && numberOrNull(set.reps,1,9999) && numberOrNull(set.kg,0,9999) && numberOrNull(set.seconds,1,86400)));
  const validDate = x => Number.isFinite(x) && x>0 && x<=8640000000000000;
  const validDraft = x => x==null || ['reps','kg','seconds'].every(k=>x[k]===undefined || x[k]==='' || Number.isFinite(x[k]));
  return data.routines.every(x=>x && typeof x.name==='string' && Array.isArray(x.ids) && x.ids.every(id=>ids.has(id))) &&
    data.history.every(x=>x && validDate(x.started) && validDate(x.finished) && validSets(x.items)) &&
    (data.active===null || (data.active && validDate(data.active.started) && validSets(data.active.items) && Number.isInteger(data.active.index) &&
      !!data.active.items[data.active.index] && data.active.items.every(x=>(x.timer===null || validDate(x.timer)) && validDraft(x.draft))));
}

async function resizePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    const context=canvas.getContext('2d');
    context.fillStyle='#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(img,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',0.77);
  } finally {URL.revokeObjectURL(url);}
}

screen.addEventListener('submit',async event=>{
  event.preventDefault();
  const form = event.target;
  const fields = new FormData(form);
  if (form.id==='set-form') {
    const value = name => fields.get(name)==='' ? null : Number(fields.get(name));
    const set = {reps:value('reps'),kg:value('kg'),seconds:value('seconds')};
    if (set.reps===null && set.seconds===null) {
      status.textContent='Enter reps or time to log a set.';
      return;
    }
    save(next=>{
      const item = next.active.items[next.active.index];
      item.sets.push(set);
      item.draft=null;
      item.timer=null;
    },'Set logged');
  }
  if (form.id==='exercise-form') {
    const id = editing;
    const name = fields.get('name').trim();
    if (!name) {status.textContent='Enter an exercise name.'; return;}
    const submit = form.querySelector('button[type=submit],button:not([type])');
    submit.disabled=true;
    try {
      const file = fields.get('photo');
      const existing = find(id);
      const photo = file.size ? await resizePhoto(file) : (existing?.photo || '');
      const exercise = {id:id || (crypto.randomUUID?.() ?? String(Date.now())),name,group:fields.get('group'),instructions:fields.get('instructions').trim(),photo,archived:existing?.archived || false};
      if (save(next=>{
        const index = next.exercises.findIndex(x=>x.id===id);
        if (index<0) next.exercises.push(exercise);
        else next.exercises[index]=exercise;
      },'Exercise saved',false)) {editing=null; render();}
    } catch { status.textContent='This picture could not be opened. Try a JPEG or PNG.'; }
    finally {submit.disabled=false;}
  }
});

render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});

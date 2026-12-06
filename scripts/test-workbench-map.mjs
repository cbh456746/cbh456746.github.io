import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, load } from './workbench.mjs';
import { historyDays, goalGroups } from '../js/workbench.js';

const state = load();
const maps = load(path.join(ROOT,'_data/board_map.json'));

function checkVisual(visual,media) {
  for (const id of visual.media ?? []) assert.ok(media.has(id),id);
  if (visual.caption !== undefined) assert.ok(visual.caption.trim());
  const figure = visual.figure;
  if (!figure) return;
  assert.match(figure.src,/^\/assets\/images\/[\w/-]+\.(webp|png|jpe?g|svg)$/);
  assert.ok(figure.alt.trim() && fs.existsSync(path.join(ROOT,figure.src)),figure.src);
  if (figure.caption !== undefined) assert.ok(figure.caption.trim());
}

test('editorial histories and goals point to their own public project, date, asset and task', () => {
  for (const [id,map] of Object.entries(maps)) {
    const project = state.projects.find(p => p.id === id);
    assert.ok(project && map.root.trim(),id);
    const dates = new Set(historyDays(state.events,id).map(d => d.date));
    const members = new Set(), media = new Set(project.media?.map(m => m.id));
    for (const group of map.groups) {
      assert.ok(group.title.trim() && group.tasks.length);
      for (const task of group.tasks) {
        assert.ok(state.tasks.some(t => t.id === task && t.project_id === id) && !members.has(task),task);
        members.add(task);
      }
    }
    for (const [date,day] of Object.entries(map.days)) {
      assert.ok(dates.has(date) && day.title.trim() && day.entries.length,date);
      if (day.recordVisual !== undefined) {
        assert.ok(Number.isInteger(day.recordVisual) && day.recordVisual >= 0 && day.recordVisual < day.entries.length,date);
        const selected = day.entries[day.recordVisual];
        assert.ok(selected.figure || selected.media?.length,date);
      }
      for (const entry of day.entries) {
        assert.ok(entry.title.trim() && entry.text.trim());
        checkVisual(entry,media);
        if (entry.link) {
          assert.ok(entry.link.label.trim());
          const m = entry.link.url.match(/^\/(research|workbench|projects|notes|play)\/([a-z0-9-]+)\/$/);
          assert.ok(m,entry.link.url);
          const source = m[1] === 'workbench' || m[1] === 'play' ? m[1] : '_'+m[1];
          assert.ok(fs.existsSync(path.join(ROOT,source,m[2]+'.md')) || fs.existsSync(path.join(ROOT,source,m[2],'index.html')),entry.link.url);
        }
      }
    }
    for (const [task,visual] of Object.entries(map.taskVisuals ?? {})) {
      assert.ok(state.tasks.some(t => t.id === task && t.project_id === id),task);
      assert.ok(visual.figure || visual.media?.length,task);
      checkVisual(visual,media);
    }
  }
});

test('History keeps every dated event for the project, in order even without a curated label', () => {
  const records = [{project_id:'a',on:'2026-11-09'},{project_id:'b',on:'2026-11-02'},
    {project_id:'a',on:'2026-11-01'},{project_id:'a',on:'2026-11-09'},{project_id:null,on:'2026-11-20'}];
  const days=historyDays(records,'a',{'2026-11-01':{title:'첫 기록',entries:[]}});
  assert.deepEqual(days.map(d=>d.date),['2026-11-01','2026-11-09']);
  assert.deepEqual(days[1].records,[records[0],records[3]]);
  assert.deepEqual(days[1].entries,[]);
  assert.deepEqual(historyDays(records,'missing'),[]);
});

test('Goals handles new tasks, closed tasks, empty projects and missing presentation metadata', () => {
  const tasks=[{id:'a',status:'ready'},{id:'b',status:'planned'},{id:'c',status:'cancelled'},{id:'d',status:'complete'}];
  const groups=goalGroups(tasks,[{title:'목표',tasks:['a','c','d']}]);
  assert.deepEqual(groups.map(g=>g.tasks.map(t=>t.id)),[['a'],['b'],['c','d']]);
  assert.equal(groups.at(-1).archive,true);
  assert.deepEqual(goalGroups([]),[]);
  assert.deepEqual(goalGroups(tasks.slice(0,2))[0].tasks,tasks.slice(0,2));
});

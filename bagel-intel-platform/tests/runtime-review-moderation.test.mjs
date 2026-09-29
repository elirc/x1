import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTypeScript } from './helpers/load-typescript.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const calls = [];
let existing=true;
const lookups=[];
const db = { transaction(fn) { return fn; }, prepare(sql) { return { get(...args) { if (sql.includes('COUNT(*) AS count FROM cities')) return { count: 1 }; if (sql.includes('SELECT id FROM reviews')) {lookups.push(args);return existing?{ id: 'review-1' }:undefined;} return { count: 0, avg_rating: 0, review_count: 0, latest_review: null, recent_count: 0 }; }, all() { return []; }, run(params) { calls.push({ sql, params }); return { changes: 1 }; } }; } };
const mod = await loadTypeScript('src/lib/data.ts', { root, aliasRoot: path.join(root, 'src'), stubs: { 'date-fns': { differenceInDays: () => 0, formatDistanceToNow: () => '', subDays: (d) => d }, '@/lib/db': { getDb: () => db }, '@/lib/seed': { RAW_IMPORT_RECORDS: [], SEED_CITIES: [], SEED_REVIEWS: [], SEED_SHOPS: [], SEED_SOURCES: [], SEED_USERS: [] } } });

test('editing a hidden review preserves moderation state', () => {
  mod.upsertReview({ userId: 'u1', shopId: 's1', rating: 5, title: 'Updated title', body: 'This body is long enough for review.' });
  const update = calls.find((c) => c.sql.includes('UPDATE reviews'));
  assert.ok(update);
  assert.equal(update.sql.includes('is_hidden = 0'), false);
  assert.equal(update.params.id, 'review-1');assert.deepEqual(lookups[0],['u1','s1']);assert.equal(update.params.title,'Updated title');assert.equal(update.params.rating,5);assert.equal(update.params.visitDate,null);
});


test('new review uses visible insert default and author/shop identity',()=>{
 existing=false;calls.length=0;mod.upsertReview({userId:'u2',shopId:'s2',rating:4,title:'New',body:'A useful review',visitDate:'2026-01-02'});
 const insert=calls.find(c=>c.sql.includes('INSERT INTO reviews'));assert.ok(insert);assert.match(insert.sql,/@visitDate, 0, 0,/);assert.equal(insert.params.userId,'u2');assert.equal(insert.params.shopId,'s2');assert.equal(insert.params.visitDate,'2026-01-02');assert.match(insert.params.id,/^rev_/);assert.equal(calls.some(c=>c.sql.includes('UPDATE reviews')),false);
});

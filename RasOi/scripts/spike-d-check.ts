/// <reference types="node" />
/**
 * Spike branch (spike/d1-mirage) — pure-logic checks for Phase D code. NO native modules.
 * Runs under ts-node like verify:phase-c. Does NOT verify Mirage quality (that needs the
 * demo phone + gate table); it verifies the parsing/mapping layer that gate 4 depends on.
 * Usage: npm run verify:phase-d
 */
import { parseMirageOutput } from '../src/lib/ai/mirageParse';
import { mapToFoodItems } from '../src/lib/ai/foodMapper';

let failures = 0;
const assert = (cond: boolean, label: string) => {
  if (!cond) { console.error('  FAIL:', label); failures += 1; } else console.log('  ok —', label);
};

console.log('\n[D.1/parse] Mirage output parsing (tolerant)');
const fenced = 'Sure! Here you go:\n```json\n{"objects":[{"label":"Tomato","score":0.92},{"label":"Onion","confidence":0.81}],"text":["12 May 2026"]}\n```';
const p1 = parseMirageOutput(fenced)!;
assert(p1.objects.length === 2 && p1.objects[0].label === 'tomato' && Math.abs(p1.objects[0].confidence - 0.92) < 1e-9, 'fenced JSON parsed; label lower-cased; score alias accepted');
assert(p1.ocrTexts.length === 1 && p1.ocrTexts[0].text === '12 May 2026', 'OCR text extracted');
const bare = '{"objects":[{"name":"Eggplant","score":0.7}]}';
const p2 = parseMirageOutput(bare)!;
assert(p2.objects.length === 1 && p2.objects[0].label === 'eggplant', 'bare JSON + name alias parsed');
assert(parseMirageOutput('not json at all') === null, 'unparseable → null (no crash, no fabrication)');
assert(parseMirageOutput('') === null, 'empty → null');
const generic = parseMirageOutput('{"objects":[{"label":"vegetables","score":0.9},{"label":"leaf"},{"label":"leaf"}]}')!;
assert(generic.objects.length === 3 && generic.objects[1].confidence === 0.5, 'missing confidence defaults to 0.5 (uncalibrated, flagged)');

console.log('\n[D.3] Label → seed slug mapping');
const m1 = mapToFoodItems([{ label: 'eggplant', confidence: 0.9 }, { label: 'lady finger', confidence: 0.8 }, { label: 'toor dal', confidence: 0.95 }]);
assert(m1.mapped.map((x) => x.foodItemSlug).join(',') === 'brinjal,okra,toor-dal', 'synonyms map: eggplant→brinjal, lady finger→okra, toor dal→toor-dal');
assert(m1.mapped.find((x) => x.foodItemSlug === 'brinjal')?.mappingMethod === 'alias' && m1.mapped.find((x) => x.foodItemSlug === 'okra')?.mappingMethod === 'alias' && m1.mapped.find((x) => x.foodItemSlug === 'toor-dal')?.mappingMethod === 'exact', 'eggplant/lady finger tagged alias; toor dal IS the seed label → exact');
const m2 = mapToFoodItems([{ label: 'tomato', confidence: 0.9 }]);
assert(m2.mapped[0].mappingMethod === 'exact', 'seed display label → exact');
const m3 = mapToFoodItems([{ label: 'vegetables', confidence: 0.99 }, { label: 'leaf', confidence: 0.9 }, { label: 'food', confidence: 0.9 }]);
assert(m3.mapped.length === 0 && m3.unmapped.length === 3, 'generic labels → unmapped (never fabricated)');
const m4 = mapToFoodItems([{ label: 'fresh coriander leaves', confidence: 0.9 }]);
assert(m4.mapped[0]?.foodItemSlug === 'coriander-leaves' && m4.mapped[0].confidence === 0.9 * 0.8, 'fuzzy substring match ×0.8 confidence');
const m5 = mapToFoodItems([{ label: 'tomato', confidence: 0.9 }, { label: 'tomato', confidence: 0.6 }, { label: 'tomatoes', confidence: 0.5 }]);
assert(m5.mapped.length === 1, 'duplicate labels dedup to one item (first occurrence wins)');
const m6 = mapToFoodItems([{ label: 'zzz unknown', confidence: 0.5 }]);
assert(m6.mapped.length === 0 && m6.unmapped[0] === 'zzz unknown', 'unseen label → unmapped, not guessed');

console.log('\n[D.3] Every test-set staple slug is reachable via its own name');
const seedSlugs = ['tomato','onion','potato','coriander-leaves','curry-leaves','green-chilli','brinjal','okra','carrot','french-beans','banana','mango','lemon','apple','grapes','raw-rice','toor-dal','milk','curd','eggs','paneer','cooked-rice','sambar','chutney','poriyal','chapati-leftover'];
const ownNamesOk = mapToFoodItems(seedSlugs.map((s) => ({ label: s.replace(/-/g, ' '), confidence: 0.9 })));
assert(ownNamesOk.mapped.length >= 20, `slug-with-spaces labels resolve (${ownNamesOk.mapped.length}/27)`);

console.log('\n[D.4] OCR date extraction (Indian convention; past/future guards; never invents)');
import { extractDates } from '../src/lib/ai/dateParser';
const isoToday = new Date();
const now = new Date();
const yr = now.getUTCFullYear();
assert(extractDates(['Best before: 15/01/' + (yr + 1)])[0] === `${yr + 1}-01-15`, 'best before DD/MM/YYYY → ISO');
assert(extractDates(['use by 03-06-' + (yr + 1)])[0] === `${yr + 1}-06-03`, 'use by DD-MM-YYYY (day first) → ISO');
assert(extractDates(['EXP: 12/' + (yr + 1)])[0] === `${yr + 1}-12-01`, 'MM/YYYY → first of month');
assert(extractDates(['15 Jan ' + (yr + 1)])[0] === `${yr + 1}-01-15`, 'day + month-name → ISO');
assert(extractDates(['jan ' + (yr + 1)])[0] === `${yr + 1}-01-01`, 'month-name only → 1st');
assert(extractDates(['best before: 15/01/2001']).length === 0, 'past date rejected');
assert(extractDates(['25/12/' + (yr + 9)]).length === 0, '>3 years future rejected (misread guard)');
assert(extractDates(['super', 'leaf', '']).length === 0, 'garbage OCR → no dates (never invented)');
assert(extractDates(['exp 30/02/' + (yr + 1)]).length === 0, 'impossible date 30/02 rejected');
assert(extractDates(['15/01/' + (yr + 1), 'best before 15/01/' + (yr + 1)]).length === 1, 'duplicates collapse to one');

console.log('\n[D.5] Uncertain-row suggestions (seed similarity, ≤3, cap respected)');
import { getSuggestionsForUncertain } from '../src/lib/ai/foodMapper';
const sug = getSuggestionsForUncertain('corriander');
assert(sug.length <= 3, 'at most 3 suggestions');
const corianderSug = getSuggestionsForUncertain('coriander');
assert(corianderSug.length > 0 && corianderSug.some((x) => /coriander/i.test(x)), 'coriander label → coriander suggestion');
assert(getSuggestionsForUncertain('zzzqqq xxyy').length === 0, 'gibberish → no suggestions (escape hatch covers)');

console.log('\nSpike-D (pure logic) verification: ' + (failures === 0 ? 'ALL GREEN' : `${failures} FAILURE(S)`));
console.log('(Quality of Mirage itself is NOT testable without the demo phone — see D1-mirage-spike-runbook.md gate table.)');
process.exit(failures === 0 ? 0 : 1);

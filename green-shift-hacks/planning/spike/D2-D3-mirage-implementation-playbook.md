# D.2 + D.3 — Mirage capture pipeline & food_items mapping (implementation playbook)
**Status:** NOT STARTED. **Hard dependency: ALL SIX D.1 gates pass on the demo phone (8 Dec, 08:00–12:00).**
If any D.1 gate fails ⇒ this entire file is void; D.1–D.5 cut; camera tab stays B.6; `CAMERA_AVAILABLE=false`.
**Format note:** this is preparation, not code. **No file in `/home/user/RasOi` was created or modified for Phase D.** Code is written only inside the spike branch (`spike/d1-mirage`), and merged only under the criteria at the bottom of this file.

---

## D.2 — Capture → Mirage Inference Pipeline
**Target file (eventually, spike branch only):** `src/lib/ai/captureAndAnalyze.ts`

### Corrections to the supplied spec (apply when/if built)
1. **`cameraRef.current!.takePhoto({ qualityPrioritization, flash, enableShutterSound })` does not exist** in the installed `react-native-vision-camera` v5.x. The repo's `src/components/scan/CameraVariant.tsx` already implements the v5 way: `usePhotoOutput()` → `await photoOutput.capturePhotoToFile({ flashMode: torchOn ? 'on' : 'off' }, {})` → returns a file path. The `takePhoto` snapshot API in the spec is v4-era and would not compile. **Any D.2 code must be written against the installed v5 API, re-checked at integration time.**
2. **No `scanStore` exists in RasOi.** The confirm screen (B.4, `src/app/scan-results.tsx`) was rewired 6 Dec to consume a **`detections` JSON navigation param** (array of `{ name?, slug?, confidence?, storage?, quantity?, unit?, suggestions? }`) and render an **empty state → type-to-add** when absent/invalid. The spec's `scanStore.setDetectedItems(...)` + `router.push('/scan-results')` has no target; the real contract is:
   ```ts
   router.push({ pathname: '/scan-results', params: { imageUri: `file://${path}`, detections: JSON.stringify(mapped) } });
   ```
   B.4 then resolves slug → seed rows (name, Tamil search key, ₹/unit, unit, storage default), computes the C.1 estimate for the preview, and writes via `inventoryStore.addItem({ addedVia: 'scan', ... })` on "Add N items". The Mirage pipeline **never** touches inventory directly.
3. **`extractDates` is referenced but belongs to D.4, which has not been supplied.** Do not invent it. D.2 must return `ocrDates: []` until the D.4 spec arrives. Same for any "expiry auto-fill" UI — not built.
4. **Latency honesty (spec accepted):** never claim a time to the user; copy is exactly "This may take a few seconds." — no "analyzing in 74 ms…", never the vendor figure, never any ms/seconds number. Inference ms goes to `__DEV__ console.log` only; the demo video and Devpost never show it.
5. **Timeout:** if inference > 10 s ⇒ auto-cancel → B.14 Error 2 ("Couldn’t identify items") with "Type items instead →". The 10 s timer lives in the analyzing state and must also fire on component unmount (no dangling setState).
6. **Loading UI (spec accepted):** captured photo shown as a **frozen background** (not the live feed), spinner + "Looking at your food…" (bodyLarge), "This may take a few seconds." (bodySmall, #6B6B60), and a text button "Cancel → type instead" (router.replace('/manual-add')) available the whole time. No progress bar with a time estimate, no fake percent, no "drafting your list…".

### Pipeline (when built, spike branch)
capture → `isAvailable()` check → `analyzeImage(imageUri)` → on falsy/0 objects ⇒ Error 2 path → `mapToFoodItems(result.objects)` (D.3) → build B.4 payload → `router.push('/scan-results', { imageUri, detections })`.
`CaptureResult` shape in the spec is kept **minus ocrDates (D.4)**. All errors ⇒ null/failure result ⇒ Error 2. Never throw into the UI.

## D.3 — Mirage Output → food_items Mapping
**Target file (eventually, spike branch only):** `src/lib/ai/foodMapper.ts`

### Corrections to the supplied spec (apply when/if built)
1. **Do NOT hardcode integer `food_items.id`s.** The spec's dictionary (`'tomato': 1 … 'chapati': 50`) happens to match the FOOD_ITEMS insertion order **today** (verified 6 Dec 2026: seed inserts in FOOD_ITEMS order; fresh `user_version=5` DB ⇒ ids 1–50), but re-creations/migrations/dev fixtures permute ids, and hardcoding silently wires the wrong shelf-life/₹ to a later device. **Key the dictionary by `slug`** — e.g. `'tomato': 'tomato'`, `'brinjal'|'eggplant'|'aubergine': 'brinjal'`, `'okra'|'ladies finger'|'lady finger': 'okra'`, `'green beans'|'french beans': 'french-beans'`, `'dal': 'toor-dal'` (spec had no toor split for 'paruppu' → spec said `'paruppu': 47` = `dal-paruppu`; keep `'dal curry'`/`'paruppu': 'dal-paruppu'`), `'curry': 'veg-curry'`, `'chutney': 'chutney'`, `'idli': 'idli-leftover'`, `'dosa': 'dosa-batter'`, `'roti': 'chapati-leftover'`, `'rasam': 'rasam'`, `'cooked rice'|'rice plate': 'cooked-rice'`, `'sambar': 'sambar'`. B.4 resolves slug → row itself (it already joins/locates via FOOD_ITEMS; it needs only the slug + confidence).
2. **Seed slug inventory** (authoritative, 6 Dec 2026, `src/lib/data/foodItems.ts`): tomato, onion, potato, coriander-leaves, curry-leaves, green-chilli, drumstick, brinjal, okra, bottle-gourd, snake-gourd, ridge-gourd, carrot, french-beans, cabbage, cauliflower, beetroot, raw-banana, coconut, ginger, banana, mango, papaya, lemon, guava, pomegranate, apple, grapes, raw-rice, toor-dal, urad-dal, moong-dal, milk, curd, paneer, eggs, wheat-flour, idli-batter, coconut-oil, jaggery, cooked-rice, sambar, rasam, veg-curry, chutney, poriyal, dal-paruppu, idli-leftover, dosa-batter, chapati-leftover. (50; `expected_seed_slug` in the D.1 test-set CSV already uses these.)
3. **Generic-unmappable labels stay -1/∅** (never guessed): `vegetables, food, leaf, green, plant, fruit` + anything seen in the 4 Dec in-house runs ("14 overlapping leaf labels" etc.). Unmapped labels flow to B.4 as the "Not sure about this one" section with `suggestions: [name-matches]` where the fuzzy pass finds candidates — or plain "unmapped" copy, never a fabricated item.
4. **Deduplicate** by resolved slug (usedSlugs set) — keep the spec’s rule; count only first occurrence. Fuzzy match keeps `confidence × 0.8` and is disclosed by B.4’s existing ≥0.7 “Looks right” grouping.
5. **`getFoodItemName/Icon/Default*` do not exist as free functions over numeric ids.** B.4 already implements: name (FOOD_ITEMS lookup), `foodIcon(slug)`, C.1 shelf-life preview, storage payload with edit controls, quantity/unit with the unit-aware rules (piece rows = count). The mapper’s only job is **label → slug** (+confidence, mappingMethod). Everything else lives in B.4 — do not duplicate it in the mapper.
6. **Dictionary population is a spike sub-task** (add to the gate-4 window): log Mirage’s RAW label strings per test image into `D1-label-log.csv` (columns: `id,raw_labels,assigned_slug,notes`). After 60 images, fill this playbook’s scaffold from observed labels — never invent mappings that were not observed (e.g., if Mirage never says “pomelo”, no mapping).

### Alias dictionary scaffold (to be replaced by observed labels)
```ts
// slugs only — no numeric ids; -1 = observed-but-generic here means "omit entirely"
export const LABEL_TO_SLUG: Record<string, string> = {
  tomato: 'tomato', onion: 'onion', potato: 'potato', coriander: 'coriander-leaves',
  'curry leaves': 'curry-leaves', 'green chilli': 'green-chilli', chili: 'green-chilli',
  drumstick: 'drumstick', brinjal: 'brinjal', eggplant: 'brinjal', aubergine: 'brinjal',
  okra: 'okra', 'ladies finger': 'okra', 'lady finger': 'okra',
  'bottle gourd': 'bottle-gourd', lauki: 'bottle-gourd',
  'snake gourd': 'snake-gourd', 'ridge gourd': 'ridge-gourd',
  carrot: 'carrot', beans: 'french-beans', 'green beans': 'french-beans', 'french beans': 'french-beans',
  cabbage: 'cabbage', cauliflower: 'cauliflower', beetroot: 'beetroot', beet: 'beetroot',
  'raw banana': 'raw-banana', plantain: 'raw-banana', coconut: 'coconut', ginger: 'ginger',
  banana: 'banana', mango: 'mango', papaya: 'papaya', lemon: 'lemon', lime: 'lemon',
  guava: 'guava', pomegranate: 'pomegranate', apple: 'apple', grapes: 'grapes', grape: 'grapes',
  rice: 'raw-rice', 'rice bag': 'raw-rice', 'toor dal': 'toor-dal', dal: 'toor-dal', lentils: 'toor-dal',
  'urad dal': 'urad-dal', 'moong dal': 'moong-dal', milk: 'milk', 'milk packet': 'milk',
  'milk carton': 'milk', curd: 'curd', yogurt: 'curd', yoghurt: 'curd', paneer: 'paneer',
  'cottage cheese': 'paneer', egg: 'eggs', eggs: 'eggs', 'wheat flour': 'wheat-flour',
  atta: 'wheat-flour', flour: 'wheat-flour', 'idli batter': 'idli-batter', batter: 'idli-batter',
  'coconut oil': 'coconut-oil', oil: 'coconut-oil', jaggery: 'jaggery',
  'cooked rice': 'cooked-rice', 'rice plate': 'cooked-rice', sambar: 'sambar', rasam: 'rasam',
  curry: 'veg-curry', 'vegetable curry': 'veg-curry', chutney: 'chutney', poriyal: 'poriyal',
  'stir fry': 'poriyal', 'dal curry': 'dal-paruppu', paruppu: 'dal-paruppu',
  idli: 'idli-leftover', 'dosa batter': 'dosa-batter', dosa: 'dosa-batter',
  chapati: 'chapati-leftover', roti: 'chapati-leftover',
  // deliberately unmapped (generic observations): vegetables, food, leaf, green, plant, fruit
};
```

### Confidence semantics
`exact` keeps Mirage confidence; `alias` keeps it too (alias is a synonym, not a guess); `fuzzy` ×0.8; dedup set `usedSlugs`. `MapResult = { mapped: MappedFoodItem[] (foodItemSlug, name via seed lookup, confidence, mappingMethod), unmapped: string[] }`.

## Merge criteria (ALL required, or nothing merges)
1. All six D.1 gates pass on the demo phone. 2. D.2+D.3 implemented in `spike/d1-mirage`, exercised on the phone (camera → analyzing → B.4 → add). 3. `npm run verify:phase-c` green on the branch. 4. `npx tsc --noEmit` exit 0. 5. `CAMERA_AVAILABLE` flip committed only with explicit user approval in this conversation. 6. README/decision-log entry with **measured** numbers only (gate table), never vendor figures. 7. APK rebuilt via EAS (user login) before any claim reaches the demo video.

## Still blocked / not built
- D.4 (OCR date extraction) — not yet supplied; `ocrDates: []` stays empty.
- D.5+ — not supplied. Tier 2 remains cut pending the spike.
- Any claim in demo/Devpost about vision capability — **forbidden regardless of spike outcome** unless all six gates pass AND figures are measured on the demo phone.

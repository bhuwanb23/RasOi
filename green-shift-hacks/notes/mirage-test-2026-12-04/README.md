# Mirage (Cactus Compute) verification test — 4 December 2026

**Purpose:** check whether "Mirage" (released 6 Nov 2026) could power RasOi's scan pipeline. Internal verification only; not a benchmark, not submission material.

**Environment:** cloud x86_64 CPU sandbox (not an NPU, not a phone). cactus-compute installed via pip into a throwaway venv (not part of the project).

**Images used:**
- `package_ocr_test.jpg` — synthetic image drawn locally with PIL (a "FRESH MILK / BEST BEFORE 15 DEC 2026" label). Free to keep.
- Two iStock preview stock photos (open fridge / fridge vegetables, found via image search; watermarked previews). Used solely for this internal check; **never reused in the app, demo, video or marketing materials.**

**Commands (reproduction sketch):**
```
python3 -m venv .venv && .venv/bin/pip install -U cactus-compute pillow
.venv/bin/python -c "import cactus; m = cactus.Mirage(); print(m.describe('package_ocr_test.jpg'))"
```
Full raw outputs: `mirage_outputs.json`.

**Results (4 Dec 2026):** OCR on the synthetic label returned "super" for all three text regions; stock-photo fridge produced a generic "vegetables" tag or a pile of overlapping "leaf" detections (scores 0.33–0.54); latency ~2.5–3.1 s/image on this CPU; the iStock watermark was detected as "text". See `docs/design-thinking/03-ideate.md` §15 for the verdict.

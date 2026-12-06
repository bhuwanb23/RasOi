/**
 * Phase D.1 — pure parser for Mirage output. NO react-native imports: importable by the
 * ts-node spike harness (scripts/spike-d-check.ts) and by the service.
 * Recognised shapes (all observed/expected, none guaranteed):
 *   {"objects":[{"label":"tomato","score":0.9}],"text":["12 May"]}
 *   {"objects":[{"label":"tomato","confidence":0.9}]}        (confidence alias)
 *   fenced ```json ... ``` blocks around either
 * Returns null when nothing confident can be extracted — callers degrade to an empty result,
 * never to a fabricated item.
 */

export interface MirageObject {
  label: string;
  confidence: number; // 0..1, as reported — uncalibrated; never shown to the user
}

export interface MirageOcrText {
  text: string;
  confidence?: number;
}

export function parseMirageOutput(raw: string): { objects: MirageObject[]; ocrTexts: MirageOcrText[] } | null {
  if (!raw || !raw.trim()) return null;
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenceMatch?.[1] ?? raw).trim();

  let obj: any = null;
  try {
    obj = JSON.parse(candidate);
  } catch {
    // Not JSON — try the first {...} span, tolerate trailing prose
    const brace = candidate.match(/\{[\s\S]*\}/);
    if (brace) {
      try {
        obj = JSON.parse(brace[0]);
      } catch {
        return null;
      }
    } else {
      return null;
    }
  }

  const rawObjects: any[] = Array.isArray(obj?.objects) ? obj.objects : Array.isArray(obj?.items) ? obj.items : [];
  const objects: MirageObject[] = [];
  for (const o of rawObjects) {
    const label = typeof o?.label === 'string' ? o.label.trim() : typeof o?.name === 'string' ? o.name.trim() : null;
    if (!label) continue;
    const scoreRaw = o?.confidence ?? o?.score ?? o?.probability ?? 0.5;
    const score = typeof scoreRaw === 'number' && isFinite(scoreRaw) ? Math.max(0, Math.min(1, scoreRaw)) : 0.5;
    objects.push({ label: label.toLowerCase(), confidence: score });
  }

  const rawTexts: any[] = Array.isArray(obj?.text) ? obj.text : Array.isArray(obj?.texts) ? obj.texts : [];
  const ocrTexts: MirageOcrText[] = [];
  for (const t of rawTexts) {
    if (typeof t === 'string' && t.trim()) ocrTexts.push({ text: t.trim() });
    else if (t && typeof t === 'object') {
      const s = typeof t.text === 'string' ? t.text : typeof t.content === 'string' ? t.content : null;
      if (s) ocrTexts.push({ text: String(s).trim(), confidence: typeof t.score === 'number' ? t.score : undefined });
    }
  }
  return { objects, ocrTexts };
}

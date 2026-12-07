#!/usr/bin/env python3
"""
RasOi — technical figure set generator.
Reproducible: `python3 scripts/generate-diagrams.py` regenerates docs/diagrams/*.svg|.png.
Every figure is grounded in the codebase (source file named in each figure footer).
Colour system = A.5 (Kitchen Herb Green + Warm Turmeric on warm off-white).
"""
import pathlib, sys
import cairosvg

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'docs' / 'diagrams'
OUT.mkdir(parents=True, exist_ok=True)

BG, INK, MUT = '#FAFAF5', '#1A1A1A', '#6B6B60'
GREEN, DGREEN, TUR, YELLOWSOFT = '#2E7D32', '#1B5E20', '#F9A825', '#FFF8E1'
BLUE, BLUESOFT, RED, CARD, LINE, SOFT, GREYSOFT = '#1D6FA5', '#E3F2FD', '#B3261E', '#FFFFFF', '#E2E2D8', '#E8F5E9', '#F5F5F5'
FONT = 'DejaVu Sans'

FIGS: list[tuple[str, str]] = []  # (filename, title)

def esc(t):
    return str(t).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')

class Figure:
    def __init__(self, w, h):
        self.w, self.h, self.el = w, h, []
    # primitives ----------------------------------------------------------
    def rect(self, x, y, w, h, fill=CARD, stroke=LINE, sw=1.5, rx=10, dash=None, opacity=1.0):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        self.el.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d} opacity="{opacity}"/>')
    def line(self, x1, y1, x2, y2, stroke=MUT, sw=1.5, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        self.el.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"{d}/>')
    def arrow(self, x1, y1, x2, y2, stroke=MUT, sw=2.0, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        marker = 'url(#arrowG)' if stroke == GREEN else 'url(#arrow)'
        self.el.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}" marker-end="{marker}"{d}/>')
    def text(self, x, y, t, size=18, fill=INK, weight='400', anchor='start', italic=False):
        st = ' font-style="italic"' if italic else ''
        self.el.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{fill}" font-family="{FONT}" text-anchor="{anchor}"{st}>{esc(t)}</text>')
    def chip(self, x, y, t, fill, text_fill='#FFFFFF', size=13, weight='700', pad=10, h=24):
        w = int(len(esc(t)) * size * 0.62) + 2 * pad
        self.rect(x, y, w, h, fill=fill, stroke='none', rx=h // 2)
        self.text(x + w / 2, y + h - 7, t, size=size, fill=text_fill, weight=weight, anchor='middle')
        return w
    def bullet_lines(self, x, y, lines, size=15, fill=INK, gap=None, weight='400'):
        gap = gap or int(size * 1.5)
        for i, ln in enumerate(lines):
            self.text(x, y + i * gap, ln, size=size, fill=fill, weight=weight)
    def box_label(self, x, y, title, sub=None, fill=CARD, stroke=LINE, w=300, h=None, title_fill=INK, sub_fill=MUT, title_size=16, sub_size=13, bold=True):
        lines = [] if sub is None else (sub if isinstance(sub, list) else [sub])
        h = h or (34 + len(lines) * (sub_size + 6) + 10)
        self.rect(x, y, w, h, fill=fill, stroke=stroke, rx=10)
        self.text(x + 14, y + 24, title, size=title_size, fill=title_fill, weight=('700' if bold else '400'))
        yy = y + 44
        for ln in lines:
            self.text(x + 14, yy, ln, size=sub_size, fill=sub_fill)
            yy += sub_size + 6
        return h
    # chrome ----------------------------------------------------------------
    def chrome(self, fig_no, title, subtitle, source, width_note=''):
        self.rect(0, 0, self.w, 64, fill=DGREEN, stroke='none', rx=0)
        self.rect(0, 64, self.w, 6, fill=TUR, stroke='none', rx=0)
        self.text(36, 32, f'FIG {fig_no:02d}', size=15, fill=TUR, weight='800')
        self.text(118, 33, title, size=21, fill='#FFFFFF', weight='800')
        self.text(36, 52, subtitle, size=12.5, fill='#C8E6C9')
        note = f'Source: {source}' + (f'  ·  {width_note}' if width_note else '')
        self.text(36, self.h - 14, note, size=11.5, fill=MUT)
        self.text(self.w - 36, self.h - 14, 'RasOi · Green Shift Hacks 2026', size=11.5, fill=MUT, anchor='end')
    def svg(self):
        head = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}">'
                f'<rect width="{self.w}" height="{self.h}" fill="{BG}"/>'
                '<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
                f'<path d="M 0 0 L 10 5 L 0 10 z" fill="{MUT}"/></marker>'
                '<marker id="arrowG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
                f'<path d="M 0 0 L 10 5 L 0 10 z" fill="{GREEN}"/></marker>'
                '</defs>')
        return head + ''.join(self.el) + '</svg>\n'

def save(fig: Figure, fig_no: int, slug: str, title: str):
    svg_path = OUT / f'fig-{fig_no:02d}-{slug}.svg'
    png_path = OUT / f'fig-{fig_no:02d}-{slug}.png'
    svg_path.write_text(fig.svg(), encoding='utf-8')
    cairosvg.svg2png(url=str(svg_path), write_to=str(png_path), output_width=fig.w)
    FIGS.append((f'fig-{fig_no:02d}-{slug}', title))
    print(f'fig-{fig_no:02d} ✓')

# ════════════ FIG 01 — System context (C4 level 1) ════════════
def fig01():
    f = Figure(1700, 760)
    f.chrome(1, 'System context — RasOi on one phone, nothing else', 'Every capability ships inside the device; there is no backend to own, breach or pay for',
             'app.json · src/lib/ai/aiConfig.ts · README "What this is"')
    # phone body
    f.rect(500, 110, 700, 540, fill=CARD, stroke=GREEN, sw=3, rx=46)
    f.rect(745, 128, 210, 18, fill=CARD, stroke=GREEN, rx=9)   # notch
    f.text(850, 200, 'RasOi', size=44, fill=DGREEN, weight='800', anchor='middle')
    f.text(850, 232, 'the use-it-first kitchen', size=17, fill=MUT, anchor='middle')
    items = ['Type-to-Add (B.6) · Scan gated OFF (D.1)', 'Pantry — SectionList, urgency sections (B.5)',
             'Cook Tonight — 30 curated recipes (B.7)', 'Recipe Detail + pantry overlay (B.8)',
             'Impact — three labelled numbers (B.10)', 'Notifications — local, ≤1/day, no guilt (C.7)']
    f.bullet_lines(560, 280, items, size=17, gap=34)
    f.chip(748, 512, 'SQLite · WAL · v7', GREEN, size=14, pad=16, h=28)
    f.chip(700, 548, 'MMKV (prefs only)', BLUE, size=14, pad=16, h=28)
    # actor
    f.rect(90, 300, 200, 200, fill=SOFT, stroke=GREEN, rx=14)
    f.text(190, 372, 'Household', size=21, weight='800', anchor='middle', fill=DGREEN)
    f.text(190, 402, 'member', size=21, weight='800', anchor='middle', fill=DGREEN)
    f.text(190, 438, 'no account,', size=13, anchor='middle', fill=MUT)
    f.text(190, 456, 'no sign-up', size=13, anchor='middle', fill=MUT)
    f.arrow(290, 400, 498, 400, stroke=GREEN, sw=3)
    f.text(394, 382, 'touch', size=13, fill=MUT, anchor='middle')
    # outside world — nothing
    f.rect(1330, 140, 330, 420, fill=GREYSOFT, stroke=RED, sw=2.5, rx=14, dash='7 5')
    f.text(1495, 196, 'THE INTERNET', size=19, weight='800', anchor='middle', fill=RED)
    f.text(1495, 232, 'there is no path in by default', size=13.5, anchor='middle', fill=INK)
    for i, t in enumerate(['✗ no accounts', '✗ no cloud sync', '✗ no analytics', '✗ no crash reporting', '✗ no ads / IAP', '✗ no server to own']):
        f.text(1362, 278 + i * 46, t, size=16.5, fill=INK)
    f.line(1316, 360, 1206, 360, stroke=RED, sw=2.5, dash='6 4')
    f.text(1261, 352, 'zero paths', size=12, fill=RED, anchor='middle')
    save(f, 1, 'system-context', 'System context — everything on one phone')

# ════════════ FIG 02 — Module topology ════════════
def fig02():
    f = Figure(1700, 1000)
    f.chrome(2, 'Module topology — four concentric layers, one direction of truth',
             'Screens never import the database; stores mediate everything; engines are pure and unit-tested',
             'src/ tree · stores/*.ts · engines/*.ts · lib/database/*.ts')
    layers = [
        ('SCREENS — expo-router', [('Onboarding', 'B.1 · dots · CTA'), ('Home', 'Use Soon queue'), ('Pantry', 'SectionList · E.6'), ('Type-to-Add', 'B.6 · offline'), ('Cook Tonight', 'B.7 · ranked'), ('Impact · Settings', 'B.10 · B.12')], SOFT, GREEN, 108, 238),
        ('STORES — Zustand', [('inventoryStore', 'items · outcomes · UNDO'), ('recipeStore', 'rankings · cook log'), ('impactStore', 'tallies · weekly roll-up'), ('appStore', 'prefs → MMKV persist')], YELLOWSOFT, '#B26A00', 298, 356),
        ('ENGINES — pure functions', [('shelfLife', 'C.1 · classify'), ('recipeScoring', 'C.2 · weights'), ('impactCalculator', 'C.3 · scenario'), ('notificationContent', 'C.7 · payload logic'), ('weeklySummaryGen.', 'C.8 · streakEngine')], '#FFFFFF', MUT, 490, 238),
        ('DATA — lib/database', [('schema.ts', 'DDL · 8 tables + cache'), ('migrations.ts', 'user_version 1→7'), ('queries.ts', 'all SQL · transactions'), ('seed.ts', '50 items · 30 recipes')], BLUESOFT, BLUE, 682, 356),
    ]
    for label, boxes, fill, accent, y, bw in layers:
        f.rect(70, y, 1560, 150, fill=fill, stroke=accent, sw=2, rx=14)
        f.text(88, y + 26, label, size=14, fill=accent, weight='800')
        gap = (1560 - 18 - len(boxes) * bw) / (len(boxes) + 1)
        x = 70 + gap
        for (title, sub) in boxes:
            f.rect(x, y + 44, bw, 80, fill='#FFFFFF', stroke=LINE, rx=8)
            f.text(x + bw / 2, y + 76, title, size=14.5, weight='700', fill=INK, anchor='middle')
            f.text(x + bw / 2, y + 100, sub, size=11, fill=MUT, anchor='middle')
            x += bw + gap
    for y in (258, 448, 640):
        f.arrow(850, y, 850, y + 38, stroke=MUT, sw=2.4)
    f.text(880, 280, 'calls actions; subscribes to selectors', size=12, fill=MUT)
    f.text(880, 470, 'calls getState() actions — no React', size=12, fill=MUT)
    f.text(880, 662, 'SQL only inside queries.ts — no SQL in screens', size=12, fill=MUT)
    save(f, 2, 'module-topology', 'Module topology — screens → stores → engines → data')

# ════════════ FIG 03 — Entity–relationship diagram ════════════
def fig03():
    f = Figure(1720, 1560)
    f.chrome(3, 'Entity–relationship diagram — 9 tables, 6 indexes, zero invented columns',
             'Nullable fields are deliberate: estimated_expiry NULL = unknown; co2e_per_kg NULL = excluded from tallies',
             'src/lib/database/schema.ts (DDL v7, PRAGMA user_version = 7)')
    def table(x, y, w, name, cols, accent, idx=None, note=None):
        f.rect(x, y, w, 44 + len(cols) * 24 + (26 if idx else 0) + (24 if note else 0) + 12,
               fill=CARD, stroke=accent, sw=2, rx=10)
        f.rect(x, y, w, 34, fill=accent, stroke='none', rx=10)
        f.rect(x, y + 17, w, 17, fill=accent, stroke='none', rx=0)
        f.text(x + w / 2, y + 24, name, size=16, weight='800', fill='#FFFFFF', anchor='middle')
        yy = y + 56
        for c in cols:
            f.text(x + 14, yy, c, size=13, fill=INK)
            yy += 24
        if note:
            f.text(x + 14, yy + 2, note, size=11.5, fill=MUT, italic=True)
            yy += 26
        if idx:
            f.text(x + 14, yy + 2, '▪ ' + idx, size=11, fill=DGREEN, weight='700')
        return
    # food_items (top-left)
    table(70, 120, 480, 'food_items', ['id PK · slug UNIQUE', 'name · name_tamil?', 'category CHECK (incl. cooked)', 'unit · price_per_unit_inr',
                                       'shelf_life_{counter,fridge,freezer}_days  (null = unknown)',
                                       'co2e_per_kg?  (null = EXCLUDED, never 0)',
                                       'co2e_category · co2e_note · storage_tip'], GREEN, note='50 curated rows; seeded once')
    # inventory (top-mid-right)
    table(700, 120, 480, 'inventory', ['id PK', 'food_item_id → food_items(id)', 'name · quantity_g (grams!)',
                                       'storage_method CHECK · added_via CHECK', 'status CHECK active|frozen|used|tossed|expired',
                                       'added_date · estimated_expiry? · tip_applied · user_reduce_days', 'muted_until? (v5, "still have" snooze)'],
           TUR, idx='idx_inventory_status · idx_inventory_expiry · idx_inventory_food_item',
           note='+ idx_inventory_item_date (food_item_id, added_date) — v7 E.6')
    # outcomes (mid-left)
    table(70, 620, 480, 'outcomes', ['id PK', 'inventory_id → inventory(id) NOT NULL', 'outcome CHECK used|frozen|tossed|partial_used|still_have',
                                    'outcome_date · kg_involved (g) · kg_counted (g)', 'rupee_value_est · co2e_scenario_kg',
                                    'associated_recipe_id → recipes(id)?'],
           BLUE, idx='idx_outcomes_date', note='written ONLY inside BEGIN/COMMIT (E.1)')
    # recipes (mid-right)
    table(700, 620, 480, 'recipes', ['id PK · slug UNIQUE', 'name · name_tamil?', 'ingredients JSON (food_item_id|null, …)',
                                    'steps JSON · cook_time_minutes', 'is_use_it_up · tags JSON', 'source CHECK curated|gemini'],
           MUT, note='ingredients carry item ids, not FKs — JSON by design')
    # recipe_history (bottom-left)
    table(70, 1050, 480, 'recipe_history', ['id PK', 'recipe_id → recipes(id)', 'date_cooked · ingredients_used JSON',
                                           'user_rating? · was_app_suggested'], MUT, idx='idx_recipe_history_date',
           note='drives the −15 repeat penalty (C.2)')
    # weekly_summary (bottom-mid)
    table(700, 1050, 480, 'weekly_summary', ['id PK · week_start UNIQUE', 'totals (used/frozen/tossed · kg · ₹ · CO₂e)', 'streak_days'], '#BDBDBD',
           note='DEMOTED (6 Dec): optional cache; canonical roll-up is outcomes in TS')
    # settings + meta + cache (right column)
    f.rect(1260, 120, 380, 300, fill=CARD, stroke=LINE, rx=10, sw=2)
    f.text(1274, 152, 'settings (KV)', size=15, weight='800', fill=INK)
    f.bullet_lines(1274, 182, ['key → value TEXT pairs', 'read via appStore/persistence', 'defaults: storage, reduceDays,', 'reminders, digest time', 'remind: DDL keys are app-owned'], size=13.5, gap=22)
    f.rect(1260, 460, 380, 180, fill=CARD, stroke=LINE, rx=10, sw=2)
    f.text(1274, 492, 'meta (KV)', size=15, weight='800', fill=INK)
    f.bullet_lines(1274, 522, ['seed audit — seeds:50,', 'recipes:30, seeded_at', 'guards seedIfNeeded()', 'idempotent re-init safe'], size=13.5, gap=22)
    f.rect(1260, 680, 380, 180, fill=CARD, stroke=LINE, rx=10, sw=2)
    f.text(1274, 712, 'ai_recipe_cache (v6, D.6)', size=15, weight='800', fill=INK)
    f.bullet_lines(1274, 742, ['ingredient_hash PK', 'recipe_json · created_at', '24 h TTL — enforced read-side', 'never required; optional only'], size=13.5, gap=22)
    # FK arrows
    def fk(x1, y1, x2, y2, label):
        f.arrow(x1, y1, x2, y2, stroke=GREEN, sw=2.2)
        f.chip((x1 + x2) / 2 - 90, (y1 + y2) / 2 - 13, label, GREEN, size=11.5, pad=8, h=22)
    fk(700, 255, 550, 255, 'food_item_id')     # inventory → food_items
    fk(310, 640, 310, 500, 'inventory_id')     # outcomes → inventory (approx ys)
    fk(550, 760, 700, 760, 'recipe (opt.)')    # outcomes → recipes
    fk(320, 1050, 851, 856, 'recipe_id')       # history → recipes (bottom-left edge)
    save(f, 3, 'erd', 'Entity–relationship diagram')


def _sequence(f, actors, steps, lifeline_end):
    """Lifelines. actors = list[str]; steps = list[(from_i, to_i, label, kind)]; self-notes anchor inward."""
    n = len(actors)
    lane = (f.w - 220) / (n - 1) if n > 1 else 0
    xs = [110 + i * lane for i in range(n)]
    colors = [DGREEN, '#B26A00', BLUE, MUT]
    head_y = 108
    box_w, box_h = 232, 38
    for i, (a, x) in enumerate(zip(actors, xs)):
        bx = max(20, min(x - box_w / 2, f.w - box_w - 20))
        f.rect(bx, head_y, box_w, box_h, fill=colors[i % len(colors)], stroke='none', rx=8)
        f.text(bx + box_w / 2, head_y + 25, a, size=14, weight='800', fill='#FFFFFF', anchor='middle')
        f.line(x, head_y + box_h, x, lifeline_end, stroke=LINE, sw=2, dash='3 5')
    y0 = head_y + box_h + 34
    gap = (lifeline_end - y0) / max(len(steps), 1)
    y = y0
    for (frm, to, label, kind) in steps:
        if frm == to:
            x = xs[frm]
            note_w = min(340, 360)
            nx = x + 10 if x + note_w + 10 < f.w - 20 else x - note_w - 10
            f.rect(nx, y - 8, note_w, 24, fill=YELLOWSOFT, stroke='#E6C85A', rx=5)
            f.text(nx + 10, y + 9, label, size=11.5, fill=INK)
        else:
            col = (RED if kind == 'err' else GREEN if kind == 'ok' else MUT)
            f.arrow(xs[frm], y, xs[to], y, stroke=col, sw=2.3)
            mid = (xs[frm] + xs[to]) / 2
            f.text(mid, y - 7, label, size=12, fill=(RED if kind == 'err' else INK), anchor='middle', weight='600')
        y += gap

# ════════════ FIG 04 — migration ladder ════════════
def fig04():
    f = Figure(1760, 880)
    f.chrome(4, 'Migration ladder — user_version 1 → 7, every step in one transaction',
             'No production data ever existed at v1/v2; everything later is additive-in-place or table-rebuild-with-copy',
             'src/lib/database/migrations.ts · schema.ts (USER_VERSION = 7) · verify-phase-c')
    steps = [
        ('v1→v3', 'DROP & RECREATE', 'dev-only layout; plain DDL;\nno user data existed', GREYSOFT, RED),
        ('v4', 'ALTER TABLE inventory', 'ADD COLUMN user_reduce_days\nINTEGER NOT NULL DEFAULT 0', BLUESOFT, BLUE),
        ('v5', 'CHECK rebuild + mute', 'outcomes rebuilt with still_have\n+ inventory.muted_until column', YELLOWSOFT, '#B26A00'),
        ('v6', 'ADDITIVE', 'ai_recipe_cache table\n(optional Gemini 24 h cache)', SOFT, GREEN),
        ('v7', 'ADDITIVE INDEX', 'idx_inventory_item_date\n(food_item_id, added_date)', SOFT, GREEN),
    ]
    x = 60
    for i, (ver, kind, body, fill, accent) in enumerate(steps):
        w = 268
        f.rect(x, 300, w, 170, fill=fill, stroke=accent, sw=2, rx=12)
        f.chip(x + 14, 312, ver, accent, size=15, pad=12, h=30)
        f.text(x + 14, 372, kind, size=16, weight='800', fill=INK)
        for j, ln in enumerate(body.split('\n')):
            f.text(x + 14, 398 + j * 20, ln, size=13, fill=INK)
        if i < len(steps) - 1:
            f.arrow(x + w + 2, 385, x + w + 54, 385, stroke=MUT, sw=2.4)
        x += w + 56
    f.text(60, 560, 'Every block runs as BEGIN → migrations → PRAGMA user_version = N → COMMIT (ROLLBACK on any error, then the app fails loud at boot).', size=15, fill=INK, weight='600')
    f.text(60, 592, 'v5 copies every outcomes row into outcomes_new before DROP (SQLite cannot ALTER a CHECK) — zero row loss.', size=13.5, fill=MUT)
    f.rect(60, 622, 1630, 96, fill=CARD, stroke=LINE, rx=10)
    f.text(80, 652, 'Fresh install?', size=15, weight='800', fill=DGREEN)
    f.text(80, 680, 'Nothing migrates — DDL ships v7 directly (IF NOT EXISTS) and PRAGMA user_version = 7 is set once. Both paths converge on the same schema.', size=13.5, fill=INK)
    save(f, 4, 'migration-ladder', 'Migration ladder — one transaction per version')

# ════════════ FIG 05 — outcome write path (sequence) ════════════
def fig05():
    f = Figure(1760, 1080)
    f.chrome(5, "Write path — 'Used' in one tap, one transaction, honest rollback",
             'Exit animation is cosmetics; the transaction is the truth. Failure never leaves a half-written outcome',
             'src/app/(tabs)/inventory.tsx · stores/inventoryStore.ts · lib/database/queries.ts (logOutcome)')
    actors = ['Pantry row / sheet', 'inventoryStore', 'queries.logOutcome', 'SQLite (WAL)']
    _sequence(f, actors, [
        (0, 0, 'tap Used ✔ (row or B.9 sheet)', 'note'),
        (0, 0, 'row slides out ≈180 ms (used/tossed only)', 'note'),
        (0, 1, 'logOutcome(item.id, used)', 'msg'),
        (1, 2, 'BEGIN', 'msg'),
        (2, 3, 'UPDATE inventory SET status=\'used\' WHERE id=?', 'msg'),
        (2, 3, 'INSERT outcomes(inventory_id, \'used\', kg, ₹, CO₂e…)', 'msg'),
        (2, 3, 'COMMIT', 'ok'),
        (2, 1, 'SELECT re-query: getActiveInventory', 'msg'),
        (1, 0, '"Coriander → used ✓ · ~₹2 (est.)" + UNDO (5 s)', 'ok'),
        (0, 0, 'UNDO (opt.): delete outcome row, restore active', 'note'),
    ], 812)
    f.line(60, 845, 1700, 845, stroke=RED, sw=1.4, dash='5 5')
    f.text(60, 878, 'FAILURE BRANCH — any exception (disk full, DB locked, corruption):', size=13.5, weight='800', fill=RED)
    f.text(60, 906, 'ROLLBACK issued → store catch → loadFromDB() resync → snackbar "Not saved — database unavailable" → row reappears as', size=13.5, fill=INK)
    f.text(60, 928, "'active'. No phantom state, no duplicate (alreadyLogged check before write), no silent data loss.", size=13.5, fill=INK)
    f.text(60, 960, 'undoOutcome stays non-atomic by design (documented, out of spec) — flagged, not silently changed (open item).', size=12.5, fill=MUT, italic=True)
    save(f, 5, 'outcome-write-sequence', 'Write path — one transaction, honest rollback')

# ════════════ FIG 06 — type-to-add insert sequence ════════════
def fig06():
    f = Figure(1760, 950)
    f.chrome(6, 'Type-to-Add — keystroke to pantry row, zero network',
             'Debounced LIKE search against 50 curated items; duplicate warn-never-block after v7 index',
             'src/app/manual-add.tsx · lib/database/queries.ts (searchFoodItems, countActiveAddedToday)')
    actors = ['User', 'Type-to-Add screen', 'inventoryStore', 'SQLite']
    _sequence(f, actors, [
        (0, 1, 'types "tom" → 300 ms debounce → searchFoodItems (name LIKE ? ESCAPE)', 'msg'),
        (1, 3, 'SELECT … FROM food_items WHERE name LIKE ? — 50 rows, full scan OK', 'msg'),
        (3, 1, 'match rows; Tamil line hidden (TAMIL_NAMES_VERIFIED=false)', 'ok'),
        (0, 1, 'tap Tomato card → preview: counter 3 d / fridge 10 d (live)', 'note'),
        (1, 1, 'toggle storage → preview recomputes INSTANTLY (pure engine — no DB)', 'note'),
        (0, 1, 'tap "Add tomato ✓"', 'msg'),
        (1, 2, 'addItem(slug=tomato, qty=~1 kg, storage=fridge)', 'msg'),
        (2, 3, 'countActiveAddedToday JOIN (v7 idx_inventory_item_date)', 'msg'),
        (3, 2, '0 → insert; ≥1 → screen shows "already added today — Add another? [Add anyway]"', 'ok'),
        (2, 3, 'insert inventory row (status=active) + meta audit untouched', 'msg'),
        (2, 2, 'set items; refresh Use-Soon cache; refreshNotificationSchedules()', 'note'),
        (1, 0, '"Tomato added ✓" snackbar; row enters with ≈220 ms slide-in (lastAddedId)', 'ok'),
    ], 812)
    save(f, 6, 'type-to-add-sequence', 'Type-to-Add — clean insert path')

# ════════════ FIG 07 — shelf-life decision flow ════════════
def fig07():
    f = Figure(1760, 1080)
    f.chrome(7, 'Shelf-life engine — decision flow, never a fabricated date',
             'Pure function; unknown input → unknown output → "check before use" (grey), never red, never green',
             'src/lib/engines/shelfLife.ts (calculateShelfLife · getUrgency)')
    # input box
    f.box_label(70, 110, 'INPUT', ['foodItem: { counter, fridge, freezer days }', 'storageMethod · addedDate (ISO)',
                                    'userReduceDays (0/1/2, floor, ≥0)', 'tipApplied? (user tick, ×1.1–1.5)'], w=430, fill=CARD, stroke=BLUE)
    # step 1 diamond → base lifetime
    f.rect(640, 118, 400, 200, fill=BLUESOFT, stroke=BLUE, sw=2, rx=12)
    f.text(660, 150, 'STEP 1 — base lifetime', size=14, weight='800', fill=BLUE)
    f.bullet_lines(660, 180, ['fridge → shelfLifeFridgeDays', 'counter → shelfLifeCounterDays', 'freezer → freezerDays ?? counter', '(freezerFallback=true, disclosed)'], size=14.5, gap=27)
    f.arrow(500, 215, 640, 215, stroke=MUT, sw=2.4)
    # unknown branch
    f.rect(1180, 130, 480, 180, fill=GREYSOFT, stroke=MUT, sw=2, rx=12)
    f.text(1202, 162, 'UNKNOWN (base == null)', size=14, weight='800', fill=MUT)
    f.bullet_lines(1202, 192, ['expiry = "" · daysRemaining = NaN', 'UI: grey chip "check before use"', 'never a date, never urgency color'], size=14.5, gap=27)
    f.arrow(1040, 215, 1180, 215, stroke=MUT, sw=2.2)
    f.text(1110, 198, 'if null', size=13, fill=MUT, anchor='middle')
    # step 2 tip
    f.rect(640, 400, 400, 130, fill=YELLOWSOFT, stroke='#B26A00', sw=2, rx=12)
    f.text(660, 432, 'STEP 2 — tip heuristic (opt-in)', size=14, weight='800', fill='#B26A00')
    f.bullet_lines(660, 462, ['multiplier only if user ticks', '×1.5/1.4/1.2/1.3/1.1 (seed)', 'always disclosed in method string'], size=14.5, gap=27)
    f.arrow(840, 318, 840, 400, stroke=MUT, sw=2.4)
    # step 3 reduce
    f.rect(640, 600, 400, 110, fill=YELLOWSOFT, stroke='#B26A00', sw=2, rx=12)
    f.text(660, 632, 'STEP 3 — user caution', size=14, weight='800', fill='#B26A00')
    f.bullet_lines(660, 662, ['final = max(0, afterTip − userReduceDays)', 'userReduceDays is the ONLY climate knob'], size=14.5, gap=27)
    f.arrow(840, 530, 840, 600, stroke=MUT, sw=2.4)
    # step 4 dates
    f.rect(1080, 400, 560, 130, fill=SOFT, stroke=GREEN, sw=2, rx=12)
    f.text(1102, 432, 'STEP 4–5 — dates & days', size=14, weight='800', fill=DGREEN)
    f.bullet_lines(1102, 462, ['expiry = added + final × 86_400_000', 'daysRemaining = floor((expiry−today)/864e5)', 'floor: due today reads 0  → "use today"'], size=14.5, gap=27)
    f.arrow(1040, 465, 1080, 465, stroke=MUT, sw=2.4)
    f.arrow(840, 710, 840, 760, stroke=MUT, sw=2.4)
    # urgency class
    f.rect(70, 800, 1620, 140, fill=CARD, stroke=GREEN, sw=2, rx=12)
    f.text(90, 830, 'URGENCY CLASSIFICATION — getUrgency(daysRemaining)  (single source for chips + sections)', size=14, weight='800', fill=DGREEN)
    cells = [('null → frozen', '❄️ chip · freezer section · no date', BLUE), ('NaN → critical', 'unknown errs to use-now', RED),
             ('≤ 0 → critical', '"use today (est.)" red chip', RED), ('1–4 → warning', '"~N days left" amber chip', '#B26A00'), ('> 4 → safe', '"~N days left" green chip', GREEN)]
    x = 90
    for label, sub, accent in cells:
        f.rect(x, 856, 290, 66, fill='#FFFFFF', stroke=accent, sw=2, rx=8)
        f.text(x + 145, 882, label, size=15, weight='800', fill=accent, anchor='middle')
        f.text(x + 145, 904, sub, size=11.5, fill=MUT, anchor='middle')
        x += 316
    save(f, 7, 'shelf-life-flow', 'Shelf-life engine — decision flow')

# ════════════ FIG 08 — recipe scoring pipeline ════════════
def fig08():
    f = Figure(1760, 980)
    f.chrome(8, 'Recipe scoring — urgency-weighted, deterministic, fully disclosed',
             'Same inventory ⇒ same ranking, every time. Weights are hand-tuned heuristics — never sold as science',
             'src/lib/engines/recipeScoring.ts (scoreRecipes) · types/engine.ts (ScoredRecipe)')
    # stages
    stages = [
        ('30 curated recipes', 'is_use_it_up = 1 · always shown, nothing hidden', CARD, MUT, 70),
        ('Active inventory', 'status = "active" only · frozen/used/tossed excluded', CARD, MUT, 402),
        ('Match ingredients', 'food_item_id (int) first → lowercase-name fallback · staples (null id) never matched', CARD, MUT, 734),
        ('Weighted score', 'see table below', YELLOWSOFT, '#B26A00', 1066),
        ('Clamp · stable sort', 'score ≥ 0 · tie-break: id ASC · order fully determined', SOFT, GREEN, 1398),
    ]
    for title, sub, fill, accent, x in stages:
        f.rect(x, 110, 290, 132, fill=fill, stroke=accent, sw=2, rx=12)
        f.text(x + 15, 144, title, size=15.5, weight='800', fill=INK)
        words, line, yy = sub.split(' '), '', 172
        for w in words:
            if len(line) + len(w) + 1 > 38:
                f.text(x + 15, yy, line, size=12, fill=MUT); yy += 18; line = w
            else:
                line = (line + ' ' + w).strip()
        f.text(x + 15, yy, line, size=12, fill=MUT)
    for x in (360, 692, 1024, 1356):
        f.arrow(x, 176, x + 40, 176, stroke=MUT, sw=2.4)
    # scoring table
    f.rect(70, 330, 1620, 420, fill=CARD, stroke=LINE, sw=2, rx=12)
    f.text(90, 366, 'THE SCORE (per recipe, per render)', size=15, weight='800', fill=DGREEN)
    rows = [
        ('+10', 'matched item due today or overdue (days ≤ 0)', 'per matched item'),
        ('+5', 'matched item ≤ 2 days left', 'per matched item'),
        ('+2', 'matched item ≤ 4 days left', 'per matched item'),
        ('+0.5', 'matched item safe (> 4 days)', 'per matched item'),
        ('+3', 'match bonus per matched ingredient', 'per matched ingredient'),
        ('−8', 'per MISSING required ingredient (food_item_id present in recipe, absent in pantry)', 'subtract'),
        ('−15', 'recently cooked (caller passes last 5 recipe ids)', 'subtract (AI fallback id −1 never matches)'),
    ]
    y = 400
    for pts, desc, kind in rows:
        accent = GREEN if pts.startswith('+') else RED
        f.chip(90, y, pts, accent, size=14, pad=12, h=28)
        f.text(180, y + 20, desc, size=13.5, fill=INK)
        y += 44
    f.text(90, y + 14, 'Honesty: scoreExplanation string is always rendered on the card ("Uses 2 expiring item(s): … · Missing: Coconut"). #1 BEST MATCH badge only when top score > 0.', size=13, fill=MUT, italic=True)
    save(f, 8, 'recipe-scoring', 'Recipe scoring — deterministic weighted match')

# ════════════ FIG 09 — impact math contract ════════════
def fig09():
    f = Figure(1760, 1080)
    f.chrome(9, 'Impact math contract — outcome → kg / ₹ / CO₂e, in one table',
             'tossed & partial_used contribute ZERO impact; frozen is a save, not a consumption; low bound is ALWAYS 0.0',
             'src/lib/engines/impactCalculator.ts (calculateOutcomeImpact) · queries.ts (getOutcomeRows)')
    headers = ['Outcome', 'kg_counted', '₹ (est.)', 'CO₂e scenario', 'Counts as "used"']
    xs = [90, 430, 640, 830, 1240]
    for (h, x) in zip(headers, xs):
        f.text(x, 130, h, size=14, weight='800', fill=DGREEN)
    rows = [
        ('used',       'quantity (g)', 'qty × ₹/kg\n(or count × ₹/piece)', 'kg × OWID factor (NULL factor → 0 + excluded from denominator)', 'YES +1', GREEN),
        ('frozen',     'quantity (g)', '0 — not consumed yet', '0 — food not consumed', 'YES +1 (toward itemsUsed)', BLUE),
        ('tossed',     '0', '0', '0', 'NO — denominator only', '#616161'),
        ('partial_used','0', '0 (portion unknown)', '0 (portion unknown)', 'NO — denominator only', '#B26A00'),
        ('still_have', '0', '0', '0', 'NO — row exists, status stays active', MUT),
    ]
    y = 162
    for (a, b, c, d, e, accent) in rows:
        f.line(70, y - 10, 1700, y - 10, stroke=LINE, sw=1.2)
        f.chip(90, y, a, accent, size=14, pad=12, h=28)
        f.text(430, y + 19, b, size=13, fill=INK)
        for li, ln in enumerate(c.split('\n')):
            f.text(640, y + 19 + li * 17, ln, size=12.5, fill=INK)
        # wrap CO2 cell
        words, line, yy = d.split(' '), '', y + 19
        for w in words:
            if len(line) + len(w) + 1 > 46:
                f.text(830, yy, line, size=12.5, fill=INK); yy += 17; line = w
            else:
                line = (line + ' ' + w).strip()
        f.text(830, yy, line, size=12.5, fill=INK)
        f.text(1240, y + 19, e, size=13, fill=INK)
        y += 76
    f.line(70, y + 6, 1700, y + 6, stroke=LINE, sw=1.2)
    f.rect(70, y + 26, 1630, 220, fill=CARD, stroke=BLUE, sw=2, rx=12)
    f.text(90, y + 60, 'AGGREGATION (computeImpactSummary)', size=14, weight='800', fill=BLUE)
    f.bullet_lines(90, y + 92, [
        'itemsUsed = Σ(used) + Σ(frozen)  ·  itemsTotal = ALL outcome rows (denominator)',
        'foodCookedRupees = Σ over used rows only   ·   co2eHigh = Σ over used rows only',
        'co2eLow = 0.0 — ALWAYS (no scenario exceeds it)   ·   co2eIncluded / usedCount expose factor coverage as "Factors cover N of M"',
        'weekly roll-up computed in TypeScript from outcome rows — the weekly_summary table is DEMOTED (cache only, never read/written)',
    ], size=14, gap=30)
    save(f, 9, 'impact-math', 'Impact math — one table, zero invented numbers')

for fn in [fig07, fig08, fig09]:
    pass

# ════════════ FIG 10 — notification pipeline ════════════
def fig10():
    f = Figure(1760, 1000)
    f.chrome(10, 'Notification pipeline — one daily check, zero guilt, airplane-safe',
             'Foreground path is the reliable one; background task is best-effort by design. Delivery on device remains UNVERIFIED',
             'src/lib/engines/notificationScheduler.ts · notificationContent.ts · settings.tsx')
    f.box_label(70, 108, 'TRIGGER', ['app foreground (open)', 'inventory write (any)', 'background fetch — 12 h best effort', 'settings change (re-arm)'], w=330, fill=CARD, stroke=BLUE)
    f.arrow(400, 240, 480, 240, stroke=MUT, sw=2.4)
    steps = [
        ('refreshNotificationSchedules()', 'cancelAllScheduledNotificationsAsync — wipes BOTH alerts atomically, then re-adds', YELLOWSOFT, '#B26A00'),
        ('getExpiringSoon(≤1 day)', 'SQLite read — only items due; snoozed rows excluded (muted_until ≥ today)', SOFT, GREEN),
        ('ensurePermission()', 'lazy ask on first schedule · denied → nothing scheduled, app fully works (never blocks)', CARD, MUT),
        ('buildDailyAlert (pure)', '1 item → named + "Use today (est.)" · N → "N items expiring soon" · 0 → null', CARD, MUT),
        ('scheduleNotificationAsync', 'trigger: null (immediate, when due on next refresh) · ≤ 1 / day', SOFT, GREEN),
    ]
    y = 108
    for i, (t, d, fill, accent) in enumerate(steps):
        f.rect(480, y, 760, 118, fill=fill, stroke=accent, sw=2, rx=12)
        f.chip(500, y + 12, f'{i+1}', accent, size=13, pad=8, h=24)
        f.text(548, y + 30, t, size=15.5, weight='800', fill=INK)
        words, line, yy = d.split(' '), '', y + 58
        for w in words:
            if len(line) + len(w) + 1 > 68:
                f.text(500, yy, line, size=13, fill=MUT); yy += 19; line = w
            else:
                line = (line + ' ' + w).strip()
        f.text(500, yy, line, size=13, fill=MUT)
        if i < len(steps) - 1:
            f.arrow(860, y + 118, 860, y + 148, stroke=MUT, sw=2.4)
        y += 150
    f.box_label(1330, 108, 'SUNDAY CLEAR-OUT', ['title: "Weekly kitchen check" (sunday)', 'body: count + names', 'fires Sunday 10:00 only', 'no guilt copy — ever'], w=340, fill=CARD, stroke=BLUE)
    f.box_label(1330, 340, 'OS-DENIED PATH', ['Settings → switches greyed', '"Notifications are disabled', 'in system settings."', 'app works fully; no nag'], w=340, fill=GREYSOFT, stroke=MUT)
    f.box_label(1330, 572, 'HARD RULES', ['≤ 1 notification / day', 'no guilt language', 'snoozed = muted_until', 'delivery UNVERIFIED on device'], w=340, fill=CARD, stroke=RED)
    save(f, 10, 'notification-pipeline', 'Notification pipeline — local, quiet, honest')

# ════════════ FIG 11 — cook logged sequence ════════════
def fig11():
    f = Figure(1760, 880)
    f.chrome(11, '"I cooked this!" — one button, honestly recorded',
             'History is never blocked by missing pantry matches; repeat-cooking is penalized at re-score time, not here',
             'src/stores/recipeStore.ts (markRecipeCooked) · lib/database/queries.ts')
    actors = ['Recipe Detail', 'recipeStore', 'queries', 'SQLite (WAL)']
    _sequence(f, actors, [
        (0, 1, 'tap "I cooked this!"', 'msg'),
        (1, 2, 'getRecipeIdBySlug(slug)', 'msg'),
        (2, 3, 'SELECT id FROM recipes WHERE slug = ?', 'msg'),
        (3, 2, 'recipe_id', 'ok'),
        (1, 2, 'INSERT recipe_history (date_cooked, was_app_suggested=1)', 'msg'),
        (2, 3, 'INSERT row — even with ZERO pantry matches', 'msg'),
        (1, 2, 'matched ACTIVE inventory (earliest expiry first)', 'msg'),
        (1, 1, 'for each match → logOutcome(id, "used") — atomic', 'note'),
        (1, 2, 'refresh: recipe cache · impact tally · notifications', 'msg'),
        (1, 0, '"Great! Logging as used" snackbar (5 s)', 'ok'),
        (0, 0, 'Already-used items are inert (alreadyLogged → "Already recorded"), never duplicated', 'note'),
    ], 640)
    f.rect(60, 660, 1640, 110, fill=SOFT, stroke=GREEN, sw=2, rx=12)
    f.text(80, 694, 'WHY HISTORY NEVER LIES', size=14, weight='800', fill=DGREEN)
    f.text(80, 722, 'The cook is recorded from the recipe alone. Inventory writes are best-effort per matched item and are idempotent; a re-tap cannot double-log an item, and a missing pantry match cannot block the history row.', size=14, fill=INK)
    save(f, 11, 'cook-sequence', 'Cook logging — history first, outcomes idempotent')

# ════════════ FIG 12 — state & persistence split ════════════
def fig12():
    f = Figure(1760, 920)
    f.chrome(12, 'State vs persistence — what lives where, and why',
             'Rehydration on cold start: MMKV (sync) first, SQLite migrate+seed gated behind splash; MMKV never gates on DB',
             'src/stores/*.ts · lib/mmkv.ts · app/_layout.tsx (splash hold)')
    cols = [
        ('IN MEMORY — Zustand (dies with process)', [
            ('inventoryStore.items', 'active rows, urgency-ordered · loadFromDB() re-reads on every open'),
            ('inventoryStore.lastAddedId', 'entry animation channel · cleared on mount/unmount'),
            ('recipeStore (ranked)', 'recomputed from pantry on every inventory change'),
            ('impactStore.weeks / allTime', 'rebuilt from outcomes via getOutcomeRows'),
            ('scanStore', 'phase, detections — memory only, never persisted'),
        ], SOFT, GREEN, 70),
        ('MMKV — synchronous kv (sub-ms)', [
            ('appStore prefs', 'hasOnboarded · storage · −1/−2 days · reminders on/off · 08:00 · sunday'),
            ('persisted as JSON', 'createJSONStorage · name "app-store" · rehydrates before first render'),
            ('NEVER gated on DB', 'app boots with prefs even if SQLite fails (fallback + error screen)'),
        ], YELLOWSOFT, '#B26A00', 640),
        ('SQLite — canonical, WAL', [
            ('8 tables + ai_recipe_cache', 'food_items · inventory · outcomes · recipes · recipe_history · weekly_summary (demoted) · settings · meta'),
            ('The only writer: queries.ts', 'every SQL statement lives there — screens never see SQL'),
            ('user_version = 7', 'migrate → seed (meta flag) → stores warm → splash hides'),
        ], BLUESOFT, BLUE, 1210),
    ]
    for title, rows, fill, accent, x in cols:
        f.rect(x, 108, 500, 640, fill=fill, stroke=accent, sw=2, rx=14)
        f.text(x + 20, 142, title, size=13.5, weight='800', fill=accent)
        yy = 190
        for (t, d) in rows:
            f.rect(x + 18, yy, 464, 96, fill='#FFFFFF', stroke=LINE, rx=8)
            f.text(x + 34, yy + 27, t, size=14.5, weight='700', fill=INK)
            words, line, ly = d.split(' '), '', yy + 50
            for w in words:
                if len(line) + len(w) + 1 > 54:
                    f.text(x + 34, ly, line, size=12, fill=MUT); ly += 16; line = w
                else:
                    line = (line + ' ' + w).strip()
            f.text(x + 34, ly, line, size=12, fill=MUT)
            yy += 112
    save(f, 12, 'state-vs-persistence', 'State vs persistence — three lifetimes, one source of truth')

# ════════════ FIG 13 — failure & rollback matrix ════════════
def fig13():
    f = Figure(1760, 1000)
    f.chrome(13, 'Failure & rollback matrix — every failure has a named, visible outcome',
             'Nothing is swallowed. Every row ends in either "user told, nothing half-written" or "deterministic retry"',
             'stores · queries.ts · _layout.tsx · seed.ts · ai/geminiService.ts')
    headers = ['Failure', 'Detected where', 'User sees', 'State after']
    xs = [70, 480, 830, 1290]
    for h, x in zip(headers, xs):
        f.text(x, 120, h, size=14.5, weight='800', fill=DGREEN)
    rows = [
        ('Outcome write throws', 'inventoryStore.logOutcome catch', '"Not saved — database unavailable"', 'Row reappears; DB resynced', RED),
        ('Seed fails on first boot', 'SQLiteProvider onInit reject', 'ErrorFallback + retry button', 'Nothing seeded; clean retry', RED),
        ('Splash never hides', '10 s fail-safe timer', 'Splash hides anyway (log warning)', 'App opens; stores re-sync on mount', '#B26A00'),
        ('Duplicate tap of "I cooked this!"', 'logOutcome alreadyLogged (idempotent)', '"Already recorded — nothing changed"', 'One outcome row, never two', '#B26A00'),
        ('Duplicate add (same item today)', 'countActiveAddedToday ≥ 1', '"…was already added today. Add another? [Add anyway]"', 'Adds only on explicit tap', '#B26A00'),
        ('Gemini call fails / no key / cooldown', 'geminiService + isGeminiEnabled()', 'Inline error; curated list works', 'No cache entry; quota untouched', MUT),
        ('Notifications permission denied', 'getPermissionsAsync', 'Switches greyed + system-settings note', 'Nothing scheduled; app works', MUT),
        ('undoOutcome mid-flight crash', '(accepted — documented)', 'Possible stale row until next resync', 'Flagged; not silently changed', MUT),
    ]
    y = 150
    for (a, b, c, d, accent) in rows:
        f.line(70, y, 1700, y, stroke=LINE, sw=1.2)
        f.text(70, y + 28, a, size=13, weight='700', fill=accent)
        words, line, yy = b.split(' '), '', y + 28
        for w in words:
            if len(line) + len(w) + 1 > 38:
                f.text(480, yy, line, size=12.5, fill=INK); yy += 17; line = w
            else:
                line = (line + ' ' + w).strip()
        f.text(480, yy, line, size=12.5, fill=INK)
        f.text(830, y + 28, c, size=12.5, fill=INK)
        f.text(1290, y + 28, d, size=12.5, fill=INK)
        y += 96
    save(f, 13, 'failure-matrix', 'Failure & rollback matrix')

# ════════════ FIG 14 — release pipeline ════════════
def fig14():
    f = Figure(1760, 900)
    f.chrome(14, 'Release pipeline — from source tree to submitted APK',
             'EAS build needs your account/quota; every gate before it is reproducible in this repo',
             'eas.json · package.json scripts · docs/E7-physical-test.md · plans/00-execution-master-plan.md')
    steps = [
        ('Source on master', 'tagged v1.0.0-hackathon (local)', CARD, MUT),
        ('Verify gates', 'tsc --noEmit · verify:phase-c · verify:phase-d — all green', SOFT, GREEN),
        ('Metro export', 'expo export --platform android → bundle parses (exit 0)', SOFT, GREEN),
        ('Local prebuild check', 'expo prebuild --platform android --no-install', SOFT, GREEN),
        ('EAS build', 'production profile · APK · autoIncrement · needs YOUR EAS login', YELLOWSOFT, '#B26A00'),
        ('Physical device test', 'docs/E7-physical-test.md — Tests 1–9 + 10 perf targets', YELLOWSOFT, '#B26A00'),
        ('Record demo · Devpost', 'F.1 script → F.2 record → F.4 story → F.9 grep → F.10 submit', CARD, MUT),
    ]
    y = 108
    for i, (t, d, fill, accent) in enumerate(steps):
        w = 1500 - 0
        f.rect(70, y, w, 84, fill=fill, stroke=accent, sw=2, rx=12)
        f.chip(90, y + 26, f'{i+1}', accent, size=14, pad=10, h=30)
        f.text(150, y + 34, t, size=16, weight='800', fill=INK)
        f.text(150, y + 56, d, size=13, fill=MUT)
        f.text(1520, y + 50, f'0{i+1}', size=26, weight='800', fill=LINE, anchor='end')
        if i < len(steps) - 1:
            f.arrow(845, y + 84, 845, y + 108, stroke=MUT, sw=2.4)
        y += 108
    save(f, 14, 'release-pipeline', 'Release pipeline — what is proven vs what is pending')


# ════════════ FIG 15 — AI feature gate ════════════
def fig15():
    f = Figure(1760, 980)
    f.chrome(15, 'AI gate — Tier 2 ships dark, by source, not by config',
             'Three flags, one file, all false by default. Flags flip only on the build that earned them — reviewable one-line diffs',
             'src/lib/ai/aiConfig.ts (AI_CONFIG) · src/lib/ai/geminiService.ts · screens gating on isGeminiEnabled()')
    # three flag cards
    flags = [
        ('mirageEnabled', 'Camera vision / scan tab', ['B.3 Scan tab → isMirageEnabled()', 'B.4 Scan results → isOCREnabled()', 'B.12 Settings → "no AI vision in this build"'], 'spike: accuracy ≥ 80% AND real-package OCR ≥ 3/5', RED),
        ('geminiEnabled', '"Chef suggestions" AI card', ['B.7 Cook Tonight → AI card hidden', 'isGeminiEnabled() false by default', 'Settings shows AI as "not in this build"'], 'API key configured AND one live generation verified', RED),
        ('ocrEnabled', 'Expiry-date OCR on packaging', ['B.4 Scan results → never displays OCR date', 'gated with mirage', 'no speculative UI anywhere'], 'D.4 real-package OCR re-test passes', RED),
    ]
    x = 70
    for name, what, readers, gate, accent in flags:
        f.rect(x, 112, 505, 480, fill=CARD, stroke=accent, sw=2, rx=14)
        f.text(x + 22, 146, 'AI_CONFIG.' + name, size=17, weight='800', fill=INK, )
        f.chip(x + 22, 160, 'DEFAULT: false', accent, size=13, pad=10, h=26)
        f.text(x + 22, 224, what, size=13, weight='700', fill=DGREEN)
        f.text(x + 22, 262, 'READ BY', size=12, weight='800', fill=MUT)
        yy = 292
        for r in readers:
            words, line, ly = r.split(' '), '', yy
            for w in words:
                if len(line) + len(w) + 1 > 48:
                    f.text(x + 36, ly, line, size=12.5, fill=INK); ly += 18; line = w
                else:
                    line = (line + ' ' + w).strip()
            f.text(x + 36, ly, line, size=12.5, fill=INK)
            yy = ly + 24
        f.line(x + 22, 430, x + 483, 430, stroke=LINE, sw=1.2)
        f.text(x + 22, 456, 'FLIPS ONLY WHEN', size=12, weight='800', fill=MUT)
        words, line, yy = gate.split(' '), '', 482
        for w in words:
            if len(line) + len(w) + 1 > 46:
                f.text(x + 22, yy, line, size=13, weight='700', fill=accent); yy += 19; line = w
            else:
                line = (line + ' ' + w).strip()
        f.text(x + 22, yy, line, size=13, weight='700', fill=accent)
        x += 540
    f.rect(70, 640, 1620, 190, fill=SOFT, stroke=GREEN, sw=2, rx=14)
    f.text(90, 678, 'HARD GUARANTEES — STRUCTURAL, NOT BEHAVIOURAL', size=15, weight='800', fill=DGREEN)
    f.bullet_lines(90, 716, [
        'No persistence by design: a fresh install / rebuild starts Tier 1. There is no flag in MMKV, SQLite, or .env — flags live in source and flip only in review.',
        'Gemini path writes nothing to pantry or impact: it renders suggestions next to curated ones, labeled "Chef suggestion · AI", and its cache (ai_recipe_cache) is scoped to GET-recipes reads only.',
        'Enabling any flag without its gate passing is a process violation — the app must ship dark rather than demo-lit.',
    ], size=14, gap=32)
    save(f, 15, 'ai-gate', 'AI gate — flags dark by default, Tier 1 is the product')

# ════════════ FIG 16 — Cold start & seed audit ════════════
def fig16():
    f = Figure(1760, 1000)
    f.chrome(16, 'Cold start — splash-gated migration, one audited seed',
             'Fail loud at boot, never half-migrated. Seed is idempotent and audited in meta; app never blocks on a second run',
             'app/_layout.tsx · lib/database/migrations.ts · seed.ts (SEED_VERSION=3) · meta table')
    steps = [
        ('Process launch', 'Expo/RN starts; splash screen held', CARD, MUT),
        ('MMKV hydrate (sync)', 'hasOnboarded · storage prefs · reminder settings — app renders behind splash immediately', YELLOWSOFT, '#B26A00'),
        ('SQLite open (WAL)', 'user_version read; migrations run one transaction per version step (≤ v7)', YELLOWSOFT, '#B26A00'),
        ('seedIfNeeded()', 'meta.seed_version == "3"? → skip. Else: BEGIN · DELETE recipes/food_items · INSERT 50 + 30 · meta seed_version/seeded_at · COMMIT (ROLLBACK on error → boot fails loud)', SOFT, GREEN),
        ('Stores warm', 'loadFromDB() — inventory · rankings · impact from SQLite; MMKV prefs already hydrated', SOFT, GREEN),
        ('Splash hides', 'fail-safe: 10 s timer hides splash regardless; error → ErrorFallback with retry', CARD, MUT),
    ]
    y = 110
    for i, (t, d, fill, accent) in enumerate(steps):
        f.rect(70, y, 1150, 106, fill=fill, stroke=accent, sw=2, rx=12)
        f.chip(92, y + 33, f'{i+1}', accent, size=15, pad=10, h=32)
        f.text(160, y + 36, t, size=17, weight='800', fill=INK)
        words, line, yy = d.split(' '), '', y + 64
        for w in words:
            if len(line) + len(w) + 1 > 112:
                f.text(160, yy, line, size=13, fill=MUT); yy += 19; line = w
            else:
                line = (line + ' ' + w).strip()
        f.text(160, yy, line, size=13, fill=MUT)
        if i < len(steps) - 1:
            f.arrow(600, y + 106, 600, y + 132, stroke=MUT, sw=2.4)
        y += 132
    f.box_label(1270, 110, 'META AUDIT ROW', ['seeded_at: 2026-…', 'seed_version: 3', '— from meta table', 'verifiable on-device,', 'no telemetry needed'], w=410, fill=CARD, stroke=BLUE, sub_size=14)
    f.box_label(1270, 430, 'FAILURE RULE', ['any migration', 'or seed throws', '⇒ ROLLBACK +', 'boot fails loud +', 'ErrorFallback + retry'], w=410, fill=GREYSOFT, stroke=RED, sub_size=14)
    save(f, 16, 'cold-start-seed', 'Cold start — one transaction per version, one audited seed')

if __name__ == '__main__':
    for fn in [fig01, fig02, fig03, fig04, fig05, fig06, fig07, fig08, fig09, fig10, fig11, fig12, fig13, fig14, fig15, fig16]:
        fn()
    print(len(FIGS), 'figures rendered ->', OUT)


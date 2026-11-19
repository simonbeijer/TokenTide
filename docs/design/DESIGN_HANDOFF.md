# TokenTide – Design handoff

Source canvas: https://claude.ai/artifact/Nekm5bnXYv1rRBi7wecHzc

This file describes the look only. PLAN.md decides function. If the two conflict, follow PLAN.md and use the styles below for the result.

Stack target: Electron + React + TypeScript. Plain CSS (or CSS modules). No UI library.

---

## 1. Look in one line

Dark gray, monospace, sharp corners, thin 1 px lines, green "pixel" bars. Quiet and compact. No icons, no status tags, no rounded corners.

---

## 2. Tokens

```css
:root {
  /* color */
  --bg: #1E1E1E;          /* window */
  --bg-input: #161616;    /* inputs, textarea */
  --line: #3A3A3A;        /* borders, box frames */
  --line-soft: #2A2A2A;   /* row dividers */
  --text: #E6E6E6;
  --dim: #8E8E8E;         /* secondary text, labels */
  --green: #3FD46A;       /* bars, primary button, checked controls */
  --on-green: #0E1A11;    /* text on green */
  --track: #1A221C;       /* empty bar background */

  /* type */
  --font: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;
  --fs-s: 11px;   /* box titles */
  --fs-m: 12px;   /* labels, secondary, buttons, inputs */
  --fs-l: 13px;   /* primary row text, app title */

  /* layout */
  --win-w: 560px;
  --gap-section: 22px;
  --radius: 0;
}
```

Font: JetBrains Mono, weights 400 / 500 / 700. Ship it with the app (do not load Google Fonts at runtime). Fall back to SF Mono.

---

## 3. Window

| Property | Value |
|---|---|
| Width | 560 px. Height grows with content. |
| Background | `--bg` |
| Border | 1 px `--line`, no radius |
| Padding | 14px 16px 18px |
| Sections | Flex column, gap 22 px |

Electron: frameless `BrowserWindow`, `width: 560`, `transparent: false`, `backgroundColor: '#1E1E1E'`. Resize the height to the content when the add form opens or closes.

### Header

- Left: `TOKENTIDE`, 13 px, weight 700, `letter-spacing: 0.14em`.
- Right: day and time, for example `Sat 12:50`, 12 px, `--dim`.
- Bottom border 1 px `--line`, padding-bottom 10 px.

### Order inside the window

1. Header
2. Sessions box
3. Schedule box
4. `+ Add` button
5. Add form (only when open, directly under the button)
6. Log box (only when all runs are finished)

---

## 4. Box (section frame)

Every section is a box with its title sitting on the top border, like a `fieldset` legend.

```css
.box {
  position: relative;
  border: 1px solid var(--line);
  padding: 18px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.box > .box-title {
  position: absolute;
  top: -8px;
  left: 10px;
  margin: 0;
  padding: 0 6px;
  background: var(--bg);   /* hides the border behind the text */
  font-size: var(--fs-s);
  font-weight: 500;
  line-height: 14px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--dim);
}
```

Box titles in use: `SESSIONS`, `SCHEDULE`, `NEW RUN`, `NEW WAKE`, `LOG`.
List boxes (Schedule, Log) use padding `18px 16px 10px` and gap 0.

---

## 5. Sessions box

Placement is the same as Claude's usage page: name on the left, bar in the middle, value on the right.

```css
.session-row {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr) 96px;
  align-items: center;
  gap: 18px;
}
.session-name  { font-size: var(--fs-l); color: var(--text); margin: 0; }
.session-sub   { font-size: var(--fs-m); color: var(--dim);  margin: 3px 0 0; }
.session-right { font-size: var(--fs-m); color: var(--dim);  margin: 0; text-align: right; }
```

| Row | Left (name / sub) | Middle | Right |
|---|---|---|---|
| Current window | `Current window` / `10:00–15:00` | Bar, filled to elapsed % | `2h 10m left` |
| Next window | `Next window` / `15:00–20:00` | Bar, empty | `in 2h 10m` |
| Weekly reset | `Weekly reset` / `Fri 06:00` | **Nothing** (empty cell) | `in 4 days` |

Weekly reset has no bar. It shows only the time and the time left.

Text formats:
- Time left: `2h 10m left`, `45m left`.
- Time until: `in 2h 10m`, `in 4 days`, `in 1 day`.
- Window span: `HH:MM–HH:MM` with an en dash.

### Pixel bar

Green fill cut into thin blocks. Empty part is a faint green dot grid. No radius, no glow.

```css
.bar {
  height: 10px;
  display: flex;
  background-color: var(--track);
  background-image: radial-gradient(rgba(63, 212, 106, 0.35) 0.7px, transparent 0.9px);
  background-size: 3px 3px;
}
.bar-fill {
  height: 10px;
  background-color: var(--green);
  background-image: repeating-linear-gradient(
    90deg,
    transparent 0 3px,
    rgba(30, 30, 30, 0.55) 3px 4px
  );
  /* width set inline: style={{ width: `${pct}%` }} */
}
```

```tsx
<div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
  {pct > 0 && <div className="bar-fill" style={{ width: `${pct}%` }} />}
</div>
```

### Sessions not set (empty state)

The same box, with a form in place of the rows.

| Row | Control |
|---|---|
| Intro text | `Copy the times from Claude.` (12 px, `--dim`) |
| Current window | Time input `--:--`, then hint `+5h` |
| Next window | Time input `--:--`, then hint `+5h` |
| Weekly reset | Day select (`Fri`) + time input `--:--` |
| Bottom right | Primary button `Save` |

Grid: `150px minmax(0,1fr)`, gap 18 px. Labels 13 px `--text`.

---

## 6. Schedule box

One list. Each row: time, name, start of the prompt. Nothing else (no status, no tags, no icons).

```css
.schedule-list { list-style: none; margin: -9px 0 -5px; padding: 0; }
.schedule-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 9px 0;
  border-top: 1px solid var(--line-soft);
  font-size: var(--fs-l);
}
.schedule-row .time   { width: 44px;  color: var(--dim); }
.schedule-row .name   { width: 120px; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.schedule-row .prompt { flex: 1; min-width: 0; color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
```

| Row type | name | prompt |
|---|---|---|
| Wake | `Wake` | empty |
| Run | project folder name, for example `boat-booking` | first line of the prompt, cut with an ellipsis |

The negative margin on the list cancels the first divider and the box padding, so the first row sits close to the title.

Empty list: one line `Nothing scheduled.` 12 px `--dim`, padding 8px 0.

---

## 7. `+ Add` button and the add form

Only one function button is visible: `+ Add`. A click opens the add form **directly under the button**. A second click, Cancel or Add closes it.

```css
.btn {
  height: 28px;
  padding: 0 14px;
  border: 1px solid var(--line);
  border-radius: 0;
  background: transparent;
  color: var(--text);
  font: inherit;
  font-size: var(--fs-m);
  cursor: pointer;
}
.btn[aria-expanded="true"] { border-color: var(--green); color: var(--green); }

.btn-primary {
  height: 28px;
  padding: 0 14px;
  border: 1px solid var(--green);
  border-radius: 0;
  background: var(--green);
  color: var(--on-green);
  font: inherit;
  font-size: var(--fs-m);
  font-weight: 700;
  cursor: pointer;
}
```

### Form layout

Box title: `NEW RUN` or `NEW WAKE` (switches with the Wake checkbox).

```css
.form-row {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  align-items: center;      /* start for the Prompt row */
  gap: 16px;
}
.form-row > label { font-size: var(--fs-m); color: var(--dim); }
.form-row > .controls { display: flex; align-items: center; gap: 12px; min-width: 0; }
```

| Row | Run | Wake |
|---|---|---|
| Type | Wake checkbox, unchecked, hint `only start a new window` | Wake checkbox, checked |
| Project | Select, 220 px | hidden |
| Permissions | Segmented: `Auto` / `Skip all prompts` | hidden |
| Model | Select, 140 px | hidden |
| Prompt | Textarea, 3 rows, full width | hidden |
| Start | Radio `Now` / `At` + time input | same |
| Buttons (right) | `Cancel` (`.btn`) + `Add` (`.btn-primary`), gap 8 px | same |

Rows PLAN.md has that the design does not show (hard stop time for a Run, Retry for a Wake): add them as more `.form-row`s with the same controls (a time input, a checkbox).

### Controls

```css
input[type="text"], select {
  height: 26px;
  box-sizing: border-box;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 0;
  background: var(--bg-input);
  color: var(--text);
  font: inherit;
  font-size: var(--fs-m);
}
textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 0;
  background: var(--bg-input);
  color: var(--text);
  font: inherit;
  font-size: var(--fs-m);
  line-height: 1.5;
  resize: none;
}
/* time inputs are 72px wide */
```

**Checkbox**: 14×14 px square, 1 px `--dim` border. Checked: green fill with a 6×6 px `--on-green` square in the middle (no check mark).

**Radio**: 12×12 px square, 1 px border (`--dim`, or `--green` when checked). Checked: 6×6 px green square in the middle.

Build both from a real `<input>` that is hidden visually (not `display: none`) plus a styled `<span>`, so the keyboard and screen readers still work.

**Segmented control**: buttons side by side, each 26 px high, 1 px `--line` border, `margin-left: -1px` so the borders overlap. Selected: background `--text`, text `--bg`. Not selected: transparent, text `--dim`. Use `aria-pressed`.

---

## 8. Log box

Shown **only when all runs are finished**. Hidden all other times.

Rows are the same as the schedule rows, at 12 px: time, name, then the last line from Claude prefixed with `> ` in `--dim`.

```
11:42  skooli        > All 14 tests pass
09:20  guesstimator  > ENOENT: no such file, open '.env'
08:51  dayboard      > Stopped by user
06:00  Wake          > Window started 06:00–11:00
```

---

## 9. Removed for now (do not build in the UI yet)

| Item | Note |
|---|---|
| Status tags (waiting, running, done, limit reached, stopped, error) | To be designed later. Keep the status in the data. |
| Stop, Edit, Clear buttons | Only `+ Add` is visible. Function stays in PLAN.md; UI later. |
| Icons | None anywhere. |
| Bar for weekly reset | Text only. |

---

## 10. Screens on the canvas

| # | Screen |
|---|---|
| 1 | Now: Sessions + three rows + `+ Add` |
| 2 | `+ Add` open: Run |
| 3 | `+ Add` open: Wake |
| 4 | All runs finished: Log shows |
| 5 | Sessions not set |
| 6 | Empty list |

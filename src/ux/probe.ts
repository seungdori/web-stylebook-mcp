/**
 * The UX part of the craft probe: measures what a page offers to act on (target sizes, choices per decision, emphasized
 * actions in the first view, form labels, types, autocomplete and errors, status regions). The craft probe calls it and
 * puts the result in measurement.ux; audit_rendered_ux judges it. Like the craft functions it is serialized with
 * Function.prototype.toString, so it stays self-contained: no imports, no module constants.
 */
export function uxMeasure(doc: any, win: any) {
  const LIMITS: string[] = [];
  const body = doc.body;
  if (!body) return { targets: { count: 0, under24: 0, under44: 0, inline: 0, samples: [] }, choices: [], firstView: { interactive: 0, actions: 0, emphasized: [] }, forms: [], errors: [], status: { live: 0, progress: false, stepText: null }, limits: ['no body'] };
  const vh = win.innerHeight;
  const sx = win.scrollX || 0, sy = win.scrollY || 0;
  const styleCache = new Map<any, any>();
  const css = (el: any) => { let s = styleCache.get(el); if (!s) { s = win.getComputedStyle(el); styleCache.set(el, s); } return s; };
  const short = (v: string, n: number) => { const t = (v || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
  const textOf = (el: any) => ((el && (el.innerText || el.textContent)) || '').replace(/\s+/g, ' ').trim();
  const selectorOf = (el: any) => {
    const parts: string[] = [];
    let e = el;
    for (let depth = 0; e && e.nodeType === 1 && depth < 3; depth++) {
      if (e.id && /^[A-Za-z][\w-]*$/.test(e.id)) { parts.unshift(`#${e.id}`); break; }
      const tag = e.tagName.toLowerCase();
      const cls = typeof e.className === 'string' ? e.className.trim().split(/\s+/).find((c: string) => /^[A-Za-z_-][\w-]*$/.test(c) && c.length < 32) : undefined;
      const name = !cls && e.getAttribute('name') && /^[\w-]{1,40}$/.test(e.getAttribute('name')) ? `[name=${e.getAttribute('name')}]` : '';
      parts.unshift(cls ? `${tag}.${cls}` : `${tag}${name}`);
      if (tag === 'body') break;
      e = e.parentElement;
    }
    const sel = parts.join(' > ');
    return sel.length > 200 ? `${sel.slice(0, 199)}…` : sel;
  };
  const visible = (el: any) => {
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const s = css(el);
    if (s.display === 'none' || s.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const pixel = doc.createElement('canvas');
  pixel.width = 1; pixel.height = 1;
  const pctx = pixel.getContext('2d', { willReadFrequently: true });
  const rgbCache = new Map<string, number[] | null>();
  const rgbOf = (value: string) => {
    if (rgbCache.has(value)) return rgbCache.get(value)!;
    let out: number[] | null = null;
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(value);
    if (m) out = [+m[1]!, +m[2]!, +m[3]!, m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4]];
    else if (value && value !== 'transparent' && pctx) {
      pctx.clearRect(0, 0, 1, 1); pctx.fillStyle = '#000'; pctx.fillStyle = value; pctx.fillRect(0, 0, 1, 1);
      const d = pctx.getImageData(0, 0, 1, 1).data;
      out = [d[0], d[1], d[2], d[3] / 255];
    }
    rgbCache.set(value, out);
    return out;
  };
  const lum = (rgb: number[]) => {
    const lin = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
    return 0.2126 * lin(rgb[0]!) + 0.7152 * lin(rgb[1]!) + 0.0722 * lin(rgb[2]!);
  };
  // A label that wraps its control also holds the control's text (a select's options); keep only the label's own words,
  // including those beside the control in a wrapper element.
  const labelText = (label: any, control: any): string => Array.from(label.childNodes).map((node: any) => (
    node.nodeType === 3 ? node.textContent
      : node.nodeType !== 1 || /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(node.tagName) || node === control ? ''
        : node.contains(control) ? labelText(node, control) : textOf(node)
  )).join(' ').replace(/\s+/g, ' ').trim();
  const byIds = (ids: string | null) => (ids || '').split(/\s+/).filter(Boolean).map((id) => doc.getElementById(id)).filter(Boolean);
  // A group's own name: never its options' text.
  const groupName = (el: any) => (el.getAttribute('aria-label') || '').trim()
    || byIds(el.getAttribute('aria-labelledby')).map(textOf).join(' ').trim()
    || (el.tagName === 'FIELDSET' && el.querySelector('legend') ? textOf(el.querySelector('legend')) : '');
  const nameOf = (el: any) => {
    const aria = (el.getAttribute('aria-label') || '').trim();
    if (aria) return aria;
    const labelled = byIds(el.getAttribute('aria-labelledby')).map(textOf).join(' ').trim();
    if (labelled) return labelled;
    if (el.labels && el.labels.length) { const t = Array.from(el.labels).map((label: any) => labelText(label, el)).join(' ').trim(); if (t) return t; }
    const tag = el.tagName.toLowerCase();
    if (tag === 'input' && /^(submit|button|reset)$/.test(el.type)) return (el.value || '').trim() || (el.type === 'submit' ? 'Submit' : '');
    if (tag === 'input' && el.type === 'image') return (el.alt || '').trim();
    if (!/^(input|select|textarea)$/.test(tag)) {
      const t = textOf(el);
      if (t) return t;
      const img = el.querySelector && el.querySelector('img[alt]');
      if (img && img.alt.trim()) return img.alt.trim();
      const title = el.querySelector && el.querySelector('svg title');
      if (title && title.textContent.trim()) return title.textContent.trim();
    }
    return (el.getAttribute('title') || '').trim();
  };

  // 1. Targets (WCAG 2.5.8 target size, minimum): 24×24 CSS px unless inline in text, a user-agent control, or spaced.
  const TARGETS = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=tab], [role=menuitem], [role=option], [tabindex]:not([tabindex="-1"])';
  const found = Array.from(doc.querySelectorAll(TARGETS)) as any[];
  if (found.length > 800) LIMITS.push(`targets: measured the first 800 of ${found.length}`);
  const targets = found.slice(0, 800).filter((el) => !el.disabled && !el.closest('[aria-hidden="true"], [inert]') && visible(el)).map((el) => {
    const r = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();
    const s = css(el);
    const nativeControl = tag === 'input' && /^(checkbox|radio|range)$/.test(el.type) && (s.appearance || s.webkitAppearance || 'auto') !== 'none';
    let inline = false;
    if ((tag === 'a' || el.getAttribute('role') === 'link') && s.display === 'inline') {
      let block = el.parentElement;
      while (block && block !== body && css(block).display.startsWith('inline')) block = block.parentElement;
      inline = textOf(block).length > textOf(el).length + 15;
    }
    return { el, tag, x: r.left + sx, y: r.top + sy, w: r.width, h: r.height, cx: r.left + sx + r.width / 2, cy: r.top + sy + r.height / 2, inline, nativeControl };
  });
  const small = targets.filter((t) => !t.inline && !t.nativeControl && (t.w < 24 || t.h < 24));
  const smallSet = new Set(small);
  const rectDistance = (px: number, py: number, t: any) => Math.hypot(Math.max(t.x - px, 0, px - (t.x + t.w)), Math.max(t.y - py, 0, py - (t.y + t.h)));
  // Spacing exception: a 24px circle on an undersized target touches no other target and no other undersized target's circle.
  const crowded = small.filter((t) => targets.some((o) => o !== t && !o.el.contains(t.el) && !t.el.contains(o.el)
    && (smallSet.has(o) ? Math.hypot(o.cx - t.cx, o.cy - t.cy) < 24 : rectDistance(t.cx, t.cy, o) < 12)));
  const under44 = targets.filter((t) => !t.inline && !t.nativeControl && (t.w < 44 || t.h < 44)).length;
  const samples = crowded.slice().sort((a, b) => a.w * a.h - b.w * b.h).slice(0, 6)
    .map((t) => ({ sel: selectorOf(t.el), w: Math.round(t.w), h: Math.round(t.h), label: short(nameOf(t.el), 40) }));

  // 2. Choices: options offered for one decision.
  const choices: any[] = [];
  const radios = targets.filter((t) => t.tag === 'input' && t.el.type === 'radio');
  // Keyed by the form element itself: repeated forms share a selector and often the radio name.
  const radioGroups = new Map<any, Map<any, any[]>>();
  for (const t of radios) {
    const inForm = radioGroups.get(t.el.form) || new Map<any, any[]>();
    const key = t.el.name || t.el.closest('fieldset, [role=radiogroup], form') || null;
    inForm.set(key, [...(inForm.get(key) || []), t.el]);
    radioGroups.set(t.el.form, inForm);
  }
  for (const els of [...radioGroups.values()].flatMap((inForm) => [...inForm.values()])) {
    const fieldset = els[0].closest('fieldset, [role=radiogroup]');
    choices.push({ kind: 'radio', sel: selectorOf(fieldset || els[0].parentElement), count: els.length, label: short((fieldset && groupName(fieldset)) || els[0].name || '', 60) });
  }
  for (const group of Array.from(doc.querySelectorAll('[role=radiogroup]')) as any[]) {
    const items = Array.from(group.querySelectorAll('[role=radio]')).filter(visible);
    if (items.length) choices.push({ kind: 'radio', sel: selectorOf(group), count: items.length, label: short(groupName(group), 60) });
  }
  for (const fieldset of Array.from(doc.querySelectorAll('fieldset')) as any[]) {
    const boxes = Array.from(fieldset.querySelectorAll('input[type=checkbox], [role=checkbox]')).filter((box: any) => box.closest('fieldset') === fieldset && visible(box));
    if (boxes.length >= 3) choices.push({ kind: 'checkbox', sel: selectorOf(fieldset), count: boxes.length, label: short(groupName(fieldset), 60) });
  }
  for (const t of targets.filter((item) => item.tag === 'select' && !/^(?!off$|on$)[a-z]/.test((item.el.getAttribute('autocomplete') || '').trim().toLowerCase()))) {
    const options = Array.from(t.el.options).filter((o: any) => !(o.disabled && !o.value)).length;
    choices.push({ kind: 'select', sel: selectorOf(t.el), count: options, label: short(nameOf(t.el), 60) });
  }
  // Navigation: only the site's primary menu, where the top-level items are one decision. Side and in-page navigation
  // (docs sidebars, tables of contents) is a list people scan for a name they know; the walkthrough covers it.
  const navs = (Array.from(doc.querySelectorAll('nav, [role=navigation]')) as any[]).filter((nav) => visible(nav)
    && !nav.closest('footer, [role=contentinfo]') && !/breadcrumb|pagination|pager/i.test(`${nav.getAttribute('aria-label') || ''} ${typeof nav.className === 'string' ? nav.className : ''}`));
  let primary = navs.filter((nav) => nav.closest('header, [role=banner]') || /main|primary|global|site/i.test(nav.getAttribute('aria-label') || ''));
  if (!primary.length) primary = navs.filter((nav) => !nav.closest('aside, [role=complementary], article, main') && nav.getBoundingClientRect().top < vh).slice(0, 1);
  for (const nav of primary) {
    const lists = (Array.from(nav.querySelectorAll('ul, ol')) as any[]).filter((list) => !list.parentElement.closest('ul, ol') || !nav.contains(list.parentElement.closest('ul, ol')));
    const count = lists.length ? lists.reduce((sum: number, list: any) => sum + Array.from(list.children).filter((li: any) => li.tagName === 'LI' && visible(li)).length, 0)
      : Array.from(nav.querySelectorAll('a[href]')).filter(visible).length;
    choices.push({ kind: 'nav', sel: selectorOf(nav), count, label: short(groupName(nav), 60) });
  }
  for (const list of Array.from(doc.querySelectorAll('[role=tablist]')) as any[]) {
    const tabs = Array.from(list.querySelectorAll('[role=tab]')).filter(visible);
    if (tabs.length) choices.push({ kind: 'tabs', sel: selectorOf(list), count: tabs.length, label: short(nameOf(list), 60) });
  }

  // 3. First view: interactive targets, action controls, and the actions painted as filled high-contrast buttons.
  // The painted background behind an element: the nearest ancestor with an opaque background (apps often paint #app, not body).
  const behindCache = new Map<any, number>();
  const lumBehind = (el: any): number => {
    let e = el.parentElement;
    const path: any[] = [];
    let found = 1;
    while (e) {
      if (behindCache.has(e)) { found = behindCache.get(e)!; break; }
      path.push(e);
      const rgb = rgbOf(css(e).backgroundColor);
      if (rgb && rgb[3]! >= 0.5) { found = lum(rgb); break; }
      e = e.parentElement;
    }
    for (const p of path) behindCache.set(p, found);
    return found;
  };
  const firstTargets = targets.filter((t) => t.y < vh && t.y + t.h > 0);
  const actions = firstTargets.filter((t) => {
    if (t.tag === 'button' || (t.tag === 'input' && /^(submit|button|reset)$/.test(t.el.type)) || t.el.getAttribute('role') === 'button') return true;
    if (t.tag !== 'a') return false;
    const s = css(t.el);
    const bg = rgbOf(s.backgroundColor);
    const border = parseFloat(s.borderTopWidth) >= 1 && (rgbOf(s.borderTopColor) || [0, 0, 0, 0])[3]! >= 0.5;
    return ((bg && bg[3]! >= 0.5) || border) && parseFloat(s.paddingLeft) >= 8;
  });
  const emphasized = actions.filter((t) => {
    const bg = rgbOf(css(t.el).backgroundColor);
    if (!bg || bg[3]! < 0.6 || t.w < 60 || t.h < 28 || nameOf(t.el).length < 2) return false;
    const spread = (Math.max(bg[0]!, bg[1]!, bg[2]!) - Math.min(bg[0]!, bg[1]!, bg[2]!)) / 255;
    return spread >= 0.25 || Math.abs(lum(bg) - lumBehind(t.el)) >= 0.4;
  }).map((t) => ({ sel: selectorOf(t.el), label: short(nameOf(t.el), 40) }));

  // 4. Forms: fields, labels, types, autocomplete and unexplained errors.
  const FIELDS = 'input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), select, textarea, [role=textbox], [role=combobox], [role=searchbox], [role=spinbutton]';
  const fields = (Array.from(doc.querySelectorAll(FIELDS)) as any[]).filter((el) => !el.disabled && !el.closest('[aria-hidden="true"], [inert]') && visible(el));
  const byForm = new Map<any, any[]>();
  for (const el of fields) { const form = el.form || el.closest('form, [role=form]') || null; byForm.set(form, [...(byForm.get(form) || []), el]); }
  // Each hint on its own, without a required mark, a trailing colon or "(optional)": "Full name *" reads as "full name".
  const tidy = (hint: string) => {
    let t = (hint || '').replace(/\s+/g, ' ').trim().toLowerCase();
    for (let i = 0; i < 3; i++) t = t.replace(/^[\s*:：]+|[\s*:：]+$/g, '').replace(/\s*[(（]\s*(required|optional|필수|선택|必須|任意)\s*[)）]$/, '').replace(/\s+(필수|선택|必須|任意)$/, '');
    return t;
  };
  const hintsOf = (el: any) => ({
    // What names the field; a placeholder is only an example value ("you@company.com").
    names: [el.getAttribute('name'), el.id, el.getAttribute('aria-label'), ...(el.labels ? Array.from(el.labels).map((label: any) => labelText(label, el)) : [])].map(tidy).filter(Boolean),
    placeholder: tidy(el.getAttribute('placeholder')),
  });
  // Personal data a browser can fill. A name or address counts only when it is a person's: "Workspace name", "File name"
  // and "Server IP address" are not.
  const KINDS: Array<[string, RegExp]> = [
    ['email', /e-?mail|이메일|メール/],
    ['tel', /(^|[^a-z])(phone|tel|mobile|cell)([^a-z]|$)|전화|휴대|연락처|電話|携帯/],
    ['url', /(^|[^a-z])(url|website|homepage)([^a-z]|$)|웹사이트|홈페이지|ウェブサイト/],
    ['address', /^((street|home|mailing|billing|shipping|delivery|postal|full|your)[-_ ]?){0,2}(address|addr)([-_ ]?(line)?[-_ ]?[12])?$|^street|^(배송지? ?|도로명 ?|상세 ?)?주소$|^(ご?住所|番地)$/],
    ['postal', /zip|postal|postcode|우편|郵便/],
    ['name', /^((full|first|last|given|family|middle|legal|real|your|contact|recipient|customer)[-_ ]?){0,3}name$|^[fl]name$|^(이름|성명|성함|성|실명|받는 ?분( ?이름)?)$|^(お?名前|氏名|姓|名|フリガナ)$/],
  ];
  // Only fields that take typed text; a checkbox "Email me updates" is not an email field.
  const TEXT_TYPES = /^(text|email|tel|url)$/;
  // A search or filter box takes a query, not the person's data. Its name says so ("Search customers"), or its
  // placeholder opens with it ("Search by name or email"); helper text such as "So we can find your order" does not count.
  const SEARCH = /(^|[^a-z])(search|filter|find|query)([^a-z]|$)|검색|検索/;
  const SEARCH_START = /^(search|filter|find|query)([^a-z]|$)|^(검색|検索)/;
  const classify = (el: any) => {
    if (!TEXT_TYPES.test(el.type || 'text') || el.getAttribute('role') === 'searchbox') return null;
    const { names, placeholder } = hintsOf(el);
    const hints = placeholder ? [...names, placeholder] : names;
    if (names.some((hint) => SEARCH.test(hint)) || SEARCH_START.test(placeholder)) return null;
    const hit = KINDS.find(([, re]) => hints.some((hint) => re.test(hint)));
    if (!hit) return null;
    return {
      kind: hit[0],
      // Someone else's data ("Company phone", "Team email"): the right keyboard still matters, autofill does not.
      owned: names.some((hint) => /(^|[^a-z])(user|company|account|login|card|workspace|project|team|org|organi[sz]ation)/.test(hint)),
      // "Username or email" also takes a username, so a text field is right.
      username: names.some((hint) => /(^|[^a-z])(user|login)/.test(hint)) || (el.getAttribute('autocomplete') || '').trim().toLowerCase() === 'username',
    };
  };
  // Elements marked up as errors by role or by class/id name.
  const alerts = Array.from(doc.querySelectorAll('[role=alert], [aria-live=assertive]')) as any[];
  const ERROR_TOKEN = /(^|[-_])(error|errors|invalid)([-_]|$)/i;
  const errorNamed = (Array.from(doc.querySelectorAll('[class*=error], [class*=invalid], [id*=error]')) as any[]).filter((el) => {
    if (el.childElementCount > 3 || /^(BUTTON|A|INPUT|SELECT|TEXTAREA|OPTION)$/.test(el.tagName) || el.getAttribute('role') === 'button') return false;
    const tokens = [...(typeof el.className === 'string' ? el.className.split(/\s+/) : []), el.id || ''];
    return tokens.some((token) => token && !/[:[\]]/.test(token) && ERROR_TOKEN.test(token));
  });
  // Whether an error shows beside a field, in the largest container that holds no other field, while the field links
  // only to other text such as its help.
  const errorUnlinked = (el: any, linked: any[]) => {
    // A summary above the field's label is about the form, and an icon explains nothing.
    const start = (el.labels && el.labels[0]) || el;
    const marked = [...alerts, ...errorNamed].filter((error) => !error.contains(el) && visible(error) && /[\p{L}]{2}/u.test(textOf(error))
      && start.compareDocumentPosition(error) & 4);
    if (linked.some((d) => marked.some((error) => d.contains(error) || error.contains(d)))) return false;
    let box = el;
    while (box.parentElement && box !== el.form && box.parentElement !== body && !fields.some((other) => other !== el && box.parentElement.contains(other))) box = box.parentElement;
    return marked.some((error) => box.contains(error));
  };
  const forms = [...byForm.entries()].slice(0, 8).map(([form, els]) => {
    const unlabeled: any[] = [], placeholderOnly: any[] = [], typeMismatch: any[] = [], noAutocomplete: any[] = [], invalidUnexplained: string[] = [];
    for (const el of els) {
      const sel = selectorOf(el);
      const tag = el.tagName.toLowerCase();
      const type = tag === 'input' ? (el.type || 'text') : tag === 'select' || tag === 'textarea' ? tag : el.getAttribute('role') || tag;
      if (!nameOf(el)) {
        const placeholder = (el.getAttribute('placeholder') || '').trim();
        if (placeholder) placeholderOnly.push({ sel, placeholder: short(placeholder, 40) });
        else unlabeled.push({ sel, type });
      }
      const field = tag === 'input' ? classify(el) : null;
      const kind = field && field.kind;
      if (field && !field.username && (kind === 'email' || kind === 'tel' || kind === 'url') && el.type === 'text' && el.getAttribute('inputmode') !== kind) typeMismatch.push({ sel, expected: kind });
      const autocomplete = (el.getAttribute('autocomplete') || (form && form.getAttribute && form.getAttribute('autocomplete')) || '').trim().toLowerCase();
      if (field && !field.owned && (!autocomplete || autocomplete === 'off' || autocomplete === 'on')) noAutocomplete.push({ sel, field: kind });
      if (el.getAttribute('aria-invalid') === 'true') {
        const described = [...byIds(el.getAttribute('aria-describedby')), ...byIds(el.getAttribute('aria-errormessage'))].filter((d: any) => visible(d) && textOf(d));
        if (!described.length || errorUnlinked(el, described)) invalidUnexplained.push(sel);
      }
    }
    const groups = form ? (Array.from(form.querySelectorAll('fieldset, [role=group], h2, h3, h4')) as any[]).filter(visible).length : 0;
    const submits = Array.from((form || body).querySelectorAll('button:not([type=button]):not([type=reset]), input[type=submit]')) as any[];
    const submit = submits.some((b) => form || !b.closest('form'));
    // A radio group is one question, however many options it has.
    const questions = new Set(els.map((el) => (el.type === 'radio' && el.name ? `radio:${el.name}` : el)));
    return {
      sel: form ? selectorOf(form) : '(no form element)', fields: questions.size,
      required: els.filter((el) => el.required || el.getAttribute('aria-required') === 'true').length,
      groups, submit,
      counts: { unlabeled: unlabeled.length, placeholderOnly: placeholderOnly.length, typeMismatch: typeMismatch.length, noAutocomplete: noAutocomplete.length, invalidUnexplained: invalidUnexplained.length },
      unlabeled: unlabeled.slice(0, 6), placeholderOnly: placeholderOnly.slice(0, 6), typeMismatch: typeMismatch.slice(0, 6),
      noAutocomplete: noAutocomplete.slice(0, 6), invalidUnexplained: invalidUnexplained.slice(0, 6),
    };
  }).sort((a, b) => b.fields - a.fields);
  if (byForm.size > 8) LIMITS.push(`forms: measured 8 of ${byForm.size}`);

  // 5. Visible error messages and status regions.
  const errorEls = new Set<any>(alerts);
  for (const el of fields) for (const d of [...byIds(el.getAttribute('aria-errormessage')), ...(el.getAttribute('aria-invalid') === 'true' ? byIds(el.getAttribute('aria-describedby')) : [])]) errorEls.add(d);
  for (const el of errorNamed) errorEls.add(el);
  const seen = new Set<string>();
  const errors: any[] = [];
  for (const el of errorEls) {
    const t = textOf(el);
    if (!t || t.length > 200 || seen.has(t) || !visible(el)) continue;
    seen.add(t);
    errors.push({ sel: selectorOf(el), text: short(t, 120) });
    if (errors.length >= 8) break;
  }
  const all = doc.querySelectorAll('*');
  let shadows = 0;
  for (let i = 0; i < all.length && i < 20000; i++) if (all[i].shadowRoot) shadows++;
  if (shadows) LIMITS.push(`shadow DOM: ${shadows} open shadow root(s) not measured`);
  const live = doc.querySelectorAll('[aria-live]:not([aria-live=off]), [role=status], [role=alert], [role=log], [role=progressbar], output').length;
  const pageText = (body.innerText || '').slice(0, 20000);
  const step = /\bstep\s*\d+\s*(?:of|\/)\s*\d+/i.exec(pageText) || /\d+\s*\/\s*\d+\s*단계|단계\s*\d+\s*\/\s*\d+|\d+단계/.exec(pageText) || /ステップ\s*\d+(?:\s*\/\s*\d+)?/.exec(pageText);
  const progress = Boolean(step || doc.querySelector('progress, [role=progressbar], [aria-current=step]'));

  // 6. Probe 3: text contrast (WCAG 1.4.3). The text color is composited over what is painted behind the element: its
  // own background and its ancestors' down to the first opaque one, else the white canvas. A background image or
  // gradient, a filter or blend mode, partial opacity, a positioned picture or overlay across the box, or a dark canvas
  // leaves the pair unknown instead of guessed. Text in disabled controls is exempt, as WCAG allows.
  const hex = (rgb: number[]) => `#${rgb.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => top[i]! * top[3]! + under[i]! * (1 - top[3]!)).concat(1);
  const opacityCache = new Map<any, number>();
  const opacityAll = (el: any): number => {
    if (!el || el.nodeType !== 1) return 1;
    let o = opacityCache.get(el);
    if (o === undefined) { o = (parseFloat(css(el).opacity) || 0) * opacityAll(el.parentElement); opacityCache.set(el, o); }
    return o;
  };
  const OUT_OF_FLOW = /^(absolute|fixed)$/;
  const paintsCache = new Map<any, boolean>();
  const paints = (el: any): boolean => {
    let v = paintsCache.get(el);
    if (v === undefined) {
      const s = css(el);
      v = /^(img|picture|video|canvas|svg|iframe|object|embed)$/i.test(el.tagName) || s.backgroundImage !== 'none' || (rgbOf(s.backgroundColor) || [0, 0, 0, 0])[3]! > 0
        || !!el.querySelector('img, picture, video, canvas');
      paintsCache.set(el, v);
    }
    return v;
  };
  // A sibling that paints a picture or a color across a quarter or more of the box: the usual hero with text over an
  // image, placed there by absolute positioning, negative margins or a transform. Siblings in plain flow do not overlap.
  const overlapCache = new Map<any, boolean>();
  const overlapped = (el: any): boolean => {
    let v = overlapCache.get(el);
    if (v !== undefined) return v;
    v = false;
    const parent = el.parentElement;
    if (parent) {
      const r = el.getBoundingClientRect();
      for (const sib of (Array.from(parent.children) as any[]).slice(0, 40)) {
        if (sib === el) continue;
        const q = sib.getBoundingClientRect();
        const w = Math.min(r.right, q.right) - Math.max(r.left, q.left), h = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top);
        if (w > 0 && h > 0 && w * h >= r.width * r.height * 0.25 && paints(sib) && visible(sib)) { v = true; break; }
      }
    }
    overlapCache.set(el, v);
    return v;
  };
  // A positioned ::before or ::after that paints across a quarter or more of the box: an overlay, not an icon beside the text.
  const pseudoPaints = (el: any) => ['::before', '::after'].some((pseudo) => {
    const s = win.getComputedStyle(el, pseudo);
    if (s.content === 'none' || s.content === 'normal' || !OUT_OF_FLOW.test(s.position)) return false;
    if (s.backgroundImage === 'none' && !((rgbOf(s.backgroundColor) || [0, 0, 0, 0])[3]! > 0)) return false;
    const r = el.getBoundingClientRect();
    const w = parseFloat(s.width), h = parseFloat(s.height);
    return !(w >= 0 && h >= 0) || w * h >= r.width * r.height * 0.25;
  });
  const canvasPaint = (): any => {
    const scheme = `${css(doc.documentElement).colorScheme || ''}`;
    const dark = /dark/.test(scheme) && (!/light/.test(scheme) || (win.matchMedia && win.matchMedia('(prefers-color-scheme: dark)').matches));
    return dark ? { why: 'canvas' } : { rgb: [255, 255, 255, 1] };
  };
  const paintCache = new Map<any, any>();
  const paintBehind = (el: any): any => {
    if (!el || el.nodeType !== 1) return canvasPaint();
    const cached = paintCache.get(el);
    if (cached) return cached;
    const s = css(el);
    const bg = rgbOf(s.backgroundColor) || [0, 0, 0, 0];
    const backdrop = s.backdropFilter || s.webkitBackdropFilter || 'none';
    let out: any;
    if (s.backgroundImage !== 'none') out = { why: /gradient\(/.test(s.backgroundImage) ? 'gradient' : 'image' };
    else if ((s.filter && s.filter !== 'none') || (s.mixBlendMode && s.mixBlendMode !== 'normal') || (bg[3]! < 0.99 && backdrop !== 'none')) out = { why: 'effect' };
    else if (overlapped(el) || pseudoPaints(el)) out = { why: 'overlay' };
    else if (bg[3]! >= 0.99) out = { rgb: bg };
    else {
      const under = paintBehind(el.parentElement);
      out = under.why || bg[3]! <= 0 ? under : { rgb: over(bg, under.rgb) };
    }
    paintCache.set(el, out);
    return out;
  };
  const everything = Array.from(body.querySelectorAll('*')) as any[];
  if (everything.length > 10000) LIMITS.push(`contrast: checked the first 10000 of ${everything.length} elements`);
  let textChecked = 0;
  let lowest: number | null = null;
  const below: any[] = [];
  const unresolved: any[] = [];
  for (const el of everything.slice(0, 10000)) {
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|OPTGROUP|SELECT|TEXTAREA)$/.test(el.tagName) || el.closest('svg, math')) continue;
    let own = '';
    for (const node of Array.from(el.childNodes) as any[]) if (node.nodeType === 3) own += node.textContent;
    own = own.replace(/\s+/g, ' ').trim();
    if (!own || !/[\p{L}\p{N}]/u.test(own) || !visible(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 2 || r.height <= 2 || el.closest('[disabled], [aria-disabled="true"]')) continue;
    const s = css(el);
    textChecked++;
    const fillValue = s.webkitTextFillColor && !/currentcolor/i.test(s.webkitTextFillColor) ? s.webkitTextFillColor : s.color;
    const fg = rgbOf(fillValue);
    const why = !fg ? 'color' : fg[3]! < 0.05 ? 'text-fill' : opacityAll(el) < 0.99 ? 'opacity' : '';
    const behind = why ? { why } : paintBehind(el);
    if (behind.why) { unresolved.push({ sel: selectorOf(el), why: behind.why }); continue; }
    const fgOn = fg![3]! < 1 ? over(fg!, behind.rgb) : fg!;
    const a = lum(fgOn), b = lum(behind.rgb);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const px = parseFloat(s.fontSize) || 16;
    const weight = parseInt(s.fontWeight, 10) || 400;
    const large = px >= 24 || (px >= 18.66 && weight >= 700);
    // Floored, so a ratio just under 4.5 is never shown as 4.50.
    const shown = Math.floor(ratio * 100) / 100;
    if (lowest === null || shown < lowest) lowest = shown;
    if (ratio < (large ? 3 : 4.5)) below.push({ sel: selectorOf(el), text: short(own, 40), fg: hex(fgOn), bg: hex(behind.rgb), ratio: shown, px: Math.round(px * 10) / 10, weight, large });
  }
  const pairs = new Map<string, any>();
  for (const item of below.slice().sort((x, y) => x.ratio - y.ratio)) { const key = `${item.fg}|${item.bg}|${item.large}`; if (!pairs.has(key)) pairs.set(key, item); }
  const contrast = {
    checked: textChecked, below: below.length, unknown: unresolved.length, lowest, capped: everything.length > 10000,
    samples: [...pairs.values()].slice(0, 6), unknownSamples: unresolved.slice(0, 4),
  };

  // 7. Probe 3: focus. Each focusable control gets focus from script, and the probe compares how the control and the
  // boxes that often draw its ring (its ::before and ::after, parent, next sibling, first child and label) look before
  // and after, with CSS transitions finished first. Focus moves from control to control without a blur, because a
  // script focus after a blur does not match :focus-visible in Chromium. Focus and scroll go back where they were.
  const FOCUS_PROPS = ['outline-style', 'outline-width', 'outline-color', 'outline-offset', 'box-shadow', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'border-top-width', 'border-bottom-width', 'background-color', 'background-image', 'color', 'text-decoration-line', 'text-decoration-color', 'transform', 'opacity', 'filter'];
  const settle = (els: any[]) => {
    for (const el of els) {
      if (!el || typeof el.getAnimations !== 'function') continue;
      for (const anim of el.getAnimations({ subtree: true })) if (typeof anim.transitionProperty === 'string') { try { anim.finish(); } catch { /* keeps running */ } }
    }
  };
  // Probe 4: a value that draws nothing does not count as a change. An outline with outline-style none, a border color on
  // a side of width 0 and a decoration color without a decoration line are invisible; forced-colors mode repaints those
  // colors on focus while it removes box-shadow, so without this a ring drawn only with box-shadow looked shown.
  const drawn = (st: any, prop: string): string => {
    const value = st.getPropertyValue(prop);
    if (prop.startsWith('outline-')) {
      const style = st.getPropertyValue('outline-style');
      return style === 'none' || (style !== 'auto' && parseFloat(st.getPropertyValue('outline-width')) === 0) ? '' : value;
    }
    const side = /^border-(top|right|bottom|left)-color$/.exec(prop);
    if (side) return parseFloat(st.getPropertyValue(`border-${side[1]}-width`)) === 0 ? '' : value;
    if (prop === 'text-decoration-color') return st.getPropertyValue('text-decoration-line') === 'none' ? '' : value;
    return value;
  };
  const focusable = targets.filter((t) => t.el.tabIndex >= 0);
  if (focusable.length > 40) LIMITS.push(`focus: checked the first 40 of ${focusable.length} controls`);
  const previous = doc.activeElement;
  const fx = win.scrollX, fy = win.scrollY;
  let focusChecked = 0, focusShown = 0, focusNone = 0, focusUnknown = 0;
  const missing: any[] = [];
  const shownSamples: any[] = [];
  let last: any = null;
  for (const t of focusable.slice(0, 40)) {
    const el = t.el;
    const boxes: Array<[any, string | null]> = [[el, null], [el, '::before'], [el, '::after']];
    for (const other of [el.parentElement, el.nextElementSibling, el.firstElementChild, el.labels && el.labels[0]]) if (other && !boxes.some(([box]) => box === other)) boxes.push([other, null]);
    const look = () => boxes.map(([box, pseudo]) => { const st = win.getComputedStyle(box, pseudo); return FOCUS_PROPS.map((prop) => drawn(st, prop)).join('|'); });
    const els = boxes.map(([box]) => box);
    settle(els);
    const before = look();
    try { el.focus({ preventScroll: true, focusVisible: true }); } catch { continue; }
    if (doc.activeElement !== el) continue;
    last = el;
    settle(els);
    let focusVisible = false;
    try { focusVisible = el.matches(':focus-visible'); } catch { /* engine without :focus-visible */ }
    const after = look();
    focusChecked++;
    const changed: string[] = [];
    before.forEach((value, i) => {
      if (value === after[i]) return;
      const x = value.split('|'), y = after[i]!.split('|');
      FOCUS_PROPS.forEach((prop, k) => { if (x[k] !== y[k] && !changed.includes(prop)) changed.push(prop); });
    });
    if (changed.length) { focusShown++; if (shownSamples.length < 3) shownSamples.push({ sel: selectorOf(el), props: changed.slice(0, 4) }); }
    else if (focusVisible) { focusNone++; if (missing.length < 6) missing.push({ sel: selectorOf(el), label: short(nameOf(el), 40) }); }
    else focusUnknown++;
  }
  if (last) {
    if (previous && previous !== body && previous !== last && typeof previous.focus === 'function') { try { previous.focus({ preventScroll: true }); } catch { /* left blurred */ } }
    if (doc.activeElement === last) last.blur();
    settle([last.parentElement || last]);
  }
  if (win.scrollX !== fx || win.scrollY !== fy) win.scrollTo(fx, fy);
  const focus = { checked: focusChecked, shown: focusShown, none: focusNone, unknown: focusUnknown, missing, shownSamples };

  return {
    targets: { count: targets.length, under24: crowded.length, under44, inline: targets.filter((t) => t.inline).length, samples },
    choices: choices.filter((c) => c.count >= 2).sort((a, b) => b.count - a.count).slice(0, 12),
    firstView: { interactive: firstTargets.length, actions: actions.length, emphasized: emphasized.slice(0, 8) },
    forms,
    errors,
    status: { live, progress, stepText: step ? short(step[0], 40) : null },
    contrast,
    focus,
    limits: LIMITS,
  };
}

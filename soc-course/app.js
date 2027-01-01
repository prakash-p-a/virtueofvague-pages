// The slide player. Content comes from decks/*.js, which tools/build.py makes from notes/*.md.
const LOADED = {}, WAITING = {};
function DECK(deck) { LOADED[deck.id] = deck; }

{
  const $ = id => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PARTS = [
    ['SOC from zero', 'What the logs, networks, logins and attacks behind an alert really are.', '#6d2c91'],
    ['Investigating like a pro', 'Search quickly, judge evidence, and write a conclusion others can check.', '#00713a'],
    ['Detection engineering and AWS', 'Build the alerts instead of only closing them.', '#c2185b'],
    ['Working like an engineer', 'Git, CI/CD and Python: the gap that job ads keep naming.', '#0067b1'],
    ['AI in the SOC and getting the job', 'Catch the AI when it is wrong, then explain it in an interview.', '#a8480c']
  ];

  // ---- Saved progress (this browser only) ----
  const KEY = 'soc-notes-1';
  let saved = { seen: {}, at: {}, last: '', wrong: {} };
  try { saved = Object.assign(saved, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { } };
  const isDone = d => (saved.seen[d.id] || 0) >= d.count;

  function load(id) {
    if (LOADED[id]) return Promise.resolve(LOADED[id]);
    return WAITING[id] ||= new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = `decks/${id}.js`;
      s.onload = () => ok(LOADED[id]);
      s.onerror = () => { delete WAITING[id]; fail(new Error('load')); };
      document.head.append(s);
    });
  }

  // ---- Small helpers ----
  function el(tag, props = {}, ...kids) {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  }
  const plain = h => el('div', { innerHTML: h }).textContent;
  function shuffled(list) {
    const a = list.map((_, i) => i);
    do { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }
    while (a.length > 1 && a.every((v, i) => v === i));
    return a;
  }
  // Remember wrong answers so they come back in "Try again".
  function mark(key, right) {
    if (!key) return;
    if (right) delete saved.wrong[key]; else saved.wrong[key] = 1;
    save();
  }

  // ---- Blocks ----
  const why = html => el('p', { className: 'why', innerHTML: html });
  const box = (kind, q, cls = '') => {
    const b = el('div', { className: `box ${cls}` });
    b.append(el('p', { className: 'ask', innerHTML: `<span class="kind">${kind}</span>${q}` }));
    return b;
  };

  const BLOCK = {
    md: b => {
      const e = el('div', { innerHTML: b.html });
      for (const c of e.querySelectorAll('.code')) {
        const copy = el('button', { type: 'button', textContent: 'Copy' });
        copy.onclick = () => navigator.clipboard.writeText(c.querySelector('code').textContent)
          .then(() => copy.textContent = 'Copied', () => copy.textContent = 'Select and copy')
          .then(() => setTimeout(() => copy.textContent = 'Copy', 1500));
        if (c.dataset.lang !== 'text') c.append(copy);
      }
      return e;
    },

    quiz: (b, key) => {
      const many = b.options.filter(o => o[0]).length > 1;
      const e = box(many ? 'Pick every right answer' : 'Quick check', b.q);
      const buttons = b.options.map(o => el('button', { type: 'button', className: 'opt', innerHTML: o[1] }));
      const check = el('button', { type: 'button', className: 'do', textContent: 'Check', disabled: true });
      const finish = picked => {
        buttons.forEach((x, i) => {
          x.disabled = true;
          const [right, , reason] = b.options[i];
          if (right) x.classList.add('right'); else if (picked.has(i)) x.classList.add('wrong');
          x.append(el('small', { innerHTML: `<b>${right ? 'Right' : picked.has(i) ? 'Not this one' : 'No'}.</b> ${reason}` }));
        });
        check.remove();
        mark(key, b.options.every((o, i) => o[0] === picked.has(i)));
      };
      const picked = new Set();
      buttons.forEach((x, i) => x.onclick = () => {
        if (!many) return finish(new Set([i]));
        picked.has(i) ? picked.delete(i) : picked.add(i);
        x.classList.toggle('sel');
        x.setAttribute('aria-pressed', picked.has(i));
        check.disabled = !picked.size;
      });
      check.onclick = () => finish(picked);
      e.append(...buttons);
      if (many) e.append(check);
      return e;
    },

    reveal: b => {
      const e = box('Think first, then look', b.q);
      const show = el('button', { type: 'button', className: 'do', textContent: 'Show the answer' });
      show.onclick = () => show.replaceWith(BLOCK.md(b));
      e.append(show);
      return e;
    },

    spot: (b, key) => {
      const need = b.lines.filter(l => l[0]).length;
      const e = box(need > 1 ? `Tap the ${need} lines` : 'Tap the line', b.q);
      const list = el('div', { className: 'logs' });
      let hits = 0, misses = 0;
      const rows = b.lines.map(([right, text]) => {
        const x = el('button', { type: 'button', innerHTML: text });
        x.onclick = () => {
          x.disabled = true;
          x.classList.add(right ? 'right' : 'wrong');
          x.setAttribute('aria-label', `${right ? 'Right' : 'Not this one'}: ${x.textContent}`);
          right ? hits++ : misses++;
          if (hits === need || misses > 2) {
            rows.forEach((r, i) => { r.disabled = true; if (b.lines[i][0]) r.classList.add('right'); });
            e.append(why(b.why));
            mark(key, !misses);
          }
        };
        return x;
      });
      list.append(...rows);
      e.append(list);
      return e;
    },

    order: (b, key) => {
      const e = box('Tap them in the right order', b.q);
      const picked = [], rows = {};
      const check = el('button', { type: 'button', className: 'do', textContent: 'Check', disabled: true });
      const draw = () => {
        for (const [i, x] of Object.entries(rows)) {
          const at = picked.indexOf(+i);
          x.classList.toggle('sel', at >= 0);
          x.firstChild.textContent = at < 0 ? '' : at + 1;
        }
        check.disabled = picked.length < b.items.length;
      };
      for (const i of shuffled(b.items)) {
        const x = rows[i] = el('button', { type: 'button', className: 'opt' }, el('em'), el('span', { innerHTML: b.items[i] }));
        x.onclick = () => { const at = picked.indexOf(i); at < 0 ? picked.push(i) : picked.splice(at, 1); draw(); };
        e.append(x);
      }
      check.onclick = () => {
        const ok = picked.every((v, i) => v === i);
        const list = b.items.map((_, i) => rows[i]);
        list.forEach((x, i) => {
          x.disabled = true;
          x.classList.remove('sel');
          x.classList.add(picked[i] === i ? 'right' : 'wrong');
          x.firstChild.textContent = i + 1;
        });
        check.replaceWith(...list, why(`<b>${ok ? 'Right order.' : 'This is the right order.'}</b> ${b.why}`));
        mark(key, ok);
      };
      e.append(check);
      return e;
    },

    type: (b, key) => {
      const e = box('Type it', '');
      const ask = e.firstChild, term = el('div', { className: 'term' }), help = el('div', { className: 'row' });
      const tidy = s => s.trim().replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/—/g, '--').replace(/\s+/g, ' ');
      const loose = s => tidy(s).replace(/'/g, '"');
      let n = 0, clean = true;
      const step = () => {
        const s = b.steps[n];
        ask.innerHTML = `<span class="kind">Type it${b.steps.length > 1 ? `, step ${n + 1} of ${b.steps.length}` : ''}</span>${s.ask}`;
        const input = el('input', { type: 'text', autocomplete: 'off', spellcheck: false, autocapitalize: 'off' });
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('aria-label', plain(s.ask));
        const label = el('label', {}, '$', input);
        const run = el('button', { type: 'button', className: 'do', textContent: 'Run' });
        const show = el('button', { type: 'button', className: 'do quiet', textContent: 'Show me' });
        const note = el('p', { className: 'why' });
        note.setAttribute('role', 'status');
        const pass = typed => {
          label.replaceWith(el('pre', {}, el('code', { textContent: `$ ${typed}` })),
            ...(s.out.length ? [el('pre', { className: 'out' }, el('code', { textContent: s.out.join('\n') }))] : []));
          e.append(why(s.why));
          help.replaceChildren();
          note.remove();
          if (++n < b.steps.length) {
            const more = el('button', { type: 'button', className: 'do', textContent: 'Next command' });
            more.onclick = () => { e.querySelector('.why:last-child')?.remove(); step(); term.querySelector('input').focus(); };
            help.append(more);
            e.append(help);
          } else mark(key, clean);
        };
        const go = () => {
          if (!input.value.trim()) return;
          if (s.answers.some(a => loose(a) === loose(input.value))) return pass(tidy(input.value));
          clean = false;
          note.textContent = 'Not quite. Check spelling, spaces and dashes, or tap Show me.';
        };
        run.onclick = go;
        input.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') go(); };
        show.onclick = () => { clean = false; pass(s.answers[0]); };
        term.append(label);
        help.replaceChildren(run, show);
        term.after(help);
        help.after(note);
      };
      e.append(term);
      step();
      return e;
    },

    flow: b => el('ol', { className: 'flow', innerHTML: b.items.map(([n, l]) => `<li><b>${n}</b>${l}</li>`).join('') }),
    deeper: b => {
      const e = el('details', { className: 'box' }, el('summary', { innerHTML: b.title || 'Go deeper' }));
      e.append(BLOCK.md(b));
      return e;
    },
    warn: b => { const e = box('Watch out', b.title, 'warn'); e.append(BLOCK.md(b)); return e; },
    try: b => { const e = box('Try it for real', b.title, 'try'); e.append(BLOCK.md(b)); return e; },
    sources: b => { const e = el('div', {}, el('h3', { textContent: 'Sources' })); e.append(BLOCK.md(b)); return e; },

    comic: b => el('figure', { className: 'comic' },
      ...(b.img ? [el('img', { src: b.img, alt: `xkcd comic: ${b.title}`, title: b.alt, loading: 'lazy' })] : []),
      el('figcaption', { innerHTML: `${b.html}“${plain(b.title || 'Comic')}” by <a href="https://xkcd.com/${b.n}/" target="_blank" rel="noopener">xkcd ${b.n}</a>, CC BY-NC 2.5` })),

    meme: b => {
      const e = el('figure', { className: `meme ${b.kind}` });
      const own = OWN[b.kind === 'caption' ? b.scene : b.kind];
      const picture = art => own ? `<img src="${own}" alt="">` : art;
      const pair = (art, html) => `<div class="pair"><div>${art}</div><div>${html}</div></div>`;
      if (b.kind === 'caption') {
        e.innerHTML = `<p class="cap">${b.top}</p>${picture(ART.scenes[b.scene]())}<p class="cap">${b.bottom}</p>`;
      } else if (b.kind === 'nope-yep') {
        e.innerHTML = pair(ART.heads.nope(), b.nope) + pair(ART.heads.yep(), b.yep);
      } else if (b.kind === 'levels') {
        e.innerHTML = b.items.map((x, i) => pair(ART.heads.level(i, b.items.length), x)).join('');
      } else if (b.kind === 'panik') {
        const p = ART.labelled.panik;
        e.innerHTML = p.rows.map(([k, word, mood, f]) => pair(p.art(mood, f), `<b>${word}</b>${b.labels[k]}`)).join('');
      } else if (b.kind === 'chat') {
        e.className = 'meme chat';
        const me = b.items[0][0];
        e.innerHTML = `<h4>${b.title}</h4><div>${b.items.map(([w, t]) => `<p class="${w === me ? 'me' : ''}"><b>${w}</b>${t}</p>`).join('')}</div>`;
      } else if (b.kind === 'starter-pack') {
        e.className = 'meme pack';
        e.innerHTML = `<h4>${b.title}</h4><div>${ART.heads.pack()}<ul>${b.items.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
      } else {
        const p = ART.labelled[b.kind];
        e.innerHTML = own
          ? picture() + Object.values(b.labels).map(x => `<p class="cap">${x}</p>`).join('')
          : `<div class="pic">${p.art()}${Object.entries(p.boxes).map(([k, [l, t, w, h, s]]) => `<span class="${s}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%">${b.labels[k]}</span>`).join('')}</div>`;
      }
      return e;
    }
  };

  // ---- Slides ----
  let deck = null, now = 0;
  const strip = $('slides');
  const PLAY = ['quiz', 'spot', 'order', 'type'];

  function slideEl(s, id, n) {
    const inner = el('div', {}, el('h2', { innerHTML: s.title }));
    const fun = s.parts.filter(p => p.t === 'meme' || p.t === 'comic');
    const two = fun.length && fun.length < s.parts.length;
    const main = el('div'), side = el('div', { className: 'side' });
    s.parts.forEach((p, i) => {
      const e = BLOCK[p.t](p, PLAY.includes(p.t) ? `${id}|${n}|${i}` : '');
      (two && fun.includes(p) ? side : main).append(e);
    });
    inner.append(main);
    if (two) inner.append(side);
    return el('section', { className: `slide ${two ? 'two' : ''}` }, inner);
  }

  function show(d, n, color) {
    deck = d;
    $('home').hidden = true;
    $('deck').hidden = false;
    $('deck').style.setProperty('--line', color);
    $('name').textContent = plain(d.title);
    strip.replaceChildren(...d.slides.map((s, i) => slideEl(s, d.id, i)));
    go(Math.min(Math.max(n, 0), d.slides.length - 1), true);
    strip.focus({ preventScroll: true });
  }
  function go(n, jump) {
    strip.scrollTo({ left: n * strip.clientWidth, behavior: jump || calm ? 'instant' : 'smooth' });
    arrive(n);
  }
  function arrive(n) {
    now = n;
    const total = deck.slides.length;
    $('count').textContent = `${n + 1} / ${total}`;
    $('fill').style.width = `${(n + 1) / total * 100}%`;
    $('prev').disabled = !n;
    const i = INDEX.findIndex(d => d.id === deck.id);
    $('next').textContent = n < total - 1 ? 'Next' : i >= 0 && INDEX[i + 1] ? 'Next deck' : 'Back to the map';
    if (i < 0) return;
    saved.seen[deck.id] = Math.max(saved.seen[deck.id] || 0, n + 1);
    saved.at[deck.id] = n;
    saved.last = deck.id;
    save();
    const hash = `#${deck.id}--${n + 1}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }
  let timer;
  strip.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const n = Math.round(strip.scrollLeft / strip.clientWidth);
      if (deck && n !== now) arrive(n);
    }, 90);
  });
  const resize = new ResizeObserver(() => { if (deck) strip.scrollTo({ left: now * strip.clientWidth, behavior: 'instant' }); });
  resize.observe(strip);
  const next = () => {
    if (now < deck.slides.length - 1) return go(now + 1);
    const i = INDEX.findIndex(d => d.id === deck.id);
    location.hash = i >= 0 && INDEX[i + 1] ? `${INDEX[i + 1].id}--1` : 'home';
  };
  $('next').onclick = next;
  $('prev').onclick = () => now && go(now - 1);
  addEventListener('keydown', ev => {
    if (!deck || ev.target.matches('input') || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); if (now < deck.slides.length - 1) next(); }
    if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); $('prev').click(); }
    if (ev.key === 'Escape') location.hash = 'home';
  });

  // ---- Front page ----
  function home() {
    deck = null;
    $('deck').hidden = true;
    $('home').hidden = false;
    const done = INDEX.filter(isDone).length;
    const last = INDEX.find(d => d.id === saved.last);
    const goal = last && !isDone(last) ? last : INDEX.find(d => !isDone(d)) || INDEX[0];
    const minutes = INDEX.reduce((a, d) => a + d.minutes, 0);
    const time = minutes < 90 ? `${minutes} minutes` : `${Math.round(minutes / 60)} hours`;
    const stops = `${INDEX.length} ${INDEX.length === 1 ? 'stop' : 'stops'}`;
    $('sum').textContent = done
      ? `${done} of ${stops} done. ${done < INDEX.length ? `Next stop: ${plain(goal.title)}.` : 'End of the line, for now.'}`
      : `${stops}, about ${time} in total. Ride one a day and answer before you look.`;
    $('go').textContent = saved.last ? 'Continue' : 'Start';
    $('go').href = `#${goal.id}--${isDone(goal) ? 1 : (saved.at[goal.id] || 0) + 1}`;
    const wrong = Object.keys(saved.wrong).length;
    $('review').hidden = !wrong;
    $('review').textContent = `Try ${wrong} again`;
    $('street').innerHTML = ART.street(done / INDEX.length);
    $('lines').innerHTML = PARTS.map(([name, text, color], p) => !INDEX.some(d => d.part === p + 1) ? '' : `<section class="part" style="--line:${color}"><div class="wrap"><h2>${name}</h2><p>${text}</p><div class="rail"><i class="tram" aria-hidden="true"></i><ol class="stops">${INDEX.filter(d => d.part === p + 1).map(d => `<li class="${isDone(d) ? 'done' : d === goal ? 'now' : ''}"><a href="#${d.id}--${(isDone(d) ? 0 : saved.at[d.id] || 0) + 1}"><b>${d.title}</b><small>${d.goal}</small><small>${d.count} slides, ${d.minutes} min${isDone(d) ? ', done' : saved.seen[d.id] ? `, at slide ${saved.seen[d.id]}` : ''}</small></a></li>`).join('')}</ol></div></div></section>`).join('');
    trams();
  }

  // A small train on each line: it sits at your stop, rolls to the stop you
  // point at or tab to, and passes along the line once when it scrolls into view.
  let seen;
  function trams() {
    seen?.disconnect();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    seen = 'IntersectionObserver' in window && !still ? new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      seen.unobserve(e.target);
      e.target.ride();
    }), { threshold: .6 }) : null;
    document.querySelectorAll('#lines .stops').forEach(ol => {
      const tram = ol.parentNode.querySelector('.tram'), stops = [...ol.querySelectorAll('li')];
      const rest = () => ol.querySelector('li.now') || [...ol.querySelectorAll('li.done')].pop() || stops[0];
      const to = (li, quick) => {
        tram.classList.toggle('quick', !!quick);
        tram.style.transform = `translate(${li.offsetLeft}px, ${li.offsetTop}px)`;
      };
      ol.ride = () => {
        to(stops[0], true);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          to(stops[stops.length - 1]);
          setTimeout(() => to(rest()), 1100);
        }));
      };
      stops.forEach(li => {
        li.addEventListener('pointerenter', () => to(li));
        li.addEventListener('focusin', () => to(li));
      });
      ol.addEventListener('pointerleave', () => to(rest()));
      ol.addEventListener('focusout', e => { if (!ol.contains(e.relatedTarget)) to(rest()); });
      to(rest(), true);
      tram.hidden = false;
      seen?.observe(ol);
    });
  }
  addEventListener('resize', () => { if (!deck) document.querySelectorAll('#lines .stops').forEach(ol => {
    const li = ol.querySelector('li.now') || [...ol.querySelectorAll('li.done')].pop() || ol.querySelector('li');
    const tram = ol.parentNode.querySelector('.tram');
    if (li && tram) { tram.classList.add('quick'); tram.style.transform = `translate(${li.offsetLeft}px, ${li.offsetTop}px)`; }
  }); });

  // Questions answered wrong, collected into one deck.
  async function review() {
    const slides = [];
    for (const key of Object.keys(saved.wrong)) {
      const [id, n, i] = key.split('|');
      const d = await load(id).catch(() => null), part = d?.slides[n]?.parts[i];
      if (part && PLAY.includes(part.t)) slides.push([d, part, key, n]); else delete saved.wrong[key];
    }
    save();
    if (!slides.length) return home();
    const fake = { id: 'review', title: 'Try again', slides: slides.map(([d]) => ({ title: d.title, parts: [] })) };
    show(fake, 0, '#1b1b1b');
    [...strip.children].forEach((e, k) => {
      const [d, part, key, n] = slides[k];
      e.firstChild.append(BLOCK[part.t](part, key), el('p', {}, el('a', { href: `#${d.id}--${+n + 1}`, textContent: 'Go back to that slide' })));
    });
  }
  $('review').onclick = review;

  let armed;
  $('reset').onclick = () => {
    if (!armed) {
      $('reset').textContent = 'Tap again to erase all progress';
      armed = setTimeout(() => { armed = 0; $('reset').textContent = 'Reset progress'; }, 4000);
      return;
    }
    clearTimeout(armed);
    armed = 0;
    saved = { seen: {}, at: {}, last: '', wrong: {} };
    save();
    $('reset').textContent = 'Reset progress';
    home();
  };

  // ---- Search ----
  const texts = b => typeof b === 'string' ? b : Array.isArray(b) ? b.map(texts).join(' ') : b && typeof b === 'object' ? Object.entries(b).filter(([k]) => !['t', 'kind', 'scene', 'img'].includes(k)).map(([, v]) => texts(v)).join(' ') : '';
  let book;
  const allText = () => book ||= Promise.all(INDEX.map(d => load(d.id))).then(ds => ds.flatMap(d => d.slides.map((s, n) => ({ d, n, title: plain(s.title), text: plain(texts(s.parts).replace(/<\/(p|li|td|th|pre|h3)>/g, ' $&')) }))));
  $('find').oninput = async () => {
    const q = $('find').value.trim().toLowerCase(), out = $('found');
    out.hidden = q.length < 2;
    if (out.hidden) return;
    let pages;
    try { pages = await allText(); } catch { book = null; out.textContent = 'Some decks did not load. Reload the page and try again.'; return; }
    if (q !== $('find').value.trim().toLowerCase()) return;
    const hits = pages.map(x => ({ ...x, at: x.text.toLowerCase().indexOf(q), top: x.title.toLowerCase().includes(q) }))
      .filter(x => x.top || x.at >= 0).sort((a, b) => b.top - a.top);
    out.replaceChildren(el('h2', { textContent: hits.length ? `${hits.length} ${hits.length === 1 ? 'slide' : 'slides'}` : 'Nothing found. Try a shorter word.' }),
      ...hits.slice(0, 30).map(x => el('a', { href: `#${x.d.id}--${x.n + 1}` }, el('b', { textContent: x.title }), el('br'),
        el('span', { textContent: `${plain(x.d.title)}: ${x.at > 40 ? '…' : ''}${x.text.slice(Math.max(0, x.at - 40), Math.max(0, x.at) + 90)}…` }))));
  };

  // ---- Address ----
  async function route() {
    const m = location.hash.match(/^#([a-z0-9-]+?)--(\d+)$/), d = m && INDEX.find(x => x.id === m[1]);
    if (!d) return home();
    if (deck?.id === d.id) return go(m[2] - 1);
    try {
      show(await load(d.id), m[2] - 1, PARTS[d.part - 1][2]);
    } catch {
      home();
      $('sum').textContent = 'That deck did not load. Check your connection and try again.';
    }
  }
  addEventListener('hashchange', route);
  route();
}

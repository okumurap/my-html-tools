(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const key = 'my-html-tools:voice-dimensions:v1';
  const digits = [...'〇一二三四五六七八九'];
  const kanjiInt = raw => {
    if (/^[〇零一二三四五六七八九]+$/.test(raw))
      return [...raw].map(x => x === '零' ? 0 : digits.indexOf(x)).join('');
    if (!/^(?:[一-九]?千)?(?:[一-九]?百)?(?:[一-九]?十)?[一-九]?$/.test(raw) || !raw) return null;
    let sum = 0, pending = 0;
    for (const ch of raw) {
      const unit = {千:1000, 百:100, 十:10}[ch];
      if (unit) { sum += (pending || 1) * unit; pending = 0; }
      else pending = digits.indexOf(ch);
    }
    return String(sum + pending);
  };
  const parse = raw => {
    if (typeof raw !== 'string' || raw.length > 100) return null;
    const s = raw.normalize('NFKC').trim()
      .replace(/[。！？!?]$/, '').trim()
      .replace(/\s*(?:mm|ミリメートル|ミリ)$/i, '').trim()
      .replace(/点|てん/g, '.').replace(/^(?:マイナス|−)\s*/, '-')
      .replace(/^プラス\s*/, '+').replace(/\s*\.\s*/g, '.');
    const m = s.match(/^([+-]?)([\d〇零一二三四五六七八九十百千]+)(?:\.([\d〇零一二三四五六七八九](?:[ \t]?[\d〇零一二三四五六七八九])*))?$/);
    if (!m) return null;
    const i = /^\d+$/.test(m[2]) ? m[2] : kanjiInt(m[2]);
    if (i === null || i.length > 12) return null;
    const f = m[3]?.replace(/[ \t]/g, '').replace(/[〇零一二三四五六七八九]/g, x => x === '零' ? '0' : digits.indexOf(x));
    if (f && f.length > 10) return null;
    return (m[1] === '-' ? '-' : '') + i + (f ? '.' + f : '');
  };
  const blank = (r,c) => Array.from({length:r}, () => Array(c).fill(''));
  const validCount = (x,max) => Number.isInteger(x) && x >= 1 && x <= max;
  let rows = 3, cols = 3, matrix = blank(rows,cols), active = 0, last = '', history = [];
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && validCount(saved.rows,50) && validCount(saved.cols,20) && Array.isArray(saved.matrix)) {
      rows = saved.rows; cols = saved.cols; matrix = blank(rows,cols);
      matrix.forEach((row,r) => row.forEach((_,c) => { row[c] = parse(saved.matrix[r]?.[c]) || ''; }));
      active = Number.isInteger(saved.active) && saved.active >= -1 && saved.active < rows*cols ? saved.active : 0;
      last = typeof saved.last === 'string' ? saved.last.slice(0,90) : '';
    }
  } catch (_) { /* storage optional */ }
  const status = message => { $('state').textContent = message; };
  const persist = () => {
    try { localStorage.setItem(key, JSON.stringify({rows,cols,matrix,active,last})); }
    catch (_) { $('storage-note').hidden = false; }
  };
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const hasVoice = Boolean(Recognition);
  const hasReadback = Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
  let running = false, listening = null, reading = null, drainTimer = 0;
  const label = i => 'ワーク ' + (Math.floor(i / cols) + 1) + ' / 箇所 ' + (i % cols + 1);
  const orderedEmpty = i => {
    for (let d=1; d<=rows*cols; d++) {
      const j = (i+d+rows*cols) % (rows*cols);
      if (!matrix[Math.floor(j/cols)][j%cols]) return j;
    }
    return -1;
  };
  const sync = () => {
    $('target').textContent = active < 0 ? 'すべて入力済み' : label(active);
    $('progress').textContent = matrix.flat().filter(Boolean).length + ' / ' + rows*cols;
    $('last').textContent = last || 'まだ記録がありません';
    $('undo').disabled = history.length === 0;
    $('voice').disabled = !hasVoice || (active < 0 && !running);
    $('voice').textContent = running ? '■ 音声入力を停止' : '🎙 音声入力を開始';
    $('voice').setAttribute('aria-pressed',String(running));
    $('value').disabled = $('keyboard-voice').disabled = active < 0;
    $('manual').querySelector('button').disabled = $('demo').disabled = active < 0;
    document.querySelectorAll('#grid button[data-index]').forEach(b => {
      const i = Number(b.dataset.index), value = matrix[Math.floor(i/cols)][i%cols];
      b.textContent = value || '—';
      b.setAttribute('aria-label', label(i) + '：' + (value ? value + ' mm' : '未入力'));
      b.setAttribute('aria-pressed',String(i===active));
    });
  };
  const buildGrid = () => {
    const t = $('grid');
    t.replaceChildren();
    const head = t.createTHead().insertRow();
    const th = (tr, value, scope) => {
      const cell = document.createElement('th'); cell.scope = scope; cell.textContent = value; tr.append(cell);
    };
    th(head,'ワーク','col');
    for(let c=0;c<cols;c++) th(head,'箇所 '+(c+1),'col');
    const body=t.createTBody();
    for(let r=0;r<rows;r++){
      const tr=body.insertRow();th(tr,String(r+1),'row');
      for(let c=0;c<cols;c++){
        const b=document.createElement('button');b.type='button';b.dataset.index=String(r*cols+c);
        tr.insertCell().append(b);
      }
    }
    sync();
  };
  const stop = (message, cancelSpeech = true) => {
    running = false;
    if (cancelSpeech && reading) { clearTimeout(reading.timer); reading = null; window.speechSynthesis.cancel(); }
    if (listening && !listening.ignored) {
      const token = listening;
      token.ignored = true;
      clearTimeout(token.responseTimer);
      clearTimeout(drainTimer);
      // Some browsers never send onend after abort. Let the user retry.
      drainTimer = setTimeout(() => { if (listening === token) listening = null; }, 1500);
      try { token.rec.abort(); } catch (_) {}
    }
    sync();
    if (message) status(message);
  };
  const commit = value => {
    const i = active;
    if (i < 0) return;
    const r=Math.floor(i/cols), c=i%cols;
    history.push({r,c,old:matrix[r][c],last});
    matrix[r][c] = value; active = orderedEmpty(i);
    last = label(i) + '：' + value + ' mm';
    $('value').value = '';
    sync(); persist();
  };
  const next = () => {
    if (!running || listening || reading) return;
    if (active < 0) { stop('すべて記録しました。',false); return; }
    listen();
  };
  const readValue = value => {
    if (!hasReadback) { next(); return; }
    let u;
    try { u = new SpeechSynthesisUtterance(value.replace('.', '点').replace(/^-/,'マイナス')); }
    catch (_) { stop('読み上げを開始できませんでした。記録表から続けられます。'); return; }
    u.lang = 'ja-JP'; u.rate = 1;
    // Read each digit after the decimal point, including trailing zeroes.
    const kana = ['ゼロ','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
    const [whole, fraction] = value.split('.');
    u.text = whole.replace(/^-/,'マイナス ') + (fraction === undefined ? '' : ' 点 ' + [...fraction].map(x=>kana[Number(x)]).join(' '));
    const settle = failed => {
      if (reading?.utterance !== u) return;
      clearTimeout(reading.timer); reading = null;
      if (failed) { window.speechSynthesis.cancel(); stop('読み上げが止まりました。値は記録済みです。音声入力を再開できます。'); }
      else next();
    };
    reading = {utterance:u,timer:setTimeout(() => settle(true),6500)};
    u.onend = () => settle(false);
    u.onerror = () => settle(true);
    try { window.speechSynthesis.speak(u); } catch (_) { settle(true); }
  };
  const listen = () => {
    let rec;
    try { rec = new Recognition(); } catch (_) { stop('音声認識を起動できません。手入力で続けられます。'); return; }
    rec.lang = 'ja-JP'; rec.continuous = false; rec.interimResults = false; rec.maxAlternatives = 1;
    const token = {rec,target:active,accepted:'',ignored:false};
    listening = token;
    status('マイクを準備中…');
    token.responseTimer = setTimeout(() => {
      if (listening !== token || !running || token.ignored || token.accepted) return;
      stop('音声認識から応答がありません。再開するか「キーボードのマイクで入力」を使ってください。');
    }, 12000);
    rec.onstart = () => { if (listening===token && running) status('聞き取り中です。数字を一つどうぞ。'); };
    rec.onspeechend = () => {
      if (listening !== token || !running || token.ignored || token.accepted) return;
      // Explicitly request the final result once speech has ended.
      try { rec.stop(); } catch (_) {}
    };
    rec.onerror = e => {
      if (listening !== token || token.ignored) return;
      stop(e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? '音声入力を使えません。Safariのマイク許可と音声入力の設定を確認するか、手入力してください。'
        : '音声認識が止まりました。開始し直すか、手入力で続けてください。');
    };
    rec.onresult = e => {
      if (listening !== token || !running || reading || token.ignored || token.accepted || active !== token.target) return;
      const result = e.results[e.resultIndex ?? 0];
      if (!result?.isFinal) return;
      const value = parse(result[0]?.transcript);
      if (!value) { stop('数字を一つだけ聞き取れませんでした。位置は変えていません。音声を再開するか手入力してください。'); return; }
      token.accepted = value;
      clearTimeout(token.responseTimer);
      // Read only after onend confirms the recognition session has stopped.
      clearTimeout(drainTimer);
      drainTimer = setTimeout(() => {
        if (listening !== token || !running) return;
        stop('マイクを停止できませんでした。値はまだ記録していません。',false);
      },3500);
      try { rec.stop(); } catch (_) {}
    };
    rec.onend = () => {
      if (listening !== token) return;
      listening = null; clearTimeout(drainTimer); clearTimeout(token.responseTimer);
      if (!running || token.ignored) return;
      if (!token.accepted) { stop('聞き取りが終了しました。音声入力を再開するか手入力してください。'); return; }
      commit(token.accepted);
      status('読み上げ中です。次の数字は読み上げが終わってから。');
      readValue(token.accepted);
    };
    try { rec.start(); } catch (_) { clearTimeout(token.responseTimer); listening = null; stop('音声入力を開始できません。手入力で続けられます。'); }
  };

  const keyboardVoice = document.createElement('button');
  keyboardVoice.type = 'button';
  keyboardVoice.id = 'keyboard-voice';
  keyboardVoice.textContent = 'キーボードのマイクで入力';
  $('manual').after(keyboardVoice);
  keyboardVoice.addEventListener('click', () => {
    stop('キーボードのマイクで数字を話し、表示された値を確認して記録してください。');
    $('value').inputMode = 'text';
    $('value').focus();
  });
  $('value').addEventListener('blur', () => { $('value').inputMode = 'decimal'; });
  $('rows').value = rows; $('cols').value = cols; buildGrid();
  if (!hasVoice) status('このブラウザではアプリのマイクを使えません。キーボードのマイクか手入力で続けられます。');
  $('voice').addEventListener('click', () => {
    if (running) { stop('音声入力を停止しました。'); return; }
    if (listening) { status('マイクを停止中です。しばらく待って、開き直すか手入力してください。'); return; }
    if (!hasVoice || active < 0) return;
    running = true; sync(); next();
  });
  $('setup').addEventListener('submit',e => {
    e.preventDefault();
    const r = $('rows').valueAsNumber, c = $('cols').valueAsNumber;
    if (!validCount(r,50) || !validCount(c,20) || (r===rows && c===cols)) return;
    const clipping = matrix.some((row,y) => row.some((v,x)=>v && (y>=r || x>=c)));
    stop('音声入力を停止しました。');
    if (clipping && !confirm('表の外に出る記録は消えます。サイズを変更しますか？')) { $('rows').value=rows; $('cols').value=cols; return; }
    const newMatrix=blank(r,c);
    newMatrix.forEach((row,y)=>row.forEach((_,x)=>{ row[x]=matrix[y]?.[x] || ''; }));
    rows=r; cols=c; matrix=newMatrix; history=[]; active=orderedEmpty(-1); last='';
    buildGrid(); persist(); status('表のサイズを変更しました。');
  });
  $('grid').addEventListener('click', e => {
    const button = e.target.closest('button[data-index]');
    if (!button) return;
    active = Number(button.dataset.index); $('value').value = '';
    stop('入力位置を変更しました。音声入力は必要なら再開してください。'); persist();
  });
  $('manual').addEventListener('submit', e => {
    e.preventDefault(); const value = parse($('value').value);
    if (value === null) { status('数字を一つ入力してください。例：31.980'); return; }
    stop(); commit(value); status('手入力の値を記録しました。');
  });
  $('demo').addEventListener('click', () => {
    stop(); const examples = ['31.980','12.045','4.90','31.890','12.040','4.91','31.975','12.050','4.89'];
    if (active >= 0) commit(examples[active % examples.length]);
    status('ダミー値を記録しました。');
  });
  $('undo').addEventListener('click', () => {
    if (!history.length) return;
    stop(); const item = history.pop();
    matrix[item.r][item.c] = item.old; last = item.last; active = item.r*cols+item.c;
    $('value').value=''; sync(); persist(); status('直前の記録を戻しました。');
  });
  $('reset').addEventListener('click', () => {
    stop('音声入力を停止しました。');
    if (!confirm('この表の記録をすべて消しますか？')) return;
    matrix = blank(rows,cols); history=[]; active=0; last=''; $('value').value='';
    sync(); persist(); status('表をクリアしました。');
  });
  $('csv').addEventListener('click', () => {
    const lines = [['ワーク',...Array.from({length:cols},(_,i)=>'箇所'+(i+1)+' (mm)')],...matrix.map((row,r)=>[r+1,...row])];
    const object = URL.createObjectURL(new Blob(['\uFEFF'+lines.map(line=>line.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a'); a.href=object; a.download='dimension-log.csv';
    document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(object),1500);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) stop('画面が切り替わったため音声入力を停止しました。');
  });
})();

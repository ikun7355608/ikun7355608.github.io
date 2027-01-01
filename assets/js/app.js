/* 别感冒. 的游戏生涯报表 — app.js
   纯原生 JS，无依赖。数据来自 window.REPORT_DATA（assets/js/data.js）。 */
(function () {
  'use strict';

  const D = window.REPORT_DATA;
  if (!D) { console.error('REPORT_DATA 未加载'); return; }

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const setText = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  const yearsSince = (iso) => {
    const t = Date.parse(String(iso || '') + 'T00:00:00+08:00');
    if (!isFinite(t)) return 1;
    return Math.max(1, Math.floor((Date.now() - t) / (365.25 * 24 * 3600 * 1000)));
  };
  const cnDate = (iso) => {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]} 年 ${Number(m[2])} 月 ${Number(m[3])} 日` : String(iso || '');
  };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n, d = 1) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtInt = (n) => Number(n).toLocaleString('en-US');
  const trimNum = (n) => {
    const r = Math.round(Number(n) * 10) / 10;
    return Number.isInteger(r) ? fmtInt(r) : fmt(r, 1);
  };
  const initial = (name) => {
    const s = String(name || '').trim();
    if (!s) return '?';
    return /^[\u4e00-\u9fff]/.test(s) ? s.slice(0, 1) : s.replace(/^[《「『(\[]+/, '').slice(0, 1).toUpperCase();
  };
  const assetUrl = (id) => 'https://store.steampowered.com/app/' + id + '/';
  const coverImg = (src, alt, cls) => src ? `<img${cls ? ` class="${cls}"` : ''} loading="lazy" decoding="async" src="${esc(src)}" alt="${esc(alt || '')}">` : '';
  const thumb = (g, cls, alt) => `<span class="${cls || 'gthumb'} cover">${coverImg(g.thumb || g.cover, alt || '', '')}<span class="ph">${esc(initial(g.name))}</span></span>`;
  const revClass = (pct) => pct == null ? 'none' : pct >= 95 ? 'over' : pct >= 80 ? 'pos' : pct >= 40 ? 'mixed' : 'neg';

  /* ------------------------------------------------------------------ hero */
  function renderHero() {
    const p = D.profile;
    const s = D.summary;
    const np = D.nowPlaying || { state: 'none' };
    const yrs = yearsSince(p.joined);
    if (p.heroBg) {
      const bg = $('.hero-bg');
      bg.style.backgroundImage = `url("${p.heroBg}")`;
    }

    setText('heroLead', `从 ${cnDate(p.joined)}注册 Steam 算起，${yrs} 年多、${fmtInt(s.owned)} 款游戏、${fmtInt(Math.round(s.totalHours))} 小时。这里记录我玩过什么、最爱什么，以及我为什么给它们好评或差评。`);
    setText('chipLevel', `Lv.${p.level}`);
    setText('chipName', `${p.realname} / ${p.name}`);
    setText('avatarLevel', String(p.level));
    setText('profileName', p.name);
    setText('profileRealname', `${p.realname} · Steam 中国`);
    setText('profileJoined', `加入 Steam：${cnDate(p.joined)}`);
    setText('overviewSub', `把 ${yrs} 年账本摊开：时间花在哪、库藏有多深、口味有多挑。`);

    const chipNow = $('#chipNow');
    if (chipNow) {
      const prefix = np.state === 'in-game' ? '当前在玩' : np.state === 'recent' ? '最近在玩' : '';
      if (prefix && np.nameZh) {
        chipNow.style.display = '';
        chipNow.innerHTML = `<i class="dot" aria-hidden="true"></i><span>${prefix}：${esc(np.nameZh)}</span>`;
      } else {
        chipNow.style.display = 'none';
      }
    }

    const heroStats = [
      { v: s.totalHours, dec: 1, suffix: '<small>h</small>', label: '小时 Steam 生涯', color: 'var(--gold)' },
      { v: s.owned, dec: 0, suffix: '', label: '款游戏在库', color: 'var(--cyan)' },
      { v: s.reviews, dec: 0, suffix: '', label: '条真实评测', color: 'var(--green)' },
      { v: s.achievements, dec: 0, suffix: '', label: '项成就解锁', color: 'var(--violet)' },
    ];
    $('#heroStats').innerHTML = heroStats.map((h) => `
      <div class="hstat" style="--accent:${h.color}">
        <strong class="hnum" data-count="${h.v}" data-dec="${h.dec}" data-suffix="${esc(h.suffix)}">0</strong>
        <span>${h.label}</span>
      </div>`).join('');

    const el = $('#nowPlaying');
    if (np.state === 'none' || !np.nameZh) {
      el.style.display = 'none';
      el.innerHTML = '';
    } else {
      el.style.display = '';
      const inGame = np.state === 'in-game';
      const line = inGame
        ? `${np.nameEn && np.nameEn !== np.nameZh ? esc(np.nameEn) + ' · ' : ''}游戏库累计 ${fmt(np.hours, 1)} 小时`
        : `最近两周 ${fmt(np.twoWeeks || 0, 1)} 小时 · 游戏库累计 ${fmt(np.hours, 1)} 小时`;
      el.innerHTML = `
        <div class="np-bg cover">${coverImg(np.cover || (D.allGames.find((g) => g.id === np.id) || {}).cover, '', '')}</div>
        <div class="np-in">
          <span class="np-tag"><i></i>${inGame ? '当前在玩' : '最近在玩'}</span>
          <h3>${esc(np.nameZh)}</h3>
          <p>${line}</p>
        </div>`;
    }

    $('#profileMini').innerHTML = `
      <div class="pmini"><strong>${fmt(s.recentHours != null ? s.recentHours : 0, 1)}<small>h</small></strong><span>最近两周游戏时间</span></div>
      <div class="pmini"><strong>${fmtInt(s.friends)}</strong><span>位 Steam 好友</span></div>
      <div class="pmini"><strong>${fmtInt(s.screenshots)}</strong><span>张公开截图</span></div>`;
  }

  function initStaticText() {
    const p = D.profile, s = D.summary, r = D.reviewStats;
    setText('libTotalSpan', fmtInt(s.owned));
    setText('reviewsTitle', `${r.total} 条评测 · 嘴很挑，但都讲道理`);
    setText('reviewsSub', `来自 Steam 个人主页「评测」页的全部 ${r.total} 条评测。好评不吹上天，差评基本都落在具体的手感、引导、存档和适配问题上。`);
    setText('aboutFetched', `最近更新于 ${D.meta.generatedAt}`);
    setText('aboutProfile', `等级 ${p.level}、${fmtInt(s.friends)} 位好友、${fmtInt(s.achievements)} 项成就、${fmtInt(s.screenshots)} 张截图，以及「评测」页全部 ${r.total} 条评测。`);
    setText('aboutLibraryTitle', `${fmtInt(s.owned)} 还是 ${fmtInt(s.libraryDisplayed)}？`);
    setText('aboutLibraryBody', `游戏库共 ${fmtInt(s.owned)} 款，包含免费游戏、原声/工具等；Steam 主页展示的「${fmtInt(s.libraryDisplayed)} 款」统计口径不同。${fmtInt(s.owned)} 款中有 ${fmtInt(s.played)} 款至少玩过，${fmtInt(s.unplayed)} 款尚未启动。`);
    const ownedIds = new Set(D.allGames.map((g) => g.id));
    const all2026 = D.top2026All || [];
    const top10 = all2026.slice(0, 10);
    const topOut = top10.filter((g) => !ownedIds.has(g.id));
    const allOut = all2026.filter((g) => !ownedIds.has(g.id));
    setText('aboutOutside', allOut.length
      ? `2026 年度时长前 10 中有 ${topOut.length} 款不在当前游戏库（很可能是家庭共享或限时体验）：${topOut.map((g) => `《${g.name}》`).join('')}；全年 ${all2026.length} 个应用里共有 ${allOut.length} 款不在库中，均只统计 2026 年时长。`
      : '2026 年列表中的游戏全部在当前游戏库中。');
    setText('aboutReviews', `时长为写评测时的游戏时长；日期为 Steam 显示的日期；共 ${r.total} 条（${r.up} 条推荐、${r.down} 条不推荐），其中 ${r.deckCount} 条带有 Steam Deck 标记。`);
    setText('footerUpdated', `数据更新于 ${D.meta.generatedAt}`);
  }

  /* -------------------------------------------------------------- overview */
  function renderOverview() {
    const s = D.summary;
    const top1 = D.topGames[0] || { name: '—', hours: 0 };
    const cards = [
      { icon: '⏳', val: fmt(s.totalHours, 1), unit: 'h', label: '生涯总时长', sub: `相当于连续游玩 ${s.daysEquivalent} 天`, tone: 'var(--gold)', solid: '#ffb53c' },
      { icon: '🎮', val: fmtInt(s.owned), unit: '款', label: '游戏库', sub: `${s.played} 款玩过 · ${s.unplayed} 款尚未启动（${s.playedPct}%）`, tone: 'var(--cyan)', solid: '#4cc9f0' },
      { icon: '🎯', val: fmt(s.top1Share, 1), unit: '%', label: '本命占比', sub: `${esc(top1.name)} 一款 ${fmt(top1.hours, 1)} 小时；前 5 款占 ${s.top5Share}%`, tone: 'var(--pink)', solid: '#f72585' },
      { icon: '📊', val: fmt(s.avgPerPlayed, 1), unit: 'h', label: '已玩游戏场均时长', sub: `中位数仅 ${s.medianHours} 小时，时长高度向头部集中`, tone: 'var(--green)', solid: '#4ade80' },
      { icon: '💬', val: fmtInt(s.reviews), unit: '条', label: '公开评测', sub: `${s.reviewUp} 条推荐 · ${s.reviewDown} 条不推荐，推荐率 ${D.reviewStats.upPct}%`, tone: 'var(--violet)', solid: '#9d7bff' },
      { icon: '🏆', val: fmtInt(s.achievements), unit: '项', label: '解锁成就', sub: `2026 年新增 2,479 项，其中 ${D.yir.rareAchievements} 项稀有成就`, tone: 'var(--gold)', solid: '#ffb53c' },
      { icon: '🚀', val: fmtInt(s.h2026), unit: 'h', label: '2026 年游戏时间', sub: `截至 12 月 14 日 · ${s.games2026Display} 款游戏`, tone: 'var(--cyan)', solid: '#4cc9f0' },
      { icon: '📦', val: fmtInt(s.unplayed), unit: '款', label: '还没启动过', sub: `占游戏库 ${fmt(s.unplayed / s.owned * 100, 1)}%，名副其实的“喜加一”库存`, tone: 'var(--muted)', solid: '#94a3b8' },
    ];
    $('#overviewStats').innerHTML = cards.map((c) => `
      <div class="stat-card reveal" style="--tone:${c.tone};--tone-solid:${c.solid}">
        <span class="stat-ico" aria-hidden="true">${c.icon}</span>
        <strong class="stat-val"><span data-count="${c.val.replace(/,/g, '')}" data-dec="${String(c.val).includes('.') ? 1 : 0}">0</span><small>${c.unit}</small></strong>
        <span class="stat-label">${c.label}</span>
        <span class="stat-sub">${c.sub}</span>
      </div>`).join('');

    const y = D.yir;
    $('#overviewInsight').innerHTML = `
      <span class="insight-tag">一句话洞察</span>
      <p>生涯时长高度集中：<strong>${esc(top1.name)} 一款就占了 ${s.top1Share}%</strong>，前 5 款游戏合计 ${s.top5Share}%；但 2026 年依然碰了 <strong>${y.gamesPlayed} 款游戏</strong>，其中 <strong>${y.newGames} 款是第一次玩</strong>——长期主义与尝鲜并不冲突。</p>`;

    // genre bars (top 8)
    const colors = ['#ffb53c', '#4cc9f0', '#9d7bff', '#f72585', '#4ade80', '#ff8a3c', '#38bdf8', '#fb7185'];
    const gs = D.genres.slice(0, 8);
    const maxG = gs.length ? gs[0].hours : 1;
    $('#genreBars').innerHTML = gs.map((g, i) => `
      <div class="hbar">
        <span class="hbar-label">${esc(g.name)}<em>${g.games} 款</em></span>
        <span class="hbar-track"><i style="width:${(g.hours / maxG * 100).toFixed(1)}%;--c:${colors[i % colors.length]}"></i></span>
        <strong class="hbar-val">${fmt(g.hours, 1)}<small>h</small></strong>
      </div>`).join('');

    // share panel
    const top10 = D.allGames.slice(0, 10);
    const rest = D.allGames.slice(10);
    const restHours = rest.reduce((sum, g) => sum + g.hours, 0);
    const palette = ['#ffb53c', '#4cc9f0', '#9d7bff', '#f72585', '#4ade80', '#ff8a3c', '#38bdf8', '#fb7185', '#facc15', '#a3e635'];
    let segs = '';
    let legend = '';
    top10.forEach((g, i) => {
      const share = g.hours / D.summary.totalHours * 100;
      const c = palette[i % palette.length];
      segs += `<i style="width:${share.toFixed(2)}%;background:${c}" title="${esc(g.name)} ${share.toFixed(1)}%"></i>`;
      legend += `<li><span class="dot" style="background:${c}"></span><span class="sl-name">${esc(g.name)}</span><span class="sl-pct">${share.toFixed(1)}%</span><span class="sl-h">${trimNum(g.hours)}h</span></li>`;
    });
    const restShare = restHours / D.summary.totalHours * 100;
    segs += `<i style="width:${restShare.toFixed(2)}%;background:rgba(255,255,255,.16)" title="其余 ${rest.length} 款 ${restShare.toFixed(1)}%"></i>`;
    legend += `<li><span class="dot" style="background:rgba(255,255,255,.22)"></span><span class="sl-name">其余 ${rest.length} 款游戏</span><span class="sl-pct">${restShare.toFixed(1)}%</span><span class="sl-h">${trimNum(restHours)}h</span></li>`;
    $('#sharePanel').innerHTML = `
      <div class="share-bar" role="img" aria-label="生涯时长构成：前 10 款游戏占 ${D.summary.top10Share}%，其余 ${rest.length} 款占 ${restShare.toFixed(1)}%">${segs}</div>
      <ul class="share-legend">${legend}</ul>`;
  }

  /* --------------------------------------------------------------- YIR 2026 */
  function renderYir() {
    const y = D.yir;
    const stats = [
      { v: fmtInt(y.gamesPlayed), label: '款游戏玩过', sub: `比去年多 <b>${y.gamesPlayed - y.gamesPlayedPrev} 款</b>（${y.gamesPlayedPrev} → ${y.gamesPlayed}）`, tone: 'var(--gold)' },
      { v: fmtInt(y.newGames), label: '款新玩的游戏', sub: `另有 ${y.demos} 款试玩版 · 共 ${y.newGames + y.demos} 款新体验`, tone: 'var(--cyan)' },
      { v: fmt(y.totalHours, 1), unit: 'h', label: '2026 年游戏时间', sub: `截至 12 月 14 日 · 221 个应用有记录`, tone: 'var(--pink)' },
      { v: fmtInt(y.totalSessions), label: '次游戏会话', sub: `平均每次 ${y.avgSessionMinutes} 分钟`, tone: 'var(--green)' },
      { v: fmtInt(y.achievements), label: '项成就解锁', sub: `比去年多 <b>${y.achievements - y.achievementsPrev} 个</b> · 来自 ${y.gamesWithAchievements} 款游戏`, tone: 'var(--violet)' },
      { v: fmtInt(y.rareAchievements), label: '项稀有成就', sub: `并完成了 <b>${y.completedSets} 个成就集合</b>（全成就）`, tone: 'var(--gold)' },
      { v: fmtInt(y.completedSets), unit: '个', label: '成就集合全部完成', sub: `从 1 月的《苍之彼方的四重奏》到 8 月的《饿殍》`, tone: 'var(--pink)' },
      { v: y.newReleasePct, unit: '%', label: '时长花在 2026 新作', sub: `Steam 全站平均为 10% · 新品约占一成`, tone: 'var(--cyan)' },
    ];
    $('#yirStats').innerHTML = stats.map((s) => `
      <div class="ystat reveal" style="--tone:${s.tone}">
        <strong>${s.v}${s.unit ? `<small>${s.unit}</small>` : ''}</strong>
        <span class="yl">${s.label}</span>
        <span class="ys">${s.sub}</span>
      </div>`).join('');

    const strip = [
      [y.screenshots, '张截图分享'], [y.reviewsWritten, '条年度评测'], [y.giftsSent, '份礼物'],
      [y.badges, '枚徽章'], [y.friendsAdded, '位新好友'], [y.workshopSubs, '个创意工坊订阅'],
    ];
    $('#numbersStrip').innerHTML = strip.map(([n, l]) => `<span><b>${fmtInt(n)}</b>${l}</span>`).join('');

    // month chart
    const maxH = Math.max.apply(null, D.months.map((m) => m.hours));
    const peakMonth = D.monthPeak.month;
    $('#monthChart').innerHTML = D.months.map((m, i) => {
      const h = (m.hours / maxH * 100).toFixed(1);
      const cls = [m.month === peakMonth ? 'peak' : '', m.month === 12 ? 'partial' : ''].filter(Boolean).join(' ');
      const tops = m.top.map((t) => `${esc(t.name)} ${trimNum(t.hours)}h`).join(' · ');
      return `<button type="button" class="m-col ${cls}" aria-label="${m.month} 月：${m.hours} 小时，${m.sessions} 次会话">
        <span class="bar-tip"><strong>${m.label} · ${fmt(m.hours, 1)} 小时</strong><span>${fmtInt(m.sessions)} 次会话 · ${m.appsCount} 款游戏</span><em>${tops || '暂无记录'}</em></span>
        <span class="m-bar-wrap">
          <span class="m-val">${Math.round(m.hours)}</span>
          <i class="m-bar" style="--h:${h}%;--d:${i}"></i>
        </span>
        <span class="m-label">${m.label}</span>
      </button>`;
    }).join('');
    const avgMonth = D.months.reduce((sum, m) => sum + m.hours, 0) / D.months.length;
    $('#monthNote').innerHTML = `
      <span>峰值 <b>${D.monthPeak.label} · ${fmt(D.monthPeak.hours, 1)}h</b></span>
      <span>低谷（不含 12 月）<b>${D.monthLow.label} · ${fmt(D.monthLow.hours, 1)}h</b></span>
      <span>月均 <b>${fmt(avgMonth, 1)}h</b></span>
      <span class="legend-partial"><i></i>12 月仅统计至 14 日（${fmt(D.months[11].hours, 1)}h）</span>`;

    // top 2026 list
    const top = D.top2026.slice(0, 10);
    const maxTop = top.length ? top[0].hours : 1;
    $('#top2026List').innerHTML = top.map((g, i) => `
      <li class="rank-item">
        <span class="rank-no">${String(i + 1).padStart(2, '0')}</span>
        <div class="rk-main">
          <div class="rk-name" title="${esc(g.name)}">${esc(g.name)}${g.new2026 ? '<span class="new-tag">NEW</span>' : ''}${g.genres && g.genres.length ? `<span class="rk-genre">${esc(g.genres.slice(0, 2).join(' / '))}</span>` : ''}</div>
          <div class="rk-bar"><i style="width:${(g.hours / maxTop * 100).toFixed(1)}%"></i></div>
        </div>
        <div class="rk-val"><strong>${trimNum(g.hours)}h</strong><span>${g.pct.toFixed(1)}% · ${fmtInt(g.sessions)} 次会话</span></div>
      </li>`).join('');

    // device panel
    $('#devicePanel').innerHTML = `
      <div class="device-wrap">
        <div class="donut" style="--a:${y.kbmPct}%" role="img" aria-label="键鼠 ${y.kbmPct}%，控制器 ${y.controllerPct}%">
          <div class="donut-center"><strong>${y.kbmPct}%</strong><span>键鼠时间</span></div>
        </div>
        <div class="device-legend">
          <div class="drow"><i style="background:var(--gold)"></i><div><strong>键盘 + 鼠标</strong><span>PC 上未使用控制器的游戏时间</span></div><b>${y.kbmPct}%</b></div>
          <div class="drow"><i style="background:var(--cyan)"></i><div><strong>手柄 / Steam Deck</strong><span>使用控制器或在 Deck 上游玩</span></div><b>${y.controllerPct}%</b></div>
        </div>
      </div>
      <div class="device-cards">
        <div class="dstat"><span>STEAM DECK</span><strong>${fmt(y.deckPct, 1)}%</strong><em>游戏时间 · ${fmtInt(y.deckSessions)} 次会话<br>${y.deckGames} 款游戏在 Deck 上玩过</em></div>
        <div class="dstat"><span>纯手柄</span><strong>${fmt(y.controllerOnlyPct, 1)}%</strong><em>游戏时间 · ${fmtInt(y.controllerSessions)} 次手柄会话<br>${y.controllerGames} 款游戏支持手柄游玩</em></div>
      </div>`;

    // tag bars
    $('#tagBars').innerHTML = D.tagStats.map((t) => `
      <div class="tbar">
        <span class="tbar-name" title="${esc(t.name)}">${esc(t.name)}</span>
        <span class="tbar-track"><i style="width:${(t.weight / D.maxTag * 100).toFixed(1)}%"></i></span>
        <span class="tbar-val">${t.weight.toFixed(1)}</span>
      </div>`).join('');

    // achievement sets
    $('#achGrid').innerHTML = D.achievementsSets.map((a) => `
      <a class="ach-card" href="${assetUrl(a.id)}" target="_blank" rel="noopener">
        <span class="ach-cover cover">${coverImg(a.cover, '', '')}<span class="ph">${esc(initial(a.name))}</span><span class="ach-date">${esc(a.date)}</span></span>
        <span class="ach-body"><strong title="${esc(a.name)}">${esc(a.name)}</strong><span>${trimNum(a.hours)}h · 全成就达成</span></span>
      </a>`).join('');
  }

  /* ------------------------------------------------------------- favorites */
  function renderFavorites() {
    $('#favList').innerHTML = D.favorites.map((cat) => {
      const featured = cat.id === 'arena';
      const cover = cat.games[0] && cat.games[0].cover ? cat.games[0].cover : '';
      const tiles = cat.games.map((g) => {
        let meta = `<b>${trimNum(g.hours)}h</b>`;
        if (g.only2026) meta += ` · 2026<span class="m-star">*</span>`;
        else if (g.h2026 > 0) meta += ` · 2026 ${trimNum(g.h2026)}h`;
        if (g.myReview === 1) meta += ` <span class="m-up">👍</span>`;
        else if (g.myReview === -1) meta += ` <span class="m-down">👎</span>`;
        return `<a class="game-tile" href="${assetUrl(g.id)}" target="_blank" rel="noopener" title="${esc(g.name)} · ${trimNum(g.hours)} 小时${g.only2026 ? '（仅统计 2026 年）' : ''}">
          ${thumb(g, 'tile-thumb')}
          <span class="tile-body"><span class="tile-name">${esc(g.name)}</span><span class="tile-meta">${meta}</span></span>
        </a>`;
      }).join('');
      const style = `--tone:${cat.tone};${featured && cover ? `--cover:url('${cover}')` : ''}`;
      return `<article class="fav-card reveal${featured ? ' fav-featured' : ''}" style="${style}">
        <div class="fav-main">
          <div class="fav-kicker">
            <span class="fav-icon" aria-hidden="true">${cat.icon}</span>
            <span class="fav-count">${cat.games.length} 款 · ${fmt(cat.hours, 1)} 小时 · 占生涯 ${cat.share}%</span>
          </div>
          <h3>${esc(cat.title)}</h3>
          <p class="fav-sub">${esc(cat.subtitle)}</p>
          <p class="fav-desc">${esc(cat.desc)}</p>
        </div>
        <div class="fav-games">${tiles}</div>
      </article>`;
    }).join('');
  }

  /* ------------------------------------------------------------ top / lib */
  function renderTopGames() {
    const maxH = D.topGames.length ? D.topGames[0].hours : 1;
    const maxPct = 60.2;
    $('#topGamesGrid').innerHTML = D.topGames.map((g) => {
      const pctW = Math.max(2, g.hours / maxH * 100);
      const rev = g.myReview === 1 ? '<span class="tm-up">👍 我推荐</span>' : g.myReview === -1 ? '<span class="tm-down">👎 我不推荐</span>' : '';
      return `<a class="tcard reveal${g.rank === 1 ? ' featured' : ''}" href="${assetUrl(g.id)}" target="_blank" rel="noopener">
        <span class="tcover cover">${coverImg(g.cover, g.name, '')}<span class="ph">${esc(initial(g.name))}</span><span class="trank">#${g.rank}</span>${g.rank === 1 ? '<span class="tcrown">本命</span>' : ''}</span>
        <span class="tbody">
          <h4 title="${esc(g.name)}">${esc(g.name)}</h4>
          <div class="thours"><strong>${fmt(g.hours, 1)}</strong><span>小时</span><em>占生涯 ${g.share}%</em></div>
          <div class="tmeta"><span>2026：${trimNum(g.h2026)}h</span>${g.genres && g.genres.length ? `<span>· ${esc(g.genres.slice(0, 2).join(' / '))}</span>` : ''}${rev}</div>
          <div class="tshare"><i style="width:${pctW.toFixed(1)}%"></i></div>
        </span>
      </a>`;
    }).join('');
  }

  const libState = { q: '', filter: 'all', sort: 'hours', limit: 40 };
  const LIB_FILTERS = [
    { key: 'all', label: '全部', fn: () => true },
    { key: 'played', label: '玩过', fn: (g) => g.played },
    { key: 'unplayed', label: '未启动', fn: (g) => !g.played },
    { key: 'y2026', label: '2026 玩过', fn: (g) => g.h2026 > 0 },
    { key: 'reviewed', label: '我评测过', fn: (g) => g.myReview !== 0 },
  ];

  function libFiltered() {
    const q = libState.q.trim().toLowerCase();
    const f = LIB_FILTERS.find((x) => x.key === libState.filter) || LIB_FILTERS[0];
    let arr = D.allGames.filter(f.fn);
    if (q) {
      arr = arr.filter((g) => g.name.toLowerCase().includes(q) || g.genres.join(' ').toLowerCase().includes(q) || String(g.id) === q);
    }
    const sorters = {
      hours: (a, b) => b.hours - a.hours,
      h2026: (a, b) => (b.h2026 - a.h2026) || (b.hours - a.hours),
      name: (a, b) => a.name.localeCompare(b.name, 'zh-Hans-CN'),
      pct: (a, b) => ((b.pct == null ? -1 : b.pct) - (a.pct == null ? -1 : a.pct)) || (b.hours - a.hours),
    };
    return arr.slice().sort(sorters[libState.sort] || sorters.hours);
  }

  function renderLibFilters() {
    const activeFn = (LIB_FILTERS.find((x) => x.key === libState.filter) || LIB_FILTERS[0]).fn;
    const outside = D.summary.reviewOutside || [];
    const revTitle = outside.length
      ? ` title="当前游戏库中评测过的游戏（另有 ${outside.length} 条评测不在当前库中：${outside.map((x) => x.name).join('、')}）"`
      : ' title="当前游戏库中评测过的游戏"';
    $('#libFilters').innerHTML = LIB_FILTERS.map((f) => {
      const n = D.allGames.filter(f.fn).length;
      const title = f.key === 'reviewed' ? revTitle : '';
      return `<button type="button" class="pill${f.key === libState.filter ? ' active' : ''}" data-filter="${f.key}" role="tab" aria-selected="${f.key === libState.filter}"${title}>${f.label}<em>${n}</em></button>`;
    }).join('');
  }

  function renderLib() {
    const arr = libFiltered();
    const total = arr.length;
    const rows = arr.slice(0, libState.limit);
    $('#libBody').innerHTML = rows.map((g, i) => {
      const tags = g.genres.slice(0, 3).map((x) => `<span>${esc(x)}</span>`).join('');
      const rev = g.label
        ? `<span class="revpill ${revClass(g.pct)}" title="${esc(g.label)} · ${fmtInt(g.rcount || 0)} 份玩家评测">${esc(g.label)} ${g.pct}%</span>`
        : '<span class="mine none">—</span>';
      const mine = g.myReview === 1 ? '<span class="mine up">👍 推荐</span>'
        : g.myReview === -1 ? '<span class="mine down">👎 不推荐</span>'
          : '<span class="mine none">—</span>';
      return `<tr>
        <td class="col-rank">${i + 1}</td>
        <td>
          <div class="gcell">
            ${thumb(g, 'gthumb')}
            <div class="ginfo">
              <a href="${assetUrl(g.id)}" target="_blank" rel="noopener" title="${esc(g.name)}">${esc(g.name)}</a>
              <div class="gtags">${tags}${g.new2026 ? '<span>2026 新玩</span>' : ''}</div>
            </div>
          </div>
        </td>
        <td class="col-num"><strong>${fmt(g.hours, 1)}</strong> h</td>
        <td class="col-num${g.h2026 > 0 ? '' : ' zero'}">${g.h2026 > 0 ? fmt(g.h2026, 1) + ' h' : '—'}</td>
        <td class="col-rev">${rev}</td>
        <td class="col-mine">${mine}</td>
      </tr>`;
    }).join('');
    $('#libEmpty').hidden = total > 0;
    $('#libTable').style.display = total > 0 ? '' : 'none';
    $('#libCount').textContent = total > 0 ? `显示 ${rows.length} / ${total} 款${libState.q.trim() || libState.filter !== 'all' ? `（筛选自全部 ${D.summary.owned} 款）` : ''}` : '';
    const more = $('#libMore');
    more.hidden = rows.length >= total;
    more.textContent = `显示更多（再加载 ${Math.min(40, total - rows.length)} 款）`;
  }

  function initLibrary() {
    $('#libSummary').textContent = `共 ${D.summary.owned} 款：${D.summary.played} 款玩过、${D.summary.unplayed} 款尚未启动 · 点击游戏名跳转 Steam 商店`;
    renderLibFilters();
    renderLib();
    $('#libFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      libState.filter = btn.dataset.filter;
      libState.limit = 40;
      renderLibFilters();
      renderLib();
    });
    let t = null;
    $('#libSearch').addEventListener('input', (e) => {
      clearTimeout(t);
      const v = e.target.value;
      t = setTimeout(() => { libState.q = v; libState.limit = 40; renderLib(); }, 110);
    });
    $('#libSort').addEventListener('change', (e) => { libState.sort = e.target.value; libState.limit = 40; renderLib(); });
    $('#libMore').addEventListener('click', () => { libState.limit += 40; renderLib(); });
  }

  /* --------------------------------------------------------------- reviews */
  function renderReviewStats() {
    const r = D.reviewStats;
    const cards = [
      {
        icon: '👍', val: r.upPct, unit: '%', label: '推荐率', tone: 'var(--green)', solid: '#4ade80',
        sub: `${r.up} 条推荐 · ${r.down} 条不推荐`,
        extra: `<div class="rsplit" aria-hidden="true"><span class="up" style="width:${r.upPct}%"></span><span class="down" style="width:${100 - r.upPct}%"></span></div>`,
      },
      { icon: '⏱️', val: fmt(r.avgHoursUp, 1), unit: 'h', label: '推荐游戏的平均评测时长', tone: 'var(--gold)', solid: '#ffb53c', sub: `不推荐的只有 ${fmt(r.avgHoursDown, 1)} 小时——不好玩就及时止损` },
      { icon: '✍️', val: fmtInt(r.avgChars), unit: '字', label: '平均每条评测', tone: 'var(--cyan)', solid: '#4cc9f0', sub: `共 ${fmtInt(r.totalChars)} 字 · ${r.totalHelpful} 个“有用” · ${r.totalFunny} 个“欢乐”` },
      { icon: '🎮', val: fmtInt(r.deckCount), unit: '条', label: '写于 Steam Deck', tone: 'var(--violet)', solid: '#9d7bff', sub: `占全部评测的 ${Math.round(r.deckCount / r.total * 100)}%，掌机是主要评测设备` },
    ];
    $('#reviewStats').innerHTML = cards.map((c) => `
      <div class="stat-card reveal" style="--tone:${c.tone};--tone-solid:${c.solid}">
        <span class="stat-ico" aria-hidden="true">${c.icon}</span>
        <strong class="stat-val"><span data-count="${String(c.val).replace(/,/g, '')}" data-dec="${String(c.val).includes('.') ? 1 : 0}">0</span><small>${c.unit}</small></strong>
        <span class="stat-label">${c.label}</span>
        <span class="stat-sub">${c.sub}</span>
        ${c.extra || ''}
      </div>`).join('');
    $('#reviewTotalHint').textContent = `（共 ${D.reviewStats.total} 条）`;
  }

  function renderFeaturedReviews() {
    $('#featuredReviews').innerHTML = D.featuredReviews.map((r) => `
      <article class="quote-card">
        <p class="q-text">${esc(r.text)}</p>
        <div class="q-game">
          ${thumb(r, 'gthumb')}
          <a class="q-name" href="${assetUrl(r.appid)}" target="_blank" rel="noopener">${esc(r.name)}</a>
          <span class="badge ${r.recommended ? 'up' : 'down'}">${r.recommended ? '👍 推荐' : '👎 不推荐'}</span>
          <span class="q-meta">${trimNum(r.hours)} 小时 · ${esc(r.date)}${r.helpful ? ` · 有用 ${r.helpful}` : ''}</span>
        </div>
      </article>`).join('');
  }

  const revState = { filter: 'all', limit: 12 };
  const REV_FILTERS = [
    { key: 'all', label: '全部', fn: () => true },
    { key: 'up', label: '推荐', fn: (r) => r.recommended },
    { key: 'down', label: '不推荐', fn: (r) => !r.recommended },
  ];

  function renderRevFilters() {
    $('#reviewFilters').innerHTML = REV_FILTERS.map((f) => {
      const n = D.reviews.filter(f.fn).length;
      return `<button type="button" class="pill${f.key === revState.filter ? ' active' : ''}" data-rfilter="${f.key}" role="tab" aria-selected="${f.key === revState.filter}">${f.label}<em>${n}</em></button>`;
    }).join('');
  }

  function renderReviewList() {
    const f = REV_FILTERS.find((x) => x.key === revState.filter) || REV_FILTERS[0];
    const arr = D.reviews.filter(f.fn);
    const rows = arr.slice(0, revState.limit);
    $('#reviewList').innerHTML = rows.map((r) => {
      const foot = [];
      if (r.deck) foot.push('<span class="deck-tag">Steam Deck</span>');
      if (r.helpful > 0) foot.push(`<span class="helpful">有用 ${r.helpful}</span>`);
      if (r.funny > 0) foot.push(`<span>欢乐 ${r.funny}</span>`);
      if (r.earlyAccess) foot.push('<span>抢先体验评测</span>');
      return `<article class="review-card">
        <div class="rc-head">
          ${thumb(r, 'gthumb')}
          <a class="rc-name" href="${assetUrl(r.appid)}" target="_blank" rel="noopener" title="${esc(r.name)}">${esc(r.name)}</a>
          <span class="rc-hours">${r.hours != null ? trimNum(r.hours) + 'h' : ''}</span>
          <span class="badge ${r.recommended ? 'up' : 'down'}">${r.recommended ? '👍 推荐' : '👎 不推荐'}</span>
        </div>
        <p class="rc-text">${esc(r.text)}</p>
        <div class="rc-foot">
          ${foot.join('')}
          <span class="spacer"></span>
          <span>${esc(r.date)}${r.edited ? ` · 编辑于 ${esc(r.edited)}` : ''}</span>
        </div>
      </article>`;
    }).join('');
    $('#reviewCount').textContent = `显示 ${rows.length} / ${arr.length} 条`;
    const more = $('#reviewMore');
    more.hidden = rows.length >= arr.length;
    more.textContent = `展开更多（还有 ${arr.length - rows.length} 条）`;
  }

  function initReviews() {
    renderReviewStats();
    renderFeaturedReviews();
    renderRevFilters();
    renderReviewList();
    $('#reviewFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rfilter]');
      if (!btn) return;
      revState.filter = btn.dataset.rfilter;
      revState.limit = 12;
      renderRevFilters();
      renderReviewList();
    });
    $('#reviewMore').addEventListener('click', () => { revState.limit += 12; renderReviewList(); });
  }

  /* ------------------------------------------------------- count-up + reveal */
  function formatCount(v, dec) {
    return dec > 0
      ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })
      : Math.round(v).toLocaleString('en-US');
  }

  function animateCount(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count);
    if (!isFinite(target)) return;
    const dec = parseInt(el.dataset.dec || '0', 10);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.innerHTML = formatCount(target, dec) + suffix; return; }
    const dur = 1300;
    let t0 = null;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.innerHTML = formatCount(target * e, dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.innerHTML = formatCount(target, dec) + suffix;
    };
    requestAnimationFrame(step);
  }

  function initObservers() {
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window && !reduceMotion) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add('in'));
    }

    const counters = $$('[data-count]');
    if ('IntersectionObserver' in window) {
      const cio = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.25 });
      counters.forEach((el) => cio.observe(el));
    } else {
      counters.forEach(animateCount);
    }

    // active nav
    const navLinks = $$('.nav-links a[data-section]');
    const secs = navLinks.map((a) => document.getElementById(a.dataset.section)).filter(Boolean);
    const setActive = (id) => navLinks.forEach((a) => a.classList.toggle('active', a.dataset.section === id));
    if ('IntersectionObserver' in window && secs.length) {
      const sio = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      secs.forEach((s) => sio.observe(s));
    }
  }

  function initNav() {
    const nav = $('#siteNav');
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------------------------------------------------ start */
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG') { t.classList.add('img-broken'); t.style.display = 'none'; }
  }, true);

  function init() {
    initStaticText();
    renderHero();
    renderOverview();
    renderYir();
    renderFavorites();
    renderTopGames();
    initLibrary();
    initReviews();
    initNav();
    initObservers();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

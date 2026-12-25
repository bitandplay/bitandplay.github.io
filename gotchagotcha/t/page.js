/* The comparison page. Everything from the link is written with textContent: the nickname is a stranger's text. */
'use strict';
(function () {
  const q = new URLSearchParams(location.search);
  // #<code>; 404.html turns /t/<code> into this form
  const code = location.hash.slice(1);
  addEventListener('hashchange', () => location.reload());
  const $ = (id) => document.getElementById(id);
  const say = (text) => { $('message').textContent = text; $('message').hidden = false; };

  if (!code) { say(tr('친구가 보낸 링크를 누르면 여기에서 친구의 도장을 볼 수 있어요.', 'Tap a link from a friend to see their stamps here.')); return; }

  const now = new Date();
  const friend = decode(code, Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000));
  if (friend.status === 'bad') { say(tr('이 링크는 읽을 수 없어요. 친구에게 다시 보내 달라고 해 주세요.', 'This link can’t be read. Ask your friend to send it again.')); return; }

  if (/Android/i.test(navigator.userAgent)) {
    const back = RELEASED ? storeUrl() : location.origin + '/gotchagotcha/t/?noapp=1#' + code;
    // the intent's own # is taken, so the code travels in the path here; the app reads both
    $('open').href = 'intent://bitandplay.github.io/gotchagotcha/t/' + code +
      '#Intent;scheme=https;package=com.gotchagotcha;S.browser_fallback_url=' + encodeURIComponent(back) + ';end';
    $('open').hidden = false;
  }
  $('noapp').hidden = !q.has('noapp');
  $('again').hidden = false;

  if (friend.status === 'newer') { say(tr('이 링크는 새 버전의 앱에서 만들었어요. 앱을 업데이트해서 열어 주세요.', 'This link was made by a newer version of the app. Update the app to read it.')); return; }

  const total = GAMES.length * 5;
  const known = new Set(friend.stamps.filter((s) => s < total));
  $('who').textContent = friend.name ? tr(friend.name + '님의 도장 달성률', friend.name + '’s stamp book') : tr('친구의 도장 달성률', 'Your friend’s stamp book');
  $('rate').textContent = Math.floor(known.size * 100 / total) + '%';
  const date = new Date(friend.day * 86400000).toLocaleDateString(KO ? 'ko-KR' : 'en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
  $('when').textContent = tr('도장 ' + total + '개 중 ' + known.size + '개 · ' + date + ' 기준', known.size + ' of ' + total + ' stamps · as of ' + date);

  const rows = GAMES.map((g, page) => ({ name: tr(g[1], g[2]), n: [0, 1, 2, 3, 4].filter((i) => known.has(page * 5 + i)).length }))
    .sort((a, b) => b.n - a.n);
  for (const row of rows) {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = row.name;
    const dots = document.createElement('span');
    dots.className = 'dots';
    dots.setAttribute('role', 'img');
    dots.setAttribute('aria-label', row.n + '/5');
    for (let i = 0; i < 5; i++) {
      const dot = document.createElement('i');
      if (i < row.n) dot.className = 'on';
      dots.append(dot);
    }
    li.append(name, dots);
    $('games').append(li);
  }
  $('card').hidden = false;
})();

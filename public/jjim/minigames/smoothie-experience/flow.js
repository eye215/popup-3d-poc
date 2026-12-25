// Smoothie experience: chains the existing mini-games
// 인트로·캐릭터 꾸미기(index.html) → 딸바 스무디 만들기: 딸기·바나나 수확 → 스무디 제조 → 스무디 꾸미기 → 캐릭터가 들고 있기.
// Each game page loads this file with data-game="…". It does nothing unless the page was opened
// with ?flow=smoothie, so every game still runs and replays on its own exactly as before.
// What carries over: how many were harvested (?have=strawberries,bananas), the made smoothie (?blend=) and the
// decorated design (localStorage, read by the character page).
(function () {
  var FLOW = 'smoothie';
  var script = document.currentScript;
  var params = new URLSearchParams(location.search);
  if (params.get('flow') !== FLOW) return;

  var game = script.dataset.game;
  var root = new URL('../', script.src); // …/minigames/
  var KEYS = {
    decoWork: 'jjimjiljung-smoothie-deco-v1',          // 스무디 꾸미기's saved work-in-progress
    made: 'jjimjiljung-smoothie-result',                // 스무디 제조's last result
    design: 'jjimjiljung-smoothie-experience-design'    // the decorated design handed to the character
  };
  var $ = function (s) { return document.querySelector(s); };
  var url = function (name, extra) {
    var q = new URLSearchParams({ flow: FLOW });
    for (var k in extra || {}) q.set(k, extra[k]);
    return new URL(name + '/?' + q, root).href;
  };
  var go = function (name, extra) { location.assign(url(name, extra)); };
  var button = function (id, className, text, onClick) {
    var b = document.createElement('button');
    b.type = 'button'; b.id = id; b.className = className; b.textContent = text;
    b.addEventListener('click', onClick);
    return b;
  };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    remove: function (k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  };
  var restartExperience = function () { location.assign(new URL('smoothie-experience/?intro=0', root).href); }; // back to the dressing room, without the film

  if (game === 'harvest') {
    // Old links could ask for a single fruit; the smoothie always needs both.
    if (params.has('fruits')) { location.replace(url('harvest')); return; }
    // A pass through the harvest starts a new experience: forget the last decoration.
    store.remove(KEYS.decoWork); store.remove(KEYS.design);
    $('#intro-title').textContent = '딸바 스무디 만들기';
    var steps = document.createElement('ol'); steps.className = 'mg-steps'; steps.setAttribute('aria-label', '체험 순서');
    ['수확', '만들기', '꾸미기', '친구에게 주기'].forEach(function (s) { var li = document.createElement('li'); li.textContent = s; steps.append(li); });
    $('#start').before(steps);
    var next = button('flow-next', 'mg-btn', '다음', function () {
      // The harvested fruit goes along: the smoothie is made from this basket.
      var c = window.__harvest ? window.__harvest.counts : {};
      go('smoothie-make', { have: (c.strawberry || 0) + ',' + (c.banana || 0) });
    });
    next.style.marginTop = '10px';
    $('#again').after(next);
  }

  if (game === 'smoothie-make') {
    // '다음' takes the place of the '꾸미러 가기' placeholder (it only showed a toast).
    var decorate = $('#decorate');
    decorate.after(button('flow-next', 'primary inline', '다음', function () {
      var r = store.get(KEYS.made) || {};
      var blend = { base: 'ttalba', colors: r.marble || [], name: r.name || '' };
      go('smoothie-decorate', { blend: JSON.stringify(blend) });
    }));
    decorate.style.display = 'none';
  }

  if (game === 'smoothie-decorate') {
    var row = document.createElement('div');
    row.className = 'actions flow-actions';
    row.append(
      button('flow-restart', 'ghost-btn', '처음부터 다시 하기', restartExperience),
      button('flow-give', 'primary-btn', '캐릭터에게 주기', function () {
        if (window.SmoothieDeco) store.set(KEYS.design, window.SmoothieDeco.design);
        go('smoothie-character');
      })
    );
    $('.photo-panel .actions').after(row);
  }

  if (game === 'smoothie-character') {
    $('#restart').hidden = false; $('#finish').hidden = false;
    $('#restart').addEventListener('click', restartExperience);
    $('#finish').addEventListener('click', finish);
  }

  function finish() {
    var message = { type: 'smoothie-experience:complete' };
    try {
      if (window.parent !== window) window.parent.postMessage(message, '*');
      if (window.opener) window.opener.postMessage(message, '*');
    } catch (e) { /* cross-origin host gone */ }
    window.dispatchEvent(new CustomEvent('smoothie-experience:complete'));
    var t = $('#toast');
    t.textContent = '스무디 체험을 모두 마쳤어요! 함께해 줘서 고마워요 💗';
    t.classList.add('show');
    clearTimeout(t._toastTimer); // shared with the page's own toasts
    t._toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
})();

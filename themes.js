/* ===== 小托词汇 · 主题切换引擎 =====
 * 点按钮 = 循环切下一套；长按/点开面板 = 直接挑一套
 * 选择存 localStorage（键：xiaotuo_theme），换设备不跟随，但本机永久记住
 */
(function () {
  var THEMES = [
    { id: 'ocean',  name: '海洋探险', dot: '#0E7C86' },
    { id: 'space',  name: '太空星际', dot: '#7C3AED' },
    { id: 'forest', name: '森林动物', dot: '#3E8E5A' },
    { id: 'candy',  name: '糖果甜梦', dot: '#DB2777' }
  ];
  var KEY = 'xiaotuo_theme';
  var html = document.documentElement;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function store(id) {
    try { localStorage.setItem(KEY, id); } catch (e) {}
  }
  function valid(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return true;
    return false;
  }
  function current() {
    var d = html.getAttribute('data-theme');
    return valid(d) ? d : THEMES[0].id;
  }
  function nameOf(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i].name;
    return '';
  }
  function apply(id, silent) {
    if (!valid(id)) id = THEMES[0].id;
    html.setAttribute('data-theme', id);
    store(id);
    if (!silent) {
      var t = document.getElementById('themeName');
      if (t) {
        t.textContent = nameOf(id);
        t.classList.add('show');
        clearTimeout(t._tm);
        t._tm = setTimeout(function () { t.classList.remove('show'); }, 1100);
      }
    }
    var items = document.querySelectorAll('.theme-panel .tp-item');
    for (var i = 0; i < items.length; i++) {
      var on = items[i].getAttribute('data-id') === id;
      items[i].classList[on ? 'add' : 'remove']('on');
    }
    var mb = document.getElementById('themeMeta');
    if (mb) mb.setAttribute('content', id === 'space' ? '#1a1625' : '#f7f9fa');
  }
  function next() {
    var id = current(), i;
    for (i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === id) return THEMES[(i + 1) % THEMES.length].id;
    }
    return THEMES[0].id;
  }

  function build() {
    if (document.getElementById('themeBtn')) return;

    var btn = document.createElement('button');
    btn.id = 'themeBtn';
    btn.className = 'theme-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', '切换主题');
    btn.textContent = '🎨';

    var lab = document.createElement('span');
    lab.id = 'themeName';
    lab.className = 'theme-name';

    var panel = document.createElement('div');
    panel.className = 'theme-panel';
    panel.id = 'themePanel';
    var title = document.createElement('div');
    title.className = 'tp-title';
    title.textContent = '选一套主题';
    panel.appendChild(title);

    THEMES.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tp-item';
      b.setAttribute('data-id', t.id);
      var d = document.createElement('span');
      d.className = 'tp-dot';
      d.style.background = t.dot;
      var s = document.createElement('span');
      s.textContent = t.name;
      b.appendChild(d);
      b.appendChild(s);
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        apply(t.id);
        panel.classList.remove('open');
      });
      panel.appendChild(b);
    });

    document.body.appendChild(lab);
    document.body.appendChild(btn);
    document.body.appendChild(panel);

    // 短按 = 下一套；长按 450ms = 打开面板直接挑
    var timer = null, long = false;
    function start() {
      long = false;
      timer = setTimeout(function () { long = true; panel.classList.add('open'); }, 450);
    }
    function end() {
      clearTimeout(timer);
      if (!long) {
        if (panel.classList.contains('open')) panel.classList.remove('open');
        else apply(next());
      }
    }
    btn.addEventListener('touchstart', start, { passive: true });
    btn.addEventListener('touchend', end);
    btn.addEventListener('touchcancel', function () { clearTimeout(timer); });
    btn.addEventListener('click', function () { /* 由 touch 处理，避免移动端点两次 */ });
    // 桌面端鼠标
    btn.addEventListener('mousedown', start);
    btn.addEventListener('mouseup', end);
    btn.addEventListener('mouseleave', function () { clearTimeout(timer); });

    // 点空白处关面板
    document.addEventListener('click', function (ev) {
      if (!panel.contains(ev.target) && ev.target !== btn) panel.classList.remove('open');
    });
  }

  function init() {
    var s = saved();
    apply(valid(s) ? s : THEMES[0].id, true);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
    else build();
  }
  init();

  // 给外部用：小托主题.切('space')
  window.小托主题 = { 切: apply, 下一套: function () { apply(next()); }, 列表: THEMES };
})();

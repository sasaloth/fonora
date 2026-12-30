(() => {
  const select = document.getElementById('uiLanguage');
  // ปิดระบบแปลเดิม: คืนข้อความอังกฤษ แล้วถอด data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = translations.en[el.dataset.i18n];
    el.removeAttribute('data-i18n');
  });
  // ล็อกค่า option ไม่ให้เปลี่ยนตามคำแปล (ตัวกรองจะพัง)
  document.querySelectorAll('option').forEach(o => o.setAttribute('value', o.value));

  const seen = new WeakMap(), title = document.title;
  const tr = s => {
    const d = (window.I18N || {})[select.value];
    if (!d) return s;
    if (d[s]) return d[s];
    let m;
    if ((m = s.match(/^(\d+) characters\.?$/))) return m[1] + ({th:' ตัวอักษร', ja:'文字', ko:'자', 'zh-CN':' 个字符', 'zh-TW':' 個字元'})[select.value];
    if ((m = s.match(/^Save (.+)$/))) return ({th:'บันทึก ', ja:'保存：', ko:'저장: ', 'zh-CN':'收藏 ', 'zh-TW':'收藏 '})[select.value] + m[1];
    const parts = s.split(/( · |(?<=\.) )/);
    if (parts.length > 1) return parts.map((p, i) => i % 2 ? p : tr(p)).join('');
    return s.endsWith('.') && d[s.slice(0, -1)] ? d[s.slice(0, -1)] : s;
  };
  const apply = (node, key, get, set) => {
    const all = seen.get(node) || {};
    seen.set(node, all);
    const now = get(), rec = all[key];
    const src = rec && rec.out === now ? rec.src : now;
    const out = src.trim() ? src.replace(src.trim(), () => tr(src.trim())) : src;
    all[key] = { src, out };
    if (out !== now) set(out);
  };
  const walk = n => {
    if (n.nodeType === 3) return apply(n, 't', () => n.nodeValue, v => n.nodeValue = v);
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    ['placeholder', 'aria-label', 'alt'].forEach(a => {
      if (n.hasAttribute(a)) apply(n, a, () => n.getAttribute(a), v => n.setAttribute(a, v));
    });
    n.childNodes.forEach(walk);
  };
  const run = () => { document.title = tr(title); walk(document.body); };

  new MutationObserver(list => list.forEach(m =>
    m.type === 'childList' ? m.addedNodes.forEach(walk) : walk(m.target)
  )).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'placeholder'] });
  select.addEventListener('change', run);
  const nativeAlert = window.alert.bind(window);
  window.alert = msg => nativeAlert(tr(msg));
  run();
})();

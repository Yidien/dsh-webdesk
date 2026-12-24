window.__ModuleLoader__.load({
  id: 'dsh-webdesk',
  factory(require) {
    const React = require('react'),
      h = React.createElement;
    const icons = [
      ['gpt', 'ChatGPT', 'M4 4h16v12H10l-6 4z M8 9h8m-8 3h5'],
      ['gemini', 'Gemini', 'M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z'],
      ['deepseek', 'DeepSeek', 'M3 13q4-7 9 0t9 0M3 17q4-7 9 0t9 0M7 7h8'],
      ['issues', 'GitHub Issues', 'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M13 12a1 1 0 1 1-2 0a1 1 0 1 1 2 0'],
      ['duo', 'duo', 'M3 4h18v16H3zM12 4v16'],
      ['grid', 'grid', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
    ];
    icons.splice(4, 0, ['gmail', 'Gmail', 'M3 5h18v14H3z M3 6l9 7 9-7']);
    icons.splice(6, 0, ['trio', 'trio', 'M3 4h18v16H3zM14 4v16M14 12h7']);
    function Bar({ sessionId, launch, t, useMobile, desk }) {
      const { layout } = React.useSyncExternalStore(desk.subscribe, desk.read);
      const [busy, set] = React.useState(''),
        [error, warn] = React.useState('');
      const narrow = useMobile();
      if (narrow) return null;
      return h(
        'div',
        { style: { display: 'flex', alignItems: 'center', WebkitAppRegion: 'no-drag' } },
        error && h('span', { role: 'alert', title: error }, t('error')),
        icons.map(([key, name, d], i) => {
          const title = t('open') + (i < 5 ? layout.sites[i].name : t(name));
          return h(
            'button',
            {
              type: 'button',
              key,
              title,
              'aria-label': title,
              disabled: !!busy,
              style: {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                fontSize: 12,
                padding: 0,
                width: key === 'grid' ? 'auto' : 25,
                height: 26,
                border: 0,
                borderRadius: 6,
                background: 'transparent',
                color: 'inherit',
                cursor: 'pointer',
                marginLeft: i === 5 ? 5 : 0,
                opacity: busy === key ? 0.4 : 1,
              },
              onMouseEnter: (e) =>
                (e.currentTarget.style.background = 'color-mix(in srgb,currentColor 10%,transparent)'),
              onMouseLeave: (e) => (e.currentTarget.style.background = 'transparent'),
              async onClick() {
                set(key);
                warn('');
                try {
                  await launch(sessionId, key);
                } catch (e) {
                  warn(String(e));
                } finally {
                  set('');
                }
              },
            },
            h(
              'svg',
              {
                viewBox: '0 0 24 24',
                width: 17,
                height: 17,
                stroke: 'currentColor',
                strokeWidth: 1.75,
                strokeLinejoin: 'round',
                strokeLinecap: 'round',
                fill: 'none',
                'aria-hidden': true,
              },
              h('path', { d }),
            ),
            key === 'grid' ? t('grid') : null,
          );
        }),
      );
    }
    const urls = [
      'https://chatgpt.com/',
      'https://gemini.google.com/app',
      'https://chat.deepseek.com/',
      'https://github.com/issues',
    ];
    const btn = {
      background: 'transparent',
      border: 0,
      borderRadius: 5,
      color: 'inherit',
      cursor: 'pointer',
      fontSize: 12,
      padding: '4px 7px',
      whiteSpace: 'nowrap',
    };
    const line = '1px solid color-mix(in srgb,currentColor 14%,transparent)';
    // Keep this function self-contained: only its fixed source runs in the guest.
    function readWebdeskChat() {
      if (
        window !== window.top ||
        !['https://chatgpt.com', 'https://gemini.google.com', 'https://chat.deepseek.com'].includes(
          location.origin,
        ) ||
        location.protocol !== 'https:'
      )
        return null;
      const site = location.hostname;
      const skip =
        'script,style,noscript,button,svg,textarea,input,iframe,nav,form,[hidden],[aria-hidden="true"],[role="button"],.sr-only,.ds-think-content,mat-icon';
      const ticks = (s, n) => '`'.repeat(Math.max(n, ...(s.match(/`+/g) || []).map((x) => x.length + 1)));
      function md(el) {
        if (el.nodeType === 3)
          return el.nodeValue.replace(/[\r\n\t ]+/g, ' ').replace(/([\\`*_\[\]<>])/g, '\\$1');
        if (el.nodeType !== 1 || el.matches(skip)) return '';
        const tag = el.localName;
        if (tag === 'br') return '\n';
        if (tag === 'pre' || tag === 'code') {
          const code = el.querySelector('code') || el;
          const raw = code.textContent.replace(/\r\n/g, '\n');
          const block = tag === 'pre' || raw.includes('\n');
          const fence = ticks(raw, block ? 3 : 1);
          const lang = code.className.match(/(?:^|\s)language-([\w+#.-]+)/)?.[1] || '';
          return block
            ? `\n\n${fence}${lang}\n${raw.replace(/\n$/, '')}\n${fence}\n\n`
            : `${fence} ${raw} ${fence}`;
        }
        if (tag === 'table') {
          const rows = Array.from(el.rows, (row) =>
            Array.from(row.cells, (c) => md(c).trim().replace(/\n+/g, ' ').replace(/\|/g, '\\|')),
          );
          if (!rows.length) return '';
          rows.splice(
            1,
            0,
            rows[0].map(() => '---'),
          );
          return '\n\n' + rows.map((r) => '| ' + r.join(' | ') + ' |').join('\n') + '\n\n';
        }
        const content = Array.from(el.childNodes, md).join('');
        const text = content.trim();
        if (!text) return content;
        if (/^h[1-6]$/.test(tag)) return '\n\n' + '#'.repeat(Number(tag[1])) + ' ' + text + '\n\n';
        if (tag === 'strong' || tag === 'b') return '**' + text + '**';
        if (tag === 'em' || tag === 'i') return '*' + text + '*';
        if (tag === 'a' && /^https?:\/\//i.test(el.href))
          return '[' + text + '](' + el.href.replace(/\(/g, '%28').replace(/\)/g, '%29') + ')';
        if (tag === 'blockquote') return '\n\n' + text.replace(/^/gm, '> ') + '\n\n';
        if (tag === 'li')
          return '\n' + (el.parentElement.localName === 'ol' ? '1. ' : '- ') + text.replace(/\n/g, '\n   ');
        if (['p', 'ul', 'ol', 'div'].includes(tag)) return '\n\n' + text + '\n\n';
        return content;
      }
      const messages = [];
      let skipped = 0;
      const selector =
        site === 'chatgpt.com'
          ? '[data-message-author-role="user"],[data-message-author-role="assistant"]'
          : site === 'gemini.google.com'
            ? 'user-query,model-response'
            : '.ds-message';
      for (const node of document.querySelectorAll(selector)) {
        if (node.closest(skip) || node.parentElement?.closest(selector)) continue;
        let user, body;
        if (site === 'chatgpt.com') {
          user = node.dataset.messageAuthorRole === 'user';
          body = node.querySelector(user ? '.whitespace-pre-wrap,[data-message-content]' : '.markdown');
        } else if (site === 'gemini.google.com') {
          user = node.localName === 'user-query';
          body = node.querySelector(
            user
              ? '.query-text,.user-query-bubble-with-background'
              : 'message-content .markdown,.model-response-text',
          );
        } else {
          body = node.querySelector('.ds-markdown:not(.ds-think-content *)');
          const prompt = node.querySelector('.fbb737a4,[data-role="user"]');
          user = !body && (!!prompt || node.matches('.ds-message--user,[data-role="user"]'));
          if (user) body = prompt || node;
        }
        if (!body) {
          skipped++;
          continue;
        }
        const value = (user ? body.innerText : md(body)).trim();
        if (value)
          messages.push(
            '## ' +
              (user
                ? 'User'
                : site === 'chatgpt.com'
                  ? 'ChatGPT'
                  : site === 'gemini.google.com'
                    ? 'Gemini'
                    : 'DeepSeek') +
              '\n\n' +
              value,
          );
      }
      return { text: messages.join('\n\n'), count: messages.length, skipped };
    }
    function Markdown({ guest, host, zh, onPreview, notify }) {
      const [busy, setBusy] = React.useState(false);
      if (!['chatgpt.com', 'gemini.google.com', 'chat.deepseek.com'].includes(host)) return null;
      async function extract() {
        if (busy) return;
        setBusy(true);
        notify('');
        try {
          const view = guest.current;
          const url = new URL(view.getURL());
          if (url.protocol !== 'https:' || url.origin !== 'https://' + host || url.username || url.password)
            throw Error();
          const result = await view.executeJavaScript('(' + readWebdeskChat.toString() + ')()');
          if (guest.current !== view || view.getURL() !== url.href || typeof result?.text !== 'string')
            throw Error();
          if (!result.text.trim())
            notify(
              zh
                ? '未识别消息，请打开具体对话并等待加载后再试。'
                : 'Open a conversation and wait for messages.',
            );
          else onPreview({ ...result, host });
        } catch {
          notify(
            zh
              ? '无法读取对话，请等待页面稳定后重试，或使用网站复制功能。'
              : 'Cannot read chat. Retry after loading or copy from the site.',
          );
        } finally {
          setBusy(false);
        }
      }
      const label = zh ? '预览已加载对话的 Markdown' : 'Preview loaded chat as Markdown';
      return h(
        'button',
        { type: 'button', style: btn, title: label, 'aria-label': label, disabled: busy, onClick: extract },
        busy ? '…' : 'MD',
      );
    }

    function Pane({
      n,
      position,
      connect,
      standard,
      home,
      zh,
      name,
      sites,
      swap,
      drag,
      zoom,
      onPreview,
      blocked,
      highlight,
    }) {
      const [note, notify] = React.useState('');
      const mount = React.useRef(null),
        guest = React.useRef(null);
      const [rev, retry] = React.useState(0),
        [error, fail] = React.useState(''),
        [host, show] = React.useState('…');
      React.useEffect(() => {
        let closed = false,
          release,
          off,
          v;
        const report = (e) => {
          if (!closed && e?.code !== 'ERR_ABORTED')
            fail(
              String(e?.message || e)
                .split('https://')[0]
                .slice(0, 120),
            );
        };
        fail('');
        show('…');
        const timer = setTimeout(() => report('Timeout · WebView'), 25000);
        (async () => {
          const { bridge, res } = await connect();
          release = () => bridge.release(res.lease).catch(() => {});
          if (closed) return release();
          v = document.createElement('webview');
          Object.assign(v.style, { width: '100%', height: '100%', display: 'flex' });
          v.dataset.sidebarBrowserFrame = 'webview';
          v.setAttribute('name', res.lease);
          v.setAttribute('partition', res.partition);
          v.setAttribute('allowpopups', '');
          v.setAttribute('aria-label', name);
          v.setAttribute('src', 'about:blank#' + res.lease);
          off = bridge.onOpenRequested(res.lease, (url) => {
            if (!closed && /^https:\/\//i.test(url)) standard(url);
          });
          v.addEventListener(
            'dom-ready',
            () => {
              if (!closed) {
                guest.current = v;
                v.loadURL(home).catch(report);
              }
            },
            { once: true },
          );
          let first = true;
          v.addEventListener('did-navigate', (e) => {
            if (closed || !/^https?:/i.test(e.url)) return;
            clearTimeout(timer);
            show(new URL(e.url).hostname);
            fail('');
            if (first) {
              first = false;
              v.clearHistory();
            }
          });
          v.addEventListener('did-fail-load', (e) => {
            if (e.isMainFrame && e.errorCode !== -3) {
              clearTimeout(timer);
              report(e.errorDescription || e.errorCode);
            }
          });
          v.addEventListener('render-process-gone', () => report('WebView closed'));
          mount.current.append(v);
        })().catch((e) => {
          clearTimeout(timer);
          report(e);
        });
        return () => {
          closed = true;
          clearTimeout(timer);
          guest.current = null;
          off?.();
          v?.remove();
          release?.();
        };
      }, [home, n, rev, connect, standard]);
      return h(
        'section',
        {
          'data-webdesk-site': n,
          style: {
            display: position ? 'flex' : 'none',
            gridArea: position,
            flexDirection: 'column',
            minWidth: 0,
            minHeight: 0,
            containerType: 'inline-size',
            outline: highlight ? '2px solid AccentColor' : 'none',
            outlineOffset: -2,
            overflow: 'hidden',
          },
        },
        h(
          'div',
          {
            className: 'wd13-pane',
            style: {
              display: 'flex',
              alignItems: 'center',
              overflowX: 'auto',
              flexShrink: 0,
              padding: '2px 4px',
              borderBottom: line,
            },
          },
          h(
            'span',
            {
              title: zh ? '拖动换位 · 双击放大或还原' : 'Drag to swap · Double-click to zoom',
              onPointerDown: (e) => drag(e, n),
              onDoubleClick: () => zoom(n),
              style: { cursor: 'grab', touchAction: 'none', userSelect: 'none', padding: '3px 5px' },
            },
            '⠿',
          ),
          h(
            'select',
            {
              'aria-label': zh ? '换入站点' : 'Swap site',
              value: n,
              style: { background: 'transparent', color: 'inherit', fontSize: 12, maxWidth: 92, border: 0 },
              onChange: (e) => swap(n, e.target.value),
            },
            sites.map((s) =>
              h(
                'option',
                { key: s.id, value: s.id, style: { background: 'Canvas', color: 'CanvasText' } },
                s.name,
              ),
            ),
          ),
          h(
            'span',
            {
              title: host,
              onPointerDown: (e) => drag(e, n),
              onDoubleClick: () => zoom(n),
              style: {
                flex: 1,
                minWidth: 0,
                fontSize: 11,
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                cursor: 'grab',
                userSelect: 'none',
                touchAction: 'none',
              },
            },
            host,
          ),
          h(Markdown, { guest, host, zh, onPreview, notify }),
          h(
            'select',
            {
              value: '',
              title: host,
              'aria-label': zh ? '页面操作' : 'Page actions',
              style: { background: 'transparent', color: 'inherit', border: 0, width: 32, flexShrink: 0 },
              onChange: (e) => {
                const v = guest.current,
                  k = e.target.value;
                if (k === 'back' && v?.canGoBack()) v.goBack();
                if (k === 'home' || (k === 'refresh' && !v)) retry((i) => i + 1);
                if (k === 'refresh' && v) v.reload();
                if (k === 'zoom') zoom(n);
              },
            },
            [
              ['', '⋯'],
              ['back', zh ? '后退' : 'Back'],
              ['home', zh ? '首页' : 'Home'],
              ['refresh', zh ? '刷新' : 'Reload'],
              ['zoom', zh ? '切换大小' : 'Zoom'],
            ].map(([value, label]) =>
              h('option', { key: value, value, style: { background: 'Canvas', color: 'CanvasText' } }, label),
            ),
          ),
        ),
        note &&
          h(
            'div',
            { role: 'status', style: { padding: 6, fontSize: 12 } },
            note,
            h('button', { style: btn, onClick: () => notify('') }, '×'),
          ),
        error &&
          h(
            'div',
            { role: 'alert', style: { padding: 8, fontSize: 12, overflowWrap: 'anywhere' } },
            error,
            h('button', { style: btn, onClick: () => retry((i) => i + 1) }, zh ? '重试' : 'Retry'),
            h(
              'button',
              { style: btn, onClick: () => standard(home) },
              zh ? '用内置浏览器打开' : 'Open in Browser',
            ),
          ),
        h('div', {
          ref: mount,
          style: { flex: 1, minHeight: 0, overflow: 'hidden', pointerEvents: blocked ? 'none' : 'auto' },
        }),
      );
    }
    const storageKey = 'local.webdesk.layout.v2';
    const fixed = icons
      .slice(0, 5)
      .map(([id, name], i) => ({ id, name, url: urls[i] || 'https://mail.google.com/mail/u/0/' }));
    function validSite({ name, url }) {
      try {
        const u = new URL(url);
        return (
          typeof name === 'string' &&
          name.trim().length > 0 &&
          name.length <= 32 &&
          typeof url === 'string' &&
          u.protocol === 'https:' &&
          !u.username &&
          !u.password &&
          u.origin !== location.origin
        );
      } catch {
        return false;
      }
    }
    function normalize(sites, order = [], x = 0.5, y = 0.5, main = 0.62) {
      const ids = sites.map((s) => s.id);
      return {
        sites,
        order: [...new Set([...order.filter((id) => ids.includes(id)), ...ids])],
        x: ratio(x),
        y: ratio(y),
        main: ratio(main),
      };
    }
    function ratio(n) {
      return Number.isFinite(n) ? Math.min(0.8, Math.max(0.2, n)) : 0.5;
    }
    function loadLayout() {
      try {
        const a = JSON.parse(localStorage.getItem(storageKey));
        if (
          a &&
          Array.isArray(a.sites) &&
          a.sites.length >= 5 &&
          a.sites.length <= 12 &&
          a.sites.every(
            (s, i) => validSite(s) && (i < 5 ? s.id === fixed[i].id : /^site-[-a-z0-9]+$/.test(s.id)),
          ) &&
          new Set(a.sites.map((s) => s.id)).size === a.sites.length
        )
          return normalize(a.sites, a.order, a.x, a.y, a.main);
        const old = JSON.parse(localStorage.getItem('local.webdesk.homes.v1'));
        if (Array.isArray(old) && old.length === 4)
          return normalize(
            fixed.map((s, i) => (validSite({ ...s, url: old[i] }) ? { ...s, url: old[i] } : s)),
          );
      } catch {}
      return normalize(fixed);
    }
    function exchange(order, a, b) {
      return order.map((id) => (id === a ? b : id === b ? a : id));
    }
    function cells(mode, order) {
      const areas =
        mode === 'trio'
          ? ['1 / 1 / 4 / 2', '1 / 3', '3 / 3']
          : mode === 'lead'
            ? ['1 / 1 / 4 / 2', '1 / 3', '2 / 3', '3 / 3']
            : mode === 'grid'
              ? ['1 / 1', '1 / 3', '3 / 1', '3 / 3']
              : mode === 'duo'
                ? ['1 / 1', '1 / 3']
                : ['1 / 1'];
      return Object.fromEntries(areas.map((area, i) => [areas.length === 1 ? mode : order[i], area]));
    }
    // Session tabs own geometry only. Moving a webview between parents would detach its guest.
    function Anchor({ sessionId, useTabInfo, attach }) {
      const { tab, panel } = useTabInfo(),
        ref = React.useRef(null);
      React.useLayoutEffect(() => {
        if (tab.visible) return attach(sessionId, ref.current, tab.id, tab.signal, panel.isFloating);
      }, [sessionId, tab.visible, tab.id, tab.signal, panel.isFloating, attach]);
      return h('div', { ref, style: { width: '100%', height: '100%' } });
    }
    function Surface({ desk, t }) {
      const state = React.useSyncExternalStore(desk.subscribe, desk.read),
        ref = React.useRef(null);
      React.useLayoutEffect(() => {
        const el = ref.current,
          target = state.target;
        el.style.display = 'none';
        if (!target) return;
        let frame,
          last = '';
        function place() {
          const r = target.getBoundingClientRect(),
            stamp = [r.left, r.top, r.width, r.height, target.isConnected].join(':');
          if (stamp !== last) {
            last = stamp;
            Object.assign(el.style, {
              display: target.isConnected && r.width && r.height ? 'block' : 'none',
              left: r.left + 'px',
              top: r.top + 'px',
              width: r.width + 'px',
              height: r.height + 'px',
            });
          }
          frame = requestAnimationFrame(place);
        }
        place();
        return () => cancelAnimationFrame(frame);
      }, [state.target]);
      return h(
        'div',
        { ref, style: { position: 'fixed', pointerEvents: 'auto', overflow: 'hidden' } },
        state.started ? h(Desk, { desk, t, ...state }) : null,
      );
    }
    const primary = { ...btn, background: 'AccentColor', color: 'AccentColorText', padding: '6px 12px' };
    function Preview({ data, close, zh }) {
      const { text, host, count, skipped } = data;
      const [notice, tell] = React.useState(''),
        field = React.useRef(null);
      function download() {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
        a.download = 'WebDesk-' + new Date().toISOString().replace(/[:.]/g, '-') + '.md';
        try {
          a.click();
          tell(zh ? '已请求下载，若未弹出请复制' : 'Download requested. Copy if blocked.');
        } finally {
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        }
      }
      async function copy() {
        try {
          await navigator.clipboard.writeText(text);
          tell(zh ? '已复制' : 'Copied');
        } catch {
          field.current.focus();
          field.current.select();
          tell(zh ? '已选中，请按 Ctrl+C' : 'Press Ctrl+C');
        }
      }
      return h(
        'div',
        { style: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 8, padding: 10 } },
        h(
          'div',
          { style: { fontSize: 12 } },
          host,
          zh
            ? ` · 识别 ${count} 条，跳过 ${skipped} 个候选块。仅含已加载内容，请核对。`
            : ` · ${count} messages, ${skipped} skipped. Check loaded content.`,
        ),
        h('textarea', {
          ref: field,
          readOnly: true,
          value: text,
          style: {
            flex: 1,
            padding: 12,
            resize: 'none',
            font: '12.5px/1.6 ui-monospace,monospace',
            color: 'inherit',
            background: 'transparent',
            border: line,
            borderRadius: 8,
          },
        }),
        h('div', { role: 'status' }, notice),
        h(
          'div',
          { style: { display: 'flex', gap: 6 } },
          h('button', { style: btn, onClick: close }, zh ? '返回网页' : 'Back'),
          h('button', { style: { ...btn, marginLeft: 'auto' }, onClick: copy }, zh ? '复制' : 'Copy'),
          h('button', { style: primary, onClick: download }, zh ? '下载 .md' : 'Download .md'),
        ),
      );
    }
    function Settings({ layout, commit, close, zh }) {
      const [draft, edit] = React.useState(layout.sites),
        [error, warn] = React.useState('');
      const field = (s, k, label) =>
        h('input', {
          required: true,
          'aria-label': label,
          placeholder: label,
          type: k === 'url' ? 'url' : 'text',
          maxLength: k === 'name' ? 32 : 4096,
          style: {
            minWidth: 0,
            width: k === 'name' ? '26%' : 'auto',
            flex: k === 'name' ? 'none' : 1,
            color: 'inherit',
            background: 'transparent',
            border: line,
            borderRadius: 5,
            padding: 6,
          },
          value: s[k],
          onChange: (e) => edit(draft.map((a) => (a.id === s.id ? { ...a, [k]: e.target.value } : a))),
        });
      return h(
        'form',
        {
          style: { flex: 1, overflow: 'auto', padding: 12, fontSize: 12 },
          onSubmit: (e) => {
            e.preventDefault();
            if (!draft.every(validSite))
              return warn(
                zh ? '请填名称和无凭据的 HTTPS 网址' : 'Enter names and HTTPS URLs without credentials',
              );
            commit(normalize(draft, layout.order, layout.x, layout.y, layout.main));
            close();
          },
        },
        zh
          ? '全局站点 · 仅填可信 HTTPS 首页。改网址会重载，删除会关闭该页。'
          : 'Shared sites · Trusted HTTPS only. Edits reload pages; removal closes them.',
        draft.map((s, i) =>
          h(
            'div',
            {
              className: 'wd13-row',
              key: s.id,
              style: {
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                margin: '8px 0',
                padding: 8,
                border: line,
                borderRadius: 8,
              },
            },
            field(s, 'name', zh ? '站名' : 'Name'),
            field(s, 'url', 'https://'),
            h(
              'button',
              {
                style: btn,
                type: 'button',
                onClick: () =>
                  edit(i < 5 ? draft.map((a, j) => (j === i ? fixed[i] : a)) : draft.filter((a) => a !== s)),
              },
              i < 5 ? (zh ? '还原' : 'Reset') : zh ? '删除' : 'Remove',
            ),
          ),
        ),
        h(
          'button',
          {
            style: btn,
            type: 'button',
            disabled: draft.length >= 12,
            onClick: () => edit([...draft, { id: 'site-' + crypto.randomUUID(), name: '', url: '' }]),
          },
          zh ? '+ 添加网站' : '+ Add site',
        ),
        h('button', { style: btn, type: 'button', onClick: close }, zh ? '取消' : 'Cancel'),
        h('button', { style: { ...primary, float: 'right' } }, zh ? '保存' : 'Save'),
        error,
      );
    }
    function Desk({ desk, t, mode, layout, storageError }) {
      const { connect, standard, commit } = desk,
        zh = t('grid') === '四屏';
      const { sites, order, x, y, main } = layout;
      const [settings, edit] = React.useState(false),
        [text, preview] = React.useState(''),
        [big, focus] = React.useState(null);
      const [moving, move] = React.useState(null),
        [hint, mark] = React.useState(''),
        grid = React.useRef(null);
      const [seen, remember] = React.useState([]);
      const key = big || mode,
        positions = cells(key, order),
        many = ['duo', 'grid', 'lead', 'trio'].includes(key);
      const wide = key === 'lead' || key === 'trio',
        rows = key === 'grid' || key === 'trio';
      React.useEffect(() => {
        remember((prev) => [...new Set([...prev, ...Object.keys(positions)])]);
      }, [key, order]);
      React.useLayoutEffect(() => {
        focus(null);
        edit(false);
        preview('');
      }, [mode]);
      function choose(id) {
        focus(null);
        edit(false);
        preview('');
        desk.select(id);
      }
      function swap(a, b) {
        if (!many) return choose(b);
        if (a !== b) commit({ ...layout, order: exchange(order, a, b) });
      }
      function zoom(id) {
        if (big) focus(null);
        else if (many) focus(id);
        else choose('grid');
      }
      function drag(e, id) {
        if (e.button !== 0 || !many) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        move(id);
      }
      function under(e) {
        return document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-webdesk-site]')?.dataset
          .webdeskSite;
      }
      function shift(e) {
        if (!moving) return;
        if (moving === 'x' || moving === 'y') {
          const r = grid.current.getBoundingClientRect(),
            horizontal = moving === 'x';
          const proportion = ratio(
            horizontal ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height,
          );
          commit({ ...layout, [horizontal && wide ? 'main' : moving]: proportion }, false);
        } else mark(under(e) || '');
      }
      function end(e) {
        if (!moving) return;
        if (moving === 'x' || moving === 'y') commit(desk.read().layout);
        else if (e.type === 'pointerup') {
          const id = under(e);
          if (id && positions[id]) swap(moving, id);
        }
        mark('');
        move(null);
      }
      const split = (axis) =>
        h('div', {
          key: axis,
          title: zh ? '拖动调整 · 双击复位' : 'Drag to resize · Double-click to reset',
          onPointerDown: (e) => drag(e, axis),
          onDoubleClick: () =>
            commit({ ...layout, [axis === 'x' && wide ? 'main' : axis]: axis === 'x' && wide ? 0.62 : 0.5 }),
          style: {
            gridArea: axis === 'x' ? '1 / 2 / -1 / 3' : key === 'trio' ? '2 / 3 / 3 / 4' : '2 / 1 / 3 / -1',
            cursor: axis === 'x' ? 'col-resize' : 'row-resize',
            touchAction: 'none',
            background:
              moving === axis
                ? 'AccentColor'
                : `linear-gradient(${axis === 'x' ? 90 : 180}deg,transparent 2.5px,color-mix(in srgb,currentColor 22%,transparent) 2.5px 3.5px,transparent 3.5px)`,
          },
        });
      const track = (p) => `minmax(0,${p}fr) 6px minmax(0,${1 - p}fr)`;
      const action = (label, fn, active = false, id = label) =>
        h(
          'button',
          {
            key: id,
            'aria-pressed': active,
            style: {
              ...btn,
              background: active ? 'color-mix(in srgb,currentColor 13%,transparent)' : 'transparent',
            },
            onClick: fn,
          },
          label,
        );
      return h(
        'div',
        {
          className: 'wd13',
          style: {
            display: 'flex',
            height: '100%',
            flexDirection: 'column',
            minHeight: 0,
            containerType: 'inline-size',
          },
        },
        h(
          'style',
          null,
          '.wd13 button:hover{background:color-mix(in srgb,currentColor 10%,transparent)!important}.wd13-pane button{padding:2px 4px!important;flex-shrink:0}.wd13-pane select:first-of-type{min-width:36px}.wd13 button:focus-visible{outline:2px solid AccentColor;outline-offset:-2px}@container(max-width:500px){.wd13-row input[type=url]{order:3;flex:1 0 100%!important;box-sizing:border-box}.wd13-row input[type=text]{flex:1!important}}',
        ),
        h(
          'div',
          { style: { display: 'flex', padding: '4px 2px', gap: 3, flexShrink: 0, borderBottom: line } },
          h(
            'div',
            {
              style: {
                display: 'flex',
                minWidth: 0,
                flex: 1,
                overflowX: 'auto',
                scrollbarWidth: 'thin',
                gap: 2,
                borderRight: line,
              },
            },
            sites.map((s) => action(s.name, () => choose(s.id), key === s.id, s.id)),
          ),
          [
            ['duo', zh ? '双栏' : 'Pair'],
            ['trio', t('trio')],
            ['grid', t('grid')],
            ['lead', zh ? '一主三辅' : 'Focus'],
          ].map(([id, label]) => action(label, () => choose(id), key === id, id)),
          big && action(zh ? '还原' : 'Restore', () => focus(null)),
          action(
            zh ? '设置' : 'Settings',
            () => {
              preview('');
              edit(!settings);
            },
            settings,
          ),
        ),
        settings && h(Settings, { layout, commit, close: () => edit(false), zh }),
        text && h(Preview, { data: text, zh, close: () => preview('') }),
        h(
          'div',
          {
            key: 'pages',
            ref: grid,
            onPointerMove: shift,
            onPointerUp: end,
            onPointerCancel: end,
            onLostPointerCapture: end,
            style: {
              display: settings || text ? 'none' : 'grid',
              flex: 1,
              minHeight: 0,
              userSelect: moving ? 'none' : 'auto',
              gridTemplateColumns: many ? track(wide ? main : x) : 'minmax(0,1fr)',
              gridTemplateRows: rows
                ? track(y)
                : key === 'lead'
                  ? 'repeat(3,minmax(0,1fr))'
                  : 'minmax(0,1fr)',
            },
          },
          sites.map(({ id, name, url }) =>
            seen.includes(id) || positions[id]
              ? h(Pane, {
                  key: id,
                  n: id,
                  name,
                  sites,
                  position: positions[id],
                  connect,
                  standard,
                  home: url,
                  zh,
                  drag,
                  swap,
                  zoom,
                  onPreview: preview,
                  blocked: !!moving,
                  highlight: hint === id && moving !== id,
                })
              : null,
          ),
          many && split('x'),
          rows && split('y'),
        ),
        h(
          'div',
          { style: { fontSize: 11, opacity: 0.75, padding: '3px 8px' } },
          storageError
            ? zh
              ? '仅本次有效，布局未能保存'
              : 'Storage unavailable'
            : hint && hint !== moving
              ? (zh ? '松开换位 · ' : 'Swap · ') + sites.find((s) => s.id === hint)?.name
              : zh
                ? '全局共享 · 拖动 ⠿ 换位，双击放大 · 退出后需重新登录'
                : 'Shared · Drag ⠿ to swap, double-click to zoom · Session login',
        ),
      );
    }
    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'workspaces'],
      apply(ctx) {
        ctx.effect(() =>
          ctx.locale.register('webdesk', 'zh', {
            open: '全局工作台 · ',
            duo: '双栏（前两个站点）',
            trio: '一主两辅',
            grid: '四屏',
            error: '启动失败',
          }),
        );
        ctx.effect(() =>
          ctx.locale.register('webdesk', 'en', {
            open: 'Web desk · ',
            duo: 'Two panes (first two sites)',
            trio: 'Trio',
            grid: 'Grid',
            error: 'Launch failed',
          }),
        );
        const side = ctx.sidebarRight,
          bridge = globalThis.dshDesktop?.browser;
        const standard = (url) => side.openTab('browser', { params: { url } });
        let account;
        const connect = async () => {
          if (!bridge) throw Error('DSH Desktop required');
          const state = ctx.workspaces.list.getSnapshot();
          if (state.phase !== 'ready') throw Error('Workspace not ready');
          const id = side.mounted.getSnapshot();
          const ws = state.items.find((w) => w.sessionIds.includes(id));
          account ??= ws ? 'cwd:' + ws.path : 'session:' + id;
          return { bridge, res: await bridge.acquire(account) };
        };
        const listeners = new Set();
        let snapshot = { target: null, started: false, mode: 'trio', layout: loadLayout() },
          follow = false;
        function update(values) {
          snapshot = { ...snapshot, ...values };
          listeners.forEach((fn) => fn());
        }
        const desk = {
          connect,
          standard,
          read: () => snapshot,
          subscribe: (fn) => {
            listeners.add(fn);
            return () => listeners.delete(fn);
          },
          select: (mode) => update({ mode }),
        };
        desk.commit = (layout, persist = true) => {
          let storageError = snapshot.storageError;
          if (persist) {
            try {
              localStorage.setItem(storageKey, JSON.stringify(layout));
              storageError = false;
            } catch {
              storageError = true;
            }
          }
          update({
            layout,
            storageError,
            mode:
              ['grid', 'duo', 'lead', 'trio'].includes(snapshot.mode) ||
              layout.sites.some((s) => s.id === snapshot.mode)
                ? snapshot.mode
                : 'trio',
          });
        };
        function maySplit(expanded, kind, existing, tabId) {
          return expanded && kind === 'subagentchat' && existing.length === 1 && existing[0].tabId === tabId;
        }
        function mayFollow(expanded, tabs, id) {
          return !expanded && !tabs.some((t) => t.sessionId === id && t.kind !== 'guide');
        }
        // Move only our anchor. Never ask openTab to fall back onto the transcript.
        const desks = (id) => side.openTabs.getSnapshot().filter((t) => t.sessionId === id && t.kind === 'webdesk');
        let pending;
        const attach = (id, target, tabId, signal, floating) => {
          if (side.mounted.getSnapshot() !== id) return;
          cancelAnimationFrame(pending);
          follow = !floating;
          update({ target, started: true });
          return () => {
            if (snapshot.target !== target) return;
            update({ target: null });
            if (side.mounted.getSnapshot() !== id) return;
            follow = false;
            if (floating || signal.aborted) return;
            pending = requestAnimationFrame(() => {
              if (snapshot.target || signal.aborted || side.mounted.getSnapshot() !== id) return;
              try {
                const child = side.active();
                if (!maySplit(side.isExpanded(), child?.kind, desks(id), tabId)) return;
                const paneId = side.split();
                if (paneId === undefined) return;
                const seed = side.active();
                side.openTab('webdesk', seed?.kind === 'guide' ? { replaceTab: seed.id } : { paneId });
                if (desks(id).some((t) => t.tabId !== tabId)) side.close(tabId);
                side.focus(child.id);
              } catch (error) {
                console.warn('WebDesk: split unavailable', error);
              }
            });
          };
        };
        ctx.effect(() => {
          let frame;
          const stop = side.mounted.subscribe(() => {
            cancelAnimationFrame(pending);
            cancelAnimationFrame(frame);
            const id = side.mounted.getSnapshot();
            if (!follow || !id) return;
            let left = 30;
            function reveal() {
              if (!follow || side.mounted.getSnapshot() !== id) return;
              if (snapshot.target) {
                if (--left) frame = requestAnimationFrame(reveal);
                return;
              }
              try {
                if (!mayFollow(side.isExpanded(), side.openTabs.getSnapshot(), id)) {
                  return;
                }
                side.openTab('webdesk');
              } catch {
                if (--left) frame = requestAnimationFrame(reveal);
              }
            }
            frame = requestAnimationFrame(reveal);
          });
          return () => {
            stop();
            cancelAnimationFrame(pending);
            cancelAnimationFrame(frame);
          };
        });
        const launch = (id, mode) => {
          if (!bridge) {
            const targets = Object.keys(cells(mode, snapshot.layout.order)).map(
              (id) => snapshot.layout.sites.find((s) => s.id === id).url,
            );
            targets.forEach((url, i) => side.openTab('browser', { params: { url }, preferNewPane: i === 1 }));
            return;
          }
          desk.select(mode);
          if (snapshot.target) return;
          const existing = desks(side.mounted.getSnapshot())[0];
          if (existing) {
            if (!side.isExpanded()) side.toggleExpanded();
            side.focus(existing.tabId);
          } else {
            side.openTab('webdesk', { preferNewPane: side.isExpanded() && side.active()?.kind === 'subagentchat' });
          }
        };
        ctx.effect(() =>
          ctx.sidebarRightTabs.register({
            id: 'dsh-webdesk',
            kind: 'webdesk',
            keepMounted: false,
            title: () => 'WebDesk',
          }),
        );
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register(
            {
              name: 'shell.overlay',
              id: 'webdesk-shared',
              order: -20,
              locale: 'webdesk',
              inject: () => ({ desk }),
            },
            Surface,
          ),
        );
        ctx.slots.inject('sidebar.right.pane.tab', () =>
          ctx.slots.register(
            {
              name: 'sidebar.right.pane.tab',
              key: 'dsh-webdesk',
              locale: 'webdesk',
              inject: () => ({ attach }),
            },
            Anchor,
          ),
        );
        ctx.slots.inject('conversation.session.header.utilities', () =>
          ctx.slots.register(
            {
              name: 'conversation.session.header.utilities',
              id: 'dsh-webdesk',
              order: -12,
              locale: 'webdesk',
              inject: () => ({ launch, desk }),
            },
            Bar,
          ),
        );
      },
    };
  },
});

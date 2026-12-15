(() => {
  const root = document.querySelector('[data-stock-root]');
  if (!root) return;

  const list = root.querySelector('.stock-stars');
  if (!list?.firstElementChild) return;
  const publicPanels = new Map([...root.querySelectorAll('[data-stock-panel]')].map(
    (panel) => [panel.dataset.stockPanel, panel]
  ));
  const personalPanel = root.querySelector('[data-personal-panel]');
  const firstSymbol = list.firstElementChild.dataset.stockItem;
  const itemTemplate = list.firstElementChild.cloneNode(true);
  const bySymbol = new Map([...list.children].map((item) => [item.dataset.stockItem, item]));
  const personalKey = 'stock-personal-symbols-v1';
  const personal = new Set();
  const symbolAliases = new Map([['NASDAQ:KHC', 'NYSE:KHC']]);
  const currentSymbol = (symbol) => symbolAliases.get(symbol) || symbol;
  let active = null;
  let activePanel = publicPanels.get(firstSymbol);
  const colorTheme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';

  const addButton = root.querySelector('[data-stock-add-toggle]');
  const form = root.querySelector('[data-stock-add]');
  const tickerInput = root.querySelector('#stock-ticker');
  const status = root.querySelector('#stock-add-status');
  const count = root.querySelector('[data-stock-count]');
  const directory = JSON.parse(root.querySelector('[data-stock-tickers]').textContent);
  const symbols = new Map();
  for (const venue of ['NYSE', 'NASDAQ', 'AMEX', 'CBOE']) {
    for (const ticker of directory.markets[venue].split(' ')) {
      if (/^[A-Z]{1,5}(?:\.[A-Z])?$/.test(ticker)) symbols.set(ticker, venue + ':' + ticker);
    }
  }
  for (const symbol of publicPanels.keys()) symbols.set(symbol.split(':')[1], symbol);

  // Only exact matches from the local directory can create a new widget.
  function resolveTicker(value) {
    if (typeof value !== 'string') return;
    const input = currentSymbol(value.trim().toUpperCase().replace('-', '.'));
    const ticker = input.split(':').pop();
    const symbol = symbols.get(ticker);
    if (input === ticker || input === symbol) return symbol;
  }

  function createPersonalItem(symbol) {
    const [venue, ticker] = symbol.split(':');
    const item = itemTemplate.cloneNode(true);
    item.dataset.stockItem = symbol;
    const link = item.querySelector('[data-stock-select]');
    link.dataset.stockSelect = symbol;
    link.removeAttribute('aria-current');
    link.setAttribute('href', '#personal-stock-title');
    item.querySelector('.stock-star__name').textContent = ticker;
    item.querySelector('.stock-star__ticker').textContent = venue;
    item.querySelector('[data-stock-quote]').dataset.stockQuote = symbol;
    for (const button of item.querySelectorAll('[data-stock-move]')) {
      button.setAttribute('aria-label', ticker + ' ' + button.title);
    }
    personal.add(symbol);
    bySymbol.set(symbol, item);
    return item;
  }

  function savePersonal(message) {
    count.textContent = bySymbol.size;
    try {
      localStorage.setItem(personalKey, JSON.stringify([...personal]));
      status.textContent = message;
    } catch {
      status.textContent = message + ' 저장이 차단되어 이번 화면에만 적용됩니다.';
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(personalKey) || '[]');
    if (Array.isArray(saved)) {
      for (const value of saved) {
        const symbol = resolveTicker(value);
        if (symbol && !bySymbol.has(symbol)) list.append(createPersonalItem(symbol));
      }
    }
  } catch {
    status.textContent = '이 브라우저에서 저장한 종목을 불러오지 못했습니다.';
  }
  count.textContent = bySymbol.size;

  const searchInput = root.querySelector('[data-stock-search]');
  const searchStatus = root.querySelector('[data-stock-search-status]');
  const sortMode = root.querySelector('[data-stock-sort-mode]');
  const orderButton = root.querySelector('[data-stock-order-toggle]');
  const resetButton = root.querySelector('[data-stock-order-reset]');
  const orderHelp = root.querySelector('[data-stock-order-help]');
  if (searchInput && searchStatus && sortMode && orderButton && resetButton && orderHelp) {
    const storageKey = 'stock-stars-order-v1';
    const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
    let customItems = [...bySymbol.values()];
    let editing = false;
    let canStore = true;
    let hasSavedOrder = false;

    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (Array.isArray(saved)) {
        hasSavedOrder = true;
        const seen = new Set();
        const reordered = saved.map((storedSymbol) => {
          const symbol = currentSymbol(storedSymbol);
          if (seen.has(symbol)) return null;
          seen.add(symbol);
          return bySymbol.get(symbol);
        }).filter(Boolean);
        customItems = [...reordered, ...customItems.filter((item) => !seen.has(item.dataset.stockItem))];
        sortMode.value = 'custom';
      }
    } catch {
      canStore = false;
    }

    function applySort(mode) {
      const items = mode === 'custom' ? [...customItems] : [...bySymbol.values()];
      if (mode === 'name-asc' || mode === 'name-desc') {
        const direction = mode === 'name-asc' ? 1 : -1;
        items.sort((a, b) => direction * collator.compare(
          a.querySelector('.stock-star__name').textContent,
          b.querySelector('.stock-star__name').textContent
        ));
      }
      list.append(...items);
      if (editing) updateMoveButtons();
      list.scrollTop = 0;
    }

    function saveOrder() {
      try {
        localStorage.setItem(storageKey, JSON.stringify(customItems.map((item) => item.dataset.stockItem)));
        hasSavedOrder = true;
      } catch {
        canStore = false;
        orderHelp.textContent = '브라우저 저장을 사용할 수 없어 현재 화면에만 순서가 적용됩니다.';
      }
    }

    function updateMoveButtons() {
      const items = [...list.children];
      items.forEach((item, index) => {
        item.querySelector('[data-stock-move="up"]').disabled = index === 0;
        item.querySelector('[data-stock-move="down"]').disabled = index === items.length - 1;
        item.querySelector('[data-stock-move="bottom"]').disabled = index === items.length - 1;
      });
    }

    function setEditing(value) {
      editing = value;
      if (value) {
        sortMode.value = 'custom';
        applySort('custom');
      }
      orderButton.setAttribute('aria-pressed', String(value));
      orderButton.textContent = value ? '편집 완료' : '순서 편집';
      resetButton.hidden = !value;
      orderHelp.hidden = !value;
      for (const item of list.children) item.querySelector('.stock-star__move').hidden = !value;
      if (value) updateMoveButtons();
    }

    applySort(sortMode.value);
    sortMode.addEventListener('change', () => {
      if (editing) setEditing(false);
      applySort(sortMode.value);
    });
    orderButton.addEventListener('click', () => setEditing(!editing));
    resetButton.addEventListener('click', () => {
      customItems = [...bySymbol.values()];
      hasSavedOrder = false;
      try { localStorage.removeItem(storageKey); } catch { canStore = false; }
      setEditing(false);
      sortMode.value = 'default';
      applySort('default');
    });
    list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-stock-move]');
      if (!editing || !button || button.disabled) return;
      const item = button.closest('[data-stock-item]');
      const direction = button.dataset.stockMove;
      if (direction === 'bottom') list.append(item);
      else {
        const neighbor = direction === 'up' ? item.previousElementSibling : item.nextElementSibling;
        if (!neighbor) return;
        if (direction === 'up') list.insertBefore(item, neighbor);
        else list.insertBefore(item, neighbor.nextElementSibling);
      }
      customItems = [...list.children];
      saveOrder();
      updateMoveButtons();
      const nextFocus = button.disabled ? [...item.querySelectorAll('[data-stock-move]')].find((candidate) => !candidate.disabled) : button;
      nextFocus?.focus();
    });
    function filterItems() {
      const query = searchInput.value.trim().toLocaleLowerCase();
      if (query && editing) setEditing(false);
      orderButton.disabled = Boolean(query);
      let shown = 0;
      for (const item of list.children) {
        const name = item.querySelector('.stock-star__name').textContent;
        const ticker = item.querySelector('.stock-star__ticker').textContent;
        const searchable = `${name} ${ticker} ${item.dataset.stockItem}`.toLocaleLowerCase();
        item.hidden = !searchable.includes(query);
        if (!item.hidden) shown += 1;
      }
      searchStatus.hidden = !query;
      searchStatus.textContent = shown ? `${shown}개 종목 표시 · 순서를 바꾸려면 검색어를 지우세요.` : '검색 결과가 없습니다.';
      list.scrollTop = 0;
    }
    searchInput.addEventListener('input', () => {
      status.textContent = '';
      filterItems();
    });
    if (!canStore) orderHelp.textContent = '브라우저 저장을 사용할 수 없어 현재 화면에만 순서가 적용됩니다.';

    function toggleForm(open) {
      form.hidden = !open;
      addButton.setAttribute('aria-expanded', String(open));
      addButton.textContent = open ? '닫기' : '＋ 추가';
      status.textContent = '';
      form.reset();
      if (open) tickerInput.focus();
      else addButton.focus({ preventScroll: true });
    }

    addButton.hidden = false;
    addButton.addEventListener('click', () => toggleForm(form.hidden));
    form.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') toggleForm(false);
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const symbol = resolveTicker(tickerInput.value);
      if (!symbol) {
        status.textContent = '등록 가능한 티커를 찾지 못했습니다. 철자와 거래소를 확인해 주세요. (명부 ' + directory.as_of + ')';
        tickerInput.select();
        return;
      }
      if (editing) setEditing(false);
      searchInput.value = '';
      filterItems();
      toggleForm(false);
      const ticker = symbol.split(':')[1];
      if (bySymbol.has(symbol)) {
        status.textContent = '이미 등록한 종목입니다. (' + ticker + ')';
      } else {
        const item = createPersonalItem(symbol);
        customItems.push(item);
        if (sortMode.value.startsWith('name-')) applySort(sortMode.value);
        else list.append(item);
        observeQuote(item.querySelector('[data-stock-quote]'));
        savePersonal(ticker + ' 추가 완료');
      }
      bySymbol.get(symbol).scrollIntoView({ block: 'nearest' });
      select(symbol, true);
      showDetailOnMobile();
    });
    root.querySelector('[data-stock-remove]').addEventListener('click', () => {
      if (!personal.has(active)) return;
      const item = bySymbol.get(active);
      const ticker = active.split(':')[1];
      observer?.unobserve(item.querySelector('[data-stock-quote]'));
      personal.delete(active);
      bySymbol.delete(active);
      customItems = customItems.filter((other) => other !== item);
      if (hasSavedOrder) saveOrder();
      item.remove();
      if (editing) updateMoveButtons();
      filterItems();
      savePersonal(ticker + ' 삭제 완료');
      const next = list.querySelector('[data-stock-item]:not([hidden])') || list.firstElementChild;
      select(next.dataset.stockItem, true);
      addButton.focus();
    });
  }

  // Widget sources are fixed. Symbols come from the rendered Stars or verified personal rows.
  function embed(host, source, settings, fallback) {
    const container = document.createElement('div');
    container.className = 'tradingview-widget-container';
    const widget = document.createElement('div');
    widget.className = 'tradingview-widget-container__widget';
    container.append(widget);
    const script = document.createElement('script');
    script.src = source;
    script.async = true;
    script.textContent = JSON.stringify(settings);
    script.addEventListener('error', () => {
      host.replaceChildren(document.createTextNode(fallback));
    }, { once: true });
    host.replaceChildren(container);
    container.append(script);
  }

  function renderChart() {
    const host = activePanel.querySelector('[data-stock-chart]');
    if (!host) return;
    embed(host, 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js', {
      symbol: active,
      interval: 'D',
      range: '12M',
      timezone: 'America/New_York',
      theme: colorTheme(),
      style: '3',
      locale: 'en',
      autosize: true,
      allow_symbol_change: false,
      hide_side_toolbar: true,
      hide_top_toolbar: false,
      details: false,
      hotlist: false,
      calendar: false,
      withdateranges: true,
      backgroundColor: colorTheme() === 'dark' ? '#202622' : '#ffffff',
      gridColor: colorTheme() === 'dark' ? 'rgba(195, 215, 195, 0.12)' : 'rgba(35, 53, 48, 0.06)'
    }, '차트를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
  }

  function select(symbol, updateUrl = false) {
    if (!bySymbol.has(symbol) || symbol === active) return;
    activePanel.hidden = true;
    activePanel.querySelector('[data-stock-chart]').replaceChildren();
    active = symbol;
    activePanel = publicPanels.get(symbol) || personalPanel;
    if (activePanel === personalPanel) {
      personalPanel.querySelector('[data-personal-market]').textContent = symbol + ' · USD';
      personalPanel.querySelector('h2').textContent = symbol.split(':')[1];
      personalPanel.querySelector('[data-personal-source]').href =
        'https://www.tradingview.com/symbols/' + symbol.replace(':', '-') + '/';
    }
    activePanel.hidden = false;
    list.querySelector('[aria-current]')?.removeAttribute('aria-current');
    bySymbol.get(symbol).querySelector('[data-stock-select]').setAttribute('aria-current', 'true');
    renderChart();
    if (updateUrl && location.protocol !== 'file:') {
      const url = new URL(window.location.href);
      if (personal.has(symbol)) url.searchParams.delete('symbol');
      else url.searchParams.set('symbol', symbol);
      history.pushState({ symbol }, '', url);
    }
  }

  function showDetailOnMobile() {
    if (window.matchMedia('(max-width: 760px)').matches) {
      root.querySelector('.stock-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  list.addEventListener('click', (event) => {
    const link = event.target.closest('[data-stock-select]');
    if (!link) return;
    event.preventDefault();
    select(link.dataset.stockSelect, true);
    showDetailOnMobile();
  });

  function restoreSelection() {
    const requested = currentSymbol(new URLSearchParams(location.search).get('symbol'));
    const local = history.state?.symbol;
    if (!requested && personal.has(local)) select(local);
    else select(publicPanels.has(requested) ? requested : firstSymbol);
  }
  window.addEventListener('popstate', restoreSelection);
  restoreSelection();

  function loadQuote(host, refresh = false) {
    if (host.dataset.loaded && !refresh) return;
    host.dataset.loaded = 'true';
    embed(host, 'https://s3.tradingview.com/external-embedding/embed-widget-single-quote.js', {
      symbol: host.dataset.stockQuote,
      width: '100%',
      colorTheme: colorTheme(),
      isTransparent: colorTheme() !== 'dark',
      locale: 'en'
    }, '시세를 불러오지 못했습니다.');
  }
  document.addEventListener('site-themechange', () => {
    renderChart();
    for (const host of list.querySelectorAll('[data-stock-quote][data-loaded]')) loadQuote(host, true);
  });
  let observer;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting && entry.target.isConnected) {
        loadQuote(entry.target);
        observer.unobserve(entry.target);
      }
    }, { root: list, rootMargin: '160px 0px' });
  }
  function observeQuote(host) {
    if (observer) observer.observe(host);
    else loadQuote(host);
  }
  list.querySelectorAll('[data-stock-quote]').forEach(observeQuote);
})();

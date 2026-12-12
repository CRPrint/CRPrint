(function () {
  const STRINGS = {
    en: {
      hero: 'Order Prints',
      title: 'Price your order',
      lede: 'Business cards, banners, signs, and window decals. Standard sizes can be paid here. Custom sizes are quoted by the shop.',
      product: 'Product',
      size: 'Size',
      custom: 'Custom size',
      customOption: 'Custom size — request a quote',
      width: 'Width',
      height: 'Height',
      coating: 'Coating',
      sides: 'Sides',
      finish: 'Finish',
      grommets: 'Grommets',
      material: 'Material',
      stakes: 'Add H-stakes',
      rush: 'Rush',
      qty: 'Quantity',
      art: 'Artwork',
      arts: [
        ['print-ready', 'Print-ready file'],
        ['simple', 'Simple design ($45)'],
        ['medium', 'Medium design ($65)'],
        ['complex', 'Complex design ($85/hr, quoted)'],
      ],
      reformat: 'Reformat my file ($25)',
      file: 'Link to your file',
      fulfill: 'Delivery',
      ship: 'Ship in the USA',
      pickup: 'Pickup in Goleta ($0)',
      speed: 'Shipping speed',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      specs: 'Specs',
      notes: 'Notes',
      pay: 'Pay now',
      quote: 'Request a quote',
      working: 'Checking the price…',
      unavailable: 'Pricing is unavailable right now. Email orders@copyrightsb.com or call the shop.',
      quoteLead: 'We will email you a price. This size or design is not paid online.',
      sent: 'Quote request sent. Your reference is ',
      paying: 'Opening secure payment…',
      payFail: 'Payment could not be started. Please try again or email orders@copyrightsb.com.',
    },
    es: {
      hero: 'Pedir impresos',
      title: 'Calcule su pedido',
      lede: 'Tarjetas, lonas, rótulos y calcomanías. Los tamaños estándar se pagan aquí. Los tamaños a medida se cotizan en la tienda.',
      product: 'Producto',
      size: 'Tamaño',
      custom: 'Tamaño a medida',
      customOption: 'Tamaño a medida — pedir cotización',
      width: 'Ancho',
      height: 'Alto',
      coating: 'Acabado',
      sides: 'Lados',
      finish: 'Terminación',
      grommets: 'Ojales',
      material: 'Material',
      stakes: 'Agregar estacas en H',
      rush: 'Urgente',
      qty: 'Cantidad',
      art: 'Arte',
      arts: [
        ['print-ready', 'Archivo listo para imprimir'],
        ['simple', 'Diseño sencillo ($45)'],
        ['medium', 'Diseño mediano ($65)'],
        ['complex', 'Diseño complejo ($85/hora, cotización)'],
      ],
      reformat: 'Corregir mi archivo ($25)',
      file: 'Enlace a su archivo',
      fulfill: 'Entrega',
      ship: 'Envío en EE. UU.',
      pickup: 'Recoger en Goleta ($0)',
      speed: 'Velocidad de envío',
      name: 'Nombre',
      email: 'Correo',
      phone: 'Teléfono',
      specs: 'Especificaciones',
      notes: 'Notas',
      pay: 'Pagar ahora',
      quote: 'Pedir cotización',
      working: 'Consultando el precio…',
      unavailable: 'El precio no está disponible ahora. Escriba a orders@copyrightsb.com o llame a la tienda.',
      quoteLead: 'Le enviaremos un precio por correo. Este tamaño o diseño no se paga en línea.',
      sent: 'Solicitud enviada. Su referencia es ',
      paying: 'Abriendo el pago seguro…',
      payFail: 'No se pudo iniciar el pago. Inténtelo de nuevo o escriba a orders@copyrightsb.com.',
    },
  };

  const $ = (id) => document.getElementById(id);
  let catalog = null;
  let lang = sessionStorage.getItem('cr-lang') === 'es' ? 'es' : 'en';
  let requestSerial = 0;
  let timer = 0;
  let latest = null;
  let lastProduct = '';

  function t() {
    return STRINGS[lang];
  }

  function api(path) {
    const base = (window.COPYRIGHT_CONFIG && window.COPYRIGHT_CONFIG.API_BASE) || '';
    return base.replace(/\/$/, '') + path;
  }

  function money(amount) {
    return Number(amount).toLocaleString(lang === 'es' ? 'es-US' : 'en-US', {
      style: 'currency',
      currency: 'USD',
    });
  }

  function selectedProduct() {
    return catalog.products.find((item) => item.id === $('product').value) || catalog.products[0];
  }

  function fillSelect(select, items, getValue, getLabel, selected) {
    const current = selected == null ? select.value : selected;
    select.replaceChildren();
    items.forEach((item) => {
      const option = document.createElement('option');
      option.value = getValue(item);
      option.textContent = getLabel(item);
      select.appendChild(option);
    });
    if ([...select.options].some((option) => option.value === current)) select.value = current;
  }

  function optionLabel(item) {
    return lang === 'es' ? item.es : item.en;
  }

  function applyLanguage() {
    const copy = t();
    document.documentElement.lang = lang === 'es' ? 'es' : 'en';
    $('hero-title').textContent = copy.hero;
    $('form-title').textContent = copy.title;
    $('form-lede').textContent = copy.lede;
    $('label-product').textContent = copy.product;
    $('label-size').textContent = copy.size;
    $('label-custom').textContent = copy.custom;
    $('custom-width').placeholder = copy.width;
    $('custom-height').placeholder = copy.height;
    $('label-coating').textContent = copy.coating;
    $('label-card-sides').textContent = copy.sides;
    $('label-sign-sides').textContent = copy.sides;
    $('label-finish').textContent = copy.finish;
    $('label-ogrommets').textContent = copy.grommets;
    $('label-sgrommets').textContent = copy.grommets;
    $('label-cling').textContent = copy.material;
    $('label-stakes').textContent = copy.stakes;
    $('label-rush').textContent = copy.rush;
    $('label-qty').textContent = copy.qty;
    $('label-art').textContent = copy.art;
    $('label-reformat').textContent = copy.reformat;
    $('label-file').textContent = copy.file;
    $('label-fulfill').textContent = copy.fulfill;
    $('label-ship').textContent = copy.ship;
    $('label-pickup').textContent = copy.pickup;
    $('label-speed').textContent = copy.speed;
    $('label-name').textContent = copy.name;
    $('label-email').textContent = copy.email;
    $('label-phone').textContent = copy.phone;
    $('label-specs').textContent = copy.specs;
    $('label-notes').textContent = copy.notes;
    $('pay-btn').textContent = copy.pay;
    $('quote-btn').textContent = copy.quote;
    $('lang-en').setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    $('lang-es').setAttribute('aria-pressed', lang === 'es' ? 'true' : 'false');
    renderChoices();
  }

  function renderChoices() {
    const product = selectedProduct();
    const productChanged = lastProduct !== product.id;
    lastProduct = product.id;
    const sizes = product.sizes.slice();
    if (product.allowCustom) sizes.push({ id: 'custom', en: t().customOption, es: t().customOption });
    fillSelect($('size'), sizes, (item) => item.id, optionLabel, productChanged ? product.defaultSize : null);
    fillSelect($('qty'), product.qty, (item) => String(item), (item) => Number(item).toLocaleString(lang === 'es' ? 'es-US' : 'en-US'), productChanged ? String(product.defaultQty) : null);
    fillSelect($('coating'), catalog.options.coating, (item) => item.id, optionLabel);
    fillSelect($('card-sides'), catalog.options.cardSides, (item) => item.id, optionLabel);
    fillSelect($('sign-sides'), catalog.options.signSides, (item) => item.id, optionLabel);
    fillSelect($('outdoor-finish'), catalog.options.outdoorFinish, (item) => item.id, optionLabel);
    fillSelect($('outdoor-grommets'), catalog.options.outdoorGrommets, (item) => item.id, optionLabel);
    fillSelect($('sign-grommets'), catalog.options.signGrommets, (item) => item.id, optionLabel);
    fillSelect($('cling-type'), catalog.options.clingType, (item) => item.id, optionLabel);
    fillSelect($('ship-speed'), catalog.shipSpeeds, (item) => item.id, optionLabel, $('ship-speed').value || 'standard');
    if (productChanged) $('custom-unit').value = product.customUnit || 'in';

    const artwork = document.querySelector('input[name="artwork"]:checked')?.value || 'print-ready';
    const box = $('artwork-choices');
    box.replaceChildren();
    t().arts.forEach(([value, label]) => {
      const wrap = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'artwork';
      input.value = value;
      input.checked = value === artwork;
      wrap.append(input, document.createTextNode(' ' + label));
      box.appendChild(wrap);
    });

    document.querySelectorAll('[data-field]').forEach((node) => {
      node.hidden = !product.fields.includes(node.getAttribute('data-field'));
    });
    const custom = $('size').value === 'custom';
    $('custom-fields').hidden = !custom;
    const rushAllowed = product.id !== 'banners-outdoor-scrim' || $('size').value === '2x4' || custom;
    const rushField = document.querySelector('[data-field="rush"]');
    if (rushField && !rushField.hidden) rushField.hidden = !rushAllowed;
    const ship = document.querySelector('input[name="fulfillment"]:checked')?.value !== 'pickup';
    $('speed-field').hidden = !ship;
    const printReady = (document.querySelector('input[name="artwork"]:checked')?.value || 'print-ready') === 'print-ready';
    $('reformat-field').hidden = !printReady;
    syncQuoteMode();
  }

  function payload() {
    const artwork = document.querySelector('input[name="artwork"]:checked')?.value || 'print-ready';
    const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || 'ship';
    return {
      lang,
      productId: $('product').value,
      sizeId: $('size').value,
      qty: Number($('qty').value),
      customWidth: $('custom-width').value,
      customHeight: $('custom-height').value,
      customUnit: $('custom-unit').value,
      coating: $('coating').value,
      cardSides: $('card-sides').value,
      signSides: $('sign-sides').value,
      outdoorFinish: $('outdoor-finish').value,
      outdoorGrommets: $('outdoor-grommets').value,
      signGrommets: $('sign-grommets').value,
      clingType: $('cling-type').value,
      hStakes: $('h-stakes').checked,
      rush: $('rush').checked,
      artwork,
      reformat: $('reformat').checked,
      fulfillment,
      shipSpeed: $('ship-speed').value,
      fileLink: $('file-link').value.trim(),
      name: $('customer-name').value.trim(),
      email: $('customer-email').value.trim(),
      phone: $('customer-phone').value.trim(),
      specs: $('specs').value.trim(),
      notes: $('notes').value.trim(),
      company: $('company').value,
    };
  }

  function setStatus(message, isError) {
    const node = $('status-msg');
    node.textContent = message || '';
    node.classList.toggle('error', Boolean(isError));
  }

  function renderPrice(body) {
    latest = body;
    const lines = $('price-lines');
    lines.replaceChildren();
    const quote = body.quoteRequired;
    $('pay-btn').hidden = quote;
    $('quote-btn').hidden = !quote;
    $('quote-fields').hidden = !quote;
    $('tax-note').textContent = quote ? t().quoteLead : (body.taxNote || '');
    if (quote) {
      if (!$('specs').value.trim()) $('specs').value = specSummary();
      return;
    }
    body.lines.forEach((line) => lines.appendChild(priceRow(line.name, money(line.amount))));
    if (body.shipping) lines.appendChild(priceRow(body.shipping.name, money(body.shipping.amount)));
    lines.appendChild(priceRow(lang === 'es' ? 'Total' : 'Total', money(body.total), true));
  }

  function priceRow(name, amount, total) {
    const row = document.createElement('div');
    row.className = total ? 'price-total' : 'price-line';
    const left = document.createElement('span');
    left.textContent = name;
    const right = document.createElement('span');
    right.textContent = amount;
    row.append(left, right);
    return row;
  }

  function specSummary() {
    const product = selectedProduct();
    const size = $('size').selectedOptions[0]?.textContent || '';
    const qty = $('qty').selectedOptions[0]?.textContent || '';
    return [optionLabel(product), size, qty].filter(Boolean).join(' · ');
  }

  function syncQuoteMode() {
    const artwork = document.querySelector('input[name="artwork"]:checked')?.value;
    const custom = $('size').value === 'custom';
    if (custom || artwork === 'complex') {
      $('pay-btn').hidden = true;
      $('quote-btn').hidden = false;
      $('quote-fields').hidden = false;
      $('price-lines').replaceChildren();
      $('tax-note').textContent = t().quoteLead;
      if (!$('specs').value.trim()) $('specs').value = specSummary();
    } else {
      $('quote-fields').hidden = true;
      $('quote-btn').hidden = true;
      $('pay-btn').hidden = false;
    }
  }

  async function refreshPrice() {
    if ($('size').value === 'custom') {
      const width = Number($('custom-width').value);
      const height = Number($('custom-height').value);
      if (!(width > 0) || !(height > 0)) {
        setStatus('', false);
        $('price-lines').replaceChildren();
        $('pay-btn').hidden = true;
        $('quote-btn').hidden = false;
        $('quote-fields').hidden = false;
        $('tax-note').textContent = t().quoteLead;
        if (!$('specs').value.trim()) $('specs').value = specSummary();
        return;
      }
    }
    const serial = ++requestSerial;
    setStatus(t().working, false);
    $('pay-btn').disabled = true;
    try {
      const response = await fetch(api('/api/price'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload()),
      });
      const body = await response.json();
      if (serial !== requestSerial) return;
      if (!response.ok) {
        setStatus(body.error || t().unavailable, true);
        return;
      }
      setStatus('', false);
      renderPrice(body);
      $('pay-btn').disabled = false;
    } catch {
      if (serial !== requestSerial) return;
      setStatus(t().unavailable, true);
    }
  }

  function schedulePrice() {
    window.clearTimeout(timer);
    timer = window.setTimeout(refreshPrice, 250);
  }

  async function pay() {
    $('pay-btn').disabled = true;
    setStatus(t().paying, false);
    try {
      const response = await fetch(api('/api/checkout'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload()),
      });
      const body = await response.json();
      if (!response.ok || !body.url) {
        setStatus(body.error || t().payFail, true);
        $('pay-btn').disabled = false;
        return;
      }
      window.location.assign(body.url);
    } catch {
      setStatus(t().payFail, true);
      $('pay-btn').disabled = false;
    }
  }

  async function requestQuote() {
    $('quote-btn').disabled = true;
    setStatus(t().working, false);
    try {
      const response = await fetch(api('/api/quote-request'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload()),
      });
      const body = await response.json();
      if (!response.ok) {
        setStatus(body.error || t().payFail, true);
        $('quote-btn').disabled = false;
        return;
      }
      setStatus('', false);
      $('quote-result').textContent = t().sent + (body.quoteRef || '');
      $('quote-btn').disabled = false;
    } catch {
      setStatus(t().unavailable, true);
      $('quote-btn').disabled = false;
    }
  }

  function updateStoreStatus() {
    const statusText = $('store-status-text');
    const statusDot = $('store-status-dot');
    if (!statusText || !statusDot) return;
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      hour12: false,
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
    }).formatToParts(new Date());
    const day = parts.find((part) => part.type === 'weekday').value;
    const hour = Number(parts.find((part) => part.type === 'hour').value);
    const minute = Number(parts.find((part) => part.type === 'minute').value);
    const total = hour * 60 + minute;
    let open = false;
    if (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day)) open = total >= 540 && total < 1020;
    if (day === 'Sat') open = total >= 660 && total < 840;
    statusText.textContent = open ? 'OPEN' : 'CLOSED';
    statusText.style.color = open ? '#10B981' : '#EF4444';
    statusDot.style.background = open ? '#10B981' : '#EF4444';
  }

  async function init() {
    const response = await fetch('catalog-public.json');
    catalog = await response.json();
    fillSelect($('product'), catalog.products, (item) => item.id, optionLabel, 'business-cards');
    applyLanguage();
    $('order-form').addEventListener('change', () => {
      renderChoices();
      schedulePrice();
    });
    $('order-form').addEventListener('input', schedulePrice);
    $('lang-en').addEventListener('click', () => {
      lang = 'en';
      sessionStorage.setItem('cr-lang', lang);
      applyLanguage();
      schedulePrice();
    });
    $('lang-es').addEventListener('click', () => {
      lang = 'es';
      sessionStorage.setItem('cr-lang', lang);
      applyLanguage();
      schedulePrice();
    });
    $('pay-btn').addEventListener('click', pay);
    $('quote-btn').addEventListener('click', requestQuote);
    updateStoreStatus();
    window.setInterval(updateStoreStatus, 60000);
    schedulePrice();
  }

  init().catch(() => setStatus(STRINGS.en.unavailable, true));
})();

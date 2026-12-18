'use strict';

const byId = id => document.getElementById(id);
const brandName = brand => brandNames[brand] ?? brand;
const productName = item => item.id === 'owned' ? item.brand
  : [brandName(item.brand), item.series, item.index].filter(Boolean).join(' · ');
const formatNumber = new Intl.NumberFormat('zh-CN');
const formatPrice = amount => '¥' + formatNumber.format(amount);

function fill(select, options, placeholder, autoPick = true) {
  const previous = select.value;
  select.replaceChildren(new Option(placeholder, ''));
  for (const [value, label] of options) select.add(new Option(label, value));
  const values = options.map(([value]) => value);
  select.disabled = values.length === 0;
  select.value = values.includes(previous) ? previous : autoPick && values.length === 1 ? values[0] : '';
}

function uniqueOptions(items, key, label = value => value) {
  return [...new Set(items.map(item => item[key]))].map(value => [value, label(value)]);
}

function priceMarkup(item) {
  if (!item.price) return '<p class="price">暂无公开价</p>';
  return `<p class="price">${formatPrice(item.price.amount)}
    <span class="price-note">${item.price.condition} · ${item.price.unit} · <a href="${item.source}">价格出处</a></span></p>`;
}

function sourceMarkup(item) {
  return `<a href="${item.source}">${item.sourceLabel ?? '厂家产品页'}</a>`;
}

function showPreview(target, item) {
  target.hidden = !item;
  target.className = 'preview';
  target.innerHTML = item ? item.id === 'owned'
    ? '<p class="description">使用现有镜框，请门店确认能否加工所选镜片。</p>'
    : `<h3>${productName(item)}</h3><p class="description">${item.detail}</p>
      ${priceMarkup(item)}<p class="description">${sourceMarkup(item)}</p>` : '';
}

function setupPicker(kind, items, attributes, onSelect) {
  const brand = byId(kind + '-brand');
  const controls = attributes.map(([key, title]) => [byId(kind + '-' + key), key, title]);
  fill(brand, uniqueOptions(items, 'brand', brandName), '选品牌', false);

  function update() {
    let available = items.filter(item => item.brand === brand.value);
    for (const [select, key, title] of controls) {
      fill(select, uniqueOptions(available, key), '选' + title);
      available = available.filter(item => item[key] === select.value);
    }
    onSelect(available[0]);
  }

  for (const select of [brand, ...controls.map(([control]) => control)]) {
    select.addEventListener('change', update);
  }
  update();
}

function lensCandidates(current) {
  const exact = lenses.filter(item => item.id !== current.id && item.index === current.index);
  return exact.sort((a, b) =>
    Number(a.brand === current.brand) - Number(b.brand === current.brand));
}

function frameCandidates(current) {
  return frames.filter(item => item.id !== current.id && item.id !== 'owned')
    .sort((a, b) => Number(a.material !== current.material) - Number(b.material !== current.material)
      || Number(a.brand === current.brand) - Number(b.brand === current.brand));
}

function defaultPeers(current, candidates) {
  const brands = new Set([current.brand]);
  const diverse = [];
  for (const candidate of candidates) {
    if (brands.has(candidate.brand)) continue;
    brands.add(candidate.brand);
    diverse.push(candidate);
  }
  return [...diverse, ...candidates.filter(item => !diverse.includes(item))].slice(0, 2);
}

function compareDetails(kind, items, open) {
  const parameters = kind === 'lens'
    ? [['index', '标称折射率'], ...lensParameters]
    : [['material', '厂家标注材质'], ['detail', '材质使用部位']];
  const comparable = parameters.filter(([key]) => items.filter(item => item[key] != null).length >= 2);
  const rows = comparable.map(([key, label]) =>
    `<tr><th scope="row">${label}</th>${items.map(item => `<td>${item[key] ?? '暂不支持'}</td>`).join('')}</tr>`).join('');
  const table = rows ? `
    <div class="table-wrap" tabindex="0" role="region" aria-label="参数对比表">
      <table><caption>同一口径有两款可比时才显示参数。</caption>
      <thead><tr><th scope="col">参数</th>${items.map(item => `<th scope="col">${productName(item)}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody></table>
    </div>` : '<p>暂无可并排比较的参数。</p>';
  return `<details ${open ? 'open' : ''}>
    <summary>参数、标准和厂家资料</summary>
    ${table}
    <div class="evidence">
      <p><strong>厂家资料</strong></p>
      <ul>${items.map(item => `<li>${productName(item)} · ${sourceMarkup(item)}</li>`).join('')}</ul>
      <p><strong>适用标准</strong></p>
      <ul>${standards[kind].map(([label, url]) => `<li><a href="${url}">${label}</a></li>`).join('')}</ul>
    </div>
  </details>`;
}

function createComparison(kind) {
  const target = byId(kind + '-comparison');
  let selected;
  let peers;

  function render(focusPeer) {
    const current = selected;
    target.hidden = !current;
    byId('comparison').hidden = byId('lens-comparison').hidden && byId('frame-comparison').hidden;
    if (!current) {
      target.replaceChildren();
      return;
    }

    const candidates = kind === 'lens' ? lensCandidates(current) : frameCandidates(current);
    const detailsOpen = target.querySelector('details')?.open;
    const compared = [current, ...peers];
    const summary = compared.map((item, index) => {
      const choices = candidates.filter(candidate => candidate === item || !peers.includes(candidate));
      const peerSelect = `<label>对比款 ${index}<select data-peer="${index - 1}">
        ${choices.map(candidate => `<option value="${candidate.id}" ${candidate === item ? 'selected' : ''}>${productName(candidate)}</option>`).join('')}
      </select></label>`;
      return `<article class="summary-card${index === 0 ? ' current' : ''}">
        ${index === 0 ? '<span class="summary-label">当前选配</span>' : peerSelect}
        <h4>${productName(item)}</h4><p class="description">${item.detail}</p>${priceMarkup(item)}
      </article>`;
    }).join('');

    const title = kind === 'lens' ? '镜片 · 同为 ' + current.index : '镜框 · 看用料部位';
    target.innerHTML = `<h3>${title}</h3><div class="summaries">${summary}</div>${compareDetails(kind, compared, detailsOpen)}`;

    for (const control of target.querySelectorAll('[data-peer]')) {
      const slot = Number(control.dataset.peer);
      control.addEventListener('change', () => {
        peers[slot] = candidates.find(candidate => candidate.id === control.value);
        render(slot);
      });
      if (slot === focusPeer) control.focus();
    }
  }

  return item => {
    const next = item?.id === 'owned' ? undefined : item;
    if (selected === next) return;
    selected = next;
    if (selected) peers = defaultPeers(selected, kind === 'lens' ? lensCandidates(selected) : frameCandidates(selected));
    render();
  };
}

const updateFrameComparison = createComparison('frame');
const updateLensComparison = createComparison('lens');
setupPicker('frame', frames, [['material', '材质'], ['series', '系列']], item => {
  showPreview(byId('frame-preview'), item);
  updateFrameComparison(item);
});
setupPicker('lens', lenses, [['series', '系列'], ['index', '折射率']], item => {
  showPreview(byId('lens-preview'), item);
  updateLensComparison(item);
});

function renderPriceCase() {
  const basic = lenses.find(item => item.id === 'jins-clear-1.67');
  const sharp = lenses.find(item => item.id === 'jins-sharp-1.67');
  if (!basic?.price || !sharp?.price) return;

  const storeExample = 900;
  const difference = Math.abs(storeExample - sharp.price.amount);
  byId('price-example').innerHTML = `
    <p>${brandName(basic.brand)}中国官网列出两款 1.67 镜片。${basic.series}标 ${formatPrice(basic.price.amount)}，
      ${sharp.series}标 ${formatPrice(sharp.price.amount)}，均为配镜时的一副镜片标价。系列名称和镜片设计都要核对。
      <a href="${sharp.source}">查看官网价目表</a></p>
    <p>如果门店对同款${sharp.series}报 ${formatPrice(storeExample)}（假设），和官网标价相差 ${formatPrice(difference)}。
      先问是否按一副镜片计、是否包含镜框或加工，再看差额对应哪些项目。</p>
  `;
  byId('price-case').hidden = false;
}

renderPriceCase();
byId('open-method').addEventListener('click', () => byId('method').showModal());

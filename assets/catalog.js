const jinsLens = 'https://www.jins-cn.com/lineup/introduce/';
const jinsFrames = 'https://www.jins-cn.com/lineup/glasses-men/';
const zeissClearView = 'https://www.zeiss.com/content/dam/vis-b2b/usa/downloads/pdfs/clearview-lensspec.pdf';
const brandNames = {
  '蔡司': '蔡司（ZEISS）',
  '豪雅': '豪雅（HOYA）',
  JINS: '睛姿（JINS）',
  OWNDAYS: '恩戴适（OWNDAYS）',
};

const frames = [
  { id: 'jins-resin', brand: 'JINS', material: '轻量树脂', series: '360° 可调铰链', detail: '轻量树脂架，可调铰链', source: jinsFrames },
  { id: 'jins-pure', brand: 'JINS', material: '纯钛', series: '纯钛镜框（Titan Frame）', detail: '官网标示从镜框正面到镜腿都使用纯钛', source: 'https://www.jins-cn.com/titan/' },
  { id: 'jins-beta', brand: 'JINS', material: 'β 钛', series: '匠心钛框', detail: '官网标示采用 β 钛薄片', source: jinsFrames },
  { id: 'jins-mixed', brand: 'JINS', material: 'β 钛', series: '黄金比例', detail: 'β 钛与轻量化材质混合', source: jinsFrames },
  { id: 'owndays-air', brand: 'OWNDAYS', material: 'β 钛', series: 'AIR AF1036G-5S', detail: '泰国官网标示为 β 钛镜腿', source: 'https://www.owndays.com/th/en/products/AF1036G-5S' },
  { id: 'owned', brand: '镜框自备', material: '自备', series: '使用现有镜框' },
];
const clearViewSpecs = {
  '1.60': { page: 31, abbeD: '41', indexD: '1.595' },
  '1.67': { page: 11, abbeD: '31', indexD: '1.660', edge75: '3.1 mm' },
  '1.74': { page: 3, abbeD: '32', indexD: '1.734' },
};
const lenses = [
  ...Object.entries(clearViewSpecs).map(([index, spec]) => ({
    id: 'zeiss-clear-' + index, brand: '蔡司', series: '泽锐防蓝光版（ClearView BlueGuard）', index,
    design: 'ClearView 单焦', coating: 'DuraVision Platinum UV',
    abbeD: spec.abbeD, indexD: spec.indexD, edge75: spec.edge75,
    detail: '镜片材料会滤掉部分蓝光。这一款采用泽锐设计，厂家将它做得更平一些。',
    source: zeissClearView + '#page=' + spec.page, sourceLabel: '蔡司美国版型号规格',
  })),
  {
    id: 'zeiss-blue-167', brand: '蔡司', series: '防蓝光 Plus 非球面（BlueGuard）', index: '1.67',
    design: '非球面单焦', coating: 'DuraVision Platinum UV',
    abbeD: '32', indexD: '1.659', edge75: '3.1 mm',
    detail: '同样用滤蓝光材料，厂家手册将这款列为常规非球面设计。',
    source: 'https://www.zeiss.com/content/dam/z/vis-b2b/usa/downloads/pdfs/fsv2023.pdf#page=7',
    sourceLabel: '蔡司美国版型号规格',
  },
  {
    id: 'hoya-eynoa', brand: '豪雅', series: '非球面单焦（Eynoa HiVision ViewProtect）', index: '1.67',
    design: '非球面单焦', coating: 'HiVision ViewProtect', edge75: '2.9 mm',
    detail: '这款是预先做好的单焦镜片。厂家手册列出了不同度数下的镜片边缘厚度。',
    source: 'https://www.hoyavision.com/globalassets/hoya-base-curve-charts/bcc-fasv-1.67-hv-vp-f.pdf#page=1',
    sourceLabel: '豪雅型号规格表',
  },
  ...['1.60', '1.67'].map(index => ({
    id: 'hoya-id-' + index, brand: '豪雅', series: '个性化单焦（iD SingleVision）', index,
    design: '双面非球面单焦', detail: '厂家根据处方和镜框数据调整镜片两面的形状，这里收录的是美国版资料。',
    source: 'https://www.hoyavision.com/globalassets/__regional-assets/america/white-papers/id-singlevision-sales-aid-0216.pdf#page=2',
    sourceLabel: '豪雅美国版产品手册',
  })),
  ...['1.60', '1.67', '1.74'].map(index => ({
    id: 'jins-clear-' + index, brand: 'JINS', series: '单焦点透明', index,
    design: '非球面单焦', detail: index === '1.60'
      ? '日常透明镜片，1.60 是睛姿官网列出的整副眼镜标配。'
      : '日常透明镜片。和轻晰真视相比，官网只标了非球面，没注明是双面设计。',
    price: { amount: { '1.60': 0, '1.67': 300, '1.74': 500 }[index],
      condition: index === '1.60' ? '中国官网配镜标配' : '中国官网配镜标价', unit: '一副镜片（两片）' },
    source: jinsLens, sourceLabel: 'JINS 中国产品页',
  })),
  ...['1.60', '1.67', '1.74'].map(index => ({
    id: 'jins-sharp-' + index, brand: 'JINS', series: '轻晰真视', index,
    design: '双面非球面单焦', detail: '正反两面都调整了形状，厂家希望减少视线转向边缘时的变形。',
    price: { amount: { '1.60': 300, '1.67': 600, '1.74': 800 }[index],
      condition: '中国官网配镜标价', unit: '一副镜片（两片）' },
    source: jinsLens, sourceLabel: 'JINS 中国产品页',
  })),
];

const lensParameters = [
  ['design', '光学设计'],
  ['indexD', '手册折射率（d 线）'],
  ['abbeD', '阿贝数（d 线）'],
  ['edge75', '标称边缘厚度（−2.00 D 球镜，直径 75 mm，未割边）'],
  ['coating', '膜层名称'],
  ['transmittance', '可见光透射比（ISO 8980-3）'],
];
const standards = {
  lens: [
    ['中国 GB 45184-2024 · 元件安全', 'https://std.samr.gov.cn/gb/search/gbDetailed?id=Jo3WC5JoBN4%3D&mode=p'],
    ['中国 GB 45185-2024 · 成品眼镜安全', 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=94B92224005136794118C0BE8BC23F43'],
    ['中国 GB/T 10810.1-2025 · 单焦和多焦', 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=D72BBD348EE78CADAFD13D0D0937E18D'],
    ['中国 GB/T 45706-2025 · 折射率试验', 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=3F98983357E78FC3FB7A285AD0F0C63B'],
    ['ISO 8980-1 · 光学和尺寸', 'https://www.iso.org/standard/65163.html'],
    ['ISO 8980-3 · 透射比', 'https://www.iso.org/standard/75921.html'],
    ['ISO 7944 · 参考波长', 'https://www.iso.org/standard/85865.html'],
  ],
  frame: [
    ['中国 GB 45184-2024 · 元件安全', 'https://std.samr.gov.cn/gb/search/gbDetailed?id=Jo3WC5JoBN4%3D&mode=p'],
    ['中国 GB/T 14214-2019 · 镜架要求及测试', 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=7F91CE3C35D544F890F1448157F4E4F0'],
    ['ISO 12870:2024 · 镜架要求及测试', 'https://www.iso.org/standard/75916.html'],
  ],
};

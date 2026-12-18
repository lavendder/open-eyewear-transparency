# 眼镜价格百科

第一次配镜时，可以在这里辨认镜框和镜片，了解同类产品的系列差别，再核对品牌公开价、参数和来源。

## 打开页面

用浏览器直接打开 [index.html](index.html)。这个站点使用 HTML、CSS 和 JavaScript，选配与对比在浏览器里完成。

也可以在项目目录启动本地服务：

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

然后访问 `http://127.0.0.1:4173/`。部署到 GitHub Pages 或其他静态托管时，把项目目录作为站点根目录，入口为 `index.html`。

## 第一版功能

- 按品牌、材质和系列选镜框，支持自备镜框。按品牌、系列和折射率选镜片。
- 选到具体规格后，查看白话系列说明、品牌公开价及适用条件。缺少可核对价格的产品有对应厂家资料入口。
- 以所选产品为基准，最多并排看两款对照产品。镜片优先比较其他品牌的同折射率单焦镜片。
- 展开查看同口径参数、适用标准和型号资料。没有足够数据可比的参数行省略，个别型号缺值显示「暂不支持」。
- 页面下方的例子说明如何阅读官网标价与假设门店报价之间的差额。

自然语言需求解读和系列推荐留到后续版本。当前资料用于配镜前的信息比较。

## 项目目录

- [index.html](index.html)　站点入口
- [assets/catalog.js](assets/catalog.js)　产品目录、公开标价、参数与标准来源
- [assets/app.js](assets/app.js)　选配和对比逻辑
- [assets/styles.css](assets/styles.css)　页面与移动端样式
- [docs/product-design.md](docs/product-design.md)　页面流程、参数口径与验收项
- [GLOSSARY.md](GLOSSARY.md)　项目术语
- [docs/original-brief.md](docs/original-brief.md)　原始项目说明
- [prototype.html](prototype.html)　历史交互原型

## 更新资料

新增产品时，记录官网使用的品牌名、准确的系列和规格，以及可追溯的厂家资料。标价需注明市场、销售条件和计价单位。跨品牌比较实测数字时，核对单位、适用型号和检测条件。需要依赖临时促销、登录或未公开报价才能确定的金额暂不录入。

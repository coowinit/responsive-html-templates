# 工程案例分组图库 · Project Cases

适合展示建筑项目、庭院施工和材料应用的响应式 HTML 组件。列表按项目排列，点击卡片后只在这个项目的照片间切换。产品参数、示意图和项目描述保持不变，弹窗图片与文字均无跳转链接。

![桌面端案例列表](docs/grid.jpg)

## 本地预览

解压后直接用现代浏览器打开 [index.html](index.html)，无需构建、联网或配置 API。第一项和第三项各有三张照片，其他四项各有两张。打开第一项后按两次右方向键查看纹理特写，按 Esc 返回原卡片。

| 桌面端 | 手机端 |
| --- | --- |
| ![桌面左图右文](docs/desktop.jpg) | <img src="docs/mobile.jpg" alt="手机端上图下文" width="190"> |

## 迁移到现有网站

1. 复制 `css/`、`js/` 和 `images/`。以下路径假定它们与页面同级。若放到其他目录，请同步更新样式、脚本、封面、附图和产品图路径。
2. 在页面头部按顺序加载下面四个文件，每页一次。两个脚本都保留 `defer`。
3. 从 [index.html](index.html) 复制整个 `<project-cases>…</project-cases>` 到目标位置。沿用目标页的标题、描述、H1 和外层布局。演示页的 `pc-demo` 只控制示例背景和留白。

```html
<link rel="stylesheet" href="./css/swiper-bundle.min.css">
<link rel="stylesheet" href="./css/cases.css">
<script defer src="./js/swiper-bundle.min.js"></script>
<script defer src="./js/cases.js"></script>
```

同一页可放多个组件。与 WOODEK Gallery 共用时，如果两者使用相同版本的定制 Swiper JS，只需加载一份该脚本。两套组件各自带前缀的 Swiper CSS 和业务文件仍需保留。

## 维护案例

在 `.pc-grid` 内复制一个完整的 `article.pc-item`。每个项目保留 `details` 和 `summary`，禁用脚本时可直接展开原文。业务脚本无需另存案例数组。

| 位置 | 填写内容 |
| --- | --- |
| `.pc-card img` | 封面兼作弹窗首图。提供实际宽高和有意义的 alt |
| `.pc-card span` | 列表标题 |
| `.pc-extra` | 按展示顺序放置其余 img。只有封面时可以删除此容器 |
| `.pc-info h3` | 产品名称 |
| `.pc-info dl` | 每组 div 对应一个参数，dt 为名称，dd 为值。可按需增删 |
| `.pc-info img` | 独立产品图，不参与轮播，可删除 |
| `.pc-info p` | 项目名称和描述，可使用多个段落。静态页面改名时请同步更新卡片和正文 |

例如，以下两张附图加上原有封面，共三张。弹窗按解析后的完整 src 地址去重，忽略空地址。带不同查询参数的图片视为不同地址。

```html
<div class="pc-extra">
  <img src="./images/honey-oak-composite-decking-detail.webp" width="1536" height="1024" loading="lazy" alt="躺椅旁的木塑地板铺装细节">
  <img src="./images/honey-oak-composite-decking-grain.webp" width="1536" height="1024" loading="lazy" alt="树影下的木纹和流苏织物">
</div>
```

## 响应式布局与样式

布局由 [css/cases.css](css/cases.css) 控制。网格依据**组件容器宽度**分栏，弹窗依据**浏览器视口宽度**切换。侧栏里的图库可能只有一列，打开后仍可使用整个屏幕。

| 条件 | 默认效果 |
| --- | --- |
| 容器大于 900px | 3 列，列距 24px，行距 30px |
| 容器大于 560px 且不超过 900px | 2 列，间距 20px |
| 容器不超过 560px | 1 列，间距 16px，标题区最小高度 66px |
| 视口大于 800px | 弹窗左图右文，右侧长文独立滚动 |
| 视口不超过 800px | 图文上下排列、共同滚动，关闭按钮保持可见 |

在站点样式表中仅覆盖需要修改的值。例如，手机端排两列、降低卡片间距、完整显示弹窗图片：

```css
project-cases {
  --pc-mobile: 2;
  --pc-mobile-gap: 12px;
  --pc-title: 15px;
  --pc-fit: contain;
}
```

| CSS 变量 | 默认值或作用 |
| --- | --- |
| `--pc-width`、`--pc-modal-width` | 列表与弹窗最大宽度分别为 1116px、1140px |
| `--pc-columns`、`--pc-tablet`、`--pc-mobile` | 3、2、1，使用正整数 |
| `--pc-gap`、`--pc-row-gap` | 桌面列距、行距 |
| `--pc-tablet-gap`、`--pc-mobile-gap` | 平板、手机间距 |
| `--pc-caption` | 标题区最小高度，桌面与平板 84px、手机 66px。设定后覆盖全部尺寸 |
| `--pc-ratio` | 封面及弹窗图片区的宽高比，默认 356 / 245。短屏弹窗受视口高度限制 |
| `--pc-media`、`--pc-padding`、`--pc-panel-gap` | 桌面图片栏宽度 57.45%、面板内边距 20px、图文间距 24px |
| `--pc-fit` | 弹窗默认 cover 居中裁切，contain 完整显示且可能留边 |
| `--pc-title`、`--pc-body`、`--pc-line` | 标题 16px、正文 15px、正文行高 1.87 |
| `--pc-sample`、`--pc-accent`、`--pc-font` | 产品图宽 180px、主题色 #702087、字体栈 |

## WordPress 主题模板接入

本包是静态前端组件。可在子主题或已有模板中注册上述资源，按依赖顺序加载。在循环外输出一次组件外壳和网格，在循环内每条已发布记录输出一个 article。

- 文章标题同时填入卡片标题和项目名称。特色图片输出为封面，图库附件按后台顺序循环输出到 `.pc-extra`，请先排除封面和重复附件，保证无脚本时也无重复图片。
- 产品名称、型号、颜色、尺寸及产品图来自站点已有字段，空字段可省略。正文输出普通段落。模板负责生成结构和类名，编辑人员只填内容。
- 纯文本、属性、图片地址分别使用 `esc_html()`、`esc_attr()`、`esc_url()`。富文本在服务器端按允许的标签与属性过滤，排除链接和事件属性，媒体地址限制为可信来源。前端移除链接只用于展示。
- 媒体库可直接输出真实图片地址。嵌套页面请避免依赖演示文件的相对路径。若需要分页，由主题查询与分页模板处理。

## 搜索、交互与排查

- 原始 HTML 包含案例标题、参数、描述及图片。无需点击就能在页面源码中找到这些字段。项目没有独立网址，搜索入口是列表页；如需每案独立收录，须另外建设详情页。请检查实际站点的抓取和索引结果。
- 仅多图案例在弹窗打开时创建 Swiper，关闭后销毁。支持滑动、方向键、圆点、Esc 和遮罩关闭，关闭后恢复卡片焦点。遵从减少动态效果偏好，无自动播放、二次放大或统计代码。
- 只能原地展开时，检查浏览器是否支持原生 dialog 和自定义元素，确认定制脚本已先提供 `window.WoodekSwiper`。只有一张有效图片时正常隐藏箭头与圆点。
- 遇到样式冲突时检查主题的 details、summary、button、img 和 dialog 全局规则。组件采用普通 DOM。站点若为图片自动添加灯箱，请排除该组件。
- 上线前核对窄屏长文、重复打开、单图、多图、键盘及同页多实例。建议使用支持容器查询与原生 dialog 的现代浏览器。

## 依赖与示例素材

[业务脚本](js/cases.js) 使用中文注释。附带 Swiper 14.5.0，保留了独立全局名和 CSS 作用域适配，升级时请保留这两项。依赖许可见 [LICENSE-Swiper.txt](LICENSE-Swiper.txt)。

6 个案例、14 张 AI 场景 WebP 和 6 张 SVG 产品截面均为演示素材。名称、规格和截面仅作排版示意，发布前请替换为核实过的资料。自有代码与素材未指定独立开源许可。

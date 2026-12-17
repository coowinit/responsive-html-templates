# WOODEK Gallery 分组轮播图库

[English](README.md) · [演示源码](index.html) · [WordPress 模板接入](docs/wordpress.md)

适合品牌案例、产品细节和项目作品集的响应式 HTML 组件。访客在外层浏览封面，点击后只切换当前帖子的照片，当前帖的正文、标签和产品入口保持不变。

![桌面端的产品案例封面轮播](docs/gallery.jpg)

**快速体验**　解压后用现代浏览器打开 `index.html`。点击 **A warm welcome in fluted teak**，连点两次右箭头查看墙板纹理特写。按 Esc 返回原来的卡片位置。整个示例可以离线运行，无需安装依赖或申请 API 密钥。

![弹窗内三张图共用一份帖子文案](docs/post.jpg)

## 适用场景与边界

| 你的需求 | 组件如何支持 |
| --- | --- |
| 同一项目有全景、近景、细节图 | 主图兼作首张，附图独立排序。示例共 6 帖、14 张图，4 帖各 2 张、2 帖各 3 张 |
| 后台发布后直接输出图文 | HTML 是内容来源，可用 PHP 或其他模板循环生成。禁用 JS 后显示静态网格、正文和附图链接 |
| 一页展示多个产品系列 | 同页加载一次资源，各个图库单独设置显示数量和自动播放 |
| 正文长短不一 | 宽屏固定左图和账号，右侧正文独立滚动。视口宽度 ≤760px 时改为上下布局，图文一起滚动 |

这是前端组件，包含本地 Swiper 14.5.0 和示例素材。后台字段、短代码、Instagram 同步、图片处理和账号服务需要另行接入。

## 迁移到现有页面

1. 将 `css/`、`js/`、`images/` 三个目录一起复制到目标站点。在页面头部按以下顺序加载资源。
2. 从 [index.html](index.html) 复制整个 `<woodek-gallery>…</woodek-gallery>`，保留内部容器、分页区和隐藏的关注链接。宿主页面已有主标题时，将图库标题改为适当的标题层级，保留 `gallery-title` 类。沿用宿主页面的元数据。
3. 下方示例假定三个目录与页面同级。若部署在 `/assets/gallery/`，把 HTML 中所有 `./css/`、`./js/` 和 `./images/` 改为带此前缀的路径。默认 Logo 相对于脚本定位。

```html
<link rel="stylesheet" href="./css/swiper-bundle.min.css">
<link rel="stylesheet" href="./css/gallery.css">
<script defer src="./js/swiper-bundle.min.js"></script>
<script defer src="./js/gallery.js"></script>
```

## 新增或修改一帖

在 `.scene-list` 下复制一段完整的 `article.scene`，或参考[三图卡片源码](README.md#add-or-reorder-photos)。

| 元素 | 维护方式 |
| --- | --- |
| `button.card` | 保留 `type="button" disabled`，脚本接管后自动启用 |
| `.card img` | 每条记录只填写一次主图地址，提供真实宽高和 alt。缺少 src 的记录会跳过，地址失效需自行修正 |
| `.caption` | 列表标题。弹窗正文由另一字段提供 |
| `figcaption.notes` | 支持普通段落、标题、列表、插图、链接和行内强调 |
| `a.extra` | 每张附图一条链接，按出现顺序排列。链接文字作为图片说明。相同完整 URL 会去重 |
| `a.product` | 可选，放在 figcaption 内，链接指向真实产品页，链接文字作为按钮文案 |
| 话题 | 编辑器末尾输入普通段落，如 `<p>#Decking #Garden</p>` |

编辑人员直接在后台排版，无需填写 class。第 6 条帖子演示了图文混排。正文插图留在文字中，附图由模板单独输出。旧版 `data-tags` 仍会追加到正文末尾，迁移到普通段落时请移除旧属性，避免重复。弹窗副本会去除正文内的 id 和行内样式，后台仍需过滤 HTML 和校验媒体地址。组件不包含用户行为统计或转化追踪代码。

例如在已有封面的 `figcaption.notes` 中加入下面两行，弹窗即有三张图。

```html
<a class="extra" href="./images/honey-oak-composite-decking-detail.webp">Deck beside the chaise</a>
<a class="extra" href="./images/honey-oak-composite-decking-grain.webp">Close-up of the grain</a>
```

只保留主图时自动隐藏弹窗切图控件。附图会在打开该帖时一起请求。建议控制图片文件大小，构图主体尽量居中，卡片和弹窗的裁切比例不同。

## 配置与扩展

[gallery.js](js/gallery.js) 顶部的 `defaults` 保存全局设置。每个组件可用以下属性覆盖部分默认值，布尔值请写成小写的 `true` 或 `false`。

| 属性 | 默认值 | 作用 |
| --- | --- | --- |
| `data-desktop`、`data-tablet`、`data-mobile` | 4、3、2 | 容器宽度 ≥992、768–991、低于 768px 的列数 |
| `data-start` | 1 | 桌面起始索引，从 0 开始。希望第一项排在最前时设为 0。窄屏从第一项开始 |
| `data-loop`、`data-autoplay` | true、false | 只控制外层。一屏能放下全部帖子时自动停用。内层始终在本帖首尾跳转 |
| `data-navigation`、`data-pagination` | true、true | 两层箭头和圆点 |
| `data-is-above-fold` | true | 非首屏改为 false，同时把 HTML 中的图片设为延迟加载并移除高优先级 |

- **品牌**　由模板输出下面的属性，或在站点统一配置。
- **交互**　修改 `defaults.options` 的速度、间隔、鼠标拖动和悬停效果。弹窗不支持图片放大。系统偏好减少动态效果时关闭自动播放与过渡。
- **样式**　在站点样式表中设置 `woodek-gallery` 的 CSS 变量。可用变量见 [gallery.css](css/gallery.css) 和[图片比例与文字](#图片比例与文字)。
- **搜索展示**　`enableSchema` 默认为 false。在 HTTP(S) 下启用会生成以封面为主的 ItemList 和 ImageObject。先确认主题或 SEO 插件没有输出同类数据。实际收录和加载表现需上线验证。

## 跨站复用

### 品牌与账号

**单个图库**可以直接替换 `index.html` 中的开始标签。下例使用文字标识，无需准备新图片。上线前请替换示例账号和主页地址。

```html
<woodek-gallery
  data-brand="Oak Studio"
  data-logo=""
  data-account="@oak_studio"
  data-profile="https://example.org/"
  data-follow="Follow Oak Studio">
```

**多个图库共用品牌**时，在 `gallery.js` 执行前设置一次站点配置。使用站点默认值的图库保留原来的 `<woodek-gallery>` 即可。

```html
<script>
  window.WoodekGalleryDefaults = {
    brand: 'Oak Studio',
    logo: '',
    account: '@oak_studio',
    profile: 'https://example.org/',
    follow: 'Follow Oak Studio'
  };
</script>
```

组件挂载时按 **实例属性 → 站点配置 → 内置默认值** 的优先级读取。站点对象只接收以下五个字符串字段。列数、自动播放等轮播参数仍写在组件开始标签上。

| 实例属性 | 站点字段 | 用法与注意事项 |
| --- | --- | --- |
| `data-brand` | `brand` | 用作文字标识或 Logo 的替代文本。改为不同的非空品牌名时，会清空继承的图标、账号和主页，请在同一级补齐 |
| `data-logo` | `logo` | 留空显示文字品牌。自定义相对路径从页面解析，只有内置默认图标从脚本解析 |
| `data-account` | `account` | 显示账号，包含 @ 符号。单独修改账号仍会沿用原主页，请同时核对链接 |
| `data-profile` | `profile` | 填写完整的 HTTP(S) 地址。留空时账号不可点击，关注按钮隐藏 |
| `data-follow` | `follow` | 留空只隐藏关注按钮，账号仍可跳转到已配置的主页 |

### 图片比例与文字

以下为组件默认尺寸。在主题样式表中只覆盖需要调整的变量即可。

```css
woodek-gallery {
  --ig-dialog-width: 1140px;
  --ig-media-share: .5833;
  --ig-dialog-media-ratio: 1.6;
  --ig-photo-ratio-desktop: 1.28;
  --ig-photo-ratio-mobile: 1.09;
}
```

- **封面**按图库容器宽度切换。容器宽度 ≤767px 时使用移动端比例，平板和桌面共用桌面端比例。箭头按图片实际高度居中。
- **弹窗**按视口宽度切换。宽于 760px 时，面板高度为实际宽度 × 左栏占比 ÷ 图片宽高比，最高为视口高度的 94%。≤760px 时图片在上、正文在下，左栏占比不再生效。
- **调整示例**　面板实际宽度为 1000px，左栏占比设为 `.6`，图片宽高比设为 `2`，高度充足时图片区即为 600 × 300px。比例填数字，无需同步修改 JS。
- **字号与行高**　卡片标题默认 15/22px，窄容器为 14/20px。正文默认 16/26px，视口宽度 ≤960px 时为 15/24px。可通过 [gallery.css](css/gallery.css) 中的字号和行高变量调整。

## 技术实现与排查

自定义元素接入页面时读取现有 HTML。外层使用一个 Swiper，点击卡片后为当前帖新建一个 Swiper，关闭原生 dialog 时销毁内层实例。ResizeObserver 跟踪容器尺寸。若后台通过异步请求刷新列表，建议用完整的新组件替换旧组件，单独改变子节点不会自动刷新。

| 现象 | 优先检查 |
| --- | --- |
| 只能看到静态网格 | 检查两个脚本的加载顺序、控制台报错和 `window.WoodekSwiper` |
| 弹窗没有圆点 | 确认附图位于当前 article 内、地址与封面不同、分页开启 |
| 迁移后图片或 Logo 丢失 | 主图、附图及自定义 Logo 相对页面解析，只有内置默认 Logo 相对脚本解析 |
| 关注按钮不显示 | 确认主页为完整 HTTP(S) 地址、按钮文案非空，切换品牌时已重新设置主页 |
| 主题样式冲突 | 组件使用普通 DOM，检查主题对 button、figure、.card、.media 的样式 |

已用 Chromium 在 1457px 和 393px 下逐一检查六帖的顺序、切图、正文保持及关闭后的位置。真实 WordPress 主题、移动设备和目标站点的缓存环境仍需独立验收。

## 依赖、素材与许可

[Swiper](https://swiperjs.com/) 使用 [MIT 许可](LICENSE-Swiper.txt)。包内 JS 使用独立全局名，CSS 加有组件前缀。升级时请保留这两处适配，避免直接用原版 CDN 文件覆盖。

WOODEK 字标和账号均为示例，14 张 WebP 为 AI 场景示意。请用自己的品牌和已获授权的素材展示真实项目。原组件代码和示例素材尚未指定独立许可。Swiper 的许可仅覆盖 Swiper，其他复用条件请联系仓库所有者。

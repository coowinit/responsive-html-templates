# WEM Mega Menu · 页头折叠式

独立的响应式导航模板，使用原生 HTML、CSS 和 JavaScript。页头包含迷你导航、普通下拉和产品超级菜单。桌面与手机共用一份菜单 HTML，复制菜单项时无需手写 ID。

## 版本选择

**新项目和后续 WordPress 插件优先用 html45**。

`html45` 的手机菜单在页头下方展开，子菜单在原位折叠。桌面和手机共用一份菜单 HTML，便于后续由 WordPress 输出菜单结构。需要手机端右侧滑出和逐级返回时，可选抽屉版。[查看 html44 · 右侧抽屉式](../html44/README.md)

## 本地预览

解压后打开 `index.html`。桌面端悬停在一级菜单上即可展开，手机端点击 Logo 旁的菜单图标后再选择栏目。键盘可用 Enter 或空格展开，Esc 关闭当前层。

| 文件 | 用途 |
| --- | --- |
| `index.html` | 导航内容、内嵌样式与交互 |
| `assets/` | Logo、分类图标和手机菜单按钮图标 |

## 常用设置

在 `index.html` 内搜索对应的 CSS 变量。

| 设置 | 默认值 | 修改位置 |
| --- | --- | --- |
| 页头品牌色 | `#651e7c` | `body > header` 的 `--brand-color`。影响主菜单高亮、顶部按钮悬停、产品入口及搜索按钮与焦点 |
| 页头最大宽度 | `1400px` | `body > header` 的 `--nav-width`，主导航和迷你导航共用 |
| 桌面导航上下留白 | 各 `10px` | 桌面媒体查询内的 `--nav-block-padding`，普通下拉会随导航底边对齐 |
| Logo 宽度 | 桌面 `180px`，手机 `132px` | `--logo-width`，手机值在 `width < 56rem` 的媒体查询中 |
| 桌面断点 | `56rem` | 若要改，需同步更新 CSS 的两条宽度媒体查询和 JavaScript 的 `matchMedia` |

替换 Logo 时更新 `assets/logo.svg`。如果换图后品牌名或宽高比发生变化，同时更新对应 `img` 的 `alt`、`width`、`height`。SVG 图标内部的颜色独立于 CSS 品牌色，换品牌时可一起替换素材。

## 修改菜单

在 `<nav class="wem-nav">` 的直属 `<ul>` 中编辑主菜单。

- **直达链接**，使用 `<li><a href="#">菜单名称</a></li>`。
- **普通下拉**，复制 Resources 的整个 `<li>`，保留 `<details>`、`<summary>` 和直属 `<ul>`。要加二级子菜单，可复制 Why COOWIN 中 Manufacture & Development 所在的 `<li>`，放到下拉列表内。
- **产品超级菜单**，在 Products 的 `<details data-mega>` 中复制一个 `<section>`，修改标题、分类图标和链接。Timber Tube 与 Other Product 这类无子项的分类，直接在 `ul.product-links` 里增删链接即可。

## 语言与搜索

- **语言**在 `.mini-language` 的列表内维护。上线前将演示用的 `#` 换成各语言站点地址，再同步修改按钮文案、`aria-label` 和当前语言的 `aria-current`。链接上的 `lang` 和 `hreflang` 对应目标语言。
- **搜索**以 GET 提交 `s` 参数。演示表单提交到 `index.html`，可观察地址栏中的 `?s=关键词`。接入 WordPress 时，将表单 `action` 指向站点首页，由站点返回搜索结果。
- 接入实际站点时，将 Logo 和主导航中的 `#` 换成正式链接。多语言标题较长时，在桌面断点附近用实际译文复查导航是否仍能排成一行。

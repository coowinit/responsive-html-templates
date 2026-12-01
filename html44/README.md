# WEM Mega Menu · 右侧抽屉式

`v1.0.2` · 基于原生 HTML、CSS 和 JavaScript 的响应式网站导航。支持产品超级菜单、普通下拉和直达链接。示例使用 MYLOGO 和 WINSON 菜单内容，包含语言切换与搜索入口。

## 版本选择

**新项目和后续 WordPress 插件优先用 html45**。

`html44` 适合需要手机端右侧滑出、点按进入子菜单并逐级返回的项目。新项目可从页头折叠版开始，桌面和手机共用一份菜单 HTML，复制菜单项无需手写 ID。[查看 html45 · 页头折叠式](../html45/README.md)

## 本地预览

解压后打开 `index.html`，也可以用 VS Code Live Server 预览。宽度达到 960 px 时使用桌面导航，低于 960 px 时使用手机抽屉。桌面端一级菜单悬停即展开，面板紧贴页头底边，普通下拉的二级分组短暂停留后原位展开。手机端点按操作。键盘可用 Enter 或空格展开，按 Esc 逐层关闭。

| 文件 | 用途 |
| --- | --- |
| `index.html` | 菜单文字、链接、层级和面板结构 |
| `assets/wem-nav.css` | 样式、主题参数、响应式布局和抽屉动画 |
| `assets/wem-nav.js` | 悬停、点按、键盘、焦点和子菜单切换 |
| `assets/mylogo.svg`、`assets/icons/` | 示例 Logo 与可选的产品分类图标 |

## 先看菜单类型

在 `index.html` 中找到 `<ul id="primary-links">`。下面三种结构都直接放在这个列表里。

| 菜单类型 | 页面示例 | HTML 入口 |
| --- | --- | --- |
| 产品超级菜单 | Products | `<li class="item" data-wem-mode="mega">` |
| 普通下拉 | Why WINSON、Resources | `<li class="item" data-wem-mode="dropdown">` |
| 直达链接 | Contact Us | `<li class="item"><a class="direct" href="/contact/">Contact Us</a></li>` |

凡是可展开的按钮，都用 `aria-controls` 指向受控面板或列表的 `id`。复制菜单时给新面板一个**页面内唯一的 ID**，再把按钮的 `aria-controls` 改成相同值。保留示例里的 `data-wem-trigger`、`data-wem-group` 和 `data-wem-back`，日常增改菜单可以直接编辑 HTML。

## 修改 Products 超级菜单

打开 `#products-panel`，在内部的 `.grid` 中编辑分类。

- **改现有分类**时，同步修改 `.group-title` 里的桌面标题与 `data-wem-group` 按钮里的手机标题。具体产品在下方的 `ul.links` 中增删或改序。
- **新增有子分类的分类**时，在 `.grid` 内加入下面的 `section.group`。示例路径需替换为你的实际地址。图标是可选项，放进 `.group-title` 即可，保留空的 `alt`。

```html
<section class="group">
  <h2 class="group-title">Railing</h2>
  <button type="button" aria-expanded="false"
          aria-controls="railing-links" data-wem-group>
    Railing <span class="arrow" aria-hidden="true"></span>
  </button>
  <ul class="links" id="railing-links">
    <li><a href="/products/composite-railing/">Composite Railing</a></li>
    <li class="overview-item">
      <a class="overview" href="/products/railing/">View all railing</a>
    </li>
  </ul>
</section>
```

- **新增没有子分类的分类**时，在现有直达链接列的 `div.group` 里多加一行链接。Timber Tube 和 Other Product 就采用这种结构。

```html
<a class="direct product-link" href="/products/timber-tube/">Timber Tube</a>
```

## 新增普通下拉菜单

下面是可直接放进 `#primary-links` 的完整示例。桌面使用折叠按钮开启面板，手机进入子面板后用 `data-wem-back` 返回。修改一级栏目名称时，一起更新按钮、`.fallback` 和面板标题。脚本停用时，`.fallback` 会显示菜单名称。

```html
<li class="item" data-wem-mode="dropdown">
  <button type="button" aria-expanded="false"
          aria-controls="support-panel" data-wem-trigger>
    Support <span class="arrow" aria-hidden="true"></span>
  </button>
  <span class="fallback">Support</span>
  <div class="panel" id="support-panel">
    <div class="panel-head">
      <h2>Support</h2>
      <button type="button" data-wem-back>
        <span class="back-icon" aria-hidden="true">←</span>
        <span class="sr-only">Back to main menu</span>
      </button>
    </div>
    <ul class="links">
      <li><a href="/faq/">FAQs</a></li>
      <li><a href="/contact/">Contact Us</a></li>
    </ul>
  </div>
</li>
```

### 给普通下拉添加二级子菜单

把下面的整个 `li` 加到上例面板的 `ul.links` 里，与 FAQs 和 Contact Us 并列。同一面板可以放多组，每组使用自己的 ID。当前演示中的 **Manufacture & Development** 和 **WINSON Service** 就采用这套结构。

```html
<li>
  <button type="button" aria-expanded="false"
          aria-controls="guides-links" data-wem-group>
    Installation Guides <span class="arrow" aria-hidden="true"></span>
  </button>
  <span class="fallback">Installation Guides</span>
  <ul class="links sub-links" id="guides-links">
    <li><a href="/guides/decking/">Decking Guide</a></li>
    <li><a href="/guides/cladding/">Cladding Guide</a></li>
  </ul>
</li>
```

## 调整样式与接入站点

常用参数集中在 `assets/wem-nav.css` 顶部的 `#wem-nav`。文件末尾的 `body.nav-demo` 样式仅供预览。

| 变量 | 调整位置 |
| --- | --- |
| `--wem-nav-width` | 页头、顶部工具栏和 Products 面板的最大宽度 |
| `--logo-width-desktop`、`--logo-width-mobile` | 桌面和手机的 Logo 宽度，高度按原比例计算 |
| `--brand-color`、`--topbar-background` | 交互强调色与顶栏底色 |
| `--wem-nav-panel-radius` | 桌面下拉面板底部圆角 |
| `--wem-nav-dropdown-width`、`--wem-nav-mega-padding` | 带二级子菜单的下拉宽度与 Products 面板内边距 |

1. 接入时复制 `index.html` 的导航结构和 `assets/`，在 `<head>` 中加载 `assets/wem-nav.css` 和带 `defer` 的 `assets/wem-nav.js`。手机端由 CSS 默认关闭导航。脚本禁用或加载失败时，`Browse menu` 链接可打开同一套静态目录。复制时保留 `#primary-navigation` 和与之对应的链接。接入现有页面时，可用站点自己的内容区替换演示页底部的 `main`。
2. 将 `href="#"`、`#demo-content` 和 `example.com` 示例链接换成实际产品、页面或语言站点地址。语言列表当前包含英文、法语、西班牙语、葡萄牙语和阿拉伯语。切换站点时同步更新入口文案与所选项的 `aria-current`。
3. 搜索从页头下沿展开。桌面输入区最大宽度由 `assets/wem-nav.css` 中的 `--search-width` 控制，手机端使用输入框内的放大镜提交。展开时自动聚焦，点击关闭按钮、遮罩或按 Esc 可返回搜索入口。搜索示例通过 GET 提交 `s` 参数，静态演示可以检查提交路径。接入 WordPress 时把表单的 `action` 改为站点首页，其他后端可按接口修改地址和参数名。
4. 如需修改 960 px 桌面断点，同步更新 `wem-nav.css` 的媒体查询和 `wem-nav.js` 的 `matchMedia`。

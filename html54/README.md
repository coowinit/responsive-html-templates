# 响应式产品系列卡片 · 图片轮播与颜色联动

直接打开 `index.html`，无需安装依赖或网络连接。

- 最大内容宽度 1320px，三列 / 两列 / 单列，间距 24px。
- 独立 section 类 `.wpc-product-ranges`，所有组件 CSS 均限定在该作用域内；内部使用简单语义类名。
- CSS Grid + Flexbox + CSS Scroll Snap + 原生 JavaScript。每张卡片独立维护当前索引，支持颜色按钮、箭头、触屏滑动、键盘操作。
- 图片统一 16:9，16 张本地 SVG 示意占位图。替换为实际产品图片时保持 data-color 对应。
- 修改 section CSS 变量即可调整品牌色；B2B 场景可删除 `.price` 并修改按钮文案与链接。
- 示例价格、质保和链接仅用于布局演示，不是正式商业承诺。

## 文件结构

`index.html` 为静态语义化 HTML，`assets/css/style.css` 为样式，`assets/js/main.js` 为交互，`assets/images/` 为占位素材。

## 移植说明

复制 section 及资源引用即可。若同页放置多个 section，请确保标题 ID 与 aria-labelledby 唯一。每个卡片的 `.slide` 与 `.swatch` 必须数量相同、data-color 唯一且一一匹配。组件不依赖 Bootstrap，也不覆盖其全局样式；站点自定义高优先级规则仍需集成测试。

本版正式保留原生滚动轮播架构，以便离线使用和轻量移植。

## v1.1 精修

- 保留 1320px 宽度及原生 Scroll Snap；不引入 Swiper 或 Bootstrap。
- `data-color` 建立 slide 与 swatch 的一对一关联，允许独立调整按钮顺序；键值必须唯一且匹配。
- 单次注册 scrollend 监听，静止防抖回退；处理快速点击、手动滚动和宽度变化。
- 颜色名称提示、键盘操作、状态播报、价格语义、SVG 箭头与促销图标；移动端 44px 触控目标。
- 无 JS 或配置无效时隐藏操作控件，保留原生横向滚动。
- RTL 页面文字遵循宿主方向，图库及色卡维持物理 LTR；运行时切换文档方向可能重置当前颜色，之后仍可正常选择。未实测 GTranslate。
- 保留示意 SVG 和演示价格，正式上线须换为真实图片、价格、质保与链接。

### 配置与复用

CSS 变量集中在 style.css 顶部，可配置 `--max-width`、`--grid-gap`、`--image-ratio`、`--image-fit`、`--card-radius`、`--button-radius`、`--brand`、`--sale` 等。同页多组 section 时所有标题和图库 ID 必须唯一，更新对应 ARIA 引用。静态页面加载时初始化；动态插入卡片不在本版范围。

### 验证范围

Chromium / Playwright 使用内联等价页面验证（环境限制直接导航）：1920、1440、1280、1024、1023、768、767、375、320px 列数、最大宽度及横向溢出；颜色、箭头、Home 键、快速连续切换、程序化滚动、缩放保留索引、独立卡片、RTL 下切换、无 JS 降级。未验证真实触屏、读屏器、Safari / Firefox、Bootstrap 实际集成或独立文件导航。动态 RTL 切换可能回到首图。

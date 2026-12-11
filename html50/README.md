# HTML50 — Responsive Circular Category Carousel

响应式圆形产品分类轮播组件。适用于电商、B2B 产品分类、应用场景及产品系列展示。

## 预览

直接打开 `index.html`。Swiper 11.2.10 通过 jsDelivr CDN 加载，需要网络；加载失败时自动退化为响应式网格，分类依然可访问。

## 功能

- PC 默认六列，移动端默认双列；按组滑动，短横线分页器可点击。
- 分类不足一屏时隐藏分页器；不自动播放，不循环。
- 圆形裁切、鼠标悬停图片放大 1.08 倍、文字品牌色反馈。
- 支持键盘、焦点样式及减少动态效果设置。
- 自定义 CSS 限定在 `#product-category-carousel` 内，无 Bootstrap 依赖。第三方 Swiper CSS 仍为全局依赖。

## 目录

```text
html50/
├── index.html
├── README.md
└── assets/
    ├── css/style.css
    ├── js/main.js
    └── img/01.png ~ 06.png
```

## 响应式断点

| 宽度 | 每屏数量 | 间距 |
|---|---:|---:|
| 1200px 及以上 | 6 | 28px |
| 992–1199px | 4 | 24px |
| 768–991px | 3 | 20px |
| 576–767px | 3 | 14px |
| 575px 及以下 | 2 | 12px |

## 使用与扩展

1. 替换 `assets/img/` 中的 400×400 PNG 占位图（建议使用正方形图片）。
2. 修改 `.pcc-name`、图片路径及 `href`。示例链接仅用于演示，未实现真实分类页。
3. 复制 `.swiper-slide` 可增加分类，无需改写分页逻辑。
4. 通过根节点 CSS 变量调整最大宽度、品牌色和 Hover 参数。
5. WordPress 中通过 enqueue 注册 Swiper 和组件资源，避免重复加载不同版本的 Swiper。当前根 ID 适用于单实例，多个实例需改用独立 ID 并调整初始化逻辑。
6. 如果网站已有 Bootstrap 4/5，保留组件作用域，不要将 Swiper 容器改为 Bootstrap 的 `.row` 或 `.carousel`。
7. 若需离线轮播，将固定版本的 Swiper CSS 和 JS 下载到本地并修改引用。

## 验收建议

检查 1440、1024、768、375px 布局，手机触摸滑动、分页点击、键盘焦点、Hover、额外分类、CDN 失败时的网格回退，以及 Bootstrap 4/5 集成表现。

Workflow V2.0 — 原生 HTML / CSS / JavaScript
============================================

1. 使用
   解压后打开 index.html；正式项目引入 wf.css 和 wf.js（defer），
   将 index.html 的整个 <section class="wf"> 复制到目标位置。
   不复制演示页面的 body / wf-demo 样式。CSS、JS 每页只引入一次。
   不需要 Bootstrap、jQuery、npm 或构建工具。

2. HTML 配置（在初始化前设置）
   data-default="3"       默认展开第 3 项（从 1 开始，越界自动限制）
   data-autoplay="false"  默认关闭轮播；true 启用进度线及暂停/播放按钮
   data-interval="6000"   轮播间隔，单位 ms，最小 1000
   data-mobile="bottom"   图片始终位于菜单下方；inline 表示跟随展开项
   data-trigger="click"   点击切换；hover 增加桌面鼠标悬停切换，触屏仍点击
   data-src               每项对应的图片 URL（相对当前页面或绝对 URL）
   data-alt               对应图片的替代文字
   默认第 3 项的图在 wf-media 内的 img 中预先设置。调整默认项时建议同时
   修改初始 img 的 src / alt，避免初始化前出现不对应的图片。
   增减项目时复制或删除完整 wf-item 即可，编号、ARIA ID 由 JS 自动生成。

3. CSS 配置
   在 wf.css 顶部集中维护 --wf-* 变量，包括宽度、图片比例、颜色、字体、
   间距、圆角、动画时长等。可用自定义选择器覆盖，如：
   .product-workflow.wf { --wf-accent: #356a49; --wf-width: 1200px; }
   容器宽度 <=1000px 调整字号与间距；<=800px 切换上下布局；<=340px
   进一步紧凑化。窄屏覆盖值在 @container wf 中维护。旧浏览器使用视口
   媒体查询回退。桌面端预留最长描述所需空间，移动端自然高度。

4. 交互
   手风琴使用 CSS Grid 轨道过渡（350ms）；绿色指示线跟随实际项目几何位置；
   图片双层叠加，等待新图加载/解码后淡入（500ms），旧图在过渡结束时移除。
   连续点击仅最后一次图片请求生效；中断中的淡入会先稳定当前图层。
   相邻图在空闲时预加载（省流量模式跳过）；失败显示灰色占位图。
   Tab / Shift+Tab 导航；上下方向键、Home / End 移动标题焦点；Enter / Space
   展开当前标题。系统减少动效设置关闭过渡、默认暂停自动轮播。
   启用轮播后，鼠标停留、菜单键盘焦点、离开视口、页面隐藏均暂停。
   用户主动切换后停止轮播，需点击 Play slideshow 才恢复。
   JS 禁用时仍可阅读全部描述和初始图片。

5. 多实例及动态插入
   可在同一页面放置多个独立 section；无需手动指定 ID。
   AJAX 插入完整的新组件会由 MutationObserver 自动初始化；移除组件会
   清理监听器、计时器和观察器。请在插入前构造好完整 markup 与配置。
   不支持在已初始化实例内原地增删菜单或实时更改所有配置；这种场景请
   替换整个 section。请勿嵌套 workflow 组件或复制已经初始化的 DOM。

6. Bootstrap / 兼容性
   组件命名统一 wf 前缀，仅用中划线。样式限制在 .wf 作用域内，脚本无
   公共全局变量。已在 Chromium 内加载 Bootstrap 4.3.1 与 5.3.6 CSS
   验证默认布局与点击切换，未测试所有 Bootstrap 版本/自定义主题/真机。
   现代浏览器建议使用近期 Chromium、Firefox 或 Safari。老版本可能缺少
   容器查询、Grid 轨道动画、inert 等能力。第三方强制全局 !important
   样式、严格 CSP、WordPress 编辑器过滤脚本等仍需在部署环境验证。
   单文件版内联 CSS/JS/SVG data URI，适合直接打开演示；正式项目使用
   分离版以便缓存与 CSP 配置。图片替换为正式素材后应自行验证网络表现。

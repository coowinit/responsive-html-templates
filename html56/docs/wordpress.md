# WordPress template integration · WordPress 模板接入

[English overview](../README.md) · [中文说明](../README.zh-CN.md) · [HTML template](../index.html)

Render one `article.scene` per published record in a theme or plugin. The ordered attachments snippet below runs **inside the WordPress Loop** and replaces only the extra-image links within the current post’s `figcaption.notes`. It expects the featured image as the cover and an ordered array of attachment IDs in `woodek_extra_ids`. Adapt the field name and return format to your CMS. This example does not register a field, a post type or a shortcode.

## 站点品牌

在循环外的 `<woodek-gallery>` 开始标签输出 [品牌属性](../README.zh-CN.md#跨站复用)。账号、品牌名和关注文案用 `esc_attr()`，图标与主页地址用 `esc_url()`，推荐使用完整网址。样式变量放在主题样式表中即可。

下例替换模板的开始标签。假定主题已把当前图库的品牌字段整理为关联数组 `$identity`。示例会输出全部五项，缺省的账号、链接等将以空值覆盖站点配置。若要继承站点配置，请省略相应属性。切换品牌时请同时提供该品牌的账号和主页。

```php
<woodek-gallery
  data-brand="<?php echo esc_attr( $identity['brand'] ?? get_bloginfo( 'name' ) ); ?>"
  data-logo="<?php echo esc_url( $identity['logo'] ?? '' ); ?>"
  data-account="<?php echo esc_attr( $identity['account'] ?? '' ); ?>"
  data-profile="<?php echo esc_url( $identity['profile'] ?? '' ); ?>"
  data-follow="<?php echo esc_attr( $identity['follow'] ?? 'Follow us on Instagram' ); ?>">
```

自定义 Logo 建议使用媒体库返回的完整地址。直接写 `./images/logo.svg` 会从当前页面解析，在多级固定链接下可能失效。页面只有一个品牌时，也可以在脚本加载前设置 [站点配置](../README.zh-CN.md#品牌与账号)，保留模板原有的开始标签。

## 字段映射与接入顺序

| 后台数据 | HTML 输出 |
| --- | --- |
| 特色图片 | `.card img` 的 src、alt、width 和 height。主图只输出一次 |
| 文章标题 | `.caption` |
| 简介 | 在 figcaption.notes 中输出过滤后的编辑器 HTML |
| 有序附件 ID 数组 | 当前 `figcaption.notes` 内的一组 `a.extra` |
| 产品地址与按钮文字 | 可选 `a.product` |
| 标签 | 直接输入正文末尾的普通段落，如 #Decking #Garden |

1. 通过主题或插件按需加载两份 CSS、两份 JS。将组件脚本声明为依赖本包的 Swiper 脚本。页面只需加载一遍。不要把完整演示页复制进编辑器。
2. 按 [index.html](../index.html) 输出组件外壳，在 `.scene-list` 内循环输出已发布的记录。无有效封面时跳过当前记录，无记录时跳过组件。请对普通文本、属性和地址分别使用 `esc_html()`、`esc_attr()`、`esc_url()`。
3. 在每个 article 内执行下面的附图循环。若后台返回图片对象、逗号分隔字符串或字段数组，请先归一化为附件 ID 数组。示例 ID 仅用于说明。
4. 将 `<woodek-gallery>` 里的全部 HTML 一次性输出。首屏加载后使用异步筛选时，整体替换组件。测试优化插件是否保留自定义元素、data 属性、图片地址及脚本顺序。

## Editor content · 编辑器正文

在模板的 `figcaption.notes` 内先输出正文，再输出附图。编辑人员无需添加 class。以下示例假定 `$editor_html` 已经是当前帖子的富文本字段 HTML。若使用区块编辑器，请先在模板中取得渲染后的正文。不要把模板生成的附图链接一起传入过滤器。

```php
<?php
$allowed = array_fill_keys(
    array( 'p', 'div', 'ul', 'ol', 'li', 'h2', 'h3', 'span', 'em', 'strong', 'br', 'figure', 'figcaption' ),
    array()
);
$allowed['a'] = array( 'href' => true, 'title' => true );
$allowed['img'] = array(
    'src' => true, 'alt' => true, 'width' => true, 'height' => true, 'loading' => true,
);
echo wp_kses( $editor_html, $allowed, array( 'https', 'http', 'mailto', 'tel' ) );
?>
```

[wp_kses()](https://developer.wordpress.org/reference/functions/wp_kses/) 按允许的标签、属性和协议过滤。媒体域名需另行校验，请在后台限制为媒体库或可信 CDN，尤其是正文图片和会作为图片加载的 `a.extra` 地址。普通链接和正文图片不会生成轮播页。样式由组件统一控制，示例不保留编辑器的自定义颜色、尺寸样式或锚点 ID。

## Ordered attachments · 附图循环示例

每条帖子使用一张封面和一组有序的附图。外层循环在当前文章上下文中输出一整个 article.scene，封面在 button.card 里用 img 输出一次。以下 PHP 片段放在当前帖子的 figcaption.notes 中，替换示例中的所有 a.extra。按你的网站后台设置替换字段名。示例约定封面为特色图片，自定义字段 woodek_extra_ids 保存有序的一维附件 ID 数组，例如 [212, 213]。若已有图库字段，请先将返回值统一为 ID 数组。

```php
<?php
$post_id = get_the_ID();
$cover_id = (int) get_post_thumbnail_id( $post_id );
$ids = get_post_meta( $post_id, 'woodek_extra_ids', true );
$seen = array( $cover_id => true );
foreach ( is_array( $ids ) ? $ids : array() as $raw_id ) {
    $id = absint( $raw_id );
    if ( ! $id || isset( $seen[ $id ] ) ) {
        continue;
    }
    $url = wp_get_attachment_image_url( $id, 'full' );
    if ( ! $url ) {
        continue;
    }
    $seen[ $id ] = true;
    $alt = trim( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) );
    printf(
        '<a class="extra" href="%s">%s</a>',
        esc_url( $url ),
        esc_html( $alt !== '' ? $alt : get_the_title( $post_id ) )
    );
}
?>
```

只有封面时不输出附图链接。一个封面加两条附图链接就有三个圆点。附图链接文字用作该张图片的替代文本。前端会按完整 URL 再去重。PHP 片段不注册后台字段，需要放到 WordPress 模板中运行，不能直接粘入静态 HTML。

## Acceptance checks · 上线验收

- Check that the logo, account and follow button lead to the intended profile on nested pages. Test a blank profile and two different brands.
- Verify the featured image, the order of additional photos and the absence of duplicate cover slides.
- Test one, two and three images, missing attachments, long descriptions and two independent galleries on one page.
- Confirm that the page source contains image descriptions and intended product links. Check that the theme does not overwrite the modal or carousel layout.
- Validate on a staging site before production. The PHP snippet has not been executed against a live WordPress installation.

[WordPress media reference](https://developer.wordpress.org/reference/functions/wp_get_attachment_image_url/) · [Script dependencies](https://developer.wordpress.org/reference/functions/wp_enqueue_script/) · [Output escaping](https://developer.wordpress.org/apis/security/escaping-data/)

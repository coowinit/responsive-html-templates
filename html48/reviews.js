const reviews = [
  {
    name: '林晓', avatar: '林', tone: 'teal', date: '2026-12-03', rating: 5,
    text: '视野很开阔。傍晚过来，正好看到整座城市亮灯。',
    photos: [1, 2, 3],
  },
  {
    name: '周宁', avatar: '周', tone: 'plum', date: '2026-12-03', rating: 5,
    text: '沿主路走十来分钟就到了观景台，路上有座椅和清楚的指示牌。',
    photos: [],
  },
  {
    name: '陈雨', avatar: '陈', tone: 'amber', date: '2026-12-02', rating: 4,
    text: '带孩子看了展馆和步道。建议预留半天，周末早点来比较容易停车。',
    photos: [],
  },
  {
    name: '顾然', avatar: '顾', tone: 'teal', date: '2026-12-02', rating: 5,
    text: '绕着主展馆走了一圈，建筑外观和远处的山脊都很适合拍照。',
    photos: [4, 5, 6, 7],
  },
  {
    name: '许清', avatar: '许', tone: 'amber', date: '2026-12-01', rating: 5,
    text: '走到山顶时天刚开始变暗，最喜欢展馆亮灯后的样子。',
    photos: [8, 9, 10, 11, 12, 13],
  },
  {
    name: '唐悦', avatar: '唐', tone: 'plum', date: '2026-12-01', rating: 5,
    text: '第一次来，站在平台上就看到了很完整的城市天际线。',
    photos: [14],
  },
  {
    name: '韩明', avatar: '韩', tone: 'teal', date: '2026-11-30', rating: 4,
    text: '平日傍晚人少，散步非常舒服。',
    photos: [],
  },
  {
    name: '宋宜', avatar: '宋', tone: 'amber', date: '2026-11-30', rating: 5,
    text: '天气晴朗时值得专程来。我们先从南侧入口上山，在第一个平台休息了一会儿，然后沿主路到展馆。回程选择了坡度较缓的步道，中间有几处可以停下来拍照。傍晚的风比较大，带一件薄外套会舒服许多。下次还想在日落前早一点到，多留点时间看看展览。',
    photos: [],
  },
  {
    name: '邓远', avatar: '邓', tone: 'plum', date: '2026-11-29', rating: 5,
    text: '很喜欢从观景平台往林区走的那一段，沿途有不少好看的细节。',
    photos: [15, 16],
  },
  {
    name: '沈茜', avatar: '沈', tone: 'teal', date: '2026-11-28', rating: 4,
    text: '公共区域很整洁。午后阳光强，靠近展馆的一侧更容易找到阴凉处。',
    photos: [1, 6],
  },
  {
    name: '梁墨', avatar: '梁', tone: 'amber', date: '2026-11-28', rating: 5,
    text: '工作日来得早，观景台很安静，拍照不用等。',
    photos: [3],
  },
  {
    name: '叶思', avatar: '叶', tone: 'plum', date: '2026-11-27', rating: 4,
    text: '路线标识清楚，适合轻松散步。我们在山顶停了半小时，再慢慢走回入口。',
    photos: [],
  },
  {
    name: '罗杉', avatar: '罗', tone: 'teal', date: '2026-11-26', rating: 5,
    text: '上午的光线很柔和，和朋友边走边拍，途中还能坐下来休息。',
    photos: [2, 5, 13],
  },
  {
    name: '孟文', avatar: '孟', tone: 'amber', date: '2026-11-25', rating: 4,
    text: '观景和展览都有，安排半天正合适。',
    photos: [],
  },
  {
    name: '何川', avatar: '何', tone: 'plum', date: '2026-11-24', rating: 5,
    text: '散步回来遇上了晚霞，景色比预想中更好。',
    photos: [7, 10, 14, 16],
  },
];

const grid = document.querySelector('#review-grid');
const loadMore = document.querySelector('#load-more');
const status = document.querySelector('#review-status');
const cardTemplate = document.querySelector('#review-template');
const photoTemplate = document.querySelector('#photo-template');

const dialog = document.querySelector('#gallery-dialog');
const galleryTitle = document.querySelector('#gallery-title');
const galleryImage = document.querySelector('#gallery-image');
const galleryCount = document.querySelector('#gallery-count');
const previous = document.querySelector('#gallery-prev');
const next = document.querySelector('#gallery-next');

const tileLimit = 4;
const laterPageSize = 4;
let shown = 0;
let gallery = [];
let photoIndex = 0;
let galleryTrigger;

const observer = 'ResizeObserver' in window
  ? new ResizeObserver((entries) => entries.forEach(({target}) => layoutCard(target)))
  : null;
if (observer) grid.classList.add('is-masonry');
const gridStyles = getComputedStyle(grid);
const stackGap = Number.parseFloat(gridStyles.getPropertyValue('--stack-gap'));
const rowHeight = observer ? Number.parseFloat(gridStyles.gridAutoRows) : 0;

function formatDate(date) {
  return date.replaceAll('-', '.');
}

function photoNumber(number) {
  return String(number).padStart(2, '0');
}

function photoSource(number) {
  return 'assets/images/' + photoNumber(number) + '.png';
}

function renderPhoto(review, photo, index) {
  const button = photoTemplate.content.firstElementChild.cloneNode(true);
  button.dataset.photoIndex = index;
  button.querySelector('img').src = photoSource(photo);

  const remaining = review.photos.length - tileLimit;
  const showsRemaining = remaining > 0 && index === tileLimit - 1;
  if (showsRemaining) {
    const overlay = document.createElement('span');
    overlay.className = 'photo-extra';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.textContent = '+' + remaining;
    button.append(overlay);
  }

  button.setAttribute('aria-label', showsRemaining
    ? '查看 ' + review.name + ' 的相册，共 ' + review.photos.length + ' 张图片'
    : '查看 ' + review.name + ' 的第 ' + (index + 1) + ' 张图片');
  return button;
}

function renderReview(review, index) {
  const slot = cardTemplate.content.firstElementChild.cloneNode(true);
  const card = slot.querySelector('.review-card');
  card.dataset.review = index;

  const avatar = card.querySelector('.avatar');
  avatar.textContent = review.avatar;
  avatar.dataset.tone = review.tone;
  const heading = card.querySelector('h2');
  heading.textContent = review.name;
  heading.tabIndex = -1;
  const date = card.querySelector('time');
  date.textContent = formatDate(review.date);
  date.dateTime = review.date;

  const stars = card.querySelector('.review-stars');
  stars.setAttribute('aria-label', '评分 ' + review.rating + ' 星，满分 5 星');
  stars.textContent = '★'.repeat(review.rating);
  const remainingStars = document.createElement('span');
  remainingStars.className = 'unfilled';
  remainingStars.textContent = '☆'.repeat(5 - review.rating);
  stars.append(remainingStars);

  const text = card.querySelector('.review-text');
  text.id = 'review-text-' + index;
  text.textContent = review.text;
  text.classList.add('is-collapsed');
  const toggle = card.querySelector('.read-more');
  toggle.setAttribute('aria-controls', text.id);
  toggle.setAttribute('aria-expanded', 'false');

  const photos = card.querySelector('.review-photos');
  photos.hidden = review.photos.length === 0;
  photos.dataset.tiles = Math.min(review.photos.length, tileLimit);
  review.photos.slice(0, tileLimit).forEach((photo, i) => photos.append(renderPhoto(review, photo, i)));
  return slot;
}

function layoutCard(card) {
  const toggle = card.querySelector('.read-more');
  if (toggle && toggle.getAttribute('aria-expanded') === 'false') {
    const text = card.querySelector('.review-text');
    toggle.hidden = text.scrollHeight <= text.clientHeight + 1;
  }
  if (observer) {
    const height = card.getBoundingClientRect().height;
    card.parentElement.style.gridRowEnd = 'span ' + Math.ceil((height + stackGap) / rowHeight);
  }
}

function appendReviews(count, moveFocus = false) {
  const start = shown;
  shown = Math.min(shown + count, reviews.length);
  const slots = reviews.slice(start, shown).map((review, index) => renderReview(review, start + index));
  grid.append(...slots);
  for (const slot of slots) {
    const card = slot.firstElementChild;
    layoutCard(card);
    observer?.observe(card);
  }

  const finished = shown >= reviews.length;
  loadMore.hidden = finished;
  status.textContent = finished ? '已显示全部 ' + shown + ' 条评价' : '已显示 ' + shown + ' / ' + reviews.length + ' 条评价';
  if (moveFocus && slots.length) slots[0].querySelector('h2').focus();
}

function showPhoto() {
  const number = gallery[photoIndex];
  galleryImage.src = photoSource(number);
  galleryImage.alt = '编号 ' + photoNumber(number) + ' 的评价图片占位图';
  galleryCount.textContent = (photoIndex + 1) + ' / ' + gallery.length;
  previous.disabled = gallery.length < 2;
  next.disabled = gallery.length < 2;
}

function stepGallery(offset) {
  photoIndex = (photoIndex + offset + gallery.length) % gallery.length;
  showPhoto();
}

grid.addEventListener('click', (event) => {
  const toggle = event.target.closest('.read-more');
  if (toggle) {
    const card = toggle.closest('.review-card');
    const text = card.querySelector('.review-text');
    const expanded = text.classList.toggle('is-collapsed') === false;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? '收起全文' : '展开全文';
    layoutCard(card);
    return;
  }

  const button = event.target.closest('.review-photo');
  if (!button) return;
  const {review} = button.closest('.review-card').dataset;
  const entry = reviews[Number(review)];
  gallery = entry.photos;
  photoIndex = Number(button.dataset.photoIndex);
  galleryTrigger = button;
  galleryTitle.textContent = entry.name + '的评价图片';
  showPhoto();
  dialog.showModal();
});

previous.addEventListener('click', () => stepGallery(-1));
next.addEventListener('click', () => stepGallery(1));
document.querySelector('#gallery-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    stepGallery(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
dialog.addEventListener('close', () => galleryTrigger?.focus({preventScroll: true}));

const summary = grid.querySelector('.review-summary');
layoutCard(summary);
observer?.observe(summary);
appendReviews(9);
loadMore.addEventListener('click', () => appendReviews(laterPageSize, true));

if (!observer) {
  window.addEventListener('resize', () => grid.querySelectorAll('.review-card').forEach(layoutCard));
}

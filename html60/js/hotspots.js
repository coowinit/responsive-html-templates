class ProductMap extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;

    const points = JSON.parse(this.getAttribute('points') || '[]');
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        :host {
          display: block;
          color: #23372f;
          font: 16px/1.6 system-ui, sans-serif;
        }

        .frame {
          position: relative;
          container-type: inline-size;
        }

        img {
          display: block;
          width: 100%;
          height: auto;
          border-radius: 12px;
        }

        button {
          padding: 0;
          border: 0;
          background: none;
          color: inherit;
          font: inherit;
          cursor: pointer;
        }

        button:focus-visible {
          outline: 3px solid #0083cd;
          outline-offset: 2px;
        }

        .pin {
          position: absolute;
          transform: translate(-50%, -50%);
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          border-radius: 50%;
        }

        .pin span {
          display: grid;
          place-items: center;
          width: 30px;
          width: clamp(24px, 5cqw, 34px);
          aspect-ratio: 1;
          border: 1px solid white;
          border-radius: 50%;
          background: var(--accent, #254c40);
          color: white;
          box-shadow: 0 0 0 5px #fff4, 0 2px 8px #0004;
        }

        .pin span::before,
        .pin span::after {
          content: "";
          grid-area: 1 / 1;
          width: 45%;
          height: 1.6px;
          background: currentColor;
        }

        .pin span::before {
          transform: rotate(90deg);
        }

        .pin[aria-pressed="true"] span {
          background: white;
          color: var(--accent, #254c40);
        }

        .pin[aria-pressed="true"] span::before {
          display: none;
        }

        .pin::after {
          content: attr(aria-label);
          display: none;
          position: absolute;
          bottom: calc(100% + 4px);
          left: 50%;
          transform: translateX(-50%);
          padding: 7px 13px;
          border-radius: 6px;
          background: white;
          box-shadow: 0 3px 16px #0002;
          font-size: 14px;
          white-space: nowrap;
          pointer-events: none;
        }

        @media (hover: hover) {
          @container (width > 540px) {
            .pin:hover:not(.dismissed)::after {
              display: block;
            }
          }
        }

        .labels {
          display: flex;
          flex-wrap: wrap;
          gap: 4px clamp(10px, 2vw, 22px);
          margin-top: 12px;
          border-bottom: 1px solid #daddd6;
        }

        .labels button {
          padding: 10px 0;
          border-bottom: 2px solid transparent;
          font-weight: 600;
        }

        .labels button[aria-pressed="true"] {
          color: var(--accent, #254c40);
          border-color: currentColor;
        }

        small {
          margin-right: 6px;
          font: 12px monospace;
          opacity: .72;
        }

        p {
          margin: 14px 0 0;
          overflow-wrap: anywhere;
        }
      </style>
      <div class="frame"><img></div>
      <div class="labels" role="group" aria-label="产品细节"></div>
      <p aria-live="polite"></p>
    `;

    const frame = root.querySelector('.frame');
    const image = root.querySelector('img');
    const labels = root.querySelector('.labels');
    const description = root.querySelector('p');
    image.src = this.getAttribute('src');
    image.alt = this.getAttribute('alt') || '';

    const controls = points.map(({ x, y, title }, index) => {
      const pin = document.createElement('button');
      pin.className = 'pin';
      pin.style.left = x + '%';
      pin.style.top = y + '%';
      pin.append(document.createElement('span'));
      pin.addEventListener('pointerleave', () => pin.classList.remove('dismissed'));
      frame.append(pin);

      const label = document.createElement('button');
      const number = document.createElement('small');
      number.textContent = String(index + 1).padStart(2, '0');
      label.append(number, title);
      labels.append(label);

      for (const button of [pin, label]) {
        button.type = 'button';
        button.setAttribute('aria-label', title);
        button.addEventListener('click', () => select(active === index ? -1 : index));
      }
      return { pin, label };
    });

    let active;
    function select(index) {
      active = index;
      controls.forEach(({ pin, label }, i) => {
        pin.setAttribute('aria-pressed', String(i === index));
        label.setAttribute('aria-pressed', String(i === index));
      });
      const point = points[index];
      description.textContent = point
        ? point.title + ' · ' + point.text
        : '点击图中加号或下方名称，查看产品细节。';
    }

    root.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      root.querySelector('.pin:hover')?.classList.add('dismissed');
      select(-1);
    });

    select(Number(this.getAttribute('selected')) - 1);
  }
}

if (!customElements.get('product-map')) {
  customElements.define('product-map', ProductMap);
}

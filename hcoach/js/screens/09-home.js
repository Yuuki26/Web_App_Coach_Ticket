/* =========================================================================
 * 9. SCREEN 1: HOME
 * ========================================================================= */
function renderHomeScreen() {
  // c1/c2: hai màu chuyển sắc của từng thẻ; chip: nhãn nhỏ cuối thẻ
  const features = [
    { ic: 'ticket', title: 'Instant e-ticket', desc: 'Book and receive your QR ticket in seconds. No printing needed — just show your phone.', c1: '#FFA24C', c2: '#FF6A00', chip: 'QR in seconds' },
    { ic: 'shield', title: 'Verified operators', desc: 'Every Vietnamese coach partner is vetted for safety, licensing, and real rider reviews.', c1: '#4F9BEA', c2: '#0F4C81', chip: 'Safety vetted' },
    { ic: 'clock', title: 'Free cancellation', desc: 'Cancel up to 24 hours before departure for a full refund, no questions asked.', c1: '#34D399', c2: '#047857', chip: 'Full refund' },
    { ic: 'headphones', title: '24/7 support', desc: 'Our bilingual support team is online around the clock for every step of your trip.', c1: '#A78BFA', c2: '#5B4FE0', chip: 'Online 24/7' }
  ];
  // Ngôi sao lấp lánh 4 cánh
  const sparkleSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 5.6 3.4 8.6 12 12-8.6 3.4-11.4 6.4-12 12-.6-5.6-3.4-8.6-12-12 8.6-3.4 11.4-6.4 12-12z" fill="currentColor"/></svg>';
  const whyPhase = (-(performance.now() / 1000)).toFixed(3) + 's';

  const steps = [
    { ic: 'search', title: 'Search your trip', desc: 'Enter your Vietnam route across 63 provinces, departure date, and passenger count.', c1: '#4FA3F7', c2: '#123F9E' },
    { ic: 'users', title: 'Choose your seat', desc: 'Pick your preferred berth or recliner on the interactive lower or upper deck seat map.', c1: '#FFB347', c2: '#FF5E00' },
    { ic: 'checkCircle', title: 'Pay and go', desc: 'Pay securely via Card, MoMo, ZaloPay, VietQR, or Apple/Google Pay for an instant QR ticket.', c1: '#3EE0A8', c2: '#047857', chips: ['Card', 'MoMo', 'ZaloPay', 'VietQR'] }
  ];

  // Sao lấp lánh: vị trí cố định (sinh giả ngẫu nhiên có seed) để không nhảy khi render() vẽ lại
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const heroStars = Array.from({ length: 38 }, () => {
    const size = (1 + rnd() * 2.2).toFixed(1);
    return `<span class="hero-star" style="left:${(rnd() * 100).toFixed(2)}%;top:${(rnd() * 78).toFixed(2)}%;width:${size}px;height:${size}px;--d:${(rnd() * 4).toFixed(2)}s;--s:${(2.5 + rnd() * 3).toFixed(2)}s;"></span>`;
  }).join('');
  const heroPhase = (-(performance.now() / 1000)).toFixed(3) + 's';
  const heroSparkle = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 5.6 3.4 8.6 12 12-8.6 3.4-11.4 6.4-12 12-.6-5.6-3.4-8.6-12-12 8.6-3.4 11.4-6.4 12-12z" fill="currentColor"/></svg>';

  return `
    <!-- Hero -->
    <section class="hero" style="--fx-t:${heroPhase};">
      <div class="hero-sky" aria-hidden="true">
        <span class="hero-aurora hero-aurora--1"></span>
        <span class="hero-aurora hero-aurora--2"></span>
        <span class="hero-aurora hero-aurora--3"></span>
        ${heroStars}
        <span class="hero-shooting hero-shooting--1"></span>
        <span class="hero-shooting hero-shooting--2"></span>
        <svg class="hero-mountains" viewBox="0 0 1440 220" preserveAspectRatio="none">
          <path d="M0 170 L120 110 L210 150 L330 70 L450 140 L560 95 L690 160 L800 85 L930 150 L1050 100 L1180 160 L1300 90 L1440 140 L1440 220 L0 220 Z" fill="rgba(255,255,255,0.045)"/>
          <path d="M0 200 L150 150 L280 185 L420 130 L560 180 L700 140 L860 190 L1000 145 L1150 185 L1300 150 L1440 180 L1440 220 L0 220 Z" fill="rgba(4,20,40,0.28)"/>
        </svg>
      </div>

      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="hero-pill">
            <span class="hero-live"><span></span></span>
            <span><strong>15,000+</strong> daily trips across Vietnam</span>
            <span class="hero-pill-star">${heroSparkle}</span>
          </div>
          <h1 class="hero-title">
            Book your Vietnam coach <br/>ticket in <span class="hero-highlight">60 seconds<svg class="hero-swoosh" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14 C 70 4, 160 2, 296 10" pathLength="1"/></svg></span>
          </h1>
          <p class="hero-desc">
            Fast, affordable intercity travel across all 63 provinces on verified, premium Vietnamese coach & limousine operators. Instant QR e-tickets, flexible cancellation.
          </p>
          <div class="hero-stats">
            <div class="hero-stat">
              <span class="hero-stat-ic" style="--c:#FF9F43;">${icon('mapPin', 16)}</span>
              <div>
                <div class="hero-stat-val" data-count="63" data-decimals="0" data-suffix="">63</div>
                <div class="hero-stat-lbl">Provinces</div>
              </div>
            </div>
            <div class="hero-stat">
              <span class="hero-stat-ic" style="--c:#FACC15;">★</span>
              <div>
                <div class="hero-stat-val" data-count="4.8" data-decimals="1" data-suffix="★">4.8★</div>
                <div class="hero-stat-lbl">App rating</div>
              </div>
            </div>
            <div class="hero-stat">
              <span class="hero-stat-ic" style="--c:#5EEAD4;">${icon('users', 16)}</span>
              <div>
                <div class="hero-stat-val" data-count="2" data-decimals="0" data-suffix="M+">2M+</div>
                <div class="hero-stat-lbl">Happy riders</div>
              </div>
            </div>
          </div>
        </div>
        <div class="hero-art">
          <div class="hero-art-glow" aria-hidden="true"></div>
          ${renderCoachIllustration()}
          <div class="hero-float hero-float--ticket">
            <span class="hero-float-ic" style="--c:#22C55E;">${icon('checkCircle', 16)}</span>
            <div><div class="hero-float-t">E-ticket ready</div><div class="hero-float-s">Seat 1C · QR sent</div></div>
          </div>
          <div class="hero-float hero-float--wifi">
            <span class="hero-float-ic" style="--c:#38BDF8;">${icon('wifi', 16)}</span>
            <div><div class="hero-float-t">Free Wi-Fi onboard</div><div class="hero-float-s">Limousine &amp; sleeper</div></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Floating Search Card -->
    <div class="container search-float-wrap">
      <div class="search-card search-card--glow">
        <div class="search-row">
          <div class="search-cities">
            ${renderCityPicker('from', 'From')}
            <button type="button" class="swap-btn" title="Swap cities" onclick="swapCities()">${icon('swap', 16)}</button>
            ${renderCityPicker('to', 'To')}
          </div>

          <div class="search-meta-grid">
            ${renderDateField('date', 'Departure')}
            ${renderDateField('returnDate', 'Return (optional)')}
            <div class="pax-col">
              <label class="field-label-muted">Passengers</label>
              <div class="pax-box">
                <span class="text-navy">${icon('users', 14)}</span>
                <div class="flex items-center gap-2">
                  <button type="button" class="pax-step-btn" onclick="changePassengers(-1)">${icon('minus', 11)}</button>
                  <strong style="min-width:16px;text-align:center;font-size:0.9rem;">${state.query.passengers}</strong>
                  <button type="button" class="pax-step-btn" onclick="changePassengers(1)">${icon('plus', 11)}</button>
                </div>
              </div>
            </div>
          </div>

          <button type="button" class="btn btn-primary btn-lg search-go" style="height:44px;" onclick="executeSearch()">
            ${icon('search', 16)} Search Trips
          </button>
        </div>
      </div>
    </div>

    <!-- Popular Routes -->
    <section id="popular-routes" class="section routes-section" style="--fx-t:${heroPhase};">
      <div class="container">
        <div class="section-hdr routes-hdr">
          <div>
            <span class="why-eyebrow"><span class="why-eyebrow-star">${heroSparkle}</span> Trending routes</span>
            <h2 class="section-title routes-title">Popular routes in <span class="routes-grad">Vietnam</span></h2>
            <p class="section-sub">Thousands of daily departures on Vietnam’s most-traveled corridors</p>
          </div>
          <button type="button" class="routes-viewall" onclick="executeSearch()">
            View all routes <span class="routes-viewall-ic">${icon('arrowRight', 14)}</span>
          </button>
        </div>

        <div class="routes-grid">
          ${POPULAR_ROUTES.map((r, i) => {
            const cached = routeImageCache[r.slug];
            const isLoaded = routeImageLoaded[r.slug];
            const tagIcon = r.tag === 'Hot Deal' ? icon('zap', 12) : '★';
            const tagCls = r.tag === 'Hot Deal' ? 'route-tag--hot' : 'route-tag--top';
            return `
              <button type="button" class="route-card ${i === 0 || i === POPULAR_ROUTES.length - 1 ? 'route-card--wide' : ''}" style="--i:${i};" onclick="searchPopularRoute('${escapeHtml(r.from)}', '${escapeHtml(r.to)}')">
                <div class="route-bg-svg">${renderDestinationSvg(r.slug)}</div>
                <div id="route-photo-${r.slug}" class="route-bg-img-wrap">
                  ${cached ? `<img src="${cached}" alt="${escapeHtml(r.from)} to ${escapeHtml(r.to)}" referrerpolicy="no-referrer" decoding="async" class="route-bg-img ${isLoaded ? 'loaded' : ''}" onload="handleRouteImgLoad(this, '${r.slug}')" onerror="handleRouteImgError(this, '${r.slug}', 0)"/>` : ''}
                </div>
                <div class="route-overlay"></div>
                <span class="route-shine" aria-hidden="true"></span>

                ${r.tag ? `<div class="route-tag ${tagCls}">${tagIcon} ${r.tag}</div>` : ''}
                <span class="route-go" aria-hidden="true">${icon('arrowRight', 16)}</span>

                <div class="route-info">
                  <div class="route-main">
                    <div class="route-from">${icon('mapPin', 12)} ${escapeHtml(r.from)}</div>
                    <div class="route-line" aria-hidden="true"><span class="route-line-dot"></span></div>
                    <div class="route-to">${escapeHtml(r.to)}</div>
                    <div class="route-dur">${icon('clock', 12)} ${r.duration}</div>
                  </div>
                  <div class="route-price-box">
                    <div class="route-price-lbl">From</div>
                    <div class="route-price">${formatVND(r.fromPrice)}</div>
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- Why travelers choose H Coach -->
    <section class="section section-white why-section" style="--fx-t:${whyPhase};">
      <div class="why-bg" aria-hidden="true">
        <span class="why-blob why-blob--1"></span>
        <span class="why-blob why-blob--2"></span>
        <span class="why-blob why-blob--3"></span>
      </div>
      <div class="container why-inner">
        <div class="why-head">
          <span class="why-eyebrow"><span class="why-eyebrow-star">${sparkleSvg}</span> Why H Coach</span>
          <h2 class="section-title why-title">Why travelers choose <span class="why-brand">H Coach</span></h2>
          <p class="section-sub">We make intercity travel across Vietnam feel effortless</p>
        </div>
        <div class="grid-4 why-grid">
          ${features.map((f, i) => `
            <article class="why-card" style="--c1:${f.c1};--c2:${f.c2};--i:${i};">
              <span class="why-num">0${i + 1}</span>
              <span class="why-sparkle why-sparkle--a">${sparkleSvg}</span>
              <span class="why-sparkle why-sparkle--b">${sparkleSvg}</span>
              <div class="why-icon">${icon(f.ic, 26)}</div>
              <h3 class="why-card-title">${f.title}</h3>
              <p class="why-card-desc">${f.desc}</p>
              <span class="why-chip">${icon('check', 12)} ${f.chip}</span>
            </article>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Current Deals -->
    <section id="deals-section" class="section deals2" style="--fx-t:${heroPhase};">
      <div class="deals2-bg" aria-hidden="true">
        <span class="deals2-glow deals2-glow--1"></span>
        <span class="deals2-glow deals2-glow--2"></span>
        <span class="deals2-glow deals2-glow--3"></span>
        ${Array.from({ length: 14 }, (_, k) => `<span class="deals2-spark" style="left:${(k * 37 + 11) % 100}%;top:${(k * 53 + 7) % 90}%;--d:${(k * 0.37).toFixed(2)}s;">${heroSparkle}</span>`).join('')}
      </div>
      <div class="container deals2-inner">
        <div class="section-hdr">
          <div>
            <span class="deals2-eyebrow">${icon('zap', 12)} Flash sale</span>
            <h2 class="section-title deals2-title">Current <span class="deals2-grad">deals</span></h2>
            <p class="section-sub deals2-sub">Click any promo code to copy and apply at checkout</p>
          </div>
          <div class="deals-live-pill deals2-live">
            <span class="deals-live-dot"></span>
            <span>Flash offers live · Ends soon</span>
          </div>
        </div>
        <div class="grid-3 deals2-grid">
          ${DEAL_CARDS.map((p, i) => `
            <article class="voucher" style="--c1:${p.c1};--c2:${p.c2};--i:${i};">
              <div class="voucher-top">
                <span class="voucher-shine" aria-hidden="true"></span>
                <span class="voucher-ring voucher-ring--1" aria-hidden="true"></span>
                <span class="voucher-ring voucher-ring--2" aria-hidden="true"></span>
                <div class="voucher-head">
                  <span class="voucher-ic">${icon('tag', 16)}</span>
                  <div class="voucher-timer">
                    <span class="deal-timer-dot"></span>
                    <span class="deal-timer" data-deal-id="${p.id}">${renderDealTimerHTML(p)}</span>
                  </div>
                </div>
                <div class="voucher-big"><span>${p.big}</span><small>${p.bigSub}</small></div>
                <h3 class="voucher-title">${p.title}</h3>
                <p class="voucher-desc">${p.desc}</p>
                <div class="voucher-progress">
                  <div class="deal-progress-meta"><span>${p.claimedPct}% claimed</span><span>🔥 Hurry!</span></div>
                  <div class="voucher-bar"><div class="voucher-fill" style="width:${p.claimedPct}%;"></div></div>
                </div>
              </div>
              <div class="voucher-cut" aria-hidden="true"></div>
              <div class="voucher-bottom">
                <button type="button" class="voucher-code" onclick="copyPromo('${p.code}')" title="Copy code">
                  <span class="voucher-code-txt">${p.code}</span>
                  <span class="voucher-copy">${icon('copy', 13)} Copy</span>
                </button>
                <span class="voucher-left">${p.endText}</span>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- How it works -->
    <section class="section section-white how2" style="--fx-t:${heroPhase};">
      <div class="container">
        <div class="why-head">
          <span class="why-eyebrow"><span class="why-eyebrow-star">${heroSparkle}</span> Easy as 1-2-3</span>
          <h2 class="section-title why-title">How it <span class="why-brand">works</span></h2>
          <p class="section-sub">Three simple steps from search to boarding</p>
        </div>
        <div class="how2-steps">
          <div class="how2-track" aria-hidden="true">
            <span class="how2-track-line"></span>
            <span class="how2-bus">${icon('bus', 16)}</span>
          </div>
          ${steps.map((st, idx) => `
            <div class="how2-step" style="--c1:${st.c1};--c2:${st.c2};--i:${idx};">
              <div class="how2-icon">
                <span class="how2-icon-ring" aria-hidden="true"></span>
                <span class="how2-icon-core">${icon(st.ic, 30)}</span>
                <span class="how2-num">${idx + 1}</span>
              </div>
              <div class="how2-card">
                <span class="how2-label">Step 0${idx + 1}</span>
                <h3 class="how2-title">${st.title}</h3>
                <p class="how2-desc">${st.desc}</p>
                ${st.chips ? `<div class="how2-chips">${st.chips.map(c => `<span>${c}</span>`).join('')}</div>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Rider Reviews (2 hàng chạy ngược chiều) -->
    <section class="section reviews2" style="--fx-t:${heroPhase};">
      <div class="reviews2-bg" aria-hidden="true">
        <span class="why-blob why-blob--1"></span>
        <span class="why-blob why-blob--2"></span>
      </div>
      <div class="container reviews2-inner">
        <div class="section-hdr reviews2-hdr">
          <div>
            <span class="why-eyebrow"><span class="why-eyebrow-star">${heroSparkle}</span> Rider stories</span>
            <h2 class="section-title routes-title">What riders <span class="why-brand">say</span></h2>
            <p class="section-sub">Stories from travelers across Vietnam — from the Mekong Delta to the northern mountains</p>
          </div>
          <div class="reviews2-score">
            <div class="reviews2-score-num">4.8</div>
            <div>
              <div class="reviews2-stars">${'<span>★</span>'.repeat(5)}</div>
              <div class="reviews2-score-lbl">Based on <strong>18,400+</strong> verified Vietnam trip reviews</div>
            </div>
          </div>
        </div>
      </div>

      ${[TESTIMONIALS, [...TESTIMONIALS].reverse()].map((list, row) => `
        <div class="reviews2-marquee" aria-label="Rider reviews">
          <div class="reviews2-track ${row === 1 ? 'reviews2-track--rev' : ''}">
            ${[...list, ...list].map(t => `
              <article class="review-card" style="--av:${t.bg};">
                <span class="review-quote" aria-hidden="true">“</span>
                <div class="review-stars">${'<span>★</span>'.repeat(t.rating)}${'<span class="off">★</span>'.repeat(5 - t.rating)}</div>
                <p class="review-text">${t.text}</p>
                <div class="review-foot">
                  <span class="review-avatar">${t.avatar}${t.photo ? `<img src="${t.photo}" alt="${t.name}" loading="lazy" onerror="this.remove()"/>` : ''}</span>
                  <div style="min-width:0;">
                    <div class="review-name">${t.name}</div>
                    <div class="review-loc">${icon('mapPin', 11)} ${t.location}</div>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </section>

    <!-- Operator Partners Bar -->
    <section class="partners-strip partners2">
      <div class="container">
        <p class="partners2-title"><span>Our verified Vietnam operator partners</span></p>
        <div class="partners-list">
          ${PARTNERS.map(p => `
            ${PARTNER_LOGO_OK[p.logo] ? `
            <div class="partner-pill partner-pill--logo" title="${p.name}">
              <img class="partner-logo" src="${p.logo}" alt="${p.name}" loading="lazy" />
            </div>` : `
            <div class="partner-pill partner2-pill" style="--pc:${p.color};">
              <span class="partner-badge">${p.initials}</span>
              <span>${p.name}</span>
            </div>`}
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Mobile App Promo Banner + Footer (js/screens/16-info-pages.js) -->
    ${renderAppBanner()}
    ${renderFooter()}
  `;
}

// Đếm số từ 0 lên cho các chỉ số ở banner (chỉ chạy 1 lần khi mở trang)
function heroCountUp() {
  const els = document.querySelectorAll('.hero-stat-val[data-count]');
  const dur = 1400;
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const ease = 1 - Math.pow(1 - p, 3);
    document.querySelectorAll('.hero-stat-val[data-count]').forEach(el => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals, 10) || 0;
      el.textContent = (target * ease).toFixed(dec) + (el.dataset.suffix || '');
    });
    if (p < 1) requestAnimationFrame(step);
  };
  if (els.length) requestAnimationFrame(step);
}

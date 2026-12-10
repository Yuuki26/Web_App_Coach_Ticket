/* =========================================================================
 * 16. TRANG THÔNG TIN + FOOTER + BANNER APP
 * -------------------------------------------------------------------------
 * - renderAppBanner(): khối "Travel smarter with the H Coach app" (trang chủ)
 * - renderFooter():    footer dùng chung cho trang chủ và các trang thông tin
 * - renderInfoPage():  màn hình state.screen === 'page' (About, Careers, Blog...)
 * Nội dung chữ nằm ở js/data/03-site-pages.js
 * ========================================================================= */

const SPARKLE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 5.6 3.4 8.6 12 12-8.6 3.4-11.4 6.4-12 12-.6-5.6-3.4-8.6-12-12 8.6-3.4 11.4-6.4 12-12z" fill="currentColor"/></svg>';
const fxPhaseNow = () => (-(performance.now() / 1000)).toFixed(3) + 's';

/* ---------------------------------------------------------------------------
 * BANNER TẢI APP
 * ------------------------------------------------------------------------- */
function renderAppBanner() {
  return `
    <section class="section appx-section" style="--fx-t:${fxPhaseNow()};">
      <div class="container">
        <div class="appx">
          <span class="appx-aurora appx-aurora--1" aria-hidden="true"></span>
          <span class="appx-aurora appx-aurora--2" aria-hidden="true"></span>
          ${Array.from({ length: 10 }, (_, k) => `<span class="appx-spark" style="left:${(k * 41 + 9) % 96}%;top:${(k * 29 + 13) % 88}%;--d:${(k * 0.43).toFixed(2)}s;">${SPARKLE_SVG}</span>`).join('')}

          <div class="appx-copy">
            <span class="appx-eyebrow">${icon('smartphone', 13)} Now on iOS &amp; Android</span>
            <h2 class="appx-title">Travel smarter with the <span>H Coach app</span></h2>
            <p class="appx-desc">Manage bookings offline, track your coach live along Vietnam's highways, and unlock exclusive app-only fares on iOS and Android.</p>
            <ul class="appx-feats">
              <li><span>${icon('ticket', 14)}</span> Offline QR tickets</li>
              <li><span>${icon('mapPin', 14)}</span> Live coach tracking</li>
              <li><span>${icon('tag', 14)}</span> App-only fares</li>
            </ul>
            <div class="appx-stores">
              <button type="button" class="appx-store" onclick="showToast('H Coach for iOS — App Store link copied!', 'info')">
                ${icon('smartphone', 22)}
                <span><small>Download on the</small>App Store</span>
              </button>
              <button type="button" class="appx-store" onclick="showToast('H Coach for Android — Google Play link copied!', 'info')">
                ${icon('download', 22)}
                <span><small>Get it on</small>Google Play</span>
              </button>
            </div>
          </div>

          <div class="appx-visual">
            <div class="appx-phone">
              <div class="appx-notch"></div>
              <div class="appx-screen">
                <div class="appx-app-top">
                  <span class="brand-badge" style="width:22px;height:22px;font-size:0.7rem;border-radius:6px;">H</span>
                  <strong>My trip</strong>
                  <span class="appx-live"><i></i> Live</span>
                </div>
                <div class="appx-ticket">
                  <div class="appx-ticket-route">
                    <div><small>From</small><b>HCMC</b></div>
                    <span class="appx-ticket-line"><i>${icon('bus', 12)}</i></span>
                    <div style="text-align:right;"><small>To</small><b>Đà Lạt</b></div>
                  </div>
                  <div class="appx-ticket-meta">
                    <span><small>Departs</small>22:30</span>
                    <span><small>Seat</small>1C</span>
                    <span><small>Deck</small>Lower</span>
                  </div>
                  <div class="appx-ticket-qr">${renderQrSvg('HCOACH-APP-DEMO', 74)}</div>
                </div>
                <div class="appx-eta">${icon('clock', 13)} <span>Coach arrives in <b>10 min</b></span></div>
              </div>
            </div>
            <div class="appx-float appx-float--a">${icon('checkCircle', 15)} Ticket confirmed</div>
            <div class="appx-float appx-float--b">${icon('calendar', 15)} Departure reminder set</div>

            <div class="appx-qr">
              <div class="appx-qr-box">
                ${renderQrSvg('HCOACH-VN-APP', 88)}
                <span class="appx-qr-scan" aria-hidden="true"></span>
              </div>
              <span>Scan to download</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * FOOTER
 * ------------------------------------------------------------------------- */
function renderFooter() {
  return `
    <footer id="footer-section" class="footx" style="--fx-t:${fxPhaseNow()};">
      <span class="footx-glow" aria-hidden="true"></span>
      <div class="container">
        <div class="footx-news">
          <div>
            <h3>Get travel deals in your inbox</h3>
            <p>Flash sales, new routes and holiday travel tips — once or twice a month.</p>
          </div>
          <form class="footx-form" onsubmit="subscribeNewsletter(event)">
            <span class="footx-form-ic">${icon('mail', 16)}</span>
            <input type="email" required placeholder="Your email address" aria-label="Email address" />
            <button type="submit" class="btn btn-primary">Subscribe ${icon('arrowRight', 14)}</button>
          </form>
        </div>

        <div class="footx-grid">
          <div class="footx-brand">
            <button type="button" class="flex items-center gap-2 mb-3" onclick="navigate('home')">
              <span class="brand-badge">H</span>
              <span style="font-size:1.2rem;font-weight:800;color:#fff;">Coach</span>
            </button>
            <p>Vietnam's friendliest intercity coach booking platform.</p>
            <div class="footx-badges">
              <span>${icon('shield', 13)} Verified operators</span>
              <span>${icon('lock', 13)} Secure payments</span>
            </div>
          </div>
          ${FOOTER_COLUMNS.map(col => `
            <div>
              <h4 class="footx-h">${col.title}</h4>
              <ul class="footx-links">
                ${col.links.map(([target, label]) => {
                  const active = state.screen === 'page' && target.split('#')[0] === state.pageId && !target.includes('#');
                  return `<li><a href="javascript:void(0)" class="${active ? 'active' : ''}" onclick="navigatePage('${target}')">${label}</a></li>`;
                }).join('')}
              </ul>
            </div>
          `).join('')}
        </div>

        <div class="footx-bottom">
          <span>© 2026 H Coach Vietnam. All rights reserved.</span>
          <button type="button" class="footx-lang" onclick="openLangModal(event)">${icon('globe', 14)} English (VN) — VND (₫) ${icon('chevronDown', 12)}</button>
        </div>
      </div>
    </footer>
  `;
}

/* ---------------------------------------------------------------------------
 * KHUNG TRANG THÔNG TIN
 * ------------------------------------------------------------------------- */
function renderInfoPage() {
  const id = state.pageId in SITE_PAGES ? state.pageId : 'about';
  const meta = SITE_PAGES[id];
  const post = id === 'blog' && state.blogPost ? BLOG_POSTS.find(p => p.id === state.blogPost) : null;

  const bodies = {
    about: renderAboutPage, careers: renderCareersPage, press: renderPressPage, blog: renderBlogPage,
    help: renderHelpPage, safety: renderSafetyPage, accessibility: renderAccessibilityPage,
    privacy: () => renderLegalPage('privacy'), terms: () => renderLegalPage('terms'), refund: () => renderLegalPage('refund')
  };

  return `
    ${post ? renderBlogPostHero(post) : renderPageHero(meta)}
    <div class="pg-body" style="--c1:${meta.c1};--c2:${meta.c2};">
      ${post ? renderBlogPost(post) : bodies[id]()}
    </div>
    ${renderPageCta()}
    ${renderFooter()}
  `;
}

function renderPageHero(meta) {
  let seed = 3;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const stars = Array.from({ length: 22 }, () => `<span class="hero-star" style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 85).toFixed(1)}%;width:${(1 + rnd() * 2).toFixed(1)}px;height:${(1 + rnd() * 2).toFixed(1)}px;--d:${(rnd() * 4).toFixed(2)}s;--s:${(2.5 + rnd() * 3).toFixed(2)}s;"></span>`).join('');
  return `
    <section class="pg-hero" style="--c1:${meta.c1};--c2:${meta.c2};--fx-t:${fxPhaseNow()};">
      <div class="pg-hero-sky" aria-hidden="true">
        <span class="pg-hero-glow pg-hero-glow--1"></span>
        <span class="pg-hero-glow pg-hero-glow--2"></span>
        ${stars}
      </div>
      <div class="container pg-hero-inner">
        <nav class="pg-crumbs" aria-label="Breadcrumb">
          <a href="javascript:void(0)" onclick="navigate('home')">Home</a>
          ${icon('chevronRight', 12)} <span>${meta.group}</span>
          ${icon('chevronRight', 12)} <b>${meta.title}</b>
        </nav>
        <div class="pg-hero-row">
          <div>
            <span class="pg-eyebrow"><span class="pg-eyebrow-star">${SPARKLE_SVG}</span> ${meta.eyebrow}</span>
            <h1 class="pg-title">${meta.title}</h1>
            <p class="pg-sub">${meta.sub}</p>
            ${meta.updated ? `<p class="pg-updated">${icon('clock', 13)} Last updated ${meta.updated}</p>` : ''}
          </div>
          <div class="pg-hero-icon" aria-hidden="true">
            <span class="pg-hero-icon-ring"></span>
            <span class="pg-hero-icon-core">${icon(meta.icon, 40)}</span>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderPageCta() {
  return `
    <section class="pg-cta-wrap">
      <div class="container">
        <div class="pg-cta">
          <span class="pg-cta-spark" aria-hidden="true">${SPARKLE_SVG}</span>
          <div>
            <h3>Ready for your next trip?</h3>
            <p>Compare coaches across 63 provinces and book your seat in about a minute.</p>
          </div>
          <div class="pg-cta-actions">
            <button type="button" class="btn btn-primary btn-lg search-go" onclick="navigate('home')">${icon('search', 16)} Find a coach</button>
            <button type="button" class="pg-cta-ghost" onclick="navigatePage('help')">${icon('headphones', 16)} Get help</button>
          </div>
        </div>
      </div>
    </section>
  `;
}

/* Tiêu đề khối dùng lại trong các trang */
const pgHead = (eyebrow, title, sub = '') => `
  <div class="pg-head">
    <span class="pg-head-eyebrow">${eyebrow}</span>
    <h2>${title}</h2>
    ${sub ? `<p>${sub}</p>` : ''}
  </div>`;

/* ---------------------------------------------------------------------------
 * ABOUT
 * ------------------------------------------------------------------------- */
function renderAboutPage() {
  const a = ABOUT_CONTENT;
  return `
    <section class="container pg-section">
      <div class="pg-split">
        <div>
          ${pgHead('Who we are', 'From counter queues to one-minute bookings')}
          ${a.story.map(p => `<p class="pg-p">${p}</p>`).join('')}
        </div>
        <div class="pg-stats">
          ${a.stats.map((s, i) => `
            <div class="pg-stat" style="--i:${i};">
              <span class="pg-stat-ic">${icon(s.icon, 18)}</span>
              <b>${s.val}</b><small>${s.lbl}</small>
            </div>`).join('')}
        </div>
      </div>
    </section>

    <section class="container pg-section">
      ${pgHead('What we believe', 'The values behind every booking')}
      <div class="grid-4 pg-cards">
        ${a.values.map((v, i) => `
          <article class="pg-card" style="--c1:${v.c1};--c2:${v.c2};--i:${i};">
            <span class="pg-card-ic">${icon(v.icon, 22)}</span>
            <h3>${v.title}</h3><p>${v.desc}</p>
          </article>`).join('')}
      </div>
    </section>

    <section class="container pg-section">
      ${pgHead('Our journey', 'Milestones along the road')}
      <div class="pg-timeline">
        ${a.timeline.map((t, i) => `
          <div class="pg-tl-item" style="--i:${i};">
            <span class="pg-tl-dot"></span>
            <span class="pg-tl-year">${t.year}</span>
            <h3>${t.title}</h3><p>${t.desc}</p>
          </div>`).join('')}
      </div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * CAREERS
 * ------------------------------------------------------------------------- */
function renderCareersPage() {
  return `
    <section class="container pg-section">
      ${pgHead('Why H Coach', 'Perks for people who keep Vietnam moving')}
      <div class="grid-3 pg-cards">
        ${CAREER_PERKS.map((p, i) => `
          <article class="pg-card pg-card--row" style="--i:${i};">
            <span class="pg-card-ic">${icon(p.icon, 20)}</span>
            <div><h3>${p.title}</h3><p>${p.desc}</p></div>
          </article>`).join('')}
      </div>
    </section>

    <section class="container pg-section">
      ${pgHead('Open roles', `${CAREER_JOBS.length} positions open right now`)}
      <div class="pg-jobs">
        ${CAREER_JOBS.map((j, i) => `
          <div class="pg-job" style="--i:${i};">
            <div class="pg-job-main">
              <h3>${j.title}</h3>
              <div class="pg-chips">
                <span>${icon('users', 12)} ${j.team}</span>
                <span>${icon('mapPin', 12)} ${j.place}</span>
                <span>${icon('clock', 12)} ${j.type}</span>
              </div>
            </div>
            <button type="button" class="pg-job-btn" onclick="applyJob('${escapeHtml(j.title)}')">Apply now ${icon('arrowRight', 14)}</button>
          </div>`).join('')}
      </div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * PRESS
 * ------------------------------------------------------------------------- */
function renderPressPage() {
  return `
    <section class="container pg-section">
      ${pgHead('Latest news', 'Company announcements')}
      <div class="pg-press">
        ${PRESS_RELEASES.map((r, i) => `
          <article class="pg-press-item" style="--i:${i};">
            <div class="pg-press-date">${icon('calendar', 13)} ${r.date}</div>
            <span class="pg-press-tag">${r.tag}</span>
            <h3>${r.title}</h3>
            <p>${r.desc}</p>
            <button type="button" class="pg-link" onclick="showToast('Full press release coming soon.', 'info')">Read release ${icon('arrowRight', 13)}</button>
          </article>`).join('')}
      </div>
    </section>

    <section class="container pg-section">
      <div class="pg-split">
        <div>
          ${pgHead('Brand assets', 'Colors that move', 'Click a swatch to copy its color code.')}
          <div class="pg-swatches">
            ${BRAND_COLORS.map(c => `
              <button type="button" class="pg-swatch" onclick="copyText('${c.hex}'); showToast('Copied ${c.hex}', 'success')">
                <span style="background:${c.hex};"></span>
                <b>${c.name}</b><small>${c.hex}</small>
              </button>`).join('')}
          </div>
        </div>
        <div class="pg-contact-card">
          <span class="pg-card-ic">${icon('mail', 22)}</span>
          <h3>Media enquiries</h3>
          <p>Writing a story about travel in Vietnam? Our communications team is happy to help with data, interviews and images.</p>
          <button type="button" class="btn btn-primary" onclick="showToast('Thanks! Our press team will get back to you shortly.', 'success')">Contact press team</button>
        </div>
      </div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * TRAVEL BLOG
 * ------------------------------------------------------------------------- */
function renderBlogPage() {
  const cat = state.blogCat || 'All';
  const posts = BLOG_POSTS.filter(p => cat === 'All' || p.cat === cat);
  const [featured, ...rest] = posts;
  return `
    <section class="container pg-section">
      <div class="pg-tabs">
        ${BLOG_CATEGORIES.map(c => `<button type="button" class="pg-tab ${c === cat ? 'active' : ''}" onclick="setBlogCat('${c}')">${c}</button>`).join('')}
      </div>

      ${featured ? `
        <button type="button" class="blog-featured" onclick="openBlogPost('${featured.id}')">
          <div class="blog-art">${renderDestinationSvg(featured.art)}<span class="blog-art-shine"></span></div>
          <div class="blog-featured-body">
            <span class="blog-cat">${featured.cat}</span>
            <h2>${featured.title}</h2>
            <p>${featured.excerpt}</p>
            <div class="blog-meta">${icon('calendar', 13)} ${featured.date} <i></i> ${icon('clock', 13)} ${featured.read} read</div>
            <span class="pg-link">Read story ${icon('arrowRight', 13)}</span>
          </div>
        </button>` : '<p class="pg-p">No stories in this category yet.</p>'}

      <div class="grid-3 blog-grid">
        ${rest.map((p, i) => renderBlogCard(p, i)).join('')}
      </div>
    </section>
  `;
}

function renderBlogCard(p, i = 0) {
  return `
    <button type="button" class="blog-card" style="--i:${i};" onclick="openBlogPost('${p.id}')">
      <div class="blog-art">${renderDestinationSvg(p.art)}<span class="blog-art-shine"></span><span class="blog-cat blog-cat--float">${p.cat}</span></div>
      <div class="blog-card-body">
        <div class="blog-meta">${icon('calendar', 12)} ${p.date} <i></i> ${icon('clock', 12)} ${p.read}</div>
        <h3>${p.title}</h3>
        <p>${p.excerpt}</p>
      </div>
    </button>
  `;
}

function renderBlogPostHero(p) {
  return `
    <section class="post-hero">
      <div class="post-hero-art">${renderDestinationSvg(p.art)}</div>
      <div class="post-hero-shade"></div>
      <div class="container post-hero-inner">
        <nav class="pg-crumbs" aria-label="Breadcrumb">
          <a href="javascript:void(0)" onclick="navigate('home')">Home</a>
          ${icon('chevronRight', 12)} <a href="javascript:void(0)" onclick="navigatePage('blog')">Travel blog</a>
          ${icon('chevronRight', 12)} <b>${p.cat}</b>
        </nav>
        <span class="blog-cat">${p.cat}</span>
        <h1 class="pg-title">${p.title}</h1>
        <div class="blog-meta blog-meta--light">${icon('calendar', 13)} ${p.date} <i></i> ${icon('clock', 13)} ${p.read} read <i></i> ${icon('mapPin', 13)} ${p.route[0]} → ${p.route[1]}</div>
      </div>
    </section>
  `;
}

function renderBlogPost(p) {
  const related = BLOG_POSTS.filter(x => x.id !== p.id).slice(0, 3);
  return `
    <section class="container pg-section">
      <div class="post-layout">
        <article class="post-article">
          <p class="post-lead">${p.excerpt}</p>
          ${p.body.map(par => `<p class="pg-p">${par}</p>`).join('')}
          <div class="post-tips">
            <h3>${icon('zap', 16)} Quick tips</h3>
            <ul>${p.tips.map(t => `<li>${icon('checkCircle', 15)} ${t}</li>`).join('')}</ul>
          </div>
          <button type="button" class="pg-link" onclick="navigatePage('blog')">${icon('arrowLeft', 13)} Back to all stories</button>
        </article>
        <aside class="post-aside">
          <div class="post-book">
            <span class="pg-head-eyebrow">Take this trip</span>
            <div class="post-book-route">
              <span>${p.route[0]}</span>
              <span class="route-line" aria-hidden="true"><span class="route-line-dot"></span></span>
              <b>${p.route[1]}</b>
            </div>
            <button type="button" class="btn btn-primary btn-full search-go" onclick="searchPopularRoute('${escapeHtml(p.route[0])}', '${escapeHtml(p.route[1])}')">${icon('search', 15)} See departures</button>
          </div>
        </aside>
      </div>
    </section>
    <section class="container pg-section">
      ${pgHead('Keep exploring', 'More stories from the road')}
      <div class="grid-3 blog-grid">${related.map((r, i) => renderBlogCard(r, i)).join('')}</div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * HELP CENTER
 * ------------------------------------------------------------------------- */
function renderHelpPage() {
  const q = (state.faqQuery || '').toLowerCase();
  return `
    <section class="container pg-section">
      <div class="help-search">
        <span>${icon('search', 18)}</span>
        <input type="search" placeholder="Search for answers — e.g. refund, luggage, payment" value="${escapeHtml(state.faqQuery || '')}" oninput="filterFaq(this.value)" aria-label="Search help articles" />
      </div>
      <div class="help-cats">
        ${FAQ_GROUPS.map(g => `<button type="button" class="help-cat" onclick="document.getElementById('faq-${g.name.replace(/\W+/g, '-')}').scrollIntoView({behavior:'smooth', block:'start'})"><span>${icon(g.icon, 20)}</span>${g.name}</button>`).join('')}
      </div>

      <div class="faq-wrap">
        ${FAQ_GROUPS.map(g => `
          <div class="faq-group" id="faq-${g.name.replace(/\W+/g, '-')}">
            <h3 class="faq-group-title"><span>${icon(g.icon, 16)}</span> ${g.name}</h3>
            ${g.items.map(([qq, aa]) => {
              const hidden = q && !(qq + ' ' + aa).toLowerCase().includes(q);
              return `
              <details class="faq-item" ${hidden ? 'hidden' : ''} data-search="${escapeHtml((qq + ' ' + aa).toLowerCase())}">
                <summary>${qq}<span class="faq-plus">${icon('plus', 14)}</span></summary>
                <p>${aa}</p>
              </details>`;
            }).join('')}
          </div>`).join('')}
        <p class="faq-empty" ${q ? '' : 'hidden'}>No answers match your search. Try another word or contact us below.</p>
      </div>
    </section>

    <section class="container pg-section" id="contact">
      ${pgHead('Still need help?', 'Talk to a real person, any time')}
      <div class="grid-3 pg-cards">
        <article class="pg-card help-contact" style="--c1:#FFB347;--c2:#FF5E00;">
          <span class="pg-card-ic">${icon('phone', 22)}</span>
          <h3>24/7 Hotline</h3><p class="help-big">1900 6868</p><p>Day, night and public holidays.</p>
        </article>
        <article class="pg-card help-contact" style="--c1:#4FA3F7;--c2:#123F9E;">
          <span class="pg-card-ic">${icon('headphones', 22)}</span>
          <h3>Live chat</h3><p>Average reply in under 2 minutes.</p>
          <button type="button" class="pg-link" onclick="showToast('Live chat is opening… a support agent will join shortly.', 'info')">Start chat ${icon('arrowRight', 13)}</button>
        </article>
        <article class="pg-card help-contact" style="--c1:#3EE0A8;--c2:#047857;">
          <span class="pg-card-ic">${icon('mail', 22)}</span>
          <h3>Email support</h3><p>We reply within 24 hours.</p>
          <button type="button" class="pg-link" onclick="showToast('Support form coming soon — please use the hotline or live chat for now.', 'info')">Send a message ${icon('arrowRight', 13)}</button>
        </article>
      </div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * SAFETY
 * ------------------------------------------------------------------------- */
function renderSafetyPage() {
  return `
    <section class="container pg-section">
      ${pgHead('Our standards', 'What every operator must meet')}
      <div class="grid-3 pg-cards">
        ${SAFETY_STANDARDS.map((s, i) => `
          <article class="pg-card" style="--i:${i};">
            <span class="pg-card-ic">${icon(s.icon, 22)}</span>
            <h3>${s.title}</h3><p>${s.desc}</p>
          </article>`).join('')}
      </div>
    </section>
    <section class="container pg-section">
      <div class="pg-split">
        <div>
          ${pgHead('Travel smart', 'Simple tips for a safe journey')}
          <ul class="pg-checklist">${SAFETY_TIPS.map(t => `<li>${icon('checkCircle', 16)} ${t}</li>`).join('')}</ul>
        </div>
        <div class="pg-contact-card pg-contact-card--alert">
          <span class="pg-card-ic">${icon('alertCircle', 22)}</span>
          <h3>Report a safety concern</h3>
          <p>If something on your trip doesn’t feel right, tell us straight away. Our incident team is available 24/7.</p>
          <button type="button" class="btn btn-primary" onclick="navigatePage('help#contact')">Contact support</button>
        </div>
      </div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * ACCESSIBILITY
 * ------------------------------------------------------------------------- */
function renderAccessibilityPage() {
  return `
    <section class="container pg-section">
      <div class="pg-split">
        <div>
          ${pgHead('Our commitment', 'Travel should work for everyone')}
          <p class="pg-p">We want every rider to be able to search, book and travel with confidence. We design our website and app with accessibility in mind and keep improving based on feedback.</p>
          <p class="pg-p">If you need help booking or have specific travel needs — such as extra assistance boarding — contact our team before your trip and we will work with the operator to help.</p>
        </div>
        <div class="pg-contact-card">
          <span class="pg-card-ic">${icon('headphones', 22)}</span>
          <h3>Need assistance?</h3>
          <p>Our support team can book on your behalf and pass special requests to the operator.</p>
          <button type="button" class="btn btn-primary" onclick="navigatePage('help#contact')">Contact us</button>
        </div>
      </div>
    </section>
    <section class="container pg-section">
      ${pgHead('What we do', 'Accessibility features')}
      <div class="grid-4 pg-cards">
        ${ACCESSIBILITY_FEATURES.map((f, i) => `
          <article class="pg-card" style="--i:${i};">
            <span class="pg-card-ic">${icon(f.icon, 22)}</span>
            <h3>${f.title}</h3><p>${f.desc}</p>
          </article>`).join('')}
      </div>
    </section>
  `;
}

/* ---------------------------------------------------------------------------
 * PRIVACY / TERMS / REFUND (có mục lục bám theo khi cuộn)
 * ------------------------------------------------------------------------- */
function renderLegalPage(kind) {
  const sections = LEGAL_DOCS[kind];
  const slug = (h) => 'lg-' + h.toLowerCase().replace(/\W+/g, '-');
  return `
    <section class="container pg-section">
      ${SHOW_SAMPLE_NOTICE ? `<div class="legal-notice">${icon('alertCircle', 16)} Sample policy text for demonstration. Please have it reviewed by a qualified legal advisor before publishing.</div>` : ''}
      <div class="legal-layout">
        <aside class="legal-toc">
          <span class="pg-head-eyebrow">On this page</span>
          ${sections.map((s, i) => `<a href="javascript:void(0)" onclick="document.getElementById('${slug(s.h)}').scrollIntoView({behavior:'smooth', block:'start'})"><i>${String(i + 1).padStart(2, '0')}</i> ${s.h}</a>`).join('')}
          <div class="legal-others">
            ${['privacy', 'terms', 'refund'].filter(k => k !== kind).map(k => `<button type="button" onclick="navigatePage('${k}')">${icon(SITE_PAGES[k].icon, 14)} ${SITE_PAGES[k].title}</button>`).join('')}
          </div>
        </aside>
        <article class="legal-doc">
          ${kind === 'refund' ? `
            <div class="refund-tiers">
              ${REFUND_TIERS.map(t => `
                <div class="refund-tier refund-tier--${t.tone}">
                  <span class="refund-tier-val">${t.refund}</span>
                  <span class="refund-tier-when">${t.when}</span>
                </div>`).join('')}
            </div>` : ''}
          ${sections.map((s, i) => `
            <section class="legal-sec" id="${slug(s.h)}">
              <h2><i>${String(i + 1).padStart(2, '0')}</i> ${s.h}</h2>
              ${s.p.map(par => `<p>${par}</p>`).join('')}
            </section>`).join('')}
        </article>
      </div>
    </section>
  `;
}

/* ==========================================================================
   POTHE POTHE — SCENE DIORAMA RENDERER (PAINTERLY ASSETS + HTML OVERLAYS)
   ========================================================================== */

(function (global) {
  'use strict';

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const ICON_PIN = `
    <svg class="art-btn-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21.2C16.1 16.9 18.5 13.6 18.5 9.8C18.5 6.15 15.59 3.2 12 3.2C8.41 3.2 5.5 6.15 5.5 9.8C5.5 13.6 7.9 16.9 12 21.2Z" stroke="currentColor" stroke-width="2.1"/>
      <circle cx="12" cy="9.8" r="2.5" fill="currentColor"/>
    </svg>`;

  const ICON_CAL = `
    <svg class="art-btn-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" stroke="currentColor" stroke-width="2"/>
      <path d="M8 3V6.5M16 3V6.5M3.5 9.5H20.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`;

  function folkTriangleRow(xStart, xEnd, y, size, flip) {
    const colors = ['#78172A', '#E2A42B', '#1E5C3E', '#C23827', '#21487A'];
    let out = '';
    let idx = 0;
    for (let x = xStart; x + size <= xEnd + 0.5; x += size) {
      const c = colors[idx % colors.length];
      idx++;
      const tipY = flip ? y - size * 0.86 : y + size * 0.86;
      out += `<polygon points="${x.toFixed(1)},${y} ${(x + size).toFixed(1)},${y} ${(x + size / 2).toFixed(1)},${tipY.toFixed(1)}" fill="${c}"/>`;
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     REUSABLE PER-SCENE ROAD STRIP (Scenes 1–8)
     ------------------------------------------------------------------------ */
  function renderSceneRoad(oncomingType, mood) {
    const isNight = mood === 'night';
    let oncomingHtml = '';
    if (oncomingType === 'rickshaw') {
      oncomingHtml = '<img src="./assets/veh_rickshaw.png" class="road-oncoming is-rickshaw" alt="" />';
    } else if (oncomingType === 'cng') {
      oncomingHtml = '<img src="./assets/veh_cng.png" class="road-oncoming is-cng" alt="" />';
    } else if (oncomingType === 'cycle') {
      oncomingHtml = '<img src="./assets/veh_cycle.png" class="road-oncoming is-cycle" alt="" />';
    }

    return `
      <div class="scene-road${isNight ? ' is-night-road' : ''}" aria-hidden="true">
        <div class="road-verge-top"></div>
        <div class="road-curb"></div>
        <div class="road-asphalt">
          <div class="road-dashes"></div>
          ${oncomingHtml}
          <img src="./assets/car_bridal.png" class="road-bridal-car" alt="" />
        </div>
        <div class="${isNight ? 'road-verge-bottom-night' : 'road-verge-bottom-day'}"></div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 2: BISMILLAH ROADSIDE HOARDING BOARD (mounted over bamboo stilts)
     ------------------------------------------------------------------------ */
  function renderHoardingCard(copy) {
    return `
      <div>
        <svg viewBox="0 0 360 36" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <polygon points="78,17 48,36 108,36" fill="rgba(247, 209, 96, 0.2)"/>
          <path d="M98,36 L98,17 C98,7 83,7 79,15" fill="none" stroke="#4A3222" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="77" cy="16" rx="7.5" ry="4" fill="#B9811E" stroke="#4A3222" stroke-width="1.2"/>

          <polygon points="282,17 252,36 312,36" fill="rgba(247, 209, 96, 0.2)"/>
          <path d="M262,36 L262,17 C262,7 277,7 281,15" fill="none" stroke="#4A3222" stroke-width="2.5" stroke-linecap="round"/>
          <ellipse cx="283" cy="16" rx="7.5" ry="4" fill="#B9811E" stroke="#4A3222" stroke-width="1.2"/>
        </svg>

        <div style="background:linear-gradient(180deg,#4B1822 0%,#2E0E15 100%);padding:6px;border-radius:6px;border:1.5px solid #D59B2D;box-shadow:0 14px 30px rgba(42,20,24,0.16);">
          <div style="background:#FFFDF8;border:2.5px solid #D59B2D;padding:5px;">
            <svg viewBox="0 0 330 14" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              ${folkTriangleRow(0, 330, 0, 15, false)}
            </svg>

            <div style="padding:16px 16px 14px;text-align:center;">
              <p style="font-family:'Amiri',serif;font-size:27px;color:#4E0C1A;line-height:1.38;margin-bottom:10px;">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p style="font-size:11.2px;color:#7A6367;margin-bottom:12px;">${esc(copy.bismillahSub)}</p>
              <p style="font-size:11px;color:#9E6B14;font-weight:700;letter-spacing:0.06em;margin-bottom:2px;">${esc(copy.inviteKicker)}</p>
              <h2 style="font-family:var(--font-bn-serif);font-size:26px;font-weight:700;color:#78172A;margin-bottom:10px;">
                ${esc(copy.inviteHeading)}
              </h2>
              <p style="font-size:13px;line-height:1.72;color:#3B2A2E;margin-bottom:14px;">
                ${esc(copy.inviteBody)}
              </p>
              <div style="width:58px;height:1.5px;background:#D59B2D;margin:0 auto 9px;"></div>
              <p style="font-family:var(--font-bn-serif);font-size:14px;font-weight:700;color:#241518;">
                ${esc(copy.inviteSignoff)}
              </p>
            </div>

            <svg viewBox="0 0 330 14" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              ${folkTriangleRow(0, 330, 14, 15, true)}
            </svg>
          </div>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 3: TWO-WAY FAMILY DIRECTIONAL SIGNPOST
     ------------------------------------------------------------------------ */
  function renderFamilySignpost(copy, lang) {
    const titleFont = lang === 'bn' ? "'Noto Serif Bengali', serif" : "'Playfair Display', serif";
    const bodyFont = "'Hind Siliguri', sans-serif";
    const groomFontSize = copy.groomName.length > 15 ? (lang === 'bn' ? '19.5' : '17.8') : '24';
    const brideFontSize = copy.brideName.length > 15 ? (lang === 'bn' ? '19.5' : '17.8') : '22';

    function swayingJhumkas(x1, x2, y, cls) {
      let b = '';
      for (let x = x1; x <= x2; x += 28) {
        b += `
          <g transform="translate(${x}, ${y})">
            <g class="${cls}">
              <line x1="0" y1="0" x2="0" y2="7" stroke="#D59B2D" stroke-width="1.4"/>
              <path d="M-3.5,11 L3.5,11 L1.8,7 L-1.8,7 Z" fill="#E5A92B"/>
              <circle cx="0" cy="13" r="2" fill="#FCE394"/>
            </g>
          </g>
        `;
      }
      return b;
    }

    return `
      <svg viewBox="0 0 360 336" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(copy.famAria)}">
        <defs>
          <linearGradient id="groomG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2D6E48"/><stop offset="100%" stop-color="#1B492F"/>
          </linearGradient>
          <linearGradient id="brideG" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#941F32"/><stop offset="100%" stop-color="#61101E"/>
          </linearGradient>
        </defs>

        <rect x="172.5" y="18" width="15" height="318" rx="4" fill="#202326"/>
        <rect x="172.5" y="46" width="15" height="24" fill="#FAF6EE"/>
        <rect x="172.5" y="94" width="15" height="24" fill="#FAF6EE"/>
        <rect x="172.5" y="142" width="15" height="24" fill="#FAF6EE"/>
        <rect x="172.5" y="190" width="15" height="24" fill="#FAF6EE"/>
        <rect x="172.5" y="238" width="15" height="24" fill="#FAF6EE"/>
        <rect x="172.5" y="286" width="15" height="24" fill="#FAF6EE"/>

        <circle cx="180" cy="15" r="9.5" fill="#E2A42B" stroke="#4A3210" stroke-width="1.6"/>

        <g transform="translate(0, 26)">
          ${swayingJhumkas(60, 304, 114, 'jhumka-sway')}
          <polygon points="16,63 50,12 326,12 314,63 326,114 50,114" fill="url(#groomG)" stroke="#123320" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="25,63 54,19 316,19 306,63 316,107 54,107" fill="none" stroke="#F7DF94" stroke-width="1.2" stroke-dasharray="5 2.5"/>
          <text x="184" y="37" text-anchor="middle" fill="#F7DF94" font-family="${bodyFont}" font-size="10.8" font-weight="700">${esc(copy.groomTag)}</text>
          <text x="184" y="64" text-anchor="middle" fill="#FFFFFF" font-family="${titleFont}" font-size="${groomFontSize}" font-weight="700">${esc(copy.groomName)}</text>
          <text x="184" y="85" text-anchor="middle" fill="#E8F6EE" font-family="${bodyFont}" font-size="${copy.groomParents1.length > 34 ? '10.5' : '11.2'}" font-weight="600">${esc(copy.groomParents1)}</text>
          <text x="184" y="101" text-anchor="middle" fill="#E8F6EE" font-family="${bodyFont}" font-size="11.2" font-weight="600">${esc(copy.groomParents2)}</text>
        </g>

        <g transform="translate(0, 168)">
          ${swayingJhumkas(56, 300, 114, 'jhumka-sway-alt')}
          <polygon points="344,63 310,12 34,12 46,63 34,114 310,114" fill="url(#brideG)" stroke="#3D0912" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="335,63 306,19 44,19 54,63 44,107 306,107" fill="none" stroke="#F7DF94" stroke-width="1.2" stroke-dasharray="5 2.5"/>
          <text x="176" y="37" text-anchor="middle" fill="#F7DF94" font-family="${bodyFont}" font-size="10.8" font-weight="700">${esc(copy.brideTag)}</text>
          <text x="176" y="64" text-anchor="middle" fill="#FFFFFF" font-family="${titleFont}" font-size="${brideFontSize}" font-weight="700">${esc(copy.brideName)}</text>
          <text x="176" y="85" text-anchor="middle" fill="#FDF0F2" font-family="${bodyFont}" font-size="11.2" font-weight="600">${esc(copy.brideParents1)}</text>
          <text x="176" y="101" text-anchor="middle" fill="#FDF0F2" font-family="${bodyFont}" font-size="11.2" font-weight="600">${esc(copy.brideParents2)}</text>
        </g>
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 4: GAYE HOLUD STALL (`assets/scene4_holud_stall.png` + HTML Overlays)
     ------------------------------------------------------------------------ */
  function renderHoludStall(ev, ui) {
    const mapAction = ev.mapsUrl
      ? `<a class="art-btn art-btn-cream" href="${esc(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer">${ICON_PIN}<span>${esc(ui.openMaps)}</span></a>`
      : `<span class="art-btn art-btn-cream" style="opacity:0.85;cursor:default;">${ICON_PIN}<span>${esc(ui.mapPending)}</span></span>`;

    return `
      <img src="./assets/scene4_holud_stall.png" class="diorama-img" alt="${esc(ev.title)}" />
      <div class="holud-chalk-overlay">
        <h3 class="holud-title">${esc(ev.title)}</h3>
        <p class="holud-sub">${esc(ev.sub1)}<br/>${esc(ev.sub2)}</p>
        <div class="holud-divider"></div>
        <p class="holud-date">${esc(ev.date)}</p>
        <p class="holud-time">${esc(ev.time)}</p>
        <p class="holud-venue">${esc(ev.venue)}</p>
        <p class="holud-addr">${esc(ev.addr)}</p>
      </div>
      <div class="holud-actions-overlay">
        ${mapAction}
        <button type="button" class="art-btn art-btn-cream" data-cal-event="holud">
          ${ICON_CAL}<span>${esc(ui.addCal)}</span>
        </button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 5: BIYE TRUCK-ART (`assets/scene5_biye_truck.png` + HTML Overlays)
     ------------------------------------------------------------------------ */
  function renderBiyeTruck(ev, ui) {
    const leftMudflap = ev.mapsUrl
      ? `<a class="mudflap-action-btn" href="${esc(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer">${ICON_PIN}<span>${esc(ui.openMaps)}</span></a>`
      : `<span class="mudflap-action-btn is-static-badge">${ICON_PIN}<span>${esc(ui.mapPending)}</span></span>`;

    return `
      <img src="./assets/scene5_biye_truck.png" class="diorama-img" alt="${esc(ev.title)}" />

      <div class="truck-plank plank-title">
        <span class="biye-script-text">${esc(ev.title)}</span>
      </div>
      <div class="truck-plank plank-sub">
        <span class="biye-sub-text">${esc(ev.sub)}</span>
      </div>
      <div class="truck-plank plank-date">
        <span class="biye-date-text">${esc(ev.date)}</span>
      </div>
      <div class="truck-plank plank-time">
        <span class="biye-time-text">${esc(ev.time)}</span>
      </div>
      <div class="truck-plank plank-venue">
        <span class="biye-venue-main">${esc(ev.venue)}</span>
        <span class="biye-venue-sub">${esc(ev.addr)}</span>
      </div>

      <div class="truck-plate-overlay">
        <span>${esc(ev.plate1 || 'মানিকগঞ্জ-গ')}</span>
        <span>${esc(ev.plate2 || '২৪-১২-২৬')}</span>
      </div>

      <div class="truck-mudflap-actions">
        ${leftMudflap}
        <button type="button" class="mudflap-action-btn" data-cal-event="biye">
          ${ICON_CAL}<span>${esc(ui.addCal)}</span>
        </button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 6: BOU-BHAT COACH (`assets/scene6_boubhat_coach.png` + HTML Overlays)
     ------------------------------------------------------------------------ */
  function renderBoubhatCoach(ev, ui) {
    const mapAction = ev.mapsUrl
      ? `<a class="art-btn art-btn-coach" href="${esc(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer">${ICON_PIN}<span>${esc(ui.openMaps)}</span></a>`
      : `<span class="art-btn art-btn-coach" style="opacity:0.85;cursor:default;">${ICON_PIN}<span>${esc(ui.mapPending)}</span></span>`;

    return `
      <img src="./assets/scene6_boubhat_coach.png" class="diorama-img" alt="${esc(ev.title)}" />

      <div class="coach-body-overlay">
        <h3 class="coach-title">${esc(ev.title)}</h3>
        <p class="coach-sub">${esc(ev.sub)}</p>
        <div class="coach-timeline">
          <div class="coach-tl-item">${esc(ev.date)}</div>
          <div class="coach-tl-item">${esc(ev.time)}</div>
          <div class="coach-tl-item coach-tl-venue">${esc(ev.venue)}</div>
        </div>
        <p class="coach-tl-addr">${esc(ev.addr)}</p>
      </div>

      <div class="coach-skirt-actions">
        ${mapAction}
        <button type="button" class="art-btn art-btn-coach" data-cal-event="boubhat">
          ${ICON_CAL}<span>${esc(ui.addCal)}</span>
        </button>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 7: ROADSIDE TERRACOTTA SKYLINE
     ------------------------------------------------------------------------ */
  function renderDaySkyline() {
    return `
      <svg viewBox="0 0 460 112" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:96px">
        <g fill="#D59576">
          <rect x="14" y="52" width="28" height="60"/>
          <rect x="50" y="34" width="44" height="78"/>
          <polygon points="58,34 72,18 86,34"/>
          <path d="M134,112 L134,54 C134,34 168,34 168,54 L168,112 Z"/>
          <rect x="176" y="24" width="38" height="88"/>
          <rect x="222" y="46" width="30" height="66"/>
          <rect x="260" y="32" width="42" height="80"/>
          <path d="M312,112 L312,56 C312,36 344,36 344,56 L344,112 Z"/>
          <rect x="354" y="28" width="36" height="84"/>
          <rect x="398" y="52" width="34" height="60"/>
        </g>
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 8: HIGHWAY GANTRY SIGNBOARD
     ------------------------------------------------------------------------ */
  function renderHighwayGantry(copy, ui, gantryMapsUrl, gantryCalKey) {
    const calKey = gantryCalKey || 'boubhat';
    return `
      <div style="position:relative;">
        <svg class="gantry-board-svg" viewBox="0 0 360 290" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(copy.venueTitle)}">
          <rect x="56" y="168" width="11" height="122" fill="#777F88"/>
          <rect x="293" y="168" width="11" height="122" fill="#777F88"/>
          <rect x="56" y="174" width="248" height="8" fill="#8E96A0"/>

          <rect x="18" y="8" width="324" height="164" rx="11" fill="#277D4E" stroke="#185232" stroke-width="2.2"/>
          <rect x="25.5" y="15.5" width="309" height="149" rx="7.5" fill="none" stroke="#FFFFFF" stroke-width="2.6"/>

          <g fill="#FFFFFF">
            <path d="M48,29 L38,42 L44.5,42 L44.5,58 L51.5,58 L51.5,42 L58,42 Z"/>
            <path d="M312,29 L302,42 L308.5,42 L308.5,58 L315.5,58 L315.5,42 L322,42 Z"/>
          </g>

          <text x="180" y="48" text-anchor="middle" fill="#DDF5E7" font-family="var(--font-bn-sans)" font-size="12" font-weight="700">${esc(copy.gantryKicker)}</text>
          <text x="180" y="83" text-anchor="middle" fill="#FFFFFF" font-family="var(--font-bn-serif)" font-size="26" font-weight="700">${esc(copy.venueTitle)}</text>
          <text x="180" y="110" text-anchor="middle" fill="#F4FCF7" font-family="var(--font-bn-sans)" font-size="13.2" font-weight="600">${esc(copy.venueLine1)}</text>
          <text x="180" y="130" text-anchor="middle" fill="#DEF2E6" font-family="var(--font-bn-sans)" font-size="12">${esc(copy.venueLine2)}</text>

          <rect x="34" y="185" width="292" height="32" rx="6" fill="#F7D14C" stroke="#6B500E" stroke-width="1.6"/>
          <text x="180" y="205" text-anchor="middle" fill="#2A1F06" font-family="var(--font-bn-sans)" font-size="${copy.parkingNote.length > 42 ? '9.6' : '11.2'}" font-weight="700">${esc(copy.parkingNote)}</text>
        </svg>

        <div class="gantry-actions-pos">
          <a class="art-btn art-btn-highway" href="${esc(gantryMapsUrl)}" target="_blank" rel="noopener noreferrer">
            ${ICON_PIN}<span>${esc(ui.openMaps)}</span>
          </a>
          <button type="button" class="art-btn art-btn-highway" data-cal-event="${esc(calKey)}">
            ${ICON_CAL}<span>${esc(ui.addCal)}</span>
          </button>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     SCENE 9: HANGING ZARI CLOSING PLAQUE
     ------------------------------------------------------------------------ */
  function renderClosingPlaque(copy) {
    return `
      <div>
        <svg viewBox="0 0 340 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <line x1="78" y1="0" x2="78" y2="28" stroke="#E5B044" stroke-width="2.4" stroke-dasharray="4 2"/>
          <circle cx="78" cy="24" r="4.5" fill="#FCE394" stroke="#78172A" stroke-width="1.2"/>
          <line x1="262" y1="0" x2="262" y2="28" stroke="#E5B044" stroke-width="2.4" stroke-dasharray="4 2"/>
          <circle cx="262" cy="24" r="4.5" fill="#FCE394" stroke="#78172A" stroke-width="1.2"/>
        </svg>

        <div style="background:linear-gradient(180deg,#5E1424 0%,#3B0A15 100%);padding:6px;border-radius:8px;border:2px solid #F7DF94;box-shadow:0 20px 44px rgba(0,0,0,0.52);">
          <div style="background:#FFFDF9;color:#241518;padding:5px;border:1.5px solid #D59B2D;border-radius:4px;">
            <svg viewBox="0 0 310 13" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              ${folkTriangleRow(0, 310, 0, 15.5, false)}
            </svg>

            <div style="padding:20px 16px 18px;text-align:center;">
              <p style="color:#D59B2D;font-size:12px;margin-bottom:4px;">❖</p>
              <h3 style="font-family:var(--font-bn-serif);font-size:23px;font-weight:700;color:#78172A;line-height:1.32;margin-bottom:8px;">
                ${esc(copy.awaitTitle)}
              </h3>
              <p style="font-size:13px;color:#5B474B;line-height:1.6;margin-bottom:14px;">
                ${esc(copy.awaitSub)}
              </p>
              <div style="width:60px;height:1.5px;background:linear-gradient(90deg,transparent,#D59B2D,transparent);margin:0 auto 10px;"></div>
              <p style="font-family:var(--font-bn-serif);font-size:23px;font-weight:700;color:#78172A;margin-bottom:3px;">
                ${esc(copy.coupleFull)}
              </p>
              <p style="font-size:12.5px;font-weight:700;color:#8E6924;">
                ${esc(copy.dateCityShort)}
              </p>
            </div>

            <svg viewBox="0 0 310 13" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              ${folkTriangleRow(0, 310, 13, 15.5, true)}
            </svg>
          </div>
        </div>
      </div>
    `;
  }

  global.StoryArtwork = {
    renderSceneRoad,
    renderHoardingCard,
    renderFamilySignpost,
    renderHoludStall,
    renderBiyeTruck,
    renderBoubhatCoach,
    renderDaySkyline,
    renderHighwayGantry,
    renderClosingPlaque
  };
})(window);

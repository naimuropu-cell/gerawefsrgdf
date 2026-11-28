/* ==========================================================================
   POTHE POTHE — PER-SCENE ROADSIDE DIORAMA CONTROLLER
   Md. Naimur Rahman Opu & Nijhum Islam | 23–25 December 2026 | Manikganj
   ========================================================================== */

(function () {
  'use strict';

  const CFG = window.WEDDING_CONFIG || {};
  const COPY = CFG.copy;
  const EVENTS = CFG.events;
  const WEDDING_TARGET_MS = new Date(CFG.weddingDateIso || '2026-12-24T15:00:00+06:00').getTime();
  const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

  function toDigits(val, lang, pad = 2) {
    const raw = String(val).padStart(pad, '0');
    return lang === 'bn' ? raw.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : raw;
  }

  function parseVipGuestFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get('guest') || params.get('to') || '').trim();
      if (!raw) return '';
      return raw.replace(/\s+/g, ' ').slice(0, 64);
    } catch (_) {
      return '';
    }
  }

  const state = {
    lang: CFG.defaultLang === 'en' ? 'en' : 'bn',
    vipGuest: parseVipGuestFromUrl(),
    activeCalKey: 'biye',
    musicTriggeredOnce: false,
    lastPetalZone: 'none',
    lastScrollY: window.scrollY || 0,
    scrollEnergy: 0,
    roads: []
  };

  const dom = {
    html: document.documentElement,
    storyCanvas: document.getElementById('storyCanvas'),
    ambientPetals: document.getElementById('ambientPetals'),
    vipGuestBanner: document.getElementById('vipGuestBanner'),
    btnEn: document.getElementById('btnEn'),
    btnBn: document.getElementById('btnBn'),
    audioFab: document.getElementById('audioFab'),
    svgSpeakerOn: document.getElementById('svgSpeakerOn'),
    svgSpeakerOff: document.getElementById('svgSpeakerOff'),
    scrollStartBtn: document.getElementById('scrollStartBtn'),
    scene2: document.getElementById('scene2'),
    scene4: document.getElementById('scene4'),
    scene5: document.getElementById('scene5'),
    hoardingCardMount: document.getElementById('hoardingCardMount'),
    signpostMount: document.getElementById('signpostMount'),
    holudStallMount: document.getElementById('holudStallMount'),
    biyeTruckMount: document.getElementById('biyeTruckMount'),
    boubhatCoachMount: document.getElementById('boubhatCoachMount'),
    daySkylineMount: document.getElementById('daySkylineMount'),
    kmDays: document.getElementById('kmDays'),
    kmHours: document.getElementById('kmHours'),
    kmMins: document.getElementById('kmMins'),
    kmSecs: document.getElementById('kmSecs'),
    highwayGantryMount: document.getElementById('highwayGantryMount'),
    finalePlaqueMount: document.getElementById('finalePlaqueMount'),
    savePassBtn: document.getElementById('savePassBtn'),
    savePassBtnLabel: document.getElementById('savePassBtnLabel'),
    backToTopBtn: document.getElementById('backToTopBtn'),
    // Calendar Modal
    calModal: document.getElementById('calModal'),
    closeCalBtn: document.getElementById('closeCalBtn'),
    calEventSub: document.getElementById('calEventSub'),
    dlIcsBtn: document.getElementById('dlIcsBtn'),
    gcalLink: document.getElementById('gcalLink')
  };

  /* ========================================================================
     MOUNT PER-SCENE ROADS & LANGUAGE ARTIFACTS
     ======================================================================== */

  function mountPerSceneRoads() {
    state.roads = [];
    document.querySelectorAll('.scene-road-mount').forEach((mount) => {
      const oncoming = mount.getAttribute('data-road-oncoming') || 'none';
      const mood = mount.getAttribute('data-road-mood') || 'day';
      mount.innerHTML = window.StoryArtwork.renderSceneRoad(oncoming, mood);

      const roadEl = mount.querySelector('.scene-road');
      state.roads.push({
        el: roadEl,
        car: roadEl.querySelector('.road-bridal-car'),
        oncoming: roadEl.querySelector('.road-oncoming'),
        dashes: roadEl.querySelector('.road-dashes')
      });
    });

    dom.daySkylineMount.innerHTML = window.StoryArtwork.renderDaySkyline();
  }

  function renderVipGuestBanner(t) {
    if (!dom.vipGuestBanner) return;
    if (!state.vipGuest) {
      dom.vipGuestBanner.classList.add('is-hidden');
      return;
    }
    dom.vipGuestBanner.textContent = `✦ ${t.vipPrefix} ${state.vipGuest},`;
    dom.vipGuestBanner.classList.remove('is-hidden');
  }

  function renderAllLanguageContent() {
    const lang = state.lang;
    const t = COPY[lang];

    if (t.pageTitle) {
      document.title = t.pageTitle;
    }

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (t[key] !== undefined) node.textContent = t[key];
    });

    renderVipGuestBanner(t);

    dom.hoardingCardMount.innerHTML = window.StoryArtwork.renderHoardingCard(t);
    dom.signpostMount.innerHTML = window.StoryArtwork.renderFamilySignpost(t, lang);

    dom.holudStallMount.innerHTML = window.StoryArtwork.renderHoludStall(
      Object.assign({}, EVENTS.holud[lang], { mapsUrl: EVENTS.holud.mapsUrl }),
      t
    );
    dom.biyeTruckMount.innerHTML = window.StoryArtwork.renderBiyeTruck(
      Object.assign({}, EVENTS.biye[lang], { mapsUrl: EVENTS.biye.mapsUrl }),
      t
    );
    dom.boubhatCoachMount.innerHTML = window.StoryArtwork.renderBoubhatCoach(
      Object.assign({}, EVENTS.boubhat[lang], { mapsUrl: EVENTS.boubhat.mapsUrl }),
      t
    );

    const gantryMaps = CFG.gantryMapsUrl || EVENTS.boubhat.mapsUrl;
    const gantryCal = CFG.gantryCalEvent || 'boubhat';
    dom.highwayGantryMount.innerHTML = window.StoryArtwork.renderHighwayGantry(t, t, gantryMaps, gantryCal);
    dom.finalePlaqueMount.innerHTML = window.StoryArtwork.renderClosingPlaque(t);

    updateMilestoneCountdown();
  }

  function setLanguage(lang) {
    state.lang = lang;
    dom.html.setAttribute('data-lang', lang);
    dom.html.setAttribute('lang', lang);

    const isEn = lang === 'en';
    dom.btnEn.classList.toggle('is-active', isEn);
    dom.btnEn.setAttribute('aria-pressed', String(isEn));
    dom.btnBn.classList.toggle('is-active', !isEn);
    dom.btnBn.setAttribute('aria-pressed', String(!isEn));

    renderAllLanguageContent();
  }

  /* ========================================================================
     PER-SCENE SCROLL-DRIVEN VEHICLE KINEMATICS & SUSPENSION BOUNCE
     ======================================================================== */

  function spawnPetalBurst(palette) {
    for (let i = 0; i < 8; i++) {
      const p = document.createElement('span');
      p.className = 'story-petal';
      p.style.left = `${(8 + Math.random() * 84).toFixed(1)}%`;
      p.style.background = palette[i % palette.length];
      p.style.animationDuration = `${(5.2 + Math.random() * 3).toFixed(2)}s`;
      p.style.animationDelay = `${(i * 0.26).toFixed(2)}s`;
      p.style.setProperty('--drift', `${(Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 32)}px`);
      dom.ambientPetals.appendChild(p);
      window.setTimeout(() => {
        if (p.parentNode) p.parentNode.removeChild(p);
      }, 9000);
    }
  }

  function updatePerSceneVehicles() {
    const vh = Math.max(1, window.innerHeight);
    const canvasW = dom.storyCanvas ? dom.storyCanvas.clientWidth : Math.min(480, window.innerWidth);

    const curScrollY = window.scrollY || 0;
    const delta = Math.min(28, Math.abs(curScrollY - state.lastScrollY));
    state.lastScrollY = curScrollY;
    state.scrollEnergy = state.scrollEnergy * 0.72 + (delta / 28) * 0.28;
    const amp = 0.75 + state.scrollEnergy * 1.65;

    for (let i = 0; i < state.roads.length; i++) {
      const r = state.roads[i];
      const rect = r.el.getBoundingClientRect();

      if (rect.bottom < -60 || rect.top > vh + 60) continue;

      const rawT = (vh - rect.top) / (vh + rect.height);
      const t = Math.max(0, Math.min(1, rawT));

      const carW = r.car.offsetWidth || 146;
      const startX = -carW * 0.12;
      const endX = canvasW - carW * 0.86;
      const carX = startX + t * (endX - startX);
      const carBounceY = Math.sin(t * 26 + i * 0.9) * amp;
      const carTilt = Math.cos(t * 26 + i * 0.9) * (0.35 + state.scrollEnergy * 0.55);
      r.car.style.transform = `translate3d(${carX.toFixed(1)}px, ${carBounceY.toFixed(2)}px, 0) rotate(${carTilt.toFixed(2)}deg)`;

      if (r.oncoming) {
        const oncW = r.oncoming.offsetWidth || 72;
        const oncStart = canvasW + 12;
        const oncEnd = -oncW - 12;
        const oncX = oncStart + t * (oncEnd - oncStart);
        const oncBounceY = Math.cos(t * 32 + i * 1.4) * (amp * 0.78);
        r.oncoming.style.transform = `translate3d(${oncX.toFixed(1)}px, ${oncBounceY.toFixed(2)}px, 0)`;
      }

      if (r.dashes) {
        const dashShift = -((t * 48) % 48);
        r.dashes.style.transform = `translate3d(${dashShift.toFixed(1)}px, 0, 0)`;
      }
    }

    const holudRect = dom.scene4.getBoundingClientRect();
    const biyeRect = dom.scene5.getBoundingClientRect();
    let zone = 'none';
    if (holudRect.top < vh * 0.65 && holudRect.bottom > vh * 0.25) zone = 'holud';
    else if (biyeRect.top < vh * 0.65 && biyeRect.bottom > vh * 0.25) zone = 'biye';

    if (zone !== state.lastPetalZone) {
      state.lastPetalZone = zone;
      if (zone === 'holud') spawnPetalBurst(['#F59E0B', '#FBBF24', '#EA580C']);
      else if (zone === 'biye') spawnPetalBurst(['#C63827', '#E84A5F', '#F7DF94']);
    }
  }

  function setupRevealObserver() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal-block').forEach((b) => b.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-visible');
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal-block').forEach((b) => obs.observe(b));
  }

  /* ========================================================================
     1-TAP SAVE INVITATION PASS (`1080x1920` ROYAL FOLK PNG)
     ======================================================================== */

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawFolkTriangleBand(ctx, xStart, y, width, step, h, dirUp) {
    const palette = ['#C23827', '#D59B2D', '#1E4D38', '#21487A', '#B8293D'];
    let idx = 0;
    for (let x = xStart; x + step <= xStart + width + 1; x += step) {
      ctx.fillStyle = palette[idx % palette.length];
      ctx.beginPath();
      if (dirUp) {
        ctx.moveTo(x, y + h);
        ctx.lineTo(x + step / 2, y);
        ctx.lineTo(x + step, y + h);
      } else {
        ctx.moveTo(x, y);
        ctx.lineTo(x + step / 2, y + h);
        ctx.lineTo(x + step, y);
      }
      ctx.closePath();
      ctx.fill();
      idx += 1;
    }
  }

  function setFittedFont(ctx, text, maxWidth, startPx, minPx, weight, family) {
    let px = startPx;
    while (px > minPx) {
      ctx.font = `${weight} ${px}px ${family}`;
      if (ctx.measureText(text).width <= maxWidth) break;
      px -= 1;
    }
    return px;
  }

  async function downloadInvitationPass() {
    const lang = state.lang;
    const t = COPY[lang];
    const isBn = lang === 'bn';

    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (_) {}
    }

    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // 1. Royal Ivory Handmade Paper Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#FFFDF9');
    bgGrad.addColorStop(0.5, '#FAF5EA');
    bgGrad.addColorStop(1, '#F3EBD9');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W / 2, 460, 40, W / 2, 460, 560);
    glow.addColorStop(0, 'rgba(213, 155, 45, 0.14)');
    glow.addColorStop(1, 'rgba(213, 155, 45, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2. Double Royal Burgundy & Gold-Foil Frame + Folk Triangle Bands
    ctx.strokeStyle = '#78172A';
    ctx.lineWidth = 10;
    drawRoundRect(ctx, 38, 38, W - 76, H - 76, 28);
    ctx.stroke();

    ctx.strokeStyle = '#D59B2D';
    ctx.lineWidth = 3.5;
    drawRoundRect(ctx, 56, 56, W - 112, H - 112, 20);
    ctx.stroke();

    drawFolkTriangleBand(ctx, 76, 70, W - 152, 34, 22, false);
    drawFolkTriangleBand(ctx, 76, H - 92, W - 152, 34, 22, true);

    const serifFont = isBn ? '"Noto Serif Bengali", "Hind Siliguri", serif' : '"Playfair Display", Georgia, serif';
    const sansFont = isBn ? '"Hind Siliguri", sans-serif' : '"Playfair Display", Georgia, serif';

    // 3. Bismillah Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#78172A';
    ctx.font = '700 44px "Amiri", Georgia, serif';
    ctx.fillText('بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', W / 2, 156);

    ctx.fillStyle = '#6A565A';
    setFittedFont(ctx, t.bismillahSub, W - 180, 21, 16, 500, sansFont);
    ctx.fillText(t.bismillahSub, W / 2, 218);

    let cursorY = 272;

    // 4. Optional Personalized VIP Guest Pill
    if (state.vipGuest) {
      const vipLabel = `✦ ${t.vipPrefix} ${state.vipGuest} ✦`;
      setFittedFont(ctx, vipLabel, W - 220, 26, 18, 700, serifFont);
      const pillW = Math.min(W - 180, Math.max(360, ctx.measureText(vipLabel).width + 72));
      const pillX = (W - pillW) / 2;
      ctx.fillStyle = '#78172A';
      drawRoundRect(ctx, pillX, cursorY - 32, pillW, 52, 26);
      ctx.fill();
      ctx.strokeStyle = '#F7DF94';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#FFFDF8';
      ctx.fillText(vipLabel, W / 2, cursorY + 3);
      cursorY += 64;
    } else {
      cursorY += 12;
    }

    // 5. Couple Names & Invitation Subtitle
    ctx.fillStyle = '#6A565A';
    ctx.font = `600 24px ${sansFont}`;
    ctx.fillText(t.heroKicker, W / 2, cursorY);

    cursorY += 82;
    ctx.fillStyle = '#78172A';
    const coupleLine = `${t.groomShort} ${t.andConj} ${t.brideShort}`;
    setFittedFont(ctx, coupleLine, W - 180, 74, 48, 700, serifFont);
    ctx.fillText(coupleLine, W / 2, cursorY);

    cursorY += 46;
    ctx.fillStyle = '#3E2A2E';
    setFittedFont(ctx, t.heroInviteSub, W - 180, 26, 18, 500, serifFont);
    ctx.fillText(t.heroInviteSub, W / 2, cursorY);

    // 6. Groom & Bride Family Cards (Side by Side)
    cursorY += 36;
    const famW = 442;
    const famH = 166;
    const leftX = 84;
    const rightX = W - 84 - famW;

    [
      { x: leftX, tag: t.groomTag, name: t.groomName, p1: t.groomParents1, p2: t.groomParents2, border: '#1E4D38' },
      { x: rightX, tag: t.brideTag, name: t.brideName, p1: t.brideParents1, p2: t.brideParents2, border: '#78172A' }
    ].forEach((card) => {
      ctx.fillStyle = '#FFFDF9';
      drawRoundRect(ctx, card.x, cursorY, famW, famH, 16);
      ctx.fill();
      ctx.strokeStyle = card.border;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = card.border;
      setFittedFont(ctx, card.tag, famW - 36, 19, 14, 700, sansFont);
      ctx.fillText(card.tag, card.x + famW / 2, cursorY + 36);

      ctx.fillStyle = '#241518';
      setFittedFont(ctx, card.name, famW - 36, 29, 20, 700, serifFont);
      ctx.fillText(card.name, card.x + famW / 2, cursorY + 78);

      ctx.fillStyle = '#5E4A4E';
      setFittedFont(ctx, card.p1, famW - 32, 19.5, 14, 500, sansFont);
      ctx.fillText(card.p1, card.x + famW / 2, cursorY + 116);
      setFittedFont(ctx, card.p2, famW - 32, 19.5, 14, 600, sansFont);
      ctx.fillText(card.p2, card.x + famW / 2, cursorY + 144);
    });

    cursorY += famH + 44;

    // 7. Section Divider — Wedding Schedule
    ctx.fillStyle = '#78172A';
    ctx.font = `700 34px ${serifFont}`;
    ctx.fillText(`───  ${t.schedTitle}  ───`, W / 2, cursorY);
    cursorY += 30;

    // 8. Three Event Cards (Holud, Biye, Bou-bhat)
    const evKeys = ['holud', 'biye', 'boubhat'];
    const cardX = 84;
    const cardW = W - 168;
    const cardH = 246;

    evKeys.forEach((key) => {
      const evObj = EVENTS[key];
      const ev = evObj[lang];
      const accent = evObj.accent || '#78172A';

      ctx.fillStyle = '#FFFFFF';
      drawRoundRect(ctx, cardX, cursorY, cardW, cardH, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120, 23, 42, 0.22)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = accent;
      drawRoundRect(ctx, cardX, cursorY, 18, cardH, 9);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = accent;
      const evHeading = ev.passTitle || ev.title;
      setFittedFont(ctx, evHeading, 430, 35, 22, 700, serifFont);
      ctx.fillText(evHeading, cardX + 44, cursorY + 56);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#241518';
      setFittedFont(ctx, ev.date, 410, 24, 17, 700, serifFont);
      ctx.fillText(ev.date, cardX + cardW - 32, cursorY + 52);

      ctx.fillStyle = '#B87A14';
      setFittedFont(ctx, ev.time, 430, 22, 16, 700, sansFont);
      ctx.fillText(ev.time, cardX + cardW - 32, cursorY + 86);

      ctx.strokeStyle = 'rgba(213, 155, 45, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cardX + 44, cursorY + 114);
      ctx.lineTo(cardX + cardW - 32, cursorY + 114);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#241518';
      setFittedFont(ctx, `📍 ${ev.venue}`, cardW - 80, 28, 20, 700, serifFont);
      ctx.fillText(`📍 ${ev.venue}`, cardX + 44, cursorY + 160);

      ctx.fillStyle = '#5E4A4E';
      setFittedFont(ctx, ev.addr, cardW - 116, 22, 16, 500, sansFont);
      ctx.fillText(ev.addr, cardX + 82, cursorY + 202);

      cursorY += cardH + 22;
    });

    // 9. Closing Family Sign-off
    ctx.textAlign = 'center';
    ctx.fillStyle = '#78172A';
    setFittedFont(ctx, t.closingLove, W - 160, 30, 22, 700, serifFont);
    ctx.fillText(t.closingLove, W / 2, H - 154);

    ctx.fillStyle = '#8C6A22';
    ctx.font = `700 22px ${sansFont}`;
    ctx.fillText(`❖  ${t.dateCityShort}  ❖`, W / 2, H - 114);

    const triggerDownload = (href) => {
      const a = document.createElement('a');
      a.href = href;
      a.download = 'naimur-nijhum-invitation.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    };

    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) {
          triggerDownload(canvas.toDataURL('image/png'));
          return;
        }
        const url = URL.createObjectURL(blob);
        triggerDownload(url);
        window.setTimeout(() => URL.revokeObjectURL(url), 2500);
      }, 'image/png');
    } else {
      triggerDownload(canvas.toDataURL('image/png'));
    }

    if (window.PotheAudio) window.PotheAudio.playRoadChime('open');
    spawnPetalBurst(['#E84A5F', '#F7DF94', '#D59B2D']);

    if (dom.savePassBtnLabel) {
      dom.savePassBtnLabel.textContent = t.passSavedBtn;
      window.setTimeout(() => {
        dom.savePassBtnLabel.textContent = COPY[state.lang].savePassBtn;
      }, 2600);
    }
  }

  /* ========================================================================
     COUNTDOWN, CALENDAR & AUDIO
     ======================================================================== */

  function updateMilestoneCountdown() {
    const diff = Math.max(0, WEDDING_TARGET_MS - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);

    dom.kmDays.textContent = toDigits(d, state.lang, 2);
    dom.kmHours.textContent = toDigits(h, state.lang, 2);
    dom.kmMins.textContent = toDigits(m, state.lang, 2);
    dom.kmSecs.textContent = toDigits(s, state.lang, 2);
  }

  function openCalendarModal(evKey) {
    const ev = EVENTS[evKey] || EVENTS.biye;
    state.activeCalKey = evKey;
    const c = ev[state.lang];
    const couple = COPY[state.lang].coupleFull;
    const titleStr = c.passTitle || c.title;

    dom.calEventSub.textContent = `${titleStr} · ${c.date} (${c.time})`;
    const gcalTitle = `${titleStr} — ${couple}`;
    const gcalLoc = `${c.venue}, ${c.addr}`;
    dom.gcalLink.href =
      'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      `&text=${encodeURIComponent(gcalTitle)}` +
      `&dates=${encodeURIComponent(`${ev.startUtc}/${ev.endUtc}`)}` +
      `&details=${encodeURIComponent(`${couple} Wedding Celebration`)}` +
      `&location=${encodeURIComponent(gcalLoc)}`;

    dom.calModal.classList.remove('is-hidden');
  }

  function downloadActiveIcs() {
    const ev = EVENTS[state.activeCalKey] || EVENTS.biye;
    const c = ev[state.lang];
    const couple = COPY[state.lang].coupleFull;
    const titleStr = c.passTitle || c.title;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Naimur and Nijhum Wedding//BD//EN',
      'BEGIN:VEVENT',
      `UID:naimur-nijhum-${ev.id}-2026@wedding.bd`,
      'DTSTAMP:20261128T100000Z',
      `DTSTART:${ev.startUtc}`,
      `DTEND:${ev.endUtc}`,
      `SUMMARY:${titleStr} — ${couple}`,
      `LOCATION:${c.venue}, ${c.addr}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naimur-nijhum-${ev.id}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function syncAudioUi(playing) {
    dom.audioFab.classList.toggle('is-playing', playing);
    dom.audioFab.setAttribute('aria-pressed', String(playing));
    dom.svgSpeakerOn.classList.toggle('is-hidden', !playing);
    dom.svgSpeakerOff.classList.toggle('is-hidden', playing);
  }

  function bindEvents() {
    if (window.PotheAudio) {
      window.PotheAudio.onStateChange = syncAudioUi;
    }

    dom.btnEn.addEventListener('click', () => setLanguage('en'));
    dom.btnBn.addEventListener('click', () => setLanguage('bn'));

    dom.scrollStartBtn.addEventListener('click', () => {
      if (!state.musicTriggeredOnce && window.PotheAudio) {
        state.musicTriggeredOnce = true;
        syncAudioUi(window.PotheAudio.start());
      }
      dom.scene2.scrollIntoView({ behavior: 'smooth' });
    });

    dom.audioFab.addEventListener('click', () => {
      if (!window.PotheAudio) return;
      state.musicTriggeredOnce = true;
      syncAudioUi(window.PotheAudio.toggle());
    });

    if (dom.savePassBtn) {
      dom.savePassBtn.addEventListener('click', downloadInvitationPass);
    }

    document.addEventListener('click', (e) => {
      const calBtn = e.target.closest('[data-cal-event]');
      if (calBtn) {
        e.preventDefault();
        openCalendarModal(calBtn.getAttribute('data-cal-event'));
      }
      const car = e.target.closest('.road-bridal-car');
      if (car && window.PotheAudio) {
        window.PotheAudio.playRoadChime('open');
        spawnPetalBurst(['#C63827', '#E84A5F', '#F7DF94']);
      }
    });

    dom.closeCalBtn.addEventListener('click', () => dom.calModal.classList.add('is-hidden'));
    dom.calModal.addEventListener('click', (e) => {
      if (e.target === dom.calModal) dom.calModal.classList.add('is-hidden');
    });
    dom.dlIcsBtn.addEventListener('click', downloadActiveIcs);

    dom.backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', updatePerSceneVehicles, { passive: true });
    window.addEventListener('resize', updatePerSceneVehicles, { passive: true });
  }

  function init() {
    mountPerSceneRoads();
    setLanguage(state.lang);
    setupRevealObserver();
    updatePerSceneVehicles();
    window.setInterval(updateMilestoneCountdown, 1000);
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

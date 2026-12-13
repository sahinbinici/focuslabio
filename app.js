(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Mobil Menü ---
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // --- CTA Odaklanma Yardımı ---
  document.querySelectorAll("[data-scroll-focus]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const targetId = trigger.getAttribute("data-scroll-focus");
      const input = targetId ? document.getElementById(targetId) : null;
      if (input) {
        window.setTimeout(() => input.focus({ preventScroll: true }), 450);
      }
    });
  });

  // --- Hero Canlı EEG + Odak Topu Simülasyonu ---
  const heroModes = {
    focus_analysis: {
      channelLabel: "Ders Sırasında Odak Analizi (Fz, Cz, Pz)",
      hzLabel: "14.2 Hz · Odak Aktif",
      attention: "%82",
      attentionTag: "Yüksek İstikrar",
      attentionBar: 82,
      duration: "19 dk",
      durationTag: "Kesintisiz Blok",
      durationBar: 76,
      load: "Optimal",
      loadTag: "%54 Kapasite",
      loadBar: 54,
      ballPct: 78,
      thresholdPct: 62,
      ballState: "Eşik Üstü",
      ballColor: "#34D399",
      freq: 2.3,
      amp: 24,
      noise: 5,
      caption:
        "Ders analizi: 2 dakikalık temel kaydın ardından okuma/soru çözme sırasındaki göreli odak eğrisi canlı izlenir; Odak Topu eşik üstünde parlar.",
    },
    smr_cz: {
      channelLabel: "SMR Artırma Protokolü (Cz · 12–15 Hz)",
      hzLabel: "13.4 Hz · Sakin Odak",
      attention: "%86",
      attentionTag: "SMR Ödül Bandı",
      attentionBar: 86,
      duration: "22 dk",
      durationTag: "Kararlı Sürüş",
      durationBar: 84,
      load: "Dengeli",
      loadTag: "%46 Kapasite",
      loadBar: 46,
      ballPct: 84,
      thresholdPct: 65,
      ballState: "Yükseliyor",
      ballColor: "#00E5FF",
      freq: 2.0,
      amp: 20,
      noise: 3,
      caption:
        "SMR (Cz): 12–15 Hz sakin odak bandı ödüllendirilirken teta ve yüksek beta gerginliği baskılanır; Odak Topu tüp içinde yükselir.",
    },
    theta_beta_cz: {
      channelLabel: "Teta / Beta Oranı Dengeleme (Cz)",
      hzLabel: "18.6 Hz · Analitik Yoğunluk",
      attention: "%71",
      attentionTag: "Dalgalı Geçiş",
      attentionBar: 71,
      duration: "14 dk",
      durationTag: "Eşik Sınırında",
      durationBar: 58,
      load: "Yüksek",
      loadTag: "%76 Kapasite",
      loadBar: 76,
      ballPct: 58,
      thresholdPct: 64,
      ballState: "Toparlanıyor",
      ballColor: "#FFB547",
      freq: 3.4,
      amp: 29,
      noise: 9,
      caption:
        "Teta/Beta dengeleme: Çok adımlı sorularda dikkat dalgalandığında Odak Topu eşik altına iner ve öğrenciye odağını yeniden toplama ipucu verir.",
    },
    hrv_breath: {
      channelLabel: "Nefes ve Kalp Ritmi Regülasyonu (EKG / PPG)",
      hzLabel: "0.10 Hz · 6 Nefes/Dk",
      attention: "%88",
      attentionTag: "Sakin Regülasyon",
      attentionBar: 88,
      duration: "5 dk",
      durationTag: "Ön Hazırlık",
      durationBar: 92,
      load: "Çok Düşük",
      loadTag: "%32 Kapasite",
      loadBar: 32,
      ballPct: 88,
      thresholdPct: 60,
      ballState: "Ritim Senkron",
      ballColor: "#34D399",
      freq: 1.2,
      amp: 28,
      noise: 1.5,
      caption:
        "HRV Nefes: Sınav veya ders bloğu öncesinde rehberli nefes temposuyla kalp ritmi salınımı dengelenir; zihin çalışmaya hazır hale gelir.",
    },
  };

  let activeMode = "focus_analysis";
  let phase = 0;

  const heroCanvas = document.getElementById("hero-eeg-canvas");
  const modeTabs = document.querySelectorAll(".mode-tab");
  const focusTubeCard = document.querySelector(".focus-tube-card");

  function updateHeroMetrics(modeKey) {
    const cfg = heroModes[modeKey];
    if (!cfg) return;
    activeMode = modeKey;

    document.getElementById("wave-channel-label").textContent = cfg.channelLabel;
    document.getElementById("wave-hz-label").textContent = cfg.hzLabel;
    document.getElementById("metric-attention").textContent = cfg.attention;
    document.getElementById("metric-attention-tag").textContent = cfg.attentionTag;
    document.getElementById("bar-attention").style.width = `${cfg.attentionBar}%`;

    document.getElementById("metric-duration").textContent = cfg.duration;
    document.getElementById("metric-duration-tag").textContent = cfg.durationTag;
    document.getElementById("bar-duration").style.width = `${cfg.durationBar}%`;

    document.getElementById("metric-load").textContent = cfg.load;
    document.getElementById("metric-load-tag").textContent = cfg.loadTag;
    document.getElementById("bar-load").style.width = `${cfg.loadBar}%`;

    if (focusTubeCard) {
      focusTubeCard.style.setProperty("--tube-level", `${cfg.ballPct}%`);
      focusTubeCard.style.setProperty("--threshold", `${cfg.thresholdPct}%`);
    }
    const tubeScore = document.getElementById("tube-score");
    const tubeState = document.getElementById("tube-state");
    if (tubeScore) tubeScore.textContent = `%${cfg.ballPct}`;
    if (tubeState) {
      tubeState.textContent = cfg.ballState;
      tubeState.style.color = cfg.ballColor;
    }

    document.getElementById("telemetry-caption").textContent = cfg.caption;
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      modeTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      updateHeroMetrics(tab.dataset.mode);
      if (prefersReducedMotion) drawHeroWave();
    });
  });

  function drawHeroWave() {
    if (!heroCanvas) return;
    const ctx = heroCanvas.getContext("2d");
    const w = heroCanvas.width;
    const h = heroCanvas.height;
    const cfg = heroModes[activeMode];

    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(184, 199, 224, 0.08)";
    ctx.lineWidth = 1;
    for (let y = 26; y < h; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 40; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Baseline / Theta reference wave
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 181, 71, 0.38)";
    ctx.lineWidth = 1.4;
    for (let x = 0; x <= w; x += 3) {
      const t = (x / w) * Math.PI * 4 + phase * 0.7;
      const y = h * 0.56 + Math.sin(t * 1.1) * 12 + Math.cos(t * 2.4) * 5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Primary cyan EEG/HRV wave
    ctx.beginPath();
    ctx.strokeStyle = "#00E5FF";
    ctx.lineWidth = 2.4;
    ctx.shadowColor = "rgba(0, 229, 255, 0.55)";
    ctx.shadowBlur = 10;

    for (let x = 0; x <= w; x += 2) {
      const norm = x / w;
      const t = norm * Math.PI * 2 * cfg.freq + phase;
      const y =
        h * 0.48 +
        Math.sin(t) * cfg.amp * 0.65 +
        Math.sin(t * 2.7 + 0.8) * cfg.noise +
        Math.cos(t * 4.3) * (cfg.noise * 0.45);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  function animateHeroWave() {
    phase += 0.045;
    drawHeroWave();
    window.requestAnimationFrame(animateHeroWave);
  }

  if (heroCanvas) {
    updateHeroMetrics(activeMode);
    drawHeroWave();
    if (!prefersReducedMotion) {
      window.requestAnimationFrame(animateHeroWave);
    }
  }

  // --- Örnek Öğrenci Ölçüm Raporu & 7 Profil Alanı ---
  const ageReports = {
    "7-9": {
      timelineSub: "25 dakikalık görsel takip ve okuma görevi akışı",
      peak: "Ortalama Odak: %74 → %86",
      week1: [76, 82, 79, 71, 61, 52, 58, 53, 47, 50],
      week12: [82, 87, 89, 86, 84, 81, 83, 80, 78, 79],
      threshold: 60,
      loadPct: 61,
      loadColor: "#00E5FF",
      domains: [
        { val: "%68", pct: 68 },
        { val: "%74", pct: 74 },
        { val: "%64", pct: 64 },
        { val: "%71", pct: 71 },
        { val: "%77", pct: 77 },
        { val: "21/30", pct: 70 },
        { val: "365 ms", pct: 75 },
      ],
      insight:
        "<strong>Örnek Yorum (7–9 Yaş):</strong> 1. haftada 14. dakikadan sonra dikkat dalgalanması görülürken, 12 haftalık Genel Dikkat Programı (Bas/Basma, Corsi, SMR) ile odak bloğu boyunca istikrar korunuyor.",
    },
    "10-12": {
      timelineSub: "30 dakikalık paragraf ve çok adımlı problem çözme akışı",
      peak: "Ortalama Odak: %77 → %89",
      week1: [79, 85, 86, 80, 72, 64, 59, 63, 57, 55],
      week12: [84, 89, 91, 90, 88, 86, 85, 84, 82, 83],
      threshold: 65,
      loadPct: 68,
      loadColor: "#00E5FF",
      domains: [
        { val: "%75", pct: 75 },
        { val: "%79", pct: 79 },
        { val: "%72", pct: 72 },
        { val: "%76", pct: 76 },
        { val: "%82", pct: 82 },
        { val: "24/30", pct: 80 },
        { val: "318 ms", pct: 81 },
      ],
      insight:
        "<strong>Örnek Yorum (10–12 Yaş):</strong> Uzun problemlerde bilişsel yük %68'e çıktığında N-Geri, Uzun Odak Bloğu ve Teta/Beta dengeleme çalışmaları soru kökü hatalarını azaltmaya destek olur.",
    },
    "13-15": {
      timelineSub: "30 dakikalık sınav temposu ve süreli soru bloğu akışı",
      peak: "Ortalama Odak: %71 → %87",
      week1: [84, 88, 81, 71, 59, 51, 56, 62, 53, 47],
      week12: [86, 91, 90, 88, 85, 83, 84, 82, 81, 80],
      threshold: 65,
      loadPct: 79,
      loadColor: "#FFB547",
      domains: [
        { val: "%72", pct: 72 },
        { val: "%81", pct: 81 },
        { val: "%78", pct: 78 },
        { val: "%74", pct: 74 },
        { val: "%84", pct: 84 },
        { val: "25/30", pct: 83 },
        { val: "284 ms", pct: 86 },
      ],
      insight:
        "<strong>Örnek Yorum (13–15 Yaş):</strong> Süre baskısı altında ilk 12 dakika yüksek performans görülürken sonrasında bilişsel yük %79'a ulaşıyor. Sınav Odak Programı (Uzun Odak Bloğu + Nefes + SMR) önerilir.",
    },
  };

  const timelineCanvas = document.getElementById("timeline-chart");
  let currentAgeKey = "7-9";

  function drawTimelineChart(ageKey) {
    if (!timelineCanvas) return;
    const data = ageReports[ageKey];
    if (!data) return;

    const ctx = timelineCanvas.getContext("2d");
    const w = timelineCanvas.width;
    const h = timelineCanvas.height;
    const pad = { top: 20, right: 20, bottom: 32, left: 38 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);

    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    [25, 50, 75, 100].forEach((val) => {
      const y = pad.top + plotH - (val / 100) * plotH;
      ctx.strokeStyle = "rgba(184, 199, 224, 0.1)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();

      ctx.fillStyle = "#8298BC";
      ctx.fillText(`%${val}`, pad.left - 8, y);
    });

    // Threshold dashed line
    const threshY = pad.top + plotH - (data.threshold / 100) * plotH;
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = "#FFB547";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pad.left, threshY);
    ctx.lineTo(w - pad.right, threshY);
    ctx.stroke();
    ctx.restore();

    const toPts = (arr) =>
      arr.map((val, idx) => ({
        x: pad.left + (idx / (arr.length - 1)) * plotW,
        y: pad.top + plotH - (val / 100) * plotH,
        val,
      }));

    const pts1 = toPts(data.week1);
    const pts12 = toPts(data.week12);

    // Week 12 soft emerald curve
    ctx.save();
    ctx.beginPath();
    pts12.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = "#34D399";
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.restore();

    // Area fill under Week 1 curve
    const gradient = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    gradient.addColorStop(0, "rgba(0, 229, 255, 0.30)");
    gradient.addColorStop(1, "rgba(0, 229, 255, 0.02)");

    ctx.beginPath();
    ctx.moveTo(pts1[0].x, pad.top + plotH);
    pts1.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(pts1[pts1.length - 1].x, pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Week 1 solid cyan curve
    ctx.beginPath();
    pts1.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.strokeStyle = "#00E5FF";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Data points & X labels
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    pts1.forEach((p, idx) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = p.val < data.threshold ? "#FFB547" : "#00E5FF";
      ctx.fill();
      ctx.strokeStyle = "#0B162C";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (idx % 2 === 0 || idx === pts1.length - 1) {
        const minute = Math.round((idx / (pts1.length - 1)) * 30);
        ctx.fillStyle = "#8298BC";
        ctx.fillText(`${minute} dk`, p.x, pad.top + plotH + 10);
      }
    });

    pts12.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = "#34D399";
      ctx.fill();
    });
  }

  function updateReportView(ageKey) {
    const data = ageReports[ageKey];
    if (!data) return;
    currentAgeKey = ageKey;

    document.getElementById("timeline-subtitle").textContent = data.timelineSub;
    document.getElementById("timeline-peak").textContent = data.peak;

    const arc = document.getElementById("gauge-arc");
    const totalLen = 270;
    const offset = totalLen - (data.loadPct / 100) * totalLen;
    arc.style.strokeDashoffset = String(offset);
    arc.style.stroke = data.loadColor;
    document.getElementById("gauge-value").textContent = `%${data.loadPct}`;

    data.domains.forEach((dom, i) => {
      const valEl = document.getElementById(`dom-${i}-val`);
      const barEl = document.getElementById(`dom-${i}-bar`);
      if (valEl) valEl.textContent = dom.val;
      if (barEl) barEl.style.width = `${dom.pct}%`;
    });

    document.getElementById("report-insight").innerHTML = data.insight;
    drawTimelineChart(ageKey);
  }

  const ageButtons = document.querySelectorAll(".age-btn");
  ageButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      ageButtons.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      updateReportView(btn.dataset.age);
    });
  });

  updateReportView(currentAgeKey);

  // --- 13 Bilişsel Egzersiz Modülü Filtresi ---
  const filterBtns = document.querySelectorAll(".filter-btn");
  const moduleCards = document.querySelectorAll(".module-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      moduleCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.hidden = !match;
      });
    });
  });

  // --- 20 Sn Tanıtım Videosu Oynatıcı ---
  const promoVideo = document.getElementById("promo-video");
  const playOverlayBtn = document.getElementById("video-play-btn");
  if (promoVideo && playOverlayBtn) {
    playOverlayBtn.addEventListener("click", () => {
      promoVideo.controls = true;
      playOverlayBtn.hidden = true;
      promoVideo.play().catch(() => {
        // Fallback: native controls are visible so user can start manually
      });
    });

    promoVideo.addEventListener("ended", () => {
      promoVideo.controls = false;
      playOverlayBtn.hidden = false;
    });
  }

  // --- SSS Akordeon ---
  const faqQuestions = document.querySelectorAll(".faq-question");
  faqQuestions.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      const answer = btn.nextElementSibling;
      btn.setAttribute("aria-expanded", String(!isOpen));
      if (answer) {
        answer.hidden = isOpen;
      }
    });
  });

  // --- Ön Görüşme Formu Doğrulama & Onay ---
  const form = document.getElementById("consultation-form");
  const successBox = document.getElementById("form-success");
  const summaryEl = document.getElementById("success-summary");
  const resetBtn = document.getElementById("reset-form-btn");

  function setError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errEl = document.getElementById(`err-${fieldId}`);
    if (field) {
      field.classList.toggle("is-invalid", Boolean(message));
    }
    if (errEl) {
      errEl.textContent = message;
    }
  }

  function isValidContact(val) {
    const trimmed = val.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const digits = trimmed.replace(/\D/g, "");
    return emailRegex.test(trimmed) || digits.length >= 10;
  }

  if (form) {
    ["parentName", "contactInfo", "studentAge", "mainTopic"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", () => setError(id, ""));
        el.addEventListener("change", () => setError(id, ""));
      }
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const parentName = document.getElementById("parentName").value.trim();
      const contactInfo = document.getElementById("contactInfo").value.trim();
      const studentAge = document.getElementById("studentAge").value;
      const mainTopic = document.getElementById("mainTopic").value;
      const parentNote = document.getElementById("parentNote").value.trim();
      const submitBtn = document.getElementById("submit-btn");
      const statusError = document.getElementById("form-status-error");

      if (statusError) {
        statusError.hidden = true;
        statusError.innerHTML = "";
      }

      let hasError = false;

      if (parentName.length < 2) {
        setError("parentName", "Lütfen veli adını ve soyadını giriniz.");
        hasError = true;
      } else {
        setError("parentName", "");
      }

      if (!isValidContact(contactInfo)) {
        setError("contactInfo", "Lütfen geçerli bir telefon numarası veya e-posta adresi giriniz.");
        hasError = true;
      } else {
        setError("contactInfo", "");
      }

      if (!studentAge || Number(studentAge) < 7 || Number(studentAge) > 15) {
        setError("studentAge", "Lütfen 7–15 yaş aralığından bir seçim yapınız.");
        hasError = true;
      } else {
        setError("studentAge", "");
      }

      if (!mainTopic) {
        setError("mainTopic", "Lütfen gözlemlenen temel konuyu seçiniz.");
        hasError = true;
      } else {
        setError("mainTopic", "");
      }

      if (hasError) return;

      const originalLabel = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Gönderiliyor...";
      }

      try {
        const res = await fetch("https://formsubmit.co/ajax/focuslabio@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            "Veli Adı Soyadı": parentName,
            "Telefon / E-posta": contactInfo,
            "Öğrenci Yaşı": `${studentAge} Yaş`,
            "Gözlemlenen Temel Konu": mainTopic,
            "Veli Notu": parentNote || "-",
            _subject: `FocusLab — Yeni Ücretsiz Ön Görüşme Talebi (${parentName})`,
            _template: "table",
            _captcha: "false",
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        summaryEl.textContent = `Sayın ${parentName}, ${studentAge} yaş öğrenciniz için "${mainTopic}" odaklı ücretsiz ön görüşme talebiniz focuslabio@gmail.com adresine iletildi. Ekibimiz (${contactInfo}) üzerinden en kısa sürede dönüş yapacaktır.`;
        form.hidden = true;
        successBox.hidden = false;
      } catch (_err) {
        const subject = encodeURIComponent(`FocusLab Ücretsiz Ön Görüşme Talebi — ${parentName}`);
        const body = encodeURIComponent(
          `Veli Adı Soyadı: ${parentName}\nTelefon / E-posta: ${contactInfo}\nÖğrenci Yaşı: ${studentAge}\nGözlemlenen Konu: ${mainTopic}\nNot: ${parentNote || "-"}`
        );
        if (statusError) {
          statusError.innerHTML = `Gönderim sırasında geçici bir bağlantı sorunu oluştu. Talebinizi tek tıkla <a href="mailto:focuslabio@gmail.com?subject=${subject}&body=${body}">focuslabio@gmail.com adresine e-posta olarak gönderebilirsiniz</a>.`;
          statusError.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  }

  if (resetBtn && form && successBox) {
    resetBtn.addEventListener("click", () => {
      form.reset();
      form.hidden = false;
      successBox.hidden = true;
    });
  }
})();

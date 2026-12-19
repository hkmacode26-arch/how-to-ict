/* ==========================================================================
   HOW TO ICT (v2) — Clean Single-Language, Eye-Comfort & Categorized Portal
   ========================================================================== */

(function () {
  "use strict";

  const CURRICULUM = window.ICT_CURRICULUM;
  const RESOURCES = Array.isArray(window.ICT_RESOURCES) ? window.ICT_RESOURCES : [];

  let bundledHtmlMap = null;
  let bundleDecompressPromise = null;

  const safeStorage = {
    get(key, fallback) {
      try {
        const v = window.localStorage.getItem(key);
        return v !== null ? JSON.parse(v) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        window.localStorage.setItem(key, JSON.stringify(val));
      } catch (_) {}
    }
  };

  const state = {
    lang: safeStorage.get("howtoict_lang_v2", "en"),               // "en" (default!) | "zh"
    theme: safeStorage.get("howtoict_theme_v2", "soft-dark"),      // "soft-dark" | "light" | "warm" | "midnight"
    fontFamily: safeStorage.get("howtoict_font_v2", "sans"),       // "sans" | "rounded" | "serif"
    fontScale: safeStorage.get("howtoict_scale_v2", "md"),         // "sm" | "md" | "lg" | "xl"
    spacing: safeStorage.get("howtoict_spacing_v2", "standard"),   // "standard" | "relaxed"

    view: "home",              // "home" | "module" | "collection" | "search" | "about"
    navTab: "home",
    activeModuleId: "comp-a",
    activeCollectionId: "past-papers",
    activeCategoryId: "",      // defaults to first category of active module/collection!
    searchQuery: "",
    syllabusOpen: false,

    reviewedIds: new Set(safeStorage.get("howtoict_reviewed_v1", [])),
    currentPlayableList: [],
    currentPlayerIndex: -1
  };

  function t() {
    return CURRICULUM.ui[state.lang] || CURRICULUM.ui.en;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Decompress embedded bundle if running as standalone single-file HTML
  async function ensureBundledHtmlLoaded() {
    if (bundledHtmlMap) return bundledHtmlMap;
    if (!window.BUNDLED_HTML_DEFLATE_B64) {
      bundledHtmlMap = {};
      return bundledHtmlMap;
    }
    if (!bundleDecompressPromise) {
      bundleDecompressPromise = (async () => {
        try {
          const binStr = atob(window.BUNDLED_HTML_DEFLATE_B64);
          const bytes = new Uint8Array(binStr.length);
          for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
          const ds = new DecompressionStream("deflate");
          const stream = new Blob([bytes]).stream().pipeThrough(ds);
          bundledHtmlMap = JSON.parse(await new Response(stream).text());
        } catch (e) {
          bundledHtmlMap = {};
        }
        return bundledHtmlMap;
      })();
    }
    return bundleDecompressPromise;
  }

  // ==========================================================================
  // APPLY APPEARANCE (THEME, FONT FAMILY, FONT SIZE, SPACING)
  // ==========================================================================
  function applyAppearance() {
    const htmlEl = document.documentElement;
    htmlEl.setAttribute("data-theme", state.theme);
    htmlEl.setAttribute("data-font-family", state.fontFamily);
    htmlEl.setAttribute("data-font-scale", state.fontScale);
    htmlEl.setAttribute("lang", state.lang === "zh" ? "zh-HK" : "en");
    document.body.setAttribute("data-spacing", state.spacing);

    document.querySelectorAll("[data-set-theme]").forEach(b => {
      b.classList.toggle("selected", b.getAttribute("data-set-theme") === state.theme);
    });
    document.querySelectorAll("[data-set-font]").forEach(b => {
      b.classList.toggle("selected", b.getAttribute("data-set-font") === state.fontFamily);
    });
    document.querySelectorAll("[data-set-scale]").forEach(b => {
      b.classList.toggle("selected", b.getAttribute("data-set-scale") === state.fontScale);
    });
    document.querySelectorAll("[data-set-spacing]").forEach(b => {
      b.classList.toggle("selected", b.getAttribute("data-set-spacing") === state.spacing);
    });
  }

  // ==========================================================================
  // APPLY STATIC UI LANGUAGE STRINGS (100% Pure EN or 100% Pure ZH!)
  // ==========================================================================
  function applyStaticStrings() {
    const ui = t();
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setTxt("nav-home", ui.navHome);
    setTxt("nav-compulsory", ui.navCompulsory);
    setTxt("nav-elective", ui.navElective);
    setTxt("nav-past-papers", ui.navPastPapers);
    setTxt("nav-mock", ui.navMock);
    setTxt("nav-exam", ui.navExam);
    setTxt("nav-sba-notes", ui.navSbaNotes);
    setTxt("nav-about", ui.navAbout);

    const searchEl = document.getElementById("global-topic-search");
    if (searchEl) searchEl.placeholder = ui.searchPlaceholder;

    // Language button: when in English, shows "中文"; when in Chinese, shows "EN 英文" highlighted
    const langBtn = document.getElementById("lang-toggle-btn");
    if (langBtn) {
      langBtn.textContent = state.lang === "en" ? "中文" : "English";
      langBtn.classList.toggle("active-lang", state.lang === "zh");
    }

    setTxt("appearance-toggle-btn", ui.appearanceBtn);
    setTxt("pop-title-text", ui.appearanceTitle);
    setTxt("pop-theme-label", ui.themeLabel);
    setTxt("theme-lbl-soft", ui.themeSoftDark);
    setTxt("theme-lbl-light", ui.themeLight);
    setTxt("theme-lbl-warm", ui.themeWarm);
    setTxt("theme-lbl-midnight", ui.themeMidnight);
    setTxt("pop-font-family-label", state.lang === "zh" ? "字體款式" : "Font Style");
    setTxt("pop-font-size-label", ui.fontLabel);
    setTxt("pop-spacing-label", ui.densityLabel);
    setTxt("spacing-lbl-std", ui.densityNormal);
    setTxt("spacing-lbl-rel", ui.densityRelaxed);

    setTxt("hero-subtitle-text", ui.heroSubtitle);
    setTxt("hero-desc-text", ui.heroDesc);
    setTxt("cta-start-text", ui.ctaStart);
    setTxt("cta-guide-text", ui.ctaGuide);
    setTxt("hero-chip-1", ui.chip1);
    setTxt("hero-chip-2", ui.chip2);
    setTxt("hero-chip-3", ui.chip3);

    setTxt("overview-heading", ui.overviewHeading);
    setTxt("overview-stage-tag", ui.stageTag);
    setTxt("compulsory-pill-title", ui.compulsoryPill);
    setTxt("elective-pill-title", ui.electivePill);

    setTxt("quick-section-heading", ui.quickHeading);
    setTxt("quick-past-title", ui.quickPastTitle);
    setTxt("quick-past-sub", ui.quickPastSub);
    setTxt("quick-mock-title", ui.quickMockTitle);
    setTxt("quick-mock-sub", ui.quickMockSub);
    setTxt("quick-exam-title", ui.quickExamTitle);
    setTxt("quick-exam-sub", ui.quickExamSub);
    setTxt("quick-notes-title", ui.quickNotesTitle);
    setTxt("quick-notes-sub", ui.quickNotesSub);

    setTxt("sidebar-back-btn", ui.backToOverview);
    setTxt("guide-back-btn", ui.backToOverview);
    setTxt("sidebar-cat-heading", ui.categoriesSidebarTitle);

    setTxt("player-close-btn", ui.playerBack);
    setTxt("player-prev-btn", ui.playerPrev);
    setTxt("player-next-btn", ui.playerNext);
    setTxt("player-fullscreen-btn", ui.playerFullscreen);
    setTxt("player-open-tab-btn", ui.playerNewTab);

    setTxt(
      "footer-subtitle-text",
      state.lang === "zh" ? "香港中學文憑試資訊及通訊科技溫習平台" : "HKDSE Senior Secondary ICT Study & Review Portal"
    );
    setTxt(
      "footer-right-text",
      state.lang === "zh" ? "必修部分 (A–E) 及 選修部分 (2A 數據庫 · 2B 網絡應用開發)" : "Compulsory (A–E) & Electives (2A Databases · 2B Web Application Development)"
    );
  }

  // ==========================================================================
  // RESOURCE QUERIES FOR MODULES & COLLECTIONS
  // ==========================================================================
  function getItemsForModule(moduleId) {
    const list = [];
    RESOURCES.forEach(r => {
      if (r.module === moduleId) {
        list.push({ item: r, catId: r.category });
      } else if (Array.isArray(r.alsoModuleCats)) {
        const hit = r.alsoModuleCats.find(pair => pair[0] === moduleId);
        if (hit) list.push({ item: r, catId: hit[1] });
      }
    });
    return list;
  }

  function getItemsForCollection(colId) {
    const list = [];
    RESOURCES.forEach(r => {
      if (Array.isArray(r.collections)) {
        const hit = r.collections.find(pair => pair[0] === colId);
        if (hit) list.push({ item: r, catId: hit[1] });
      }
    });
    return list;
  }

  // ==========================================================================
  // RENDER HOME OVERVIEW
  // ==========================================================================
  function renderHomeOverview() {
    const ui = t();
    const compGrid = document.getElementById("compulsory-cards-grid");
    const elecGrid = document.getElementById("elective-cards-grid");

    const buildModuleCard = mod => {
      const mLang = mod[state.lang] || mod.en;
      const items = getItemsForModule(mod.id);
      const countText = state.lang === "zh"
        ? `${items.length} ${ui.lessonsUnit}`
        : `${items.length} ${items.length === 1 ? "lesson" : "lessons"}`;
      return `
        <button
          type="button"
          id="card-${mod.id}"
          class="module-card ${mod.part}"
          data-open-module="${mod.id}"
        >
          <div>
            <div class="module-card-top">
              <span class="module-num">${escapeHtml(mod.num)}</span>
              <span class="module-cat-badge" style="white-space:nowrap;padding:0.16rem 0.52rem;border-radius:999px;background:var(--bg-chip);">${escapeHtml(countText)}</span>
            </div>
            <h3 class="module-name">${escapeHtml(mLang.title)}</h3>
            <p class="module-summary">${escapeHtml(mLang.shortSummary)}</p>
          </div>
          <span class="module-explore">${escapeHtml(ui.exploreTopic)}</span>
        </button>
      `;
    };

    compGrid.innerHTML = CURRICULUM.modules.filter(m => m.part === "compulsory").map(buildModuleCard).join("");
    elecGrid.innerHTML = CURRICULUM.modules.filter(m => m.part === "elective").map(buildModuleCard).join("");

    document.querySelectorAll("[data-open-module]").forEach(btn => {
      btn.addEventListener("click", () => openModuleView(btn.getAttribute("data-open-module")));
    });

    ["past-papers", "mock", "exam", "sba-notes"].forEach(col => {
      const el = document.getElementById(`quick-count-${col}`);
      if (el) el.textContent = getItemsForCollection(col).length;
    });
  }

  // ==========================================================================
  // RENDER FOCUSED 2-COLUMN STUDY VIEW (MODULE / COLLECTION / SEARCH)
  // ==========================================================================
  function renderFocusedStudyView() {
    const ui = t();
    const container = document.getElementById("study-view-container");
    const miniSwitcher = document.getElementById("module-mini-switcher");
    const catListEl = document.getElementById("category-nav-list");
    const headerBox = document.getElementById("topic-header-box");
    const catBanner = document.getElementById("active-cat-banner");
    const gridEl = document.getElementById("resources-cards-grid");

    let isElectiveTheme = false;
    let categories = [];
    let allEntries = [];
    let kicker = "";
    let title = "";
    let desc = "";
    let syllabusHtml = "";

    if (state.view === "search") {
      const q = state.searchQuery.trim().toLowerCase();
      miniSwitcher.style.display = "none";
      const matched = RESOURCES.filter(r => {
        const hay = `${r.en.title} ${r.en.desc} ${r.zh.title} ${r.zh.desc} ${r.fileName}`.toLowerCase();
        return hay.includes(q);
      });
      allEntries = matched.map(r => ({ item: r, catId: "search" }));
      kicker = state.lang === "zh" ? "搜尋結果" : "Search Results";
      title = `"${state.searchQuery}" (${matched.length})`;
      desc = state.lang === "zh"
        ? "顯示符合搜尋字眼的互動教材及筆記。"
        : "Showing matching interactive labs and study notes across all modules.";
      categories = [{ id: "ALL", title: state.lang === "zh" ? "全部符合項目" : "All Matching Lessons", desc: "" }];
      state.activeCategoryId = "ALL";
    } else if (state.view === "module") {
      const mod = CURRICULUM.modules.find(m => m.id === state.activeModuleId) || CURRICULUM.modules[0];
      const mLang = mod[state.lang] || mod.en;
      isElectiveTheme = mod.part === "elective";
      allEntries = getItemsForModule(mod.id);
      categories = mLang.categories || [];

      if (!state.activeCategoryId || (state.activeCategoryId !== "ALL" && !categories.some(c => c.id === state.activeCategoryId))) {
        state.activeCategoryId = categories.length ? categories[0].id : "ALL";
      }

      // Render Quick Sibling Module Switcher (Compulsory A-E or Elective 2A-2B)
      const siblings = CURRICULUM.modules.filter(m => m.part === mod.part);
      miniSwitcher.style.display = "flex";
      miniSwitcher.innerHTML = siblings.map(s => {
        const sTitle = (s[state.lang] || s.en).title;
        const shortLabel = mod.part === "compulsory" ? `${s.code}` : `${s.code}`;
        return `<button type="button" class="mini-mod-btn ${s.part === "elective" ? "elec" : ""} ${s.id === mod.id ? "active" : ""}" data-switch-mod="${s.id}" title="${escapeHtml(sTitle)}">${escapeHtml(shortLabel)}</button>`;
      }).join("");
      miniSwitcher.querySelectorAll("[data-switch-mod]").forEach(b => {
        b.addEventListener("click", () => openModuleView(b.getAttribute("data-switch-mod")));
      });

      kicker = `${mod.part === "compulsory" ? ui.compulsoryPill : ui.electivePill} · ${mLang.paper} · ${mod.hours} ${ui.hoursUnit}`;
      title = mLang.title;
      desc = mLang.description;

      if (Array.isArray(mLang.topics) && mLang.topics.length) {
        syllabusHtml = `
          <button type="button" id="toggle-syllabus-btn" class="syllabus-toggle-btn">
            ${escapeHtml(state.syllabusOpen ? ui.syllabusBtnClose : ui.syllabusBtnOpen)}
          </button>
          <div id="syllabus-outcomes-grid" class="syllabus-grid ${state.syllabusOpen ? "open" : ""}">
            ${mLang.topics.map(tp => `
              <div class="syllabus-topic-box">
                <h4><span>${escapeHtml(tp.code)} ${escapeHtml(tp.name)}</span><span>${tp.hours}h</span></h4>
                <ul>${tp.outcomes.map(o => `<li>${escapeHtml(o)}</li>`).join("")}</ul>
              </div>
            `).join("")}
          </div>
        `;
      }
    } else if (state.view === "collection") {
      miniSwitcher.style.display = "none";
      const colObj = CURRICULUM.collections[state.activeCollectionId] || CURRICULUM.collections["past-papers"];
      const cLang = colObj[state.lang] || colObj.en;
      isElectiveTheme = state.activeCollectionId === "mock" || state.activeCollectionId === "exam";
      allEntries = getItemsForCollection(state.activeCollectionId);
      categories = cLang.categories || [];

      if (!state.activeCategoryId || (state.activeCategoryId !== "ALL" && !categories.some(c => c.id === state.activeCategoryId))) {
        state.activeCategoryId = categories.length ? categories[0].id : "ALL";
      }

      kicker = cLang.kicker;
      title = cLang.title;
      desc = cLang.desc;
    }

    container.classList.toggle("elective-theme", isElectiveTheme);

    const sidebarHeadingEl = document.getElementById("sidebar-cat-heading");
    if (sidebarHeadingEl) {
      if (categories.length === 0) {
        sidebarHeadingEl.style.display = "none";
      } else {
        sidebarHeadingEl.style.display = "block";
        sidebarHeadingEl.textContent = (state.view === "collection" && state.activeCollectionId === "past-papers")
          ? ui.yearsSidebarTitle
          : ui.categoriesSidebarTitle;
      }
    }

    // Render Left Sidebar Category Buttons
    let catHtml = categories.map(cat => {
      const cnt = cat.id === "ALL" ? allEntries.length : allEntries.filter(e => e.catId === cat.id).length;
      return `
        <button type="button" class="cat-nav-btn ${state.activeCategoryId === cat.id ? "active" : ""}" data-cat-id="${escapeHtml(cat.id)}">
          <span>${escapeHtml(cat.title)}</span>
          <span class="cat-count">${cnt}</span>
        </button>
      `;
    }).join("");

    if (categories.length > 1) {
      catHtml += `
        <button type="button" class="cat-nav-btn ${state.activeCategoryId === "ALL" ? "active" : ""}" data-cat-id="ALL" style="margin-top:0.35rem;border-top:1px solid var(--border-color);padding-top:0.75rem;">
          <span>${escapeHtml(ui.showAllInModule)}</span>
          <span class="cat-count">${allEntries.length}</span>
        </button>
      `;
    }
    catListEl.innerHTML = catHtml;

    catListEl.querySelectorAll("[data-cat-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.activeCategoryId = btn.getAttribute("data-cat-id");
        renderFocusedStudyView();
      });
    });

    // Render Right Topic Header
    headerBox.innerHTML = `
      <div class="topic-kicker">${escapeHtml(kicker)}</div>
      <h2 class="topic-title">${escapeHtml(title)}</h2>
      <p class="topic-desc">${escapeHtml(desc)}</p>
      ${syllabusHtml}
    `;

    const sylBtn = document.getElementById("toggle-syllabus-btn");
    if (sylBtn) {
      sylBtn.addEventListener("click", () => {
        state.syllabusOpen = !state.syllabusOpen;
        renderFocusedStudyView();
      });
    }

    // Filter active category items
    const visibleEntries = state.activeCategoryId === "ALL"
      ? allEntries
      : allEntries.filter(e => e.catId === state.activeCategoryId);

    state.currentPlayableList = visibleEntries.map(e => e.item);

    const activeCatObj = categories.find(c => c.id === state.activeCategoryId);
    if (categories.length === 0) {
      catBanner.innerHTML = "";
    } else if (activeCatObj && state.activeCategoryId !== "ALL") {
      catBanner.innerHTML = `
        <h3>${escapeHtml(activeCatObj.title)}</h3>
        <p>${escapeHtml(activeCatObj.desc || "")}</p>
      `;
    } else {
      catBanner.innerHTML = `
        <h3>${escapeHtml(state.view === "search" ? title : ui.showAllInModule)}</h3>
        <p>${visibleEntries.length} ${escapeHtml(ui.lessonsUnit)}</p>
      `;
    }

    if (!visibleEntries.length) {
      const isExamDebrief = state.view === "collection" && state.activeCollectionId === "exam";
      const emptyTitle = isExamDebrief ? ui.examEmptyTitle : ui.noResultsTitle;
      const emptySub = isExamDebrief ? ui.examEmptySub : ui.noResultsSub;
      gridEl.innerHTML = `
        <div style="grid-column:1/-1;padding:3rem 2rem;text-align:center;background:var(--bg-surface);border:1px dashed var(--border-color);border-radius:14px;">
          <strong style="display:block;font-size:1.08rem;color:var(--text-heading);margin-bottom:0.45rem;">${escapeHtml(emptyTitle)}</strong>
          <span style="font-size:0.88rem;color:var(--text-muted);">${escapeHtml(emptySub)}</span>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = visibleEntries.map((entry, idx) => {
      const item = entry.item;
      const copy = item[state.lang] || item.en;
      const isDone = state.reviewedIds.has(item.id);
      const stepNum = String(idx + 1).padStart(2, "0");

      const btnLabel = item.kind === "html"
        ? ui.openLesson
        : item.kind === "pdf"
          ? ui.openPdf
          : item.kind === "image"
            ? ui.openImage
            : ui.openDoc;

      const altBtnHtml = item.altItem
        ? `<button type="button" class="btn-alt-ver" data-alt-idx="${idx}" title="${escapeHtml(item.altItem.fileName)}">${escapeHtml(ui.altVersion)}</button>`
        : "";

      return `
        <article class="resource-card ${isDone ? "reviewed" : ""}">
          <div>
            <div class="resource-top-row">
              <span class="step-index-pill">#${stepNum}</span>
              <span class="resource-badge">${escapeHtml(copy.badge)}</span>
            </div>
            <h4 class="resource-title">${escapeHtml(copy.title)}</h4>
            <p class="resource-desc">${escapeHtml(copy.desc)}</p>
          </div>
          <div class="resource-actions">
            <button type="button" class="btn-launch" data-play-idx="${idx}">${escapeHtml(btnLabel)}</button>
            ${altBtnHtml}
            <button type="button" class="btn-check-done ${isDone ? "done" : ""}" data-done-id="${escapeHtml(item.id)}" title="${escapeHtml(ui.markDone)}">
              ${isDone ? "✓" : "○"}
            </button>
          </div>
        </article>
      `;
    }).join("");

    gridEl.querySelectorAll("[data-play-idx]").forEach(b => {
      b.addEventListener("click", () => launchLesson(parseInt(b.getAttribute("data-play-idx"), 10), false));
    });
    gridEl.querySelectorAll("[data-alt-idx]").forEach(b => {
      b.addEventListener("click", () => launchLesson(parseInt(b.getAttribute("data-alt-idx"), 10), true));
    });
    gridEl.querySelectorAll("[data-done-id]").forEach(b => {
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-done-id");
        if (state.reviewedIds.has(id)) state.reviewedIds.delete(id);
        else state.reviewedIds.add(id);
        safeStorage.set("howtoict_reviewed_v1", Array.from(state.reviewedIds));
        renderFocusedStudyView();
      });
    });
  }

  // ==========================================================================
  // RENDER CURRICULUM GUIDE PANEL (Single Language)
  // ==========================================================================
  function renderAboutGuide() {
    const isZh = state.lang === "zh";
    document.getElementById("about-guide-heading").textContent = isZh
      ? "HKDSE 資訊及通訊科技課程及評估架構（中四至中六）"
      : "HKDSE ICT Curriculum & Assessment Framework (S4–S6)";
    document.getElementById("about-guide-sub").textContent = isZh
      ? "建議總課時：250 小時（必修部分 144 小時 · 選修部分 76 小時 · 校本評核 SBA 30 小時）"
      : "Total Curriculum Time: 250 Hours (Compulsory 144 hrs · Elective 76 hrs · SBA 30 hrs)";
    document.getElementById("open-official-pdf-text").textContent = isZh
      ? "開啟官方《課程及評估指引》PDF"
      : "Open Official C&A Guide PDF";

    document.getElementById("assessment-table-slot").innerHTML = isZh
      ? `
        <table class="assessment-table">
          <thead>
            <tr><th>評核部分</th><th>涵蓋範圍</th><th>比重</th><th>考試時間</th><th>指定編程／查詢語言</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>卷一</strong></td><td>必修部分單元 A 至 E（1A 多項選擇題 + 1B 結構式試題）</td><td><strong>55%</strong></td><td>2 小時</td><td>Python / C++（虛擬碼及流程圖）</td></tr>
            <tr><td><strong>卷二甲 (2A)</strong></td><td>選修部分選項 A：數據庫</td><td rowspan="2"><strong>25%</strong></td><td rowspan="2">1 小時 30 分鐘</td><td>SQL（DDL、DML、連接、子查詢、視圖）</td></tr>
            <tr><td><strong>卷二乙 (2B)</strong></td><td>選修部分選項 B：網絡應用程式開發</td><td>HTML、CSS、JavaScript 及 PHP</td></tr>
            <tr><td><strong>校本評核 (SBA)</strong></td><td>校本實踐專題研習</td><td><strong>20%</strong></td><td>30 課時</td><td>數據庫及應用程式開發實踐</td></tr>
          </tbody>
        </table>
      `
      : `
        <table class="assessment-table">
          <thead>
            <tr><th>Component</th><th>Coverage</th><th>Weighting</th><th>Duration</th><th>Designated Languages</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Paper 1</strong></td><td>Compulsory Modules A–E (1A Multiple-Choice + 1B Structured)</td><td><strong>55%</strong></td><td>2 hours</td><td>Python / C++ (Pseudocode &amp; Flowcharts)</td></tr>
            <tr><td><strong>Paper 2A</strong></td><td>Elective Option A: Databases</td><td rowspan="2"><strong>25%</strong></td><td rowspan="2">1 hr 30 mins</td><td>SQL (DDL, DML, Joins, Subqueries, Views)</td></tr>
            <tr><td><strong>Paper 2B</strong></td><td>Elective Option B: Web Application Development</td><td>HTML, CSS, JavaScript &amp; PHP</td></tr>
            <tr><td><strong>SBA</strong></td><td>School-Based Practical Assessment</td><td><strong>20%</strong></td><td>30 hrs</td><td>Database &amp; Web Implementation</td></tr>
          </tbody>
        </table>
      `;
  }

  // ==========================================================================
  // VIEW ROUTING
  // ==========================================================================
  function renderMasterView() {
    applyAppearance();
    applyStaticStrings();

    document.querySelectorAll(".nav-btn[data-nav]").forEach(b => {
      b.classList.toggle("active", b.getAttribute("data-nav") === state.navTab);
    });

    const heroWrap = document.getElementById("hero-wrapper");
    const homeView = document.getElementById("home-overview-view");
    const studyView = document.getElementById("focused-study-view");
    const aboutView = document.getElementById("about-curriculum-view");

    if (state.view === "home") {
      heroWrap.style.display = "block";
      homeView.style.display = "block";
      studyView.style.display = "none";
      aboutView.style.display = "none";
      renderHomeOverview();
    } else if (state.view === "about") {
      heroWrap.style.display = "none";
      homeView.style.display = "none";
      studyView.style.display = "none";
      aboutView.style.display = "block";
      renderAboutGuide();
    } else {
      heroWrap.style.display = "none";
      homeView.style.display = "none";
      studyView.style.display = "block";
      aboutView.style.display = "none";
      renderFocusedStudyView();
    }
  }

  function openHomeView() {
    state.view = "home";
    state.navTab = "home";
    state.searchQuery = "";
    document.getElementById("global-topic-search").value = "";
    document.getElementById("clear-search-btn").classList.remove("visible");
    renderMasterView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openModuleView(moduleId) {
    const mod = CURRICULUM.modules.find(m => m.id === moduleId) || CURRICULUM.modules[0];
    state.view = "module";
    state.activeModuleId = mod.id;
    state.activeCategoryId = "";
    state.syllabusOpen = false;
    state.navTab = mod.part === "elective" ? "elective" : "compulsory";
    renderMasterView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openCollectionView(colId) {
    state.view = "collection";
    state.activeCollectionId = colId;
    state.activeCategoryId = "";
    state.navTab = colId;
    renderMasterView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==========================================================================
  // INTERACTIVE LESSON PLAYER
  // ==========================================================================
  async function launchLesson(index, useAlt) {
    const baseItem = state.currentPlayableList[index];
    if (!baseItem) return;
    state.currentPlayerIndex = index;

    const target = (useAlt && baseItem.altItem) ? baseItem.altItem : baseItem;
    const copy = baseItem[state.lang] || baseItem.en;

    if (target.kind === "doc") {
      const url = target.localUrl ? encodeURI(target.localUrl) : target.driveUrl;
      window.open(url, "_blank", "noopener");
      return;
    }

    const modal = document.getElementById("lesson-player-modal");
    const iframe = document.getElementById("lesson-player-iframe");
    const titleEl = document.getElementById("player-lesson-title");
    const markBtn = document.getElementById("player-mark-done-btn");

    titleEl.textContent = useAlt ? `${copy.title} (${t().altVersion})` : copy.title;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";

    document.getElementById("player-prev-btn").disabled = index <= 0;
    document.getElementById("player-next-btn").disabled = index >= state.currentPlayableList.length - 1;
    syncPlayerDoneBtn(baseItem.id, markBtn);

    iframe.removeAttribute("srcdoc");
    iframe.src = "about:blank";

    if (target.kind === "html") {
      const map = await ensureBundledHtmlLoaded();
      if (map && map[target.id]) {
        iframe.srcdoc = map[target.id];
        return;
      }
      if (target.localUrl) {
        iframe.src = encodeURI(target.localUrl);
      } else if (target.driveUrl) {
        iframe.src = target.driveUrl;
      }
    } else {
      if (window.BUNDLED_HTML_DEFLATE_B64 && target.driveUrl) {
        iframe.src = target.driveUrl;
      } else if (target.localUrl) {
        iframe.src = encodeURI(target.localUrl);
      } else if (target.driveUrl) {
        iframe.src = target.driveUrl;
      }
    }
  }

  function syncPlayerDoneBtn(id, btn) {
    const done = state.reviewedIds.has(id);
    btn.textContent = done ? `✓ ${t().markDone}` : t().markDone;
    btn.classList.toggle("done-active", done);
  }

  function closePlayer() {
    const modal = document.getElementById("lesson-player-modal");
    const iframe = document.getElementById("lesson-player-iframe");
    modal.classList.remove("open");
    iframe.removeAttribute("srcdoc");
    iframe.src = "about:blank";
    document.body.style.overflow = "";
  }

  async function openCurrentInNewTab() {
    const item = state.currentPlayableList[state.currentPlayerIndex];
    if (!item) return;
    if (item.kind === "html") {
      const map = await ensureBundledHtmlLoaded();
      if (map && map[item.id]) {
        const blob = new Blob([map[item.id]], { type: "text/html;charset=utf-8" });
        window.open(URL.createObjectURL(blob), "_blank");
        return;
      }
    }
    const url = (!window.BUNDLED_HTML_DEFLATE_B64 && item.localUrl) ? encodeURI(item.localUrl) : item.driveUrl;
    if (url) window.open(url, "_blank", "noopener");
  }

  // ==========================================================================
  // EVENT LISTENERS
  // ==========================================================================
  function bindEvents() {
    document.getElementById("brand-home-btn").addEventListener("click", openHomeView);
    document.getElementById("sidebar-back-btn").addEventListener("click", openHomeView);
    document.getElementById("guide-back-btn").addEventListener("click", openHomeView);

    document.querySelectorAll(".nav-btn[data-nav]").forEach(btn => {
      btn.addEventListener("click", () => {
        const nav = btn.getAttribute("data-nav");
        if (nav === "home") openHomeView();
        else if (nav === "compulsory") openModuleView("comp-a");
        else if (nav === "elective") openModuleView("elec-a");
        else if (nav === "about") {
          state.view = "about";
          state.navTab = "about";
          renderMasterView();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          openCollectionView(nav);
        }
      });
    });

    document.getElementById("cta-start-reviewing").addEventListener("click", () => {
      document.getElementById("home-overview-view").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("cta-curriculum-guide").addEventListener("click", () => {
      state.view = "about";
      state.navTab = "about";
      renderMasterView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    ["past-papers", "mock", "exam", "sba-notes"].forEach(col => {
      const b = document.getElementById(`quick-btn-${col}`);
      if (b) b.addEventListener("click", () => openCollectionView(col));
    });

    // Separate Chinese Toggle Button
    document.getElementById("lang-toggle-btn").addEventListener("click", () => {
      state.lang = state.lang === "en" ? "zh" : "en";
      safeStorage.set("howtoict_lang_v2", state.lang);
      renderMasterView();
    });

    // Appearance Popover Controls
    const pop = document.getElementById("appearance-popover");
    const popBtn = document.getElementById("appearance-toggle-btn");
    popBtn.addEventListener("click", e => {
      e.stopPropagation();
      const open = pop.classList.toggle("open");
      popBtn.setAttribute("aria-expanded", String(open));
    });
    document.getElementById("pop-close-btn").addEventListener("click", () => {
      pop.classList.remove("open");
      popBtn.setAttribute("aria-expanded", "false");
    });
    document.addEventListener("click", e => {
      if (!pop.contains(e.target) && e.target !== popBtn) {
        pop.classList.remove("open");
        popBtn.setAttribute("aria-expanded", "false");
      }
    });

    document.querySelectorAll("[data-set-theme]").forEach(b => {
      b.addEventListener("click", () => {
        state.theme = b.getAttribute("data-set-theme");
        safeStorage.set("howtoict_theme_v2", state.theme);
        applyAppearance();
      });
    });
    document.querySelectorAll("[data-set-font]").forEach(b => {
      b.addEventListener("click", () => {
        state.fontFamily = b.getAttribute("data-set-font");
        safeStorage.set("howtoict_font_v2", state.fontFamily);
        applyAppearance();
      });
    });
    document.querySelectorAll("[data-set-scale]").forEach(b => {
      b.addEventListener("click", () => {
        state.fontScale = b.getAttribute("data-set-scale");
        safeStorage.set("howtoict_scale_v2", state.fontScale);
        applyAppearance();
      });
    });
    document.querySelectorAll("[data-set-spacing]").forEach(b => {
      b.addEventListener("click", () => {
        state.spacing = b.getAttribute("data-set-spacing");
        safeStorage.set("howtoict_spacing_v2", state.spacing);
        applyAppearance();
      });
    });

    // Live Search
    const searchInput = document.getElementById("global-topic-search");
    const clearBtn = document.getElementById("clear-search-btn");
    searchInput.addEventListener("input", () => {
      const val = searchInput.value;
      clearBtn.classList.toggle("visible", val.length > 0);
      state.searchQuery = val;
      if (val.trim().length > 0) {
        state.view = "search";
        renderMasterView();
      } else {
        openHomeView();
      }
    });
    clearBtn.addEventListener("click", openHomeView);

    // Player Controls
    document.getElementById("player-close-btn").addEventListener("click", closePlayer);
    document.getElementById("player-open-tab-btn").addEventListener("click", openCurrentInNewTab);
    document.getElementById("player-prev-btn").addEventListener("click", () => {
      if (state.currentPlayerIndex > 0) launchLesson(state.currentPlayerIndex - 1, false);
    });
    document.getElementById("player-next-btn").addEventListener("click", () => {
      if (state.currentPlayerIndex < state.currentPlayableList.length - 1) {
        launchLesson(state.currentPlayerIndex + 1, false);
      }
    });
    document.getElementById("player-mark-done-btn").addEventListener("click", () => {
      const item = state.currentPlayableList[state.currentPlayerIndex];
      if (!item) return;
      if (state.reviewedIds.has(item.id)) state.reviewedIds.delete(item.id);
      else state.reviewedIds.add(item.id);
      safeStorage.set("howtoict_reviewed_v1", Array.from(state.reviewedIds));
      syncPlayerDoneBtn(item.id, document.getElementById("player-mark-done-btn"));
      if (state.view !== "home") renderFocusedStudyView();
    });
    document.getElementById("player-fullscreen-btn").addEventListener("click", () => {
      const shell = document.getElementById("player-modal-shell");
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (shell.requestFullscreen) shell.requestFullscreen().catch(() => {});
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        closePlayer();
        pop.classList.remove("open");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    renderMasterView();
  });
})();

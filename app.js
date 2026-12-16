/* ==========================================================================
   HOW TO ICT — Portal Application Logic, Interactive Player & Drive Live Sync
   ========================================================================== */

(function () {
  "use strict";

  // Optional default Google Apps Script Web App URL for automatic Google Drive sync.
  // Once deployed from Google_Drive_AutoSync_AppsScript.gs, paste the Web App URL here
  // (or via the "Drive Auto-Sync" modal in the portal UI).
  const DEFAULT_GAS_SYNC_URL = window.GOOGLE_APPS_SCRIPT_URL || "";

  const CURRICULUM = window.ICT_CURRICULUM;
  let RESOURCES = Array.isArray(window.ICT_RESOURCES) ? window.ICT_RESOURCES.slice() : [];

  // Decompressed standalone HTML cache (populated automatically in single-file / Google Sites build)
  let bundledHtmlMap = null;
  let bundleDecompressPromise = null;

  // Safe localStorage wrapper (never throws inside strict sandboxed iframes)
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
      } catch (_) {
        /* ignore in strict sandbox */
      }
    }
  };

  const state = {
    navTab: "home",            // home | compulsory | elective | resources | past-papers | about | mock | exam
    activeType: "module",      // module | collection | search
    activeId: "comp-a",        // comp-a..comp-e | elec-a..elec-b | collection key
    subtopicFilter: "ALL",
    searchQuery: "",
    syllabusOpen: false,
    reviewedIds: new Set(safeStorage.get("howtoict_reviewed_v1", [])),
    gasUrl: safeStorage.get("howtoict_gas_url_v1", DEFAULT_GAS_SYNC_URL) || DEFAULT_GAS_SYNC_URL,
    currentFilteredList: [],
    currentPlayerIndex: -1
  };

  function saveReviewed() {
    safeStorage.set("howtoict_reviewed_v1", Array.from(state.reviewedIds));
  }

  // Decompress embedded zlib/deflate base64 bundle if present (Standalone / Google Sites Embed mode)
  async function ensureBundledHtmlLoaded() {
    if (bundledHtmlMap) return bundledHtmlMap;
    if (!window.BUNDLED_HTML_DEFLATE_B64) {
      bundledHtmlMap = {};
      return bundledHtmlMap;
    }
    if (!bundleDecompressPromise) {
      bundleDecompressPromise = (async () => {
        try {
          const b64 = window.BUNDLED_HTML_DEFLATE_B64;
          const binStr = atob(b64);
          const bytes = new Uint8Array(binStr.length);
          for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);

          const ds = new DecompressionStream("deflate");
          const blob = new Blob([bytes]);
          const decompressedStream = blob.stream().pipeThrough(ds);
          const jsonText = await new Response(decompressedStream).text();
          bundledHtmlMap = JSON.parse(jsonText);
        } catch (err) {
          console.warn("Bundle decompression fallback:", err);
          bundledHtmlMap = {};
        }
        return bundledHtmlMap;
      })();
    }
    return bundleDecompressPromise;
  }

  // Folder-name to Curriculum Module auto-classifier (for newly uploaded Google Drive files!)
  function classifyDriveFolderToModule(folderName, fileName) {
    const f = (folderName || "").toLowerCase();
    const n = (fileName || "").toLowerCase();

    if (f.includes("compulsory a") || f.includes("information processing") || f.includes("multimedia")) {
      return { module: "comp-a", subtopic: f.includes("multimedia") ? "A.c Data Representation (Multimedia)" : "A. Information Processing (New Upload)", collections: ["compulsory", "resources"] };
    }
    if (f.includes("compulsory b") || f === "cs" || f.includes("computer system")) {
      return { module: "comp-b", subtopic: "B. Computer System Fundamentals", collections: ["compulsory", "resources"] };
    }
    if (f.includes("compulsory c") || f.includes("encryption") || f.includes("malware") || f.includes("internet")) {
      return { module: "comp-c", subtopic: "C. Internet & Security", collections: ["compulsory", "resources"] };
    }
    if (f.includes("compulsory d") || f.includes("program") || f.includes("python") || f.includes("algorithm")) {
      return { module: "comp-d", subtopic: "D. Computational Thinking & Programming", collections: ["compulsory", "resources"] };
    }
    if (f.includes("compulsory e") || f.includes("social")) {
      return { module: "comp-e", subtopic: "E. Social Implications", collections: ["compulsory", "resources"] };
    }
    if (f.includes("elective a") || f.includes("sql") || f.includes("database")) {
      return { module: "elec-a", subtopic: "2A. Databases & SQL", collections: ["elective", "resources"] };
    }
    if (f.includes("elective b") || f.includes("web") || f === "java" || f.includes("javascript") || f.includes("php")) {
      return { module: "elec-b", subtopic: "2B. Web Application Development", collections: ["elective", "resources"] };
    }
    if (f.includes("mock")) {
      return { module: "exam-hub", subtopic: "HKDSE Mock Examination Platforms", collections: ["mock", "exam", "resources"] };
    }
    if (f.includes("sba")) {
      return { module: "exam-hub", subtopic: "School-Based Assessment (SBA 20%)", collections: ["resources", "elective"] };
    }
    if (f.includes("dse") || f.includes("exam") || f.includes("past") || n.includes("dse")) {
      return { module: n.includes("2a") ? "elec-a" : "exam-hub", subtopic: "Past Paper & Exam Walkthroughs", collections: ["past-papers", "exam", "resources"] };
    }
    return { module: "comp-a", subtopic: folderName || "Uploaded Study Material", collections: ["resources"] };
  }

  function prettifyFilename(fileName) {
    return fileName
      .replace(/\.(html?|pdf|docx?|jpg|jpeg|png)$/i, "")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Live Google Drive Auto-Sync via deployed Google Apps Script Web App
  async function syncFromGoogleDrive(gasUrl, showAlert) {
    if (!gasUrl) return;
    const statusEl = document.getElementById("sync-status-label");
    if (statusEl) statusEl.textContent = "Syncing Drive...";
    try {
      const sep = gasUrl.includes("?") ? "&" : "?";
      const resp = await fetch(gasUrl + sep + "action=list", { method: "GET" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      if (!data || !Array.isArray(data.files)) throw new Error("Invalid response format");

      const existingIds = new Set(RESOURCES.map(r => r.id));
      let addedCount = 0;

      data.files.forEach(file => {
        if (existingIds.has(file.id)) return;
        const lower = (file.name || "").toLowerCase();
        if (lower.endsWith(".css") || lower.endsWith(".js")) return;

        const mapped = classifyDriveFolderToModule(file.folder, file.name);
        const kind = lower.endsWith(".html") || lower.endsWith(".htm")
          ? "html"
          : lower.endsWith(".pdf")
            ? "pdf"
            : (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png"))
              ? "image"
              : "doc";

        RESOURCES.unshift({
          id: file.id,
          fileName: file.name,
          driveFolder: file.folder || "WEB DEMO",
          module: mapped.module,
          alsoModules: [],
          subtopic: mapped.subtopic,
          title: file.title || prettifyFilename(file.name),
          titleZh: `Google Drive 最新上傳 (${file.folder || "WEB DEMO"})`,
          desc: `Auto-synced from Google Drive folder "${file.folder || "WEB DEMO"}".`,
          badge: "New Upload",
          collections: mapped.collections,
          kind: kind,
          sizeKB: Math.round((file.size || 0) / 1024 * 10) / 10,
          localUrl: "",
          driveUrl: `https://drive.google.com/file/d/${file.id}/preview`,
          fromLiveDrive: true
        });
        existingIds.add(file.id);
        addedCount++;
      });

      renderAll();
      if (statusEl) {
        statusEl.textContent = addedCount > 0 ? `Synced (+${addedCount} new)` : "Drive Synced ✓";
      }
      if (showAlert) {
        alert(`Google Drive Sync complete! Found ${data.files.length} files in Drive (${addedCount} newly added since build).`);
      }
    } catch (err) {
      console.warn("Google Drive live sync error:", err);
      if (statusEl) statusEl.textContent = "Drive Sync Setup";
      if (showAlert) {
        alert("Could not reach the Google Apps Script Web App URL. Make sure it is deployed with 'Who has access: Anyone'.");
      }
    }
  }

  // Count resources belonging to a module (primary or cross-listed)
  function getModuleResources(moduleId) {
    return RESOURCES.filter(
      r => r.module === moduleId || (Array.isArray(r.alsoModules) && r.alsoModules.includes(moduleId))
    );
  }

  function getCollectionResources(collectionKey) {
    if (collectionKey === "resources") return RESOURCES;
    return RESOURCES.filter(r => Array.isArray(r.collections) && r.collections.includes(collectionKey));
  }

  function getSearchResources(query) {
    const q = query.trim().toLowerCase();
    if (!q) return RESOURCES;
    return RESOURCES.filter(r => {
      const hay = `${r.title} ${r.titleZh} ${r.desc} ${r.subtopic} ${r.fileName} ${r.driveFolder} ${r.badge}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==========================================================================
  // RENDER CURRICULUM OVERVIEW CARDS (5 Compulsory + 2 Elective)
  // ==========================================================================
  function renderOverviewCards() {
    const compGrid = document.getElementById("compulsory-cards-grid");
    const elecGrid = document.getElementById("elective-cards-grid");
    if (!compGrid || !elecGrid) return;

    const compModules = CURRICULUM.modules.filter(m => m.part === "compulsory");
    const elecModules = CURRICULUM.modules.filter(m => m.part === "elective");

    const buildCard = mod => {
      const items = getModuleResources(mod.id);
      const isSelected = state.activeType === "module" && state.activeId === mod.id;
      return `
        <button
          type="button"
          id="card-${mod.id}"
          class="module-card ${mod.part} ${isSelected ? "selected" : ""}"
          data-module-id="${mod.id}"
          aria-label="${escapeHtml(mod.title)} ${escapeHtml(mod.titleZh)}"
        >
          <div>
            <div class="module-card-top">
              <span class="module-num">${escapeHtml(mod.num)}</span>
              <span class="module-count-pill">${items.length} lessons</span>
            </div>
            <h3 class="module-name-en">${escapeHtml(mod.title)}</h3>
            <p class="module-name-zh">${escapeHtml(mod.titleZh)}</p>
            <p class="module-summary">${escapeHtml(mod.shortSummary)}</p>
          </div>
          <span class="module-explore">Explore Topic <span aria-hidden="true">→</span></span>
        </button>
      `;
    };

    compGrid.innerHTML = compModules.map(buildCard).join("");
    elecGrid.innerHTML = elecModules.map(buildCard).join("");

    document.querySelectorAll(".module-card[data-module-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const modId = btn.getAttribute("data-module-id");
        selectModule(modId, true);
      });
    });

    // Update quick hubs counts & header stats
    const totalHtml = RESOURCES.filter(r => r.kind === "html").length;
    const totalEl = document.getElementById("stat-total-resources");
    const revEl = document.getElementById("stat-reviewed-count");
    if (totalEl) totalEl.innerHTML = `<strong>${totalHtml}</strong> Interactive HTML Labs · <strong>${RESOURCES.length}</strong> Total Files`;
    if (revEl) revEl.innerHTML = `Reviewed: <strong>${state.reviewedIds.size} / ${RESOURCES.length}</strong>`;

    ["past-papers", "mock", "exam", "resources"].forEach(col => {
      const cEl = document.getElementById(`quick-count-${col}`);
      if (cEl) cEl.textContent = getCollectionResources(col).length;
      const btnEl = document.getElementById(`quick-btn-${col}`);
      if (btnEl) {
        btnEl.classList.toggle("selected", state.activeType === "collection" && state.activeId === col);
      }
    });
  }

  // ==========================================================================
  // RENDER ACTIVE TOPIC / COLLECTION STUDY WORKSPACE
  // ==========================================================================
  function renderStudyWorkspace() {
    const aboutPanel = document.getElementById("about-curriculum-panel");
    const workspaceSection = document.getElementById("study-workspace-section");
    const overviewSection = document.getElementById("curriculum-overview-section");

    // Sync top navbar active button
    document.querySelectorAll(".nav-btn[data-nav]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-nav") === state.navTab);
    });

    if (state.navTab === "about") {
      aboutPanel.classList.add("active");
      workspaceSection.style.display = "none";
      overviewSection.style.display = "block";
      return;
    }

    aboutPanel.classList.remove("active");
    workspaceSection.style.display = "block";
    overviewSection.style.display = "block";

    let headerKicker = "";
    let headerTitle = "";
    let headerDesc = "";
    let isElectiveTheme = false;
    let metaPillsHtml = "";
    let syllabusHtml = "";
    let conceptDeckHtml = "";
    let baseList = [];

    if (state.activeType === "search" && state.searchQuery.trim() !== "") {
      baseList = getSearchResources(state.searchQuery);
      headerKicker = "Instant Topic & Lesson Search · 即時搜尋結果";
      headerTitle = `Search Results for "${state.searchQuery}"`;
      headerDesc = `Found ${baseList.length} matching study labs, past papers, or notes across Compulsory & Elective modules.`;
      metaPillsHtml = `<span class="meta-pill">${baseList.length} Matches</span>`;
    } else if (state.activeType === "module") {
      const mod = CURRICULUM.modules.find(m => m.id === state.activeId) || CURRICULUM.modules[0];
      isElectiveTheme = mod.part === "elective";
      baseList = getModuleResources(mod.id);
      headerKicker = mod.part === "compulsory"
        ? `Compulsory Part · Module ${mod.code} · 必修部分`
        : `Elective Part · Option ${mod.code} · 選修部分`;
      headerTitle = `${mod.title} | ${mod.titleZh}`;
      headerDesc = mod.description;
      metaPillsHtml = `
        <span class="meta-pill">⏱ ${mod.hours} Curriculum Hours</span>
        <span class="meta-pill">📝 ${escapeHtml(mod.paper)}</span>
        <span class="meta-pill">⚡ ${baseList.length} Study Materials</span>
      `;

      // Official HKDSE Subtopics & Learning Outcomes Accordion
      const topicBoxes = (mod.topics || []).map(t => `
        <div class="syllabus-topic-box">
          <h4>
            <span>${escapeHtml(t.code)} ${escapeHtml(t.name)}<br><small style="color:#94a3b8;font-weight:500;">${escapeHtml(t.nameZh)}</small></span>
            <span class="syllabus-hours">${t.hours}h</span>
          </h4>
          <ul>
            ${t.outcomes.map(o => `<li>${escapeHtml(o)}</li>`).join("")}
          </ul>
        </div>
      `).join("");

      syllabusHtml = `
        <div class="syllabus-details">
          <button type="button" id="toggle-syllabus-btn" class="syllabus-toggle-btn">
            <span>📖 Official HKDSE C&A Guide Learning Outcomes & Subtopics (${mod.topics.length} Topics)</span>
            <span id="syllabus-chevron">${state.syllabusOpen ? "▲ Hide" : "▼ Show"}</span>
          </button>
          <div id="syllabus-outcomes-grid" class="syllabus-grid ${state.syllabusOpen ? "open" : ""}">
            ${topicBoxes}
          </div>
        </div>
      `;

      if (Array.isArray(mod.conceptCards) && mod.conceptCards.length > 0) {
        conceptDeckHtml = `
          <div class="concept-deck">
            <strong style="color:#67e8f9;font-size:0.86rem;">💡 Quick HKDSE Exam Key-Clue Summary — ${escapeHtml(mod.title)}</strong>
            <div class="concept-cards-grid">
              ${mod.conceptCards.map(c => `
                <div class="concept-flashcard">
                  <h4>${escapeHtml(c.title)}</h4>
                  <p>${escapeHtml(c.body).replace(/\n/g, "<br>")}</p>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }
    } else {
      const colKey = state.activeId;
      const colMeta = CURRICULUM.collections[colKey] || CURRICULUM.collections["resources"];
      isElectiveTheme = colKey === "elective" || colKey === "mock" || colKey === "exam";
      baseList = getCollectionResources(colKey);
      headerKicker = colMeta.kicker;
      headerTitle = colMeta.title;
      headerDesc = colMeta.desc;
      metaPillsHtml = `<span class="meta-pill">📚 ${baseList.length} Categorized Items</span>`;
    }

    // Build subtopic filter tabs from baseList
    const subtopics = ["ALL"];
    baseList.forEach(item => {
      if (item.subtopic && !subtopics.includes(item.subtopic)) {
        subtopics.push(item.subtopic);
      }
    });
    if (!subtopics.includes(state.subtopicFilter)) {
      state.subtopicFilter = "ALL";
    }

    const filteredList = state.subtopicFilter === "ALL"
      ? baseList
      : baseList.filter(r => r.subtopic === state.subtopicFilter);

    state.currentFilteredList = filteredList;

    const headerCard = document.getElementById("workspace-header-card");
    headerCard.className = `workspace-header-card ${isElectiveTheme ? "elective-theme" : ""}`;
    headerCard.innerHTML = `
      <div class="workspace-top-row">
        <div>
          <div class="workspace-kicker">${escapeHtml(headerKicker)}</div>
          <h2 class="workspace-title">${escapeHtml(headerTitle)}</h2>
          <p class="workspace-desc">${escapeHtml(headerDesc)}</p>
        </div>
        <div class="workspace-meta-pills">${metaPillsHtml}</div>
      </div>
      ${syllabusHtml}
    `;

    const toggleBtn = document.getElementById("toggle-syllabus-btn");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        state.syllabusOpen = !state.syllabusOpen;
        const grid = document.getElementById("syllabus-outcomes-grid");
        const chev = document.getElementById("syllabus-chevron");
        if (grid) grid.classList.toggle("open", state.syllabusOpen);
        if (chev) chev.textContent = state.syllabusOpen ? "▲ Hide" : "▼ Show";
      });
    }

    document.getElementById("concept-deck-slot").innerHTML = conceptDeckHtml;

    // Render Subtopic Filter Pills
    const filterContainer = document.getElementById("subtopic-filter-bar");
    filterContainer.className = `filter-bar ${isElectiveTheme ? "elective-mode" : ""}`;
    if (subtopics.length > 2) {
      filterContainer.innerHTML = `
        <div class="subtopic-pills">
          ${subtopics.map(st => {
            const count = st === "ALL" ? baseList.length : baseList.filter(x => x.subtopic === st).length;
            const label = st === "ALL" ? `All Topics (${count})` : `${st} (${count})`;
            return `<button type="button" class="subtopic-pill ${state.subtopicFilter === st ? "active" : ""}" data-subtopic="${escapeHtml(st)}">${escapeHtml(label)}</button>`;
          }).join("")}
        </div>
      `;
      filterContainer.querySelectorAll(".subtopic-pill").forEach(btn => {
        btn.addEventListener("click", () => {
          state.subtopicFilter = btn.getAttribute("data-subtopic");
          renderStudyWorkspace();
        });
      });
    } else {
      filterContainer.innerHTML = "";
    }

    // Render Lesson Cards Grid
    const gridEl = document.getElementById("resources-cards-grid");
    if (filteredList.length === 0) {
      gridEl.innerHTML = `
        <div style="grid-column:1/-1;padding:2.4rem;text-align:center;background:#121b2d;border:1px dashed #2b3f63;border-radius:12px;">
          <p style="margin:0 0 0.5rem;font-size:1.05rem;font-weight:700;color:#fff;">No matching lessons found</p>
          <p style="margin:0;color:#94a3b8;font-size:0.86rem;">Try clearing the search box or upload new HTML files to your Google Drive WEB DEMO folder.</p>
        </div>
      `;
      return;
    }

    gridEl.innerHTML = filteredList.map((item, index) => {
      const isElecCard = item.module === "elec-a" || item.module === "elec-b" || isElectiveTheme;
      const isDone = state.reviewedIds.has(item.id);
      const actionLabel = item.kind === "html"
        ? "▶ Launch Interactive Lesson"
        : item.kind === "pdf"
          ? "📄 Open PDF Notes"
          : item.kind === "image"
            ? "🖼 View Diagram"
            : "📥 Open Worksheet";

      return `
        <article class="resource-card ${isElecCard ? "elective-card" : ""} ${isDone ? "reviewed" : ""}">
          <div>
            <div class="resource-meta-top">
              <span class="resource-subtopic-tag">${escapeHtml(item.subtopic)}</span>
              <span class="resource-kind-badge ${item.kind === "pdf" ? "kind-pdf" : ""}">${escapeHtml(item.badge || item.kind.toUpperCase())}</span>
            </div>
            <h3 class="resource-title">${escapeHtml(item.title)}</h3>
            <p class="resource-title-zh">${escapeHtml(item.titleZh)}</p>
            <p class="resource-desc">${escapeHtml(item.desc)}</p>
          </div>
          <div class="resource-actions">
            <button type="button" class="btn-launch" data-launch-idx="${index}">
              ${actionLabel}
            </button>
            <button
              type="button"
              class="btn-check-done ${isDone ? "done" : ""}"
              data-toggle-done="${escapeHtml(item.id)}"
              title="Mark as reviewed"
            >
              ${isDone ? "✓ Done" : "✓"}
            </button>
          </div>
        </article>
      `;
    }).join("");

    gridEl.querySelectorAll("[data-launch-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-launch-idx"), 10);
        openLessonInPlayer(idx);
      });
    });

    gridEl.querySelectorAll("[data-toggle-done]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-toggle-done");
        if (state.reviewedIds.has(id)) state.reviewedIds.delete(id);
        else state.reviewedIds.add(id);
        saveReviewed();
        renderAll();
      });
    });
  }

  // ==========================================================================
  // INTERACTIVE LESSON PLAYER (Supports srcdoc, local file, Drive sync & PDF)
  // ==========================================================================
  async function openLessonInPlayer(index) {
    const item = state.currentFilteredList[index];
    if (!item) return;
    state.currentPlayerIndex = index;

    // For DOCX files, open Drive preview / download directly
    if (item.kind === "doc") {
      const targetUrl = item.localUrl ? encodeURI(item.localUrl) : item.driveUrl;
      window.open(targetUrl, "_blank", "noopener");
      return;
    }

    const modal = document.getElementById("lesson-player-modal");
    const iframe = document.getElementById("lesson-player-iframe");
    const titleEl = document.getElementById("player-lesson-title");
    const subEl = document.getElementById("player-lesson-subtitle");
    const markBtn = document.getElementById("player-mark-done-btn");
    const prevBtn = document.getElementById("player-prev-btn");
    const nextBtn = document.getElementById("player-next-btn");

    titleEl.textContent = item.title;
    subEl.textContent = `${item.titleZh} · ${item.subtopic} (${item.fileName})`;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";

    prevBtn.disabled = index <= 0;
    nextBtn.disabled = index >= state.currentFilteredList.length - 1;
    updatePlayerDoneButton(item.id, markBtn);

    // Clear previous frame cleanly
    iframe.removeAttribute("srcdoc");
    iframe.src = "about:blank";

    if (item.kind === "html") {
      // 1. Check in-memory uploaded / synced HTML
      if (item._rawHtml) {
        iframe.srcdoc = item._rawHtml;
        return;
      }
      // 2. Check embedded compressed bundle (Google Sites standalone build)
      const map = await ensureBundledHtmlLoaded();
      if (map && map[item.id]) {
        iframe.srcdoc = map[item.id];
        return;
      }
      // 3. Check Live Google Drive Apps Script Sync for newly uploaded Drive HTML files
      if (item.fromLiveDrive && state.gasUrl) {
        iframe.srcdoc = `<div style="font-family:sans-serif;padding:2.5rem;text-align:center;color:#334155;">Loading interactive lesson from Google Drive...</div>`;
        try {
          const sep = state.gasUrl.includes("?") ? "&" : "?";
          const r = await fetch(`${state.gasUrl}${sep}action=file&id=${encodeURIComponent(item.id)}`);
          const payload = await r.json();
          if (payload && payload.html) {
            item._rawHtml = payload.html;
            iframe.srcdoc = payload.html;
            return;
          }
        } catch (e) {
          console.warn("Live file fetch failed:", e);
        }
      }
      // 4. Standard multi-file hosted mode
      if (item.localUrl) {
        iframe.src = encodeURI(item.localUrl);
      } else if (item.driveUrl) {
        iframe.src = item.driveUrl;
      }
    } else if (item.kind === "pdf" || item.kind === "image") {
      // In Google Sites standalone mode (no localUrl folder), use Google Drive preview URL
      if (window.BUNDLED_HTML_DEFLATE_B64 && item.driveUrl) {
        iframe.src = item.driveUrl;
      } else if (item.localUrl) {
        iframe.src = encodeURI(item.localUrl);
      } else if (item.driveUrl) {
        iframe.src = item.driveUrl;
      }
    }
  }

  function updatePlayerDoneButton(itemId, btn) {
    const done = state.reviewedIds.has(itemId);
    btn.textContent = done ? "✓ Reviewed" : "Mark Reviewed";
    btn.classList.toggle("primary", done);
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
    const item = state.currentFilteredList[state.currentPlayerIndex];
    if (!item) return;

    if (item.kind === "html") {
      const map = await ensureBundledHtmlLoaded();
      const raw = item._rawHtml || (map && map[item.id]);
      if (raw) {
        const blob = new Blob([raw], { type: "text/html;charset=utf-8" });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, "_blank");
        return;
      }
    }
    if (window.BUNDLED_HTML_DEFLATE_B64 && item.driveUrl) {
      window.open(item.driveUrl, "_blank", "noopener");
    } else if (item.localUrl) {
      window.open(encodeURI(item.localUrl), "_blank", "noopener");
    } else if (item.driveUrl) {
      window.open(item.driveUrl, "_blank", "noopener");
    }
  }

  // ==========================================================================
  // NAVIGATION & INTERACTION BINDINGS
  // ==========================================================================
  function selectModule(moduleId, shouldScroll) {
    const mod = CURRICULUM.modules.find(m => m.id === moduleId);
    state.activeType = "module";
    state.activeId = moduleId;
    state.subtopicFilter = "ALL";
    state.searchQuery = "";
    const searchInput = document.getElementById("global-topic-search");
    if (searchInput) searchInput.value = "";
    document.getElementById("clear-search-btn").classList.remove("visible");

    state.navTab = mod && mod.part === "elective" ? "elective" : (state.navTab === "about" ? "home" : state.navTab);
    if (state.navTab !== "compulsory" && state.navTab !== "elective") {
      state.navTab = "home";
    }
    renderAll();
    if (shouldScroll) {
      document.getElementById("study-workspace-section").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function selectCollection(colKey, navKey, shouldScroll) {
    state.navTab = navKey;
    state.activeType = "collection";
    state.activeId = colKey;
    state.subtopicFilter = "ALL";
    state.searchQuery = "";
    const searchInput = document.getElementById("global-topic-search");
    if (searchInput) searchInput.value = "";
    document.getElementById("clear-search-btn").classList.remove("visible");

    renderAll();
    if (shouldScroll) {
      document.getElementById("study-workspace-section").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderAll() {
    renderOverviewCards();
    renderStudyWorkspace();
  }

  function bindEvents() {
    // Brand logo -> Home
    document.getElementById("brand-home-btn").addEventListener("click", () => {
      state.navTab = "home";
      state.activeType = "module";
      state.activeId = "comp-a";
      state.subtopicFilter = "ALL";
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Top Navigation Buttons
    document.querySelectorAll(".nav-btn[data-nav]").forEach(btn => {
      btn.addEventListener("click", () => {
        const nav = btn.getAttribute("data-nav");
        if (nav === "home") {
          state.navTab = "home";
          state.activeType = "module";
          state.activeId = "comp-a";
          state.subtopicFilter = "ALL";
          renderAll();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (nav === "about") {
          state.navTab = "about";
          renderAll();
          document.getElementById("about-curriculum-panel").scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          selectCollection(nav, nav, true);
        }
      });
    });

    // Hero CTA Buttons
    document.getElementById("cta-start-reviewing").addEventListener("click", () => {
      document.getElementById("curriculum-overview-section").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.getElementById("cta-curriculum-guide").addEventListener("click", () => {
      state.navTab = "about";
      renderAll();
      document.getElementById("about-curriculum-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Quick Hub Buttons
    ["past-papers", "mock", "exam", "resources"].forEach(col => {
      const btn = document.getElementById(`quick-btn-${col}`);
      if (btn) {
        btn.addEventListener("click", () => selectCollection(col, col, true));
      }
    });

    // Live Search Input
    const searchInput = document.getElementById("global-topic-search");
    const clearBtn = document.getElementById("clear-search-btn");
    searchInput.addEventListener("input", () => {
      const val = searchInput.value;
      clearBtn.classList.toggle("visible", val.length > 0);
      state.searchQuery = val;
      if (val.trim().length > 0) {
        if (state.navTab === "about") state.navTab = "home";
        state.activeType = "search";
        state.subtopicFilter = "ALL";
        renderStudyWorkspace();
      } else {
        state.activeType = "module";
        state.activeId = "comp-a";
        renderAll();
      }
    });

    searchInput.addEventListener("keydown", e => {
      if (e.key === "Enter" && searchInput.value.trim().length > 0) {
        document.getElementById("study-workspace-section").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      clearBtn.classList.remove("visible");
      state.searchQuery = "";
      state.activeType = "module";
      state.activeId = "comp-a";
      renderAll();
    });

    // Player Modal Controls
    document.getElementById("player-close-btn").addEventListener("click", closePlayer);
    document.getElementById("player-open-tab-btn").addEventListener("click", openCurrentInNewTab);
    document.getElementById("player-prev-btn").addEventListener("click", () => {
      if (state.currentPlayerIndex > 0) openLessonInPlayer(state.currentPlayerIndex - 1);
    });
    document.getElementById("player-next-btn").addEventListener("click", () => {
      if (state.currentPlayerIndex < state.currentFilteredList.length - 1) {
        openLessonInPlayer(state.currentPlayerIndex + 1);
      }
    });
    document.getElementById("player-mark-done-btn").addEventListener("click", () => {
      const item = state.currentFilteredList[state.currentPlayerIndex];
      if (!item) return;
      if (state.reviewedIds.has(item.id)) state.reviewedIds.delete(item.id);
      else state.reviewedIds.add(item.id);
      saveReviewed();
      updatePlayerDoneButton(item.id, document.getElementById("player-mark-done-btn"));
      renderAll();
    });
    document.getElementById("player-fullscreen-btn").addEventListener("click", () => {
      const shell = document.getElementById("player-modal-shell");
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      } else if (shell.requestFullscreen) {
        shell.requestFullscreen().catch(() => {});
      }
    });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        closePlayer();
        document.getElementById("teacher-sync-modal").classList.remove("open");
      }
    });

    // Teacher Upload & Google Drive Auto-Sync Modal
    const syncModal = document.getElementById("teacher-sync-modal");
    const gasInput = document.getElementById("gas-webapp-url-input");
    if (gasInput) gasInput.value = state.gasUrl;

    document.querySelectorAll("[data-open-sync-modal]").forEach(el => {
      el.addEventListener("click", () => syncModal.classList.add("open"));
    });
    document.getElementById("close-sync-modal-btn").addEventListener("click", () => {
      syncModal.classList.remove("open");
    });
    document.getElementById("save-sync-url-btn").addEventListener("click", () => {
      const url = gasInput.value.trim();
      state.gasUrl = url;
      safeStorage.set("howtoict_gas_url_v1", url);
      if (url) syncFromGoogleDrive(url, true);
      else alert("Cleared custom sync URL.");
    });

    // Local HTML Instant Preview Tester for Teachers
    const filePicker = document.getElementById("local-html-file-input");
    const targetModSelect = document.getElementById("local-html-module-select");
    filePicker.addEventListener("change", e => {
      const files = Array.from(e.target.files || []);
      if (!files.length) return;
      const chosenModule = targetModSelect.value || "comp-a";
      const modObj = CURRICULUM.modules.find(m => m.id === chosenModule);

      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = ev => {
          const htmlContent = String(ev.target.result || "");
          const titleMatch = htmlContent.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
          const cleanTitle = titleMatch
            ? titleMatch[1].replace(/\s+/g, " ").trim()
            : prettifyFilename(file.name);
          const newId = "preview-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
          RESOURCES.unshift({
            id: newId,
            fileName: file.name,
            driveFolder: "Teacher Instant Preview",
            module: chosenModule,
            alsoModules: [],
            subtopic: modObj ? `${modObj.code} Newly Added HTML` : "Newly Added HTML",
            title: cleanTitle,
            titleZh: `即時預覽教材 (${file.name})`,
            desc: "Loaded via Teacher Instant HTML Preview. Upload this file to your WEB DEMO Google Drive folder to share with all students.",
            badge: "New HTML",
            collections: [modObj && modObj.part === "elective" ? "elective" : "compulsory", "resources"],
            kind: "html",
            sizeKB: Math.round(file.size / 1024 * 10) / 10,
            localUrl: "",
            driveUrl: "",
            _rawHtml: htmlContent
          });
          syncModal.classList.remove("open");
          selectModule(chosenModule, true);
        };
        reader.readAsText(file);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    renderAll();
    if (state.gasUrl) {
      syncFromGoogleDrive(state.gasUrl, false);
    }
  });
})();

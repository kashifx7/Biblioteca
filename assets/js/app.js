(function () {
  "use strict";

  const {
    getAllCourses,
    getCourse,
    loadTopicScript,
    isTopicCompleted,
    toggleTopicCompleted,
    setModuleCompleted,
    getModuleCompletionStats,
    saveTopicScroll,
    getTopicScroll,
    setLastVisited,
    getLastVisited,
    renderOverview,
    renderLesson,
    renderUpcoming,
    escapeHtml,
  } = window.Biblioteca;

  const CHECK_ICON_SVG =
    '<svg aria-hidden="true" width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>';

  const shell = document.getElementById("app-shell");
  const sidebar = document.getElementById("sidebar");
  const workspace = document.getElementById("workspace");
  const backdrop = document.getElementById("sidebar-backdrop");
  const toggleBtn = document.getElementById("sidebar-toggle");
  const closeMobileBtn = document.getElementById("sidebar-close-mobile");
  const courseSelect = document.getElementById("course-select");
  const searchInput = document.getElementById("topic-search");
  const sidebarNav = document.getElementById("sidebar-nav");
  const mainContent = document.getElementById("main-content");
  const breadcrumb = document.getElementById("breadcrumb");
  const overviewBtn = document.getElementById("overview-btn");
  const continueBtn = document.getElementById("continue-btn");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const sidebarContinueBtn = document.getElementById("sidebar-continue-btn");
  const sidebarContinueTitle = document.getElementById("sidebar-continue-title");
  const sidebarContinueMeta = document.getElementById("sidebar-continue-meta");
  const resumeBar = document.getElementById("resume-bar");
  const resumeBarText = document.getElementById("resume-bar-text");
  const resumeTopBtn = document.getElementById("resume-top-btn");
  const resumeDismissBtn = document.getElementById("resume-dismiss-btn");
  const brandHome = document.getElementById("brand-home");
  const progressLabel = document.getElementById("progress-label");
  const progressPublished = document.getElementById("progress-published");
  const progressFill = document.getElementById("progress-fill");
  const progressBarWrap = document.getElementById("progress-bar-wrap");

  const mobileQuery = window.matchMedia("(max-width: 960px)");
  const SIDEBAR_PREF_KEY = "biblioteca_sidebar_collapsed_v1";
  const TRACK_PREF_KEY = "biblioteca_last_course_v1";

  let activeCourseId = null;
  let activeTopicId = null; // null means Course Overview
  let previousTopicId = null; // last topic before jumping to another topic to look something up
  let expandedModules = new Set();
  let filterQuery = "";

  function getCourseLabels(course) {
    return {
      isChat: Boolean(course && course.layout === "chat"),
      unit: (course && course.unitLabel) || "Module",
      unitPlural: (course && course.unitPlural) || "Modules",
      item: (course && course.itemLabel) || "Topic",
      itemPlural: (course && course.itemPlural) || "Topics",
      shortPrefix: (course && course.itemShortPrefix) || "T",
    };
  }

  function getSavedTrack(courses) {
    try {
      const id = localStorage.getItem(TRACK_PREF_KEY);
      if (id && courses.some((c) => c.id === id)) return id;
    } catch {
      // ignore
    }
    return null;
  }

  function saveActiveTrack(courseId) {
    try {
      localStorage.setItem(TRACK_PREF_KEY, courseId);
    } catch {
      // ignore
    }
  }

  function syncCourseChrome(course) {
    if (!course) return;
    const labels = getCourseLabels(course);
    const pillCode = document.getElementById("track-pill-code");
    if (pillCode) {
      pillCode.textContent = course.id;
    }
    if (searchInput) {
      searchInput.placeholder = labels.isChat
        ? "Filter sets (e.g. Lag, Replication, Throughput)..."
        : "Filter topics (e.g. JVM, HashMap, JPA)...";
    }
    if (overviewBtn) {
      overviewBtn.title = labels.unit + " Roadmap";
    }
  }
  let isRestoringScroll = false;
  let scrollSaveTimer = null;
  let navGeneration = 0;

  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  function isMobile() {
    return mobileQuery.matches;
  }

  // Responsive sidebar & mobile drawer accessibility state
  function syncSidebarSemantics() {
    if (isMobile()) {
      const open = shell.classList.contains("mobile-drawer-open");
      sidebar.setAttribute("role", "dialog");
      sidebar.setAttribute("aria-modal", open ? "true" : "false");
      toggleBtn.setAttribute("aria-expanded", String(open));
      backdrop.hidden = !open;
      workspace.inert = open;
    } else {
      shell.classList.remove("mobile-drawer-open");
      sidebar.removeAttribute("role");
      sidebar.removeAttribute("aria-modal");
      backdrop.hidden = true;
      workspace.inert = false;
      const collapsed = shell.classList.contains("sidebar-collapsed");
      toggleBtn.setAttribute("aria-expanded", String(!collapsed));
    }
  }

  function openMobileDrawer() {
    shell.classList.add("mobile-drawer-open");
    syncSidebarSemantics();
    closeMobileBtn.focus({ preventScroll: true });
  }

  function closeMobileDrawer(restoreFocus) {
    if (!shell.classList.contains("mobile-drawer-open")) return;
    shell.classList.remove("mobile-drawer-open");
    syncSidebarSemantics();
    if (restoreFocus) toggleBtn.focus({ preventScroll: true });
  }

  function toggleSidebar() {
    if (isMobile()) {
      if (shell.classList.contains("mobile-drawer-open")) {
        closeMobileDrawer(true);
      } else {
        openMobileDrawer();
      }
    } else {
      const collapsed = shell.classList.toggle("sidebar-collapsed");
      try {
        localStorage.setItem(SIDEBAR_PREF_KEY, collapsed ? "1" : "0");
      } catch {
        // ignore
      }
      syncSidebarSemantics();
    }
  }

  function getFlatTopics(course) {
    const flat = [];
    course.modules.forEach((mod) => {
      mod.topics.forEach((topic) => {
        flat.push({ topic, module: mod });
      });
    });
    return flat;
  }

  function findTopicInCourse(course, topicId) {
    if (!course || !topicId) return null;
    return getFlatTopics(course).find((x) => x.topic.id === topicId) || null;
  }

  function getCurrentSectionHeading() {
    const turns = mainContent.querySelectorAll(".chat-turn");
    if (turns.length) {
      let currentTurn = "";
      const threshold = window.scrollY + 140;
      for (let i = 0; i < turns.length; i++) {
        const t = turns[i];
        const top = t.getBoundingClientRect().top + window.scrollY;
        if (top <= threshold) {
          const num = t.dataset.turnIndex;
          if (num) currentTurn = "Q" + num;
        } else {
          break;
        }
      }
      return currentTurn;
    }
    const headings = mainContent.querySelectorAll("h2, h3");
    let current = "";
    const threshold = window.scrollY + 120;
    for (let i = 0; i < headings.length; i++) {
      const h = headings[i];
      const top = h.getBoundingClientRect().top + window.scrollY;
      if (top <= threshold) {
        current = (h.textContent || "").trim();
      } else {
        break;
      }
    }
    return current;
  }

  function flushCurrentScrollPosition() {
    if (isRestoringScroll || !activeCourseId || !activeTopicId) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const y = Math.max(0, window.scrollY);
    const pct = Math.min(100, Math.round((y / maxScroll) * 100));
    const heading = y > 24 ? getCurrentSectionHeading() : "";
    saveTopicScroll(activeCourseId, activeTopicId, y, pct, heading);
  }

  function syncTopScrollButton() {
    if (!scrollTopBtn) return;
    scrollTopBtn.hidden = window.scrollY < 320;
  }

  function hideResumeBar() {
    if (resumeBar) resumeBar.hidden = true;
  }

  function showResumeBar(saved) {
    if (!resumeBar || !resumeBarText || !saved || saved.y <= 24) {
      hideResumeBar();
      return;
    }
    const parts = ["Resumed where you left off"];
    if (saved.pct > 0) parts.push(saved.pct + "%");
    if (saved.heading) parts.push(saved.heading);
    resumeBarText.textContent = parts.join(" · ");
    resumeBar.hidden = false;
  }

  function restoreTopicScroll(courseId, topicId, generation) {
    const saved = getTopicScroll(courseId, topicId);
    const targetY = saved && saved.y > 24 ? saved.y : 0;

    isRestoringScroll = true;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (generation !== navGeneration) {
          isRestoringScroll = false;
          return;
        }
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const clampedY = Math.min(targetY, maxScroll);
        window.scrollTo({ top: clampedY, behavior: "instant" });
        syncTopScrollButton();
        if (clampedY > 24) {
          showResumeBar(saved);
        } else {
          hideResumeBar();
        }
        setTimeout(() => {
          isRestoringScroll = false;
        }, 80);
      });
    });
  }

  function updateContinueControls(course) {
    if (!course) return;
    let targetEntry = null;
    let mode = null; // "return" when viewing another topic, "resume" when on overview

    if (activeTopicId && previousTopicId && previousTopicId !== activeTopicId) {
      targetEntry = findTopicInCourse(course, previousTopicId);
      mode = "return";
    } else if (!activeTopicId) {
      const last = getLastVisited(course.id);
      if (last && last.topicId) {
        targetEntry = findTopicInCourse(course, last.topicId);
        mode = "resume";
      }
    }

    if (!targetEntry) {
      if (continueBtn) continueBtn.hidden = true;
      if (sidebarContinueBtn) sidebarContinueBtn.hidden = true;
      return;
    }

    const labels = getCourseLabels(course);
    const saved = getTopicScroll(course.id, targetEntry.topic.id);
    const pctText = saved && saved.y > 24 && saved.pct > 0 ? saved.pct + "%" : "";
    const headingText = saved && saved.heading ? saved.heading : labels.unit + " " + targetEntry.module.number;
    const tooltip =
      (mode === "return" ? "Return to " : "Continue ") +
      labels.item +
      " " +
      targetEntry.topic.number +
      ": " +
      targetEntry.topic.title +
      (pctText ? " (" + pctText + ")" : "");

    if (continueBtn) {
      continueBtn.hidden = false;
      continueBtn.dataset.targetTopicId = targetEntry.topic.id;
      continueBtn.title = tooltip;
      continueBtn.textContent =
        (mode === "return" ? "← Return " + labels.shortPrefix : "Continue · " + labels.shortPrefix) +
        targetEntry.topic.number +
        (pctText ? " (" + pctText + ")" : "");
    }

    if (sidebarContinueBtn && sidebarContinueTitle && sidebarContinueMeta) {
      sidebarContinueBtn.hidden = false;
      sidebarContinueBtn.dataset.targetTopicId = targetEntry.topic.id;
      const kickerEl = sidebarContinueBtn.querySelector(".sidebar-continue-kicker");
      if (kickerEl) {
        kickerEl.textContent =
          mode === "return"
            ? "Return to previous " + labels.item.toLowerCase()
            : "Continue where you left off";
      }
      sidebarContinueTitle.textContent =
        labels.item + " " + targetEntry.topic.number + ": " + targetEntry.topic.title;
      sidebarContinueMeta.textContent = pctText ? pctText + " · " + headingText : headingText;
    }
  }

  function updateProgress(course) {
    const labels = getCourseLabels(course);
    const flat = getFlatTopics(course);
    const total = flat.length;
    const ready = flat.filter((x) => Boolean(x.topic.file)).length;
    const completed = flat.filter((x) => isTopicCompleted(course.id, x.topic.id)).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    progressLabel.textContent = completed + " of " + total + " completed";
    if (labels.isChat) {
      const totalTurns = flat.reduce((sum, x) => sum + (Number(x.topic.turnCount) || 0), 0);
      progressPublished.textContent = totalTurns + " Q&As";
    } else {
      progressPublished.textContent = ready + " ready";
    }
    progressFill.style.width = pct + "%";
    progressBarWrap.setAttribute("aria-valuenow", String(pct));
  }

  function syncActiveLessonCompletionUi(course) {
    if (!activeTopicId) return;
    const labels = getCourseLabels(course);
    const done = isTopicCompleted(course.id, activeTopicId);
    const topBtn = document.getElementById("lesson-complete-btn");
    if (topBtn) {
      topBtn.classList.toggle("is-done", done);
      topBtn.setAttribute("aria-pressed", String(done));
      topBtn.textContent = done ? "✓ Completed" : "Mark " + labels.item + " Completed";
    }
    const finishBtn = document.getElementById("lesson-finish-continue-btn");
    if (finishBtn) {
      const flat = getFlatTopics(course);
      const idx = flat.findIndex((x) => x.topic.id === activeTopicId);
      const nextTopic = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1].topic : null;
      if (nextTopic) {
        finishBtn.textContent = done
          ? "✓ Completed · Continue to " + labels.item + " " + nextTopic.number + " →"
          : "✓ Mark Completed & Continue to " + labels.item + " " + nextTopic.number + " →";
      }
    }
  }

  function handleProgressChanged(course) {
    updateProgress(course);
    renderSidebarNav(course);
    syncActiveLessonCompletionUi(course);
    if (!activeTopicId) {
      const keepY = window.scrollY;
      renderOverview(
        mainContent,
        course,
        (tid) => navigateToTopic(course.id, tid),
        () => handleProgressChanged(course)
      );
      window.scrollTo({ top: keepY, behavior: "instant" });
    }
  }

  function renderSidebarNav(course) {
    const prevSidebarScroll = sidebarNav.scrollTop;
    sidebarNav.innerHTML = "";
    const q = filterQuery.trim().toLowerCase();
    const labels = getCourseLabels(course);

    course.modules.forEach((mod) => {
      if (labels.isChat) {
        const chatItem = mod.topics && mod.topics[0];
        if (!chatItem) return;
        const matchesChat =
          !q ||
          mod.title.toLowerCase().includes(q) ||
          ("set " + mod.number).includes(q) ||
          String(mod.number) === q ||
          (mod.subtitle && mod.subtitle.toLowerCase().includes(q));
        if (!matchesChat) return;

        const done = isTopicCompleted(course.id, chatItem.id);
        const active = activeTopicId === chatItem.id;
        const savedScroll = getTopicScroll(course.id, chatItem.id);
        const pct = !done && savedScroll && savedScroll.y > 24 && savedScroll.pct > 0 ? savedScroll.pct : 0;
        const turnCount = chatItem.turnCount || 0;

        const modWrap = document.createElement("div");
        modWrap.className =
          "nav-module nav-module-chat" +
          (done ? " is-module-completed" : "") +
          (active ? " is-chat-active" : "");

        const modHeader = document.createElement("div");
        modHeader.className = "nav-module-header";

        const modTickBtn = document.createElement("button");
        modTickBtn.type = "button";
        modTickBtn.className = "tick-btn nav-module-tick" + (done ? " is-checked" : "");
        modTickBtn.setAttribute("aria-pressed", String(done));
        modTickBtn.setAttribute(
          "aria-label",
          (done ? "Unmark Set " : "Mark Set ") + mod.number + " completed"
        );
        modTickBtn.title = done ? "Set completed — click to unmark" : "Mark set completed";
        modTickBtn.innerHTML = done ? CHECK_ICON_SVG : "";
        modTickBtn.addEventListener("click", () => {
          toggleTopicCompleted(course.id, chatItem.id);
          handleProgressChanged(course);
        });

        const modBtn = document.createElement("button");
        modBtn.type = "button";
        modBtn.className = "nav-module-btn" + (active ? " is-active" : "");
        if (active) modBtn.setAttribute("aria-current", "page");

        const rightBadge =
          pct > 0
            ? '<span class="nav-topic-pct" title="Saved reading position">' + pct + "%</span>"
            : '<span class="nav-module-count' + (done ? " is-done" : "") + '">' +
              (done ? "✓ " : "") +
              turnCount +
              (turnCount === 1 ? " Q&A" : " Q&As") +
              "</span>";

        modBtn.innerHTML =
          '<span class="nav-module-title-wrap">' +
          '<span class="nav-module-kicker">Set ' + mod.number + "</span>" +
          '<span class="nav-module-title">' + escapeHtml(mod.title) + "</span>" +
          "</span>" +
          '<span class="nav-module-right">' +
          rightBadge +
          "</span>";

        modBtn.addEventListener("click", () => {
          navigateToTopic(course.id, chatItem.id);
          if (isMobile()) closeMobileDrawer(false);
        });

        modHeader.append(modTickBtn, modBtn);
        modWrap.appendChild(modHeader);
        sidebarNav.appendChild(modWrap);
        return;
      }

      const matchingTopics = q
        ? mod.topics.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              String(t.number).includes(q) ||
              mod.title.toLowerCase().includes(q)
          )
        : mod.topics;

      if (q && matchingTopics.length === 0) return;

      const modStats = getModuleCompletionStats(course.id, mod);
      const modWrap = document.createElement("div");
      modWrap.className = "nav-module" + (modStats.isComplete ? " is-module-completed" : "");

      const isExpanded = Boolean(q) || expandedModules.has(mod.id);
      const listId = "nav-mod-list-" + mod.id;

      // Flex container so Module Tick button and Expand button are clean siblings (never nested buttons)
      const modHeader = document.createElement("div");
      modHeader.className = "nav-module-header";

      const modTickBtn = document.createElement("button");
      modTickBtn.type = "button";
      modTickBtn.className =
        "tick-btn nav-module-tick" +
        (modStats.isComplete ? " is-checked" : modStats.isPartial ? " is-partial" : "");
      modTickBtn.setAttribute("aria-pressed", String(modStats.isComplete));
      modTickBtn.setAttribute(
        "aria-label",
        (modStats.isComplete ? "Unmark " : "Mark ") + labels.unit + " " + mod.number + " completed"
      );
      modTickBtn.title = modStats.isComplete
        ? labels.unit + " completed — click to unmark"
        : "Mark all " + labels.itemPlural.toLowerCase() + " in " + labels.unit.toLowerCase() + " completed";
      modTickBtn.innerHTML = modStats.isComplete
        ? CHECK_ICON_SVG
        : modStats.isPartial
        ? '<span class="tick-partial-dot"></span>'
        : "";
      modTickBtn.addEventListener("click", () => {
        const topicIds = mod.topics.map((t) => t.id);
        setModuleCompleted(course.id, topicIds, !modStats.isComplete);
        handleProgressChanged(course);
      });

      const modBtn = document.createElement("button");
      modBtn.type = "button";
      modBtn.className = "nav-module-btn";
      modBtn.setAttribute("aria-expanded", String(isExpanded));
      modBtn.setAttribute("aria-controls", listId);

      const countText = modStats.isComplete
        ? "✓ " + modStats.completed + "/" + modStats.total
        : modStats.completed > 0
        ? modStats.completed + "/" + modStats.total
        : modStats.ready + "/" + modStats.total;

      modBtn.innerHTML =
        '<span class="nav-module-title-wrap">' +
        '<span class="nav-module-kicker">' + labels.unit + " " + mod.number + "</span>" +
        '<span class="nav-module-title">' + escapeHtml(mod.title) + "</span>" +
        "</span>" +
        '<span class="nav-module-right">' +
        '<span class="nav-module-count' + (modStats.isComplete ? " is-done" : "") + '">' + countText + "</span>" +
        '<svg class="nav-chevron" aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>' +
        "</span>";

      const ul = document.createElement("ul");
      ul.id = listId;
      ul.className = "nav-topic-list";
      ul.hidden = !isExpanded;

      modBtn.addEventListener("click", () => {
        const nextOpen = ul.hidden;
        ul.hidden = !nextOpen;
        modBtn.setAttribute("aria-expanded", String(nextOpen));
        if (nextOpen) expandedModules.add(mod.id);
        else expandedModules.delete(mod.id);
      });

      matchingTopics.forEach((topic) => {
        const li = document.createElement("li");
        const ready = Boolean(topic.file);
        const done = isTopicCompleted(course.id, topic.id);
        const active = activeTopicId === topic.id;
        const savedScroll = getTopicScroll(course.id, topic.id);
        const pct = !done && savedScroll && savedScroll.y > 24 && savedScroll.pct > 0 ? savedScroll.pct : 0;

        li.className =
          "nav-topic-item" +
          (active ? " is-active" : "") +
          (done ? " is-completed" : ready ? " is-ready" : " is-upcoming");

        const tickBtn = document.createElement("button");
        tickBtn.type = "button";
        tickBtn.className = "tick-btn nav-topic-tick" + (done ? " is-checked" : ready ? " is-ready" : "");
        tickBtn.setAttribute("aria-pressed", String(done));
        tickBtn.setAttribute(
          "aria-label",
          (done ? "Unmark " : "Mark ") + labels.item + " " + topic.number + " completed"
        );
        tickBtn.title = done
          ? "Completed — click to unmark"
          : "Mark " + labels.item.toLowerCase() + " completed";
        tickBtn.innerHTML = done ? CHECK_ICON_SVG : "";
        tickBtn.addEventListener("click", () => {
          toggleTopicCompleted(course.id, topic.id);
          handleProgressChanged(course);
        });

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "nav-topic-btn" +
          (active ? " is-active" : "") +
          (done ? " is-completed" : ready ? " is-ready" : " is-upcoming");
        if (active) btn.setAttribute("aria-current", "page");

        btn.innerHTML =
          '<span class="nav-topic-text"><span class="nav-topic-num">' +
          String(topic.number).padStart(2, "0") +
          "</span>" +
          escapeHtml(topic.title) +
          "</span>" +
          (pct > 0 ? '<span class="nav-topic-pct" title="Saved reading position">' + pct + "%</span>" : "");

        btn.addEventListener("click", () => {
          navigateToTopic(course.id, topic.id);
          if (isMobile()) closeMobileDrawer(false);
        });

        li.append(tickBtn, btn);
        ul.appendChild(li);
      });

      modHeader.append(modTickBtn, modBtn);
      modWrap.append(modHeader, ul);
      sidebarNav.appendChild(modWrap);
    });

    if (sidebarNav.children.length === 0) {
      sidebarNav.innerHTML =
        '<p style="padding:14px 12px;font-size:0.82rem;color:var(--text-muted)">No ' +
        labels.itemPlural.toLowerCase() +
        ' match "' +
        escapeHtml(filterQuery) +
        '".</p>';
    }

    sidebarNav.scrollTop = prevSidebarScroll;
  }

  function updateBreadcrumb(course, mod, topic) {
    const labels = getCourseLabels(course);
    if (!topic) {
      breadcrumb.innerHTML =
        "<span>" + escapeHtml(course.shortTitle || course.title) + "</span>" +
        '<span class="breadcrumb-sep">/</span>' +
        '<span class="breadcrumb-current">' + (labels.isChat ? "Sets Overview" : labels.unit + " Roadmap") + "</span>";
      return;
    }
    if (labels.isChat) {
      breadcrumb.innerHTML =
        "<span>" + escapeHtml(course.shortTitle || course.title) + "</span>" +
        '<span class="breadcrumb-sep">/</span>' +
        '<span class="breadcrumb-current">Set ' + mod.number + ": " + escapeHtml(topic.title) + "</span>";
      return;
    }
    breadcrumb.innerHTML =
      "<span>" + escapeHtml(course.shortTitle || course.title) + "</span>" +
      '<span class="breadcrumb-sep">/</span>' +
      "<span>" + labels.unit + " " + mod.number + "</span>" +
      '<span class="breadcrumb-sep">/</span>' +
      '<span class="breadcrumb-current">' + labels.item + " " + topic.number + ": " + escapeHtml(topic.title) + "</span>";
  }

  function navigateToOverview(courseId, updateHash) {
    const course = getCourse(courseId);
    if (!course) return;

    flushCurrentScrollPosition();
    navGeneration++;
    hideResumeBar();

    activeCourseId = courseId;
    activeTopicId = null;
    saveActiveTrack(courseId);
    if (courseSelect.value !== courseId) courseSelect.value = courseId;
    syncCourseChrome(course);

    if (updateHash !== false) {
      window.location.hash = "#overview/" + courseId;
    }

    document.title = course.title + " | Biblioteca";
    updateBreadcrumb(course, null, null);
    updateProgress(course);
    updateContinueControls(course);
    renderSidebarNav(course);
    renderOverview(
      mainContent,
      course,
      (tid) => navigateToTopic(courseId, tid),
      () => handleProgressChanged(course)
    );
    window.scrollTo({ top: 0, behavior: "instant" });
    syncTopScrollButton();
  }

  async function navigateToTopic(courseId, topicId, updateHash) {
    const course = getCourse(courseId);
    if (!course) return;

    const flat = getFlatTopics(course);
    const idx = flat.findIndex((x) => x.topic.id === topicId);
    if (idx === -1) {
      navigateToOverview(courseId, updateHash);
      return;
    }

    // Save exact scroll offset of the topic we are leaving
    flushCurrentScrollPosition();
    if (activeCourseId === courseId && activeTopicId && activeTopicId !== topicId) {
      previousTopicId = activeTopicId;
    }

    const generation = ++navGeneration;
    isRestoringScroll = true;

    const { topic, module: mod } = flat[idx];
    const prevTopic = idx > 0 ? flat[idx - 1].topic : null;
    const nextTopic = idx < flat.length - 1 ? flat[idx + 1].topic : null;
    const labels = getCourseLabels(course);

    activeCourseId = courseId;
    activeTopicId = topic.id;
    saveActiveTrack(courseId);
    if (courseSelect.value !== courseId) courseSelect.value = courseId;
    syncCourseChrome(course);
    setLastVisited(courseId, topic.id, mod.id);

    if (updateHash !== false) {
      const targetHash = "#topic/" + courseId + "/" + topic.id;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }

    document.title = labels.item + " " + topic.number + ": " + topic.title + " | Biblioteca";
    updateBreadcrumb(course, mod, topic);
    updateProgress(course);
    updateContinueControls(course);
    renderSidebarNav(course);

    if (!topic.file) {
      renderUpcoming(mainContent, course, mod, topic, prevTopic, nextTopic, (tid) =>
        navigateToTopic(courseId, tid)
      );
      hideResumeBar();
      window.scrollTo({ top: 0, behavior: "instant" });
      syncTopScrollButton();
      isRestoringScroll = false;
      return;
    }

    const lesson = await loadTopicScript(courseId, topic);
    if (generation !== navGeneration) return;

    if (!lesson) {
      renderUpcoming(mainContent, course, mod, topic, prevTopic, nextTopic, (tid) =>
        navigateToTopic(courseId, tid)
      );
      hideResumeBar();
      window.scrollTo({ top: 0, behavior: "instant" });
      syncTopScrollButton();
      isRestoringScroll = false;
      return;
    }

    renderLesson(mainContent, course, mod, topic, lesson, prevTopic, nextTopic, {
      onOpenTopic: (tid) => navigateToTopic(courseId, tid),
      onProgressChange: () => handleProgressChanged(course),
    });

    restoreTopicScroll(courseId, topic.id, generation);
  }

  function handleRouteFromHash() {
    const courses = getAllCourses();
    if (courses.length === 0) return;

    const hash = window.location.hash || "";
    const topicMatch = hash.match(/^#topic\/([^/]+)\/([^/]+)$/);
    const overviewMatch = hash.match(/^#overview(?:\/([^/]+))?$/);

    if (topicMatch && getCourse(topicMatch[1])) {
      courseSelect.value = topicMatch[1];
      if (activeCourseId === topicMatch[1] && activeTopicId === topicMatch[2]) return;
      navigateToTopic(topicMatch[1], topicMatch[2], false);
      return;
    }

    if (overviewMatch) {
      const cid = overviewMatch[1] && getCourse(overviewMatch[1]) ? overviewMatch[1] : courses[0].id;
      courseSelect.value = cid;
      navigateToOverview(cid, false);
      return;
    }

    // Default entry: resume last visited track & item (at exact saved scroll) or open first published item
    const savedTrackId = getSavedTrack(courses);
    const defCourse = (savedTrackId && getCourse(savedTrackId)) || courses[0];
    courseSelect.value = defCourse.id;
    const last = getLastVisited(defCourse.id);
    if (last && findTopicInCourse(defCourse, last.topicId)) {
      navigateToTopic(defCourse.id, last.topicId, true);
      return;
    }

    const firstReady = getFlatTopics(defCourse).find((x) => Boolean(x.topic.file));
    if (firstReady) {
      navigateToTopic(defCourse.id, firstReady.topic.id, true);
    } else {
      navigateToOverview(defCourse.id, true);
    }
  }

  function init() {
    const courses = getAllCourses();
    courseSelect.innerHTML = "";
    courses.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.shortTitle || c.title;
      courseSelect.appendChild(opt);
    });

    // Restore desktop sidebar preference
    try {
      if (!isMobile() && localStorage.getItem(SIDEBAR_PREF_KEY) === "1") {
        shell.classList.add("sidebar-collapsed");
      }
    } catch {
      // ignore
    }
    syncSidebarSemantics();

    toggleBtn.addEventListener("click", toggleSidebar);
    closeMobileBtn.addEventListener("click", () => closeMobileDrawer(true));
    backdrop.addEventListener("click", () => closeMobileDrawer(true));
    mobileQuery.addEventListener("change", syncSidebarSemantics);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isMobile()) {
        closeMobileDrawer(true);
        return;
      }
      const tag = (e.target && e.target.tagName) || "";
      if (e.key === "[" && !e.ctrlKey && !e.metaKey && !e.altKey && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
        e.preventDefault();
        toggleSidebar();
      }
    });

    courseSelect.addEventListener("change", () => {
      const nextCid = courseSelect.value;
      const nextCourse = getCourse(nextCid);
      if (!nextCourse) return;
      const lastVisited = getLastVisited(nextCid);
      if (lastVisited && findTopicInCourse(nextCourse, lastVisited.topicId)) {
        navigateToTopic(nextCid, lastVisited.topicId, true);
        return;
      }
      navigateToOverview(nextCid, true);
    });

    overviewBtn.addEventListener("click", () => {
      if (activeCourseId) navigateToOverview(activeCourseId, true);
    });

    if (continueBtn) {
      continueBtn.addEventListener("click", () => {
        const tid = continueBtn.dataset.targetTopicId;
        if (activeCourseId && tid) navigateToTopic(activeCourseId, tid, true);
      });
    }

    if (sidebarContinueBtn) {
      sidebarContinueBtn.addEventListener("click", () => {
        const tid = sidebarContinueBtn.dataset.targetTopicId;
        if (activeCourseId && tid) {
          navigateToTopic(activeCourseId, tid, true);
          if (isMobile()) closeMobileDrawer(false);
        }
      });
    }

    if (scrollTopBtn) {
      scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (resumeTopBtn) {
      resumeTopBtn.addEventListener("click", () => {
        hideResumeBar();
        if (activeCourseId && activeTopicId) {
          saveTopicScroll(activeCourseId, activeTopicId, 0, 0, "");
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if (resumeDismissBtn) {
      resumeDismissBtn.addEventListener("click", hideResumeBar);
    }

    brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      if (activeCourseId) navigateToOverview(activeCourseId, true);
    });

    searchInput.addEventListener("input", () => {
      filterQuery = searchInput.value;
      const course = getCourse(activeCourseId);
      if (course) renderSidebarNav(course);
    });

    window.addEventListener(
      "scroll",
      () => {
        syncTopScrollButton();
        if (isRestoringScroll || !activeCourseId || !activeTopicId) return;
        if (scrollSaveTimer) clearTimeout(scrollSaveTimer);
        scrollSaveTimer = setTimeout(() => {
          flushCurrentScrollPosition();
        }, 140);
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") flushCurrentScrollPosition();
    });
    window.addEventListener("pagehide", flushCurrentScrollPosition);
    window.addEventListener("beforeunload", flushCurrentScrollPosition);

    window.addEventListener("hashchange", handleRouteFromHash);
    handleRouteFromHash();
  }

  init();
})();

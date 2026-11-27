(function () {
  "use strict";

  const {
    getAllCourses,
    getCourse,
    loadTopicScript,
    isTopicCompleted,
    renderOverview,
    renderLesson,
    renderUpcoming,
    escapeHtml,
  } = window.Biblioteca;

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
  const brandHome = document.getElementById("brand-home");
  const progressLabel = document.getElementById("progress-label");
  const progressPublished = document.getElementById("progress-published");
  const progressFill = document.getElementById("progress-fill");
  const progressBarWrap = document.getElementById("progress-bar-wrap");

  const mobileQuery = window.matchMedia("(max-width: 960px)");
  const SIDEBAR_PREF_KEY = "biblioteca_sidebar_collapsed_v1";

  let activeCourseId = null;
  let activeTopicId = null; // null means Course Overview
  let expandedModules = new Set(["m01", "m02", "m03"]);
  let filterQuery = "";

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

  function updateProgress(course) {
    const flat = getFlatTopics(course);
    const total = flat.length;
    const ready = flat.filter((x) => Boolean(x.topic.file)).length;
    const completed = flat.filter((x) => isTopicCompleted(course.id, x.topic.id)).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    progressLabel.textContent = completed + " of " + total + " completed";
    progressPublished.textContent = ready + " ready";
    progressFill.style.width = pct + "%";
    progressBarWrap.setAttribute("aria-valuenow", String(pct));
  }

  function renderSidebarNav(course) {
    sidebarNav.innerHTML = "";
    const q = filterQuery.trim().toLowerCase();

    course.modules.forEach((mod) => {
      const matchingTopics = q
        ? mod.topics.filter(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              String(t.number).includes(q) ||
              mod.title.toLowerCase().includes(q)
          )
        : mod.topics;

      if (q && matchingTopics.length === 0) return;

      const modWrap = document.createElement("div");
      modWrap.className = "nav-module";

      const isExpanded = Boolean(q) || expandedModules.has(mod.id);
      const listId = "nav-mod-list-" + mod.id;

      const modBtn = document.createElement("button");
      modBtn.type = "button";
      modBtn.className = "nav-module-btn";
      modBtn.setAttribute("aria-expanded", String(isExpanded));
      modBtn.setAttribute("aria-controls", listId);

      const readyCount = mod.topics.filter((t) => Boolean(t.file)).length;
      modBtn.innerHTML =
        '<span class="nav-module-title-wrap">' +
        '<span class="nav-module-kicker">Module ' + mod.number + "</span>" +
        '<span class="nav-module-title">' + escapeHtml(mod.title) + "</span>" +
        "</span>" +
        '<span class="nav-module-right">' +
        '<span class="nav-module-count">' + readyCount + "/" + mod.topics.length + "</span>" +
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
        const btn = document.createElement("button");
        btn.type = "button";

        const ready = Boolean(topic.file);
        const done = isTopicCompleted(course.id, topic.id);
        const active = activeTopicId === topic.id;

        btn.className =
          "nav-topic-btn" +
          (active ? " is-active" : "") +
          (done ? " is-completed" : ready ? " is-ready" : " is-upcoming");
        if (active) btn.setAttribute("aria-current", "page");

        btn.innerHTML =
          '<span class="nav-status-dot" aria-hidden="true">' + (done ? "✓" : "") + "</span>" +
          '<span><span class="nav-topic-num">' + String(topic.number).padStart(2, "0") + "</span>" +
          escapeHtml(topic.title) +
          "</span>";

        btn.addEventListener("click", () => {
          navigateToTopic(course.id, topic.id);
          if (isMobile()) closeMobileDrawer(false);
        });

        li.appendChild(btn);
        ul.appendChild(li);
      });

      modWrap.append(modBtn, ul);
      sidebarNav.appendChild(modWrap);
    });

    if (sidebarNav.children.length === 0) {
      sidebarNav.innerHTML =
        '<p style="padding:14px 12px;font-size:0.82rem;color:var(--text-muted)">No topics match "' +
        escapeHtml(filterQuery) +
        '".</p>';
    }
  }

  function updateBreadcrumb(course, mod, topic) {
    if (!topic) {
      breadcrumb.innerHTML =
        "<span>" + escapeHtml(course.shortTitle || course.title) + "</span>" +
        '<span class="breadcrumb-sep">/</span>' +
        '<span class="breadcrumb-current">Course Roadmap</span>';
      return;
    }
    breadcrumb.innerHTML =
      "<span>" + escapeHtml(course.shortTitle || course.title) + "</span>" +
      '<span class="breadcrumb-sep">/</span>' +
      "<span>Module " + mod.number + "</span>" +
      '<span class="breadcrumb-sep">/</span>' +
      '<span class="breadcrumb-current">Topic ' + topic.number + ": " + escapeHtml(topic.title) + "</span>";
  }

  function navigateToOverview(courseId, updateHash) {
    const course = getCourse(courseId);
    if (!course) return;
    activeCourseId = courseId;
    activeTopicId = null;

    if (updateHash !== false) {
      window.location.hash = "#overview/" + courseId;
    }

    document.title = course.title + " | Biblioteca";
    updateBreadcrumb(course, null, null);
    updateProgress(course);
    renderSidebarNav(course);
    renderOverview(mainContent, course, (tid) => navigateToTopic(courseId, tid));
    window.scrollTo({ top: 0, behavior: "instant" });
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

    const { topic, module: mod } = flat[idx];
    const prevTopic = idx > 0 ? flat[idx - 1].topic : null;
    const nextTopic = idx < flat.length - 1 ? flat[idx + 1].topic : null;

    activeCourseId = courseId;
    activeTopicId = topic.id;
    expandedModules.add(mod.id);

    if (updateHash !== false) {
      window.location.hash = "#topic/" + courseId + "/" + topic.id;
    }

    document.title = "Topic " + topic.number + ": " + topic.title + " | Biblioteca";
    updateBreadcrumb(course, mod, topic);
    updateProgress(course);
    renderSidebarNav(course);

    if (!topic.file) {
      renderUpcoming(mainContent, course, mod, topic, prevTopic, nextTopic, (tid) =>
        navigateToTopic(courseId, tid)
      );
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    const lesson = await loadTopicScript(courseId, topic);
    if (!lesson) {
      renderUpcoming(mainContent, course, mod, topic, prevTopic, nextTopic, (tid) =>
        navigateToTopic(courseId, tid)
      );
      return;
    }

    renderLesson(mainContent, course, mod, topic, lesson, prevTopic, nextTopic, {
      onOpenTopic: (tid) => navigateToTopic(courseId, tid),
      onProgressChange: () => {
        updateProgress(course);
        renderSidebarNav(course);
      },
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function handleRouteFromHash() {
    const courses = getAllCourses();
    if (courses.length === 0) return;

    const hash = window.location.hash || "";
    const topicMatch = hash.match(/^#topic\/([^/]+)\/([^/]+)$/);
    const overviewMatch = hash.match(/^#overview(?:\/([^/]+))?$/);

    if (topicMatch && getCourse(topicMatch[1])) {
      courseSelect.value = topicMatch[1];
      navigateToTopic(topicMatch[1], topicMatch[2], false);
      return;
    }

    if (overviewMatch) {
      const cid = overviewMatch[1] && getCourse(overviewMatch[1]) ? overviewMatch[1] : courses[0].id;
      courseSelect.value = cid;
      navigateToOverview(cid, false);
      return;
    }

    // Default entry: first published topic of default course
    const defCourse = courses[0];
    courseSelect.value = defCourse.id;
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
      navigateToOverview(courseSelect.value, true);
    });

    overviewBtn.addEventListener("click", () => {
      if (activeCourseId) navigateToOverview(activeCourseId, true);
    });

    brandHome.addEventListener("click", (e) => {
      e.preventDefault();
      if (activeCourseId) navigateToOverview(activeCourseId, true);
    });

    searchInput.addEventListener("input", () => {
      filterQuery = searchInput.value;
      const course = getCourse(activeCourseId);
      if (course) renderSidebarNav(course);
    });

    window.addEventListener("hashchange", handleRouteFromHash);
    handleRouteFromHash();
  }

  init();
})();

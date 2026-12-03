(function () {
  "use strict";

  const {
    escapeHtml,
    highlightCode,
    renderDiagram,
    renderQuiz,
    isTopicCompleted,
    toggleTopicCompleted,
    setModuleCompleted,
    getModuleCompletionStats,
    getTopicScroll,
    getLastVisited,
    getModuleLastTopic,
  } = window.Biblioteca;

  const CHECK_ICON_SVG =
    '<svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>';

  function renderRichBlocks(blocks) {
    const frag = document.createDocumentFragment();

    (blocks || []).forEach((block) => {
      if (block.type === "p") {
        const p = document.createElement("p");
        p.innerHTML = block.html;
        frag.appendChild(p);
      } else if (block.type === "h3") {
        const h3 = document.createElement("h3");
        h3.textContent = block.text;
        frag.appendChild(h3);
      } else if (block.type === "ul" || block.type === "ol") {
        const list = document.createElement(block.type);
        (block.items || []).forEach((itemHtml) => {
          const li = document.createElement("li");
          li.innerHTML = itemHtml;
          list.appendChild(li);
        });
        frag.appendChild(list);
      } else if (block.type === "callout") {
        const box = document.createElement("div");
        box.className = "callout" + (block.variant ? " callout-" + block.variant : "");
        if (block.title) {
          const t = document.createElement("div");
          t.className = "callout-title";
          t.textContent = block.title;
          box.appendChild(t);
        }
        if (block.html) {
          const p = document.createElement("p");
          p.innerHTML = block.html;
          box.appendChild(p);
        }
        if (block.items) {
          const ul = document.createElement("ul");
          block.items.forEach((it) => {
            const li = document.createElement("li");
            li.innerHTML = it;
            ul.appendChild(li);
          });
          box.appendChild(ul);
        }
        frag.appendChild(box);
      } else if (block.type === "code") {
        frag.appendChild(renderCodeCard(block));
      } else if (block.type === "table") {
        frag.appendChild(renderTable(block));
      } else if (block.type === "diagram") {
        frag.appendChild(renderDiagram(block.config));
      }
    });

    return frag;
  }

  function renderCodeCard(block) {
    const card = document.createElement("div");
    card.className = "code-card";

    const head = document.createElement("div");
    head.className = "code-header";

    const left = document.createElement("div");
    left.className = "code-title-group";
    left.innerHTML =
      '<span class="code-lang">' +
      escapeHtml(block.lang || "text") +
      "</span>" +
      (block.filename ? '<span class="code-filename">' + escapeHtml(block.filename) + "</span>" : "");

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(block.code).then(() => {
          copyBtn.textContent = "Copied";
          setTimeout(() => {
            copyBtn.textContent = "Copy";
          }, 1400);
        });
      }
    });

    head.append(left, copyBtn);
    card.appendChild(head);

    const pre = document.createElement("pre");
    pre.className = "code-pre";
    const codeEl = document.createElement("code");
    codeEl.innerHTML = highlightCode(block.code, block.lang);
    pre.appendChild(codeEl);
    card.appendChild(pre);

    if (block.output) {
      const out = document.createElement("div");
      out.className = "output-panel";
      out.innerHTML =
        '<div class="output-label">Expected Output</div><pre class="output-pre">' +
        escapeHtml(block.output) +
        "</pre>";
      card.appendChild(out);
    }

    return card;
  }

  function renderTable(block) {
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";

    const table = document.createElement("table");
    table.className = "data-table";

    if (block.caption) {
      const cap = document.createElement("caption");
      cap.textContent = block.caption;
      table.appendChild(cap);
    }

    const thead = document.createElement("thead");
    const hr = document.createElement("tr");
    (block.headers || []).forEach((h) => {
      const th = document.createElement("th");
      th.scope = "col";
      th.textContent = h;
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    (block.rows || []).forEach((row) => {
      const tr = document.createElement("tr");
      row.forEach((cell) => {
        const td = document.createElement("td");
        td.innerHTML = cell;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    wrap.appendChild(table);
    return wrap;
  }

  function formatReadableMath(expr) {
    let s = String(expr || "").trim();
    s = s
      .replace(/\{,\}/g, ",")
      .replace(/\\text\{([^}]*)\}/g, "$1")
      .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1) / ($2)")
      .replace(/\\times/g, "×")
      .replace(/\\approx/g, "≈")
      .replace(/\\,/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return s;
  }

  function renderOverview(container, course, onOpenTopic, onProgressChange) {
    container.innerHTML = "";

    const isChat = course.layout === "chat";
    const unitLabel = course.unitLabel || "Module";
    const unitPlural = course.unitPlural || unitLabel + "s";
    const itemLabel = course.itemLabel || "Topic";
    const itemPlural = course.itemPlural || itemLabel + "s";
    const itemShort = course.itemShortPrefix || "T";

    const allTopics = course.modules.flatMap((m) => m.topics.map((t) => ({ ...t, module: m })));
    const readyTopics = allTopics.filter((t) => Boolean(t.file));
    const completedCount = allTopics.filter((t) => isTopicCompleted(course.id, t.id)).length;
    const completedModulesCount = course.modules.filter((m) => getModuleCompletionStats(course.id, m).isComplete).length;
    const totalTurns = allTopics.reduce((sum, t) => sum + (Number(t.turnCount) || 0), 0);
    const firstReady = readyTopics[0] || allTopics[0];
    const lastVisited = getLastVisited(course.id);
    const resumeTopic = lastVisited ? allTopics.find((t) => t.id === lastVisited.topicId) : null;
    const resumeScroll = resumeTopic ? getTopicScroll(course.id, resumeTopic.id) : null;

    const header = document.createElement("header");
    header.className = "lesson-header";
    header.innerHTML =
      '<div class="lesson-kicker-row">' +
      '<span class="lesson-kicker">' + (isChat ? "Chat Q&A Track" : "Course Roadmap") + " · " + escapeHtml(course.level) + "</span>" +
      '<div class="lesson-meta-pills">' +
      '<span class="meta-pill">' + course.modules.length + " " + escapeHtml(unitPlural) + "</span>" +
      (isChat
        ? '<span class="meta-pill">' + totalTurns + " Q&amp;As</span>"
        : '<span class="meta-pill">' + allTopics.length + " " + escapeHtml(itemPlural) + "</span>") +
      (completedModulesCount > 0
        ? '<span class="meta-pill meta-pill-success">✓ ' + completedModulesCount + " " + escapeHtml(unitPlural) + " Done</span>"
        : "") +
      "</div>" +
      "</div>" +
      '<h1 id="main-heading" tabindex="-1" class="lesson-title">' + escapeHtml(course.title) + "</h1>" +
      '<p class="lesson-lead">' + escapeHtml(course.description) + "</p>";

    const actions = document.createElement("div");
    actions.className = "lesson-actions";
    if (resumeTopic) {
      const pctNote = resumeScroll && resumeScroll.pct > 0 ? " (" + resumeScroll.pct + "%)" : "";
      const cta = document.createElement("button");
      cta.type = "button";
      cta.className = "primary-btn";
      cta.textContent = "Continue " + itemLabel + " " + resumeTopic.number + ": " + resumeTopic.title + pctNote + " →";
      cta.addEventListener("click", () => onOpenTopic(resumeTopic.id));
      actions.appendChild(cta);
    } else if (firstReady) {
      const cta = document.createElement("button");
      cta.type = "button";
      cta.className = "primary-btn";
      cta.textContent = "Start " + itemLabel + " " + firstReady.number + ": " + firstReady.title + " →";
      cta.addEventListener("click", () => onOpenTopic(firstReady.id));
      actions.appendChild(cta);
    }
    header.appendChild(actions);
    container.appendChild(header);

    const stats = document.createElement("div");
    stats.className = "overview-stats";
    if (isChat) {
      const pctDone = course.modules.length ? Math.round((completedModulesCount / course.modules.length) * 100) : 0;
      stats.innerHTML =
        '<div class="stat-card"><div class="stat-value">' + course.modules.length + '</div><div class="stat-label">Chat Sets</div></div>' +
        '<div class="stat-card"><div class="stat-value">' + totalTurns + '</div><div class="stat-label">Total Q&amp;As</div></div>' +
        '<div class="stat-card"><div class="stat-value">' + completedModulesCount + "/" + course.modules.length + '</div><div class="stat-label">Sets Completed</div></div>' +
        '<div class="stat-card"><div class="stat-value">' + pctDone + '%</div><div class="stat-label">Progress</div></div>';
    } else {
      stats.innerHTML =
        '<div class="stat-card"><div class="stat-value">' + allTopics.length + '</div><div class="stat-label">Planned ' + escapeHtml(itemPlural) + "</div></div>" +
        '<div class="stat-card"><div class="stat-value">' + readyTopics.length + '</div><div class="stat-label">Published Lessons</div></div>' +
        '<div class="stat-card"><div class="stat-value">' + completedCount + '</div><div class="stat-label">' + escapeHtml(itemPlural) + " Completed</div></div>" +
        '<div class="stat-card"><div class="stat-value">' + completedModulesCount + "/" + course.modules.length + '</div><div class="stat-label">' + escapeHtml(unitPlural) + " Completed</div></div>";
    }
    container.appendChild(stats);

    if (course.capstone) {
      const capBox = document.createElement("div");
      capBox.className = "callout";
      capBox.innerHTML =
        '<div class="callout-title">Capstone Project — ' + escapeHtml(course.capstone.title) + "</div>" +
        "<p>" + escapeHtml(course.capstone.summary) + "</p>" +
        '<div class="chip-row">' +
        course.capstone.stack.map((s) => '<span class="mini-chip">' + escapeHtml(s) + "</span>").join("") +
        "</div>";
      container.appendChild(capBox);
    }

    course.modules.forEach((mod) => {
      const modStats = getModuleCompletionStats(course.id, mod);
      const card = document.createElement("section");
      card.className = "module-card" + (modStats.isComplete ? " is-completed" : "");

      const head = document.createElement("div");
      head.className = "module-card-head";

      const headLeft = document.createElement("div");
      headLeft.className = "module-card-left";

      const modTickBtn = document.createElement("button");
      modTickBtn.type = "button";
      modTickBtn.className =
        "tick-btn module-card-tick" +
        (modStats.isComplete ? " is-checked" : modStats.isPartial ? " is-partial" : "");
      modTickBtn.setAttribute("aria-pressed", String(modStats.isComplete));
      modTickBtn.setAttribute(
        "aria-label",
        (modStats.isComplete ? "Unmark " : "Mark ") + unitLabel + " " + mod.number + " completed: " + mod.title
      );
      modTickBtn.title = modStats.isComplete
        ? "Unmark " + unitLabel.toLowerCase() + " completed"
        : "Mark " + unitLabel.toLowerCase() + " completed";
      modTickBtn.innerHTML = modStats.isComplete ? CHECK_ICON_SVG : modStats.isPartial ? '<span class="tick-partial-dot"></span>' : "";
      modTickBtn.addEventListener("click", () => {
        const topicIds = mod.topics.map((t) => t.id);
        setModuleCompleted(course.id, topicIds, !modStats.isComplete);
        if (typeof onProgressChange === "function") onProgressChange();
      });

      const titleBox = document.createElement("div");
      titleBox.innerHTML =
        '<div class="nav-module-kicker">' +
        escapeHtml(unitLabel) +
        " " +
        mod.number +
        (modStats.isComplete ? ' · <span class="kicker-done">✓ Completed</span>' : "") +
        "</div>" +
        '<h2 class="module-card-title">' + escapeHtml(mod.title) + "</h2>" +
        (isChat && mod.subtitle ? '<p class="module-card-sub">' + escapeHtml(mod.subtitle) + "</p>" : "");

      headLeft.append(modTickBtn, titleBox);

      const headRight = document.createElement("div");
      headRight.className = "module-card-actions";

      const countPill = document.createElement("span");
      countPill.className = "meta-pill" + (modStats.isComplete ? " meta-pill-success" : "");
      if (isChat) {
        const chatItem = mod.topics[0];
        const tc = (chatItem && chatItem.turnCount) || 0;
        const sc = chatItem ? getTopicScroll(course.id, chatItem.id) : null;
        const pctNote = !modStats.isComplete && sc && sc.y > 24 && sc.pct > 0 ? " · " + sc.pct + "% read" : "";
        countPill.textContent = (modStats.isComplete ? "✓ " : "") + tc + (tc === 1 ? " Q&A" : " Q&As") + pctNote;
      } else {
        countPill.textContent =
          (modStats.isComplete ? "✓ " : "") +
          modStats.completed +
          " / " +
          modStats.total +
          " done · " +
          modStats.ready +
          " ready";
      }
      headRight.appendChild(countPill);

      const lastInModId = getModuleLastTopic(course.id, mod.id);
      const targetInMod =
        (lastInModId && mod.topics.find((t) => t.id === lastInModId)) ||
        mod.topics.find((t) => Boolean(t.file) && !isTopicCompleted(course.id, t.id)) ||
        mod.topics.find((t) => Boolean(t.file));

      if (targetInMod) {
        const modResumeBtn = document.createElement("button");
        modResumeBtn.type = "button";
        modResumeBtn.className = "ghost-btn module-continue-btn";
        modResumeBtn.textContent = isChat
          ? (lastInModId ? "Continue " : "Open ") + unitLabel + " " + mod.number + " →"
          : (lastInModId ? "Continue " : "Open ") + itemShort + targetInMod.number + " →";
        modResumeBtn.addEventListener("click", () => onOpenTopic(targetInMod.id));
        headRight.appendChild(modResumeBtn);
      }

      head.append(headLeft, headRight);
      card.appendChild(head);

      if (isChat) {
        container.appendChild(card);
        return;
      }

      const grid = document.createElement("div");
      grid.className = "topic-chip-grid";

      mod.topics.forEach((topic) => {
        const ready = Boolean(topic.file);
        const done = isTopicCompleted(course.id, topic.id);
        const savedScroll = getTopicScroll(course.id, topic.id);
        const inProgressPct = !done && savedScroll && savedScroll.y > 24 && savedScroll.pct > 0 ? savedScroll.pct : 0;

        const row = document.createElement("div");
        row.className =
          "topic-row" +
          (done ? " is-completed" : ready ? " is-ready" : " is-upcoming");

        const tickBtn = document.createElement("button");
        tickBtn.type = "button";
        tickBtn.className = "tick-btn topic-row-tick" + (done ? " is-checked" : ready ? " is-ready" : "");
        tickBtn.setAttribute("aria-pressed", String(done));
        tickBtn.setAttribute(
          "aria-label",
          (done ? "Mark Topic " : "Complete Topic ") + topic.number + ": " + topic.title
        );
        tickBtn.title = done ? "Mark incomplete" : "Mark completed";
        tickBtn.innerHTML = done ? CHECK_ICON_SVG : "";
        tickBtn.addEventListener("click", () => {
          toggleTopicCompleted(course.id, topic.id);
          if (typeof onProgressChange === "function") onProgressChange();
        });

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "topic-row-btn" + (done ? " is-completed" : ready ? " is-ready" : "");
        const statusColor = done
          ? "var(--success)"
          : inProgressPct > 0
          ? "var(--accent)"
          : ready
          ? "var(--text-secondary)"
          : "var(--text-muted)";
        const statusLabel = done
          ? "✓ Done"
          : inProgressPct > 0
          ? "Resume " + inProgressPct + "%"
          : ready
          ? "Read"
          : "Queued";

        btn.innerHTML =
          '<span class="topic-row-label"><span class="nav-topic-num">' +
          String(topic.number).padStart(2, "0") +
          "</span> " +
          escapeHtml(topic.title) +
          "</span>" +
          '<span class="topic-row-status" style="color:' +
          statusColor +
          '">' +
          statusLabel +
          "</span>";
        btn.addEventListener("click", () => onOpenTopic(topic.id));

        row.append(tickBtn, btn);
        grid.appendChild(row);
      });

      card.appendChild(grid);
      container.appendChild(card);
    });
  }

  function renderUpcoming(container, course, moduleObj, topicMeta, prevTopic, nextTopic, onOpenTopic) {
    container.innerHTML = "";
    const unitLabel = course.unitLabel || "Module";
    const itemLabel = course.itemLabel || "Topic";
    const latestReady = course.modules
      .flatMap((m) => m.topics)
      .filter((t) => Boolean(t.file))
      .slice(-1)[0];

    const header = document.createElement("header");
    header.className = "lesson-header";
    header.innerHTML =
      '<div class="lesson-kicker-row">' +
      '<span class="lesson-kicker">' + escapeHtml(unitLabel) + " " + moduleObj.number + " · " + escapeHtml(moduleObj.title) + "</span>" +
      '<span class="meta-pill">Queued in Roadmap</span>' +
      "</div>" +
      '<h1 id="main-heading" tabindex="-1" class="lesson-title">' + escapeHtml(itemLabel) + " " + topicMeta.number + " — " + escapeHtml(topicMeta.title) + "</h1>" +
      '<p class="lesson-lead">This ' + escapeHtml(itemLabel.toLowerCase()) + ' is queued in your sequential learning roadmap and has not been added yet.</p>';

    const actions = document.createElement("div");
    actions.className = "lesson-actions";
    if (latestReady) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "primary-btn";
      btn.textContent = "Back to " + itemLabel + " " + latestReady.number + ": " + latestReady.title;
      btn.addEventListener("click", () => onOpenTopic(latestReady.id));
      actions.appendChild(btn);
    }
    header.appendChild(actions);
    container.appendChild(header);

    container.appendChild(renderPager(prevTopic, nextTopic, onOpenTopic, itemLabel));
  }

  function renderInlineMarkdown(text) {
    const escaped = escapeHtml(text);
    const stash = [];
    const withTokens = escaped
      .replace(/`([^`]+)`/g, (_, code) => {
        const idx = stash.length;
        stash.push("<code>" + code + "</code>");
        return "\u0002C" + idx + "\u0002";
      })
      .replace(/\$([^\n$]+?)\$/g, (_, mathExpr) => {
        const idx = stash.length;
        stash.push('<span class="inline-math">' + escapeHtml(formatReadableMath(mathExpr)) + "</span>");
        return "\u0002C" + idx + "\u0002";
      });
    const formatted = withTokens
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
    return formatted.replace(/\u0002C(\d+)\u0002/g, (_, idx) => stash[Number(idx)]);
  }

  /**
   * Parses verbatim Markdown content into clean editorial HTML + paired output code cards + inline diagrams.
   */
  function renderMarkdownBody(mdText, diagrams, idPrefix) {
    const wrap = document.createElement("div");
    wrap.className = "md-body";
    const headings = [];
    const prefix = idPrefix || "";

    const lines = String(mdText || "").replace(/\r\n/g, "\n").split("\n");
    let i = 0;
    let lastCodeCard = null;
    let pendingOutputLabel = null;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Diagram placeholder: {{diagram:id}}
      const diagMatch = trimmed.match(/^\{\{diagram:([a-zA-Z0-9_-]+)\}\}$/);
      if (diagMatch && diagrams && diagrams[diagMatch[1]]) {
        wrap.appendChild(renderDiagram(diagrams[diagMatch[1]]));
        lastCodeCard = null;
        pendingOutputLabel = null;
        i++;
        continue;
      }

      // Horizontal rule
      if (/^---+$/.test(trimmed)) {
        wrap.appendChild(document.createElement("hr"));
        lastCodeCard = null;
        pendingOutputLabel = null;
        i++;
        continue;
      }

      // Display math block: $$ ... $$
      if (trimmed.startsWith("$$")) {
        const mathLines = [];
        if (trimmed !== "$$" && trimmed.endsWith("$$") && trimmed.length > 4) {
          mathLines.push(trimmed.slice(2, -2).trim());
          i++;
        } else {
          if (trimmed.length > 2) mathLines.push(trimmed.slice(2).trim());
          i++;
          while (i < lines.length && !lines[i].trim().startsWith("$$") && !lines[i].trim().endsWith("$$")) {
            mathLines.push(lines[i].trim());
            i++;
          }
          if (i < lines.length) {
            const closing = lines[i].trim();
            if (closing !== "$$" && closing.endsWith("$$")) {
              mathLines.push(closing.slice(0, -2).trim());
            }
            i++;
          }
        }
        const mBox = document.createElement("div");
        mBox.className = "formula-block";
        mBox.textContent = formatReadableMath(mathLines.join(" "));
        wrap.appendChild(mBox);
        lastCodeCard = null;
        pendingOutputLabel = null;
        continue;
      }

      // Headings (#, ##, ###, ####, #####) -> map cleanly onto h2/h3/h4 inside lesson
      const hMatch = trimmed.match(/^(#{1,5})\s+(.*)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        const text = hMatch[2].trim();
        const tag = level <= 2 ? "h2" : level === 3 ? "h3" : "h4";
        const hEl = document.createElement(tag);
        hEl.innerHTML = renderInlineMarkdown(text);
        if (tag === "h2") {
          const hid = prefix + "md-sec-" + (headings.length + 1);
          hEl.id = hid;
          headings.push({ id: hid, label: text.replace(/^\d+\.\s*/, "").slice(0, 28) });
        }
        wrap.appendChild(hEl);
        lastCodeCard = null;
        pendingOutputLabel = null;
        i++;
        continue;
      }

      // Fenced code blocks
      const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)$/);
      if (fenceMatch) {
        const lang = (fenceMatch[1] || "text").toLowerCase();
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) i++;
        const codeStr = codeLines.join("\n");

        // Pair Output: + ```text right onto the preceding code card
        if (pendingOutputLabel && lastCodeCard && (lang === "text" || lang === "")) {
          const out = document.createElement("div");
          out.className = "output-panel";
          out.innerHTML =
            '<div class="output-label">' +
            escapeHtml(pendingOutputLabel) +
            '</div><pre class="output-pre">' +
            escapeHtml(codeStr) +
            "</pre>";
          lastCodeCard.appendChild(out);
          pendingOutputLabel = null;
          continue;
        }

        const card = renderCodeCard({ lang, code: codeStr });
        wrap.appendChild(card);
        lastCodeCard = card;
        pendingOutputLabel = null;
        continue;
      }

      // Standalone Output: / Expected output: / Expected: label immediately preceding a code fence
      if (/^(Output|Expected output|Expected):?$/i.test(trimmed)) {
        let peek = i + 1;
        while (peek < lines.length && !lines[peek].trim()) peek++;
        if (peek < lines.length && lines[peek].trim().startsWith("```")) {
          if (lastCodeCard) {
            pendingOutputLabel = trimmed.replace(/:$/, "");
            i++;
            continue;
          }
        }
      }

      // Markdown tables
      if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
        const parseRow = (rowStr) =>
          rowStr
            .trim()
            .replace(/\\\|/g, "\u0003")
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => renderInlineMarkdown(c.trim().replace(/\u0003/g, "|")));

        const headers = parseRow(trimmed).map((h) => h.replace(/<[^>]+>/g, ""));
        i += 2; // skip header + separator
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        wrap.appendChild(renderTable({ headers, rows }));
        lastCodeCard = null;
        pendingOutputLabel = null;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const bq = document.createElement("blockquote");
        const bqLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          bqLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        const p = document.createElement("p");
        p.innerHTML = renderInlineMarkdown(bqLines.join(" "));
        bq.appendChild(p);
        wrap.appendChild(bq);
        lastCodeCard = null;
        pendingOutputLabel = null;
        continue;
      }

      // Unordered list
      if (/^[-*]\s+/.test(trimmed)) {
        const ul = document.createElement("ul");
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          const li = document.createElement("li");
          li.innerHTML = renderInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, ""));
          ul.appendChild(li);
          i++;
        }
        wrap.appendChild(ul);
        lastCodeCard = null;
        pendingOutputLabel = null;
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        const ol = document.createElement("ol");
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          const li = document.createElement("li");
          li.innerHTML = renderInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, ""));
          ol.appendChild(li);
          i++;
        }
        wrap.appendChild(ol);
        lastCodeCard = null;
        pendingOutputLabel = null;
        continue;
      }

      // Paragraph (accumulate contiguous normal lines)
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,5}\s|```|\$\$|\||>|[-*]\s|\d+\.\s|---+$|\{\{diagram:)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      const p = document.createElement("p");
      p.innerHTML = paraLines.map((l) => renderInlineMarkdown(l)).join("<br>");
      wrap.appendChild(p);
      lastCodeCard = null;
      pendingOutputLabel = null;
    }

    return { element: wrap, headings };
  }

  function renderLesson(container, course, moduleObj, topicMeta, lesson, prevTopic, nextTopic, callbacks) {
    container.innerHTML = "";
    const done = isTopicCompleted(course.id, topicMeta.id);
    const isChat = course.layout === "chat" || Array.isArray(lesson.chatTurns);
    const unitLabel = course.unitLabel || "Module";
    const itemLabel = course.itemLabel || "Topic";
    const turnCount = Array.isArray(lesson.chatTurns) ? lesson.chatTurns.length : topicMeta.turnCount || 0;

    // 1. Lesson Header
    const header = document.createElement("header");
    header.className = "lesson-header";

    header.innerHTML =
      '<div class="lesson-kicker-row">' +
      '<span class="lesson-kicker">' +
      (isChat
        ? escapeHtml(unitLabel) + " " + moduleObj.number + " · " + escapeHtml(course.shortTitle || course.title)
        : escapeHtml(unitLabel) + " " + moduleObj.number + " · " + escapeHtml(moduleObj.title)) +
      "</span>" +
      '<div class="lesson-meta-pills">' +
      (isChat
        ? '<span class="meta-pill">' + turnCount + (turnCount === 1 ? " Q&amp;A" : " Q&amp;As") + "</span>"
        : '<span class="meta-pill">' + escapeHtml(itemLabel) + " " + topicMeta.number + "</span>") +
      (topicMeta.importance ? '<span class="meta-pill">' + escapeHtml(topicMeta.importance) + "</span>" : "") +
      (lesson.readTime ? '<span class="meta-pill">' + escapeHtml(lesson.readTime) + "</span>" : "") +
      "</div>" +
      "</div>" +
      '<h1 id="main-heading" tabindex="-1" class="lesson-title">' + escapeHtml(lesson.title) + "</h1>" +
      (lesson.summary ? '<p class="lesson-lead">' + renderInlineMarkdown(lesson.summary) + "</p>" : "");

    const actionRow = document.createElement("div");
    actionRow.className = "lesson-actions";

    const completeBtn = document.createElement("button");
    completeBtn.type = "button";
    completeBtn.id = "lesson-complete-btn";
    completeBtn.className = "complete-toggle-btn" + (done ? " is-done" : "");
    completeBtn.setAttribute("aria-pressed", String(done));
    completeBtn.textContent = done ? "✓ Completed" : "Mark " + itemLabel + " Completed";
    completeBtn.addEventListener("click", () => {
      const nextState = toggleTopicCompleted(course.id, topicMeta.id);
      completeBtn.classList.toggle("is-done", nextState);
      completeBtn.setAttribute("aria-pressed", String(nextState));
      completeBtn.textContent = nextState ? "✓ Completed" : "Mark " + itemLabel + " Completed";
      callbacks.onProgressChange();
    });

    actionRow.appendChild(completeBtn);
    header.appendChild(actionRow);
    container.appendChild(header);

    function appendFooterCompletionAndPager() {
      if (nextTopic) {
        const footerCta = document.createElement("div");
        footerCta.className = "lesson-finish-strip";

        const finishBtn = document.createElement("button");
        finishBtn.type = "button";
        finishBtn.id = "lesson-finish-continue-btn";
        finishBtn.className = "primary-btn";
        finishBtn.textContent = isTopicCompleted(course.id, topicMeta.id)
          ? "✓ Completed · Continue to " + itemLabel + " " + nextTopic.number + " →"
          : "✓ Mark Completed & Continue to " + itemLabel + " " + nextTopic.number + " →";
        finishBtn.addEventListener("click", () => {
          if (!isTopicCompleted(course.id, topicMeta.id)) {
            toggleTopicCompleted(course.id, topicMeta.id, true);
            callbacks.onProgressChange();
          }
          callbacks.onOpenTopic(nextTopic.id);
        });

        footerCta.appendChild(finishBtn);
        container.appendChild(footerCta);
      }
      container.appendChild(renderPager(prevTopic, nextTopic, callbacks.onOpenTopic, itemLabel));
    }

    // Support continuous multi-turn chat sets (paraphrased questions + verbatim ChatGPT responses)
    if (Array.isArray(lesson.chatTurns)) {
      const thread = document.createElement("div");
      thread.className = "chat-thread";
      thread.setAttribute("role", "log");
      thread.setAttribute("aria-label", "Chat conversation");

      lesson.chatTurns.forEach((turn) => {
        const turnArticle = document.createElement("article");
        turnArticle.className = "chat-turn";
        turnArticle.dataset.turnIndex = String(turn.index);

        const userRow = document.createElement("div");
        userRow.className = "chat-row chat-row-user";
        const userBubble = document.createElement("div");
        userBubble.className = "chat-bubble chat-bubble-user";
        userBubble.innerHTML =
          '<div class="chat-bubble-meta">You · Q' +
          turn.index +
          "</div>" +
          '<p class="chat-user-text">' +
          renderInlineMarkdown(turn.question) +
          "</p>";
        if (turn.questionCode) {
          const codePre = document.createElement("pre");
          codePre.className = "chat-user-code";
          codePre.textContent = turn.questionCode;
          userBubble.appendChild(codePre);
        }
        userRow.appendChild(userBubble);

        const asstRow = document.createElement("div");
        asstRow.className = "chat-row chat-row-assistant";
        const avatar = document.createElement("div");
        avatar.className = "chat-avatar-ai";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = "AI";

        const asstBubble = document.createElement("div");
        asstBubble.className = "chat-bubble chat-bubble-assistant";
        const asstMeta = document.createElement("div");
        asstMeta.className = "chat-bubble-meta";
        asstMeta.textContent = "ChatGPT";

        const asstBody = document.createElement("div");
        asstBody.className = "chat-answer-body";
        asstBody.appendChild(renderMarkdownBody(turn.answer, lesson.diagrams, "t" + turn.index + "-").element);

        asstBubble.append(asstMeta, asstBody);
        asstRow.append(avatar, asstBubble);

        turnArticle.append(userRow, asstRow);
        thread.appendChild(turnArticle);
      });

      container.appendChild(thread);
      appendFooterCompletionAndPager();
      return;
    }

    // Support verbatim Markdown lessons (exact ChatGPT content)
    if (lesson.markdown) {
      const parsed = renderMarkdownBody(lesson.markdown, lesson.diagrams);

      // Build compact Section Jump Bar
      if (parsed.headings.length || lesson.quiz || lesson.classHierarchy) {
        const jumpBar = document.createElement("nav");
        jumpBar.className = "section-jump-bar";
        jumpBar.setAttribute("aria-label", "Lesson sections");

        const entries = [];
        if (lesson.classHierarchy) entries.push({ id: "sec-hierarchy", label: "Class / Interface Hierarchy" });
        parsed.headings.forEach((h) => entries.push(h));
        if (lesson.quiz) entries.push({ id: "sec-quiz", label: "Quick Knowledge Check" });

        entries.forEach((entry) => {
          const a = document.createElement("a");
          a.href = "#" + entry.id;
          a.className = "jump-pill";
          a.textContent = entry.label;
          a.addEventListener("click", (e) => {
            e.preventDefault();
            const target = document.getElementById(entry.id);
            if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
          });
          jumpBar.appendChild(a);
        });
        container.appendChild(jumpBar);
      }

      if (lesson.classHierarchy) {
        const hSec = document.createElement("section");
        hSec.className = "lesson-section";
        hSec.id = "sec-hierarchy";
        hSec.appendChild(renderDiagram(lesson.classHierarchy));
        container.appendChild(hSec);
      }

      container.appendChild(parsed.element);

      if (lesson.quiz) {
        const qSec = document.createElement("section");
        qSec.className = "lesson-section";
        qSec.id = "sec-quiz";
        qSec.style.marginTop = "36px";
        qSec.appendChild(
          renderQuiz(course.id, topicMeta.id, lesson.quiz, (score, total) => {
            if (score >= Math.ceil(total * 0.6)) {
              toggleTopicCompleted(course.id, topicMeta.id, true);
              completeBtn.classList.add("is-done");
              completeBtn.setAttribute("aria-pressed", "true");
              completeBtn.textContent = "✓ Completed";
              callbacks.onProgressChange();
            }
          })
        );
        container.appendChild(qSec);
      }

      appendFooterCompletionAndPager();
      return;
    }

    // 2. Quick Section Jump Bar (structured format fallback)
    const jumpBar = document.createElement("nav");
    jumpBar.className = "section-jump-bar";
    jumpBar.setAttribute("aria-label", "Lesson sections");

    const navEntries = [];
    if (lesson.classHierarchy) {
      navEntries.push({ id: "sec-hierarchy", label: "Type Hierarchy" });
    }
    (lesson.sections || []).forEach((s, idx) => {
      navEntries.push({ id: "sec-" + (idx + 1), label: String(idx + 1).padStart(2, "0") + " " + s.shortTitle });
    });
    if (lesson.interviewQuestions && lesson.interviewQuestions.length) {
      navEntries.push({ id: "sec-interview", label: "Interview Q&A" });
    }
    if (lesson.exercises && lesson.exercises.length) {
      navEntries.push({ id: "sec-exercises", label: "Exercises" });
    }
    if (lesson.quiz) {
      navEntries.push({ id: "sec-quiz", label: "Quiz" });
    }

    navEntries.forEach((entry) => {
      const a = document.createElement("a");
      a.href = "#" + entry.id;
      a.className = "jump-pill";
      a.textContent = entry.label;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(entry.id);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      jumpBar.appendChild(a);
    });
    container.appendChild(jumpBar);

    // 3. Class & Object / Interface Flowchart at the Beginning (when present)
    if (lesson.classHierarchy) {
      const hSec = document.createElement("section");
      hSec.className = "lesson-section";
      hSec.id = "sec-hierarchy";
      hSec.appendChild(renderDiagram(lesson.classHierarchy));
      container.appendChild(hSec);
    }

    // 4. Core Teaching Sections (1..6)
    (lesson.sections || []).forEach((sec, idx) => {
      const sectionEl = document.createElement("section");
      sectionEl.className = "lesson-section";
      sectionEl.id = "sec-" + (idx + 1);

      const hRow = document.createElement("div");
      hRow.className = "section-heading-row";
      hRow.innerHTML =
        '<span class="section-num">' + String(idx + 1).padStart(2, "0") + "</span>" +
        "<h2>" + escapeHtml(sec.title) + "</h2>";
      sectionEl.appendChild(hRow);
      sectionEl.appendChild(renderRichBlocks(sec.blocks));
      container.appendChild(sectionEl);
    });

    // 5. Common Mistakes & Interview Questions (Section 7)
    if ((lesson.commonMistakes && lesson.commonMistakes.length) || (lesson.interviewQuestions && lesson.interviewQuestions.length)) {
      const qaSec = document.createElement("section");
      qaSec.className = "lesson-section";
      qaSec.id = "sec-interview";

      const hRow = document.createElement("div");
      hRow.className = "section-heading-row";
      hRow.innerHTML = '<span class="section-num">07</span><h2>Common Mistakes &amp; Interview Questions</h2>';
      qaSec.appendChild(hRow);

      if (lesson.commonMistakes && lesson.commonMistakes.length) {
        const mistBox = document.createElement("div");
        mistBox.className = "callout callout-warning";
        mistBox.innerHTML =
          '<div class="callout-title">Common Mistakes to Avoid</div><ul>' +
          lesson.commonMistakes.map((m) => "<li>" + m + "</li>").join("") +
          "</ul>";
        qaSec.appendChild(mistBox);
      }

      if (lesson.interviewQuestions && lesson.interviewQuestions.length) {
        const toolbar = document.createElement("div");
        toolbar.className = "qa-toolbar";
        toolbar.innerHTML = '<span style="font-size:0.84rem;color:var(--text-muted)">Try answering aloud before expanding each key answer.</span>';

        const toggleAll = document.createElement("button");
        toggleAll.type = "button";
        toggleAll.className = "ghost-btn";
        toggleAll.textContent = "Expand All";
        let expanded = false;
        toolbar.appendChild(toggleAll);
        qaSec.appendChild(toolbar);

        const detailNodes = [];
        lesson.interviewQuestions.forEach((qa, idx) => {
          const det = document.createElement("details");
          det.className = "qa-item";
          const sum = document.createElement("summary");
          sum.textContent = idx + 1 + ". " + qa.q;
          const ans = document.createElement("div");
          ans.className = "qa-answer";
          ans.innerHTML = qa.a;
          det.append(sum, ans);
          detailNodes.push(det);
          qaSec.appendChild(det);
        });

        toggleAll.addEventListener("click", () => {
          expanded = !expanded;
          detailNodes.forEach((d) => {
            d.open = expanded;
          });
          toggleAll.textContent = expanded ? "Collapse All" : "Expand All";
        });
      }

      container.appendChild(qaSec);
    }

    // 6. Practice Exercises (Section 8)
    if (lesson.exercises && lesson.exercises.length) {
      const exSec = document.createElement("section");
      exSec.className = "lesson-section";
      exSec.id = "sec-exercises";

      const hRow = document.createElement("div");
      hRow.className = "section-heading-row";
      hRow.innerHTML = '<span class="section-num">08</span><h2>Practice Exercises</h2>';
      exSec.appendChild(hRow);

      const note = document.createElement("p");
      note.textContent = "Optional hands-on exercises ordered from foundational to real-world backend scenarios.";
      exSec.appendChild(note);

      lesson.exercises.forEach((ex, idx) => {
        const card = document.createElement("div");
        card.className = "exercise-card";
        card.innerHTML =
          '<div class="exercise-head">' +
          '<span class="exercise-title">Exercise ' + (idx + 1) + " — " + escapeHtml(ex.title) + "</span>" +
          '<span class="diff-pill">' + escapeHtml(ex.difficulty) + "</span>" +
          "</div>";
        card.appendChild(renderRichBlocks(ex.blocks));
        exSec.appendChild(card);
      });

      container.appendChild(exSec);
    }

    // 7. Quick Knowledge Check (Section 9)
    if (lesson.quiz) {
      const qSec = document.createElement("section");
      qSec.className = "lesson-section";
      qSec.id = "sec-quiz";

      const hRow = document.createElement("div");
      hRow.className = "section-heading-row";
      hRow.innerHTML = '<span class="section-num">09</span><h2>Quick Knowledge Check</h2>';
      qSec.appendChild(hRow);

      qSec.appendChild(
        renderQuiz(course.id, topicMeta.id, lesson.quiz, (score, total) => {
          if (score >= Math.ceil(total * 0.6)) {
            toggleTopicCompleted(course.id, topicMeta.id, true);
            completeBtn.classList.add("is-done");
            completeBtn.setAttribute("aria-pressed", "true");
            completeBtn.textContent = "✓ Completed";
            callbacks.onProgressChange();
          }
        })
      );
      container.appendChild(qSec);
    }

    // 8. Finish & Prev / Next Pager
    appendFooterCompletionAndPager();
  }

  function renderPager(prevTopic, nextTopic, onOpenTopic, itemLabel) {
    const label = itemLabel || "Topic";
    const nav = document.createElement("nav");
    nav.className = "lesson-pager";
    nav.setAttribute("aria-label", "Lesson pagination");

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "pager-btn";
    prevBtn.disabled = !prevTopic;
    prevBtn.innerHTML =
      '<span class="pager-dir">← Previous</span><span class="pager-title">' +
      (prevTopic ? escapeHtml(label) + " " + prevTopic.number + ": " + escapeHtml(prevTopic.title) : "Start of track") +
      "</span>";
    if (prevTopic) prevBtn.addEventListener("click", () => onOpenTopic(prevTopic.id));

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "pager-btn pager-next";
    nextBtn.disabled = !nextTopic;
    nextBtn.innerHTML =
      '<span class="pager-dir">Next →</span><span class="pager-title">' +
      (nextTopic ? escapeHtml(label) + " " + nextTopic.number + ": " + escapeHtml(nextTopic.title) : "End of track") +
      "</span>";
    if (nextTopic) nextBtn.addEventListener("click", () => onOpenTopic(nextTopic.id));

    nav.append(prevBtn, nextBtn);
    return nav;
  }

  window.Biblioteca.renderOverview = renderOverview;
  window.Biblioteca.renderUpcoming = renderUpcoming;
  window.Biblioteca.renderLesson = renderLesson;
})();

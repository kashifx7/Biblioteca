(function () {
  "use strict";

  const { escapeHtml } = window.Biblioteca;

  const KIND_LABELS = {
    interface: { text: "«interface»", cls: "kind-interface" },
    abstract: { text: "«abstract class»", cls: "kind-abstract" },
    class: { text: "«class»", cls: "kind-class" },
    primitive: { text: "«primitive»", cls: "kind-primitive" },
  };

  /**
   * Renders a Class / Interface / Primitive Hierarchy Flowchart at the top of lessons.
   * Each node displays its explicit kind badge (`interface`, `abstract class`, `class`, `primitive`)
   * and reveals an interactive detail note when clicked.
   */
  function renderHierarchyDiagram(cfg) {
    const wrapper = document.createElement("figure");
    wrapper.className = "diagram-frame";

    const header = document.createElement("div");
    header.className = "diagram-header";
    header.innerHTML =
      '<div>' +
      '<h3 class="diagram-title">' + escapeHtml(cfg.title) + "</h3>" +
      (cfg.subtitle ? '<p class="diagram-sub">' + escapeHtml(cfg.subtitle) + "</p>" : "") +
      "</div>" +
      '<div class="kind-legend" aria-label="Type stereotype legend">' +
      '<span class="kind-badge kind-interface">«interface»</span>' +
      '<span class="kind-badge kind-abstract">«abstract class»</span>' +
      '<span class="kind-badge kind-class">«class»</span>' +
      (cfg.showPrimitiveLegend ? '<span class="kind-badge kind-primitive">«primitive»</span>' : "") +
      "</div>";
    wrapper.appendChild(header);

    const flow = document.createElement("div");
    flow.className = "hierarchy-flow";

    const inspector = document.createElement("div");
    inspector.className = "hierarchy-inspector";
    inspector.setAttribute("aria-live", "polite");

    const allNodes = [];

    cfg.tiers.forEach((tier, tierIdx) => {
      if (tierIdx > 0 && tier.relation) {
        const conn = document.createElement("div");
        conn.className = "hierarchy-connector";
        conn.innerHTML = '<span aria-hidden="true">↓</span> <span>' + escapeHtml(tier.relation) + "</span>";
        flow.appendChild(conn);
      }

      const row = document.createElement("div");
      row.className = "hierarchy-tier";

      tier.nodes.forEach((node) => {
        const meta = KIND_LABELS[node.kind] || KIND_LABELS.class;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hierarchy-node";
        btn.innerHTML =
          '<span class="kind-badge ' + meta.cls + '">' + meta.text + "</span>" +
          '<div class="hierarchy-node-name">' + escapeHtml(node.name) + "</div>" +
          (node.sub ? '<div class="hierarchy-node-meta">' + escapeHtml(node.sub) + "</div>" : "");

        btn.addEventListener("click", () => {
          allNodes.forEach((b) => b.classList.remove("is-selected"));
          btn.classList.add("is-selected");
          inspector.innerHTML =
            "<strong>" + escapeHtml(node.name) + "</strong> " +
            '<span class="kind-badge ' + meta.cls + '" style="margin-left:6px">' + meta.text + "</span>" +
            '<div style="margin-top:6px">' + escapeHtml(node.detail || node.sub || "") + "</div>";
        });

        allNodes.push(btn);
        row.appendChild(btn);
      });

      flow.appendChild(row);
    });

    wrapper.appendChild(flow);
    wrapper.appendChild(inspector);

    if (cfg.caption) {
      const cap = document.createElement("figcaption");
      cap.className = "diagram-sub";
      cap.style.marginTop = "12px";
      cap.textContent = cfg.caption;
      wrapper.appendChild(cap);
    }

    // Select first node by default
    if (allNodes.length > 0) {
      allNodes[0].click();
    }

    return wrapper;
  }

  /**
   * Renders the interactive Java Architecture 3-tab explorer (JDK/JRE/JVM, Pipeline + JIT, WORA)
   * following modern-web-guidance `tabs` rules.
   */
  function renderJavaArchitectureWidget(cfg) {
    const frame = document.createElement("figure");
    frame.className = "diagram-frame";
    const uid = "arch-" + Math.random().toString(36).slice(2, 7);

    frame.innerHTML = `
      <div class="diagram-header">
        <div>
          <h3 class="diagram-title">${escapeHtml(cfg.title || "Interactive Java Architecture Explorer")}</h3>
          <p class="diagram-sub">Click any layer or execution step to inspect how Java compiles and runs.</p>
        </div>
        <div class="diagram-tablist" role="tablist" focusgroup="tablist nomemory" aria-label="Architecture views">
          <button type="button" id="${uid}-t1" role="tab" aria-selected="true" focusgroupstart tabindex="0" data-tab="layers" class="diagram-tab">1. JDK ⊃ JRE ⊃ JVM</button>
          <button type="button" id="${uid}-t2" role="tab" aria-selected="false" tabindex="-1" data-tab="pipeline" class="diagram-tab">2. Execution &amp; JIT</button>
          <button type="button" id="${uid}-t3" role="tab" aria-selected="false" tabindex="-1" data-tab="wora" class="diagram-tab">3. WORA</button>
        </div>
      </div>

      <div>
        <div id="${uid}-p-layers" role="tabpanel" aria-labelledby="${uid}-t1">
          <div class="arch-split">
            <div>
              <div class="layer-box is-selected" tabindex="0" role="button" aria-pressed="true" data-layer="jdk">
                <div class="layer-top">
                  <span class="layer-name">JDK <span style="color:var(--text-muted);font-weight:400">(Java Development Kit)</span></span>
                  <span class="layer-tag">For Developers</span>
                </div>
                <div class="chip-row">
                  <span class="mini-chip">javac</span>
                  <span class="mini-chip">jar</span>
                  <span class="mini-chip">javap</span>
                  <span class="mini-chip">jdb</span>
                </div>

                <div class="layer-box layer-jre" tabindex="0" role="button" aria-pressed="false" data-layer="jre">
                  <div class="layer-top">
                    <span class="layer-name">JRE <span style="color:var(--text-muted);font-weight:400">(Java Runtime Environment)</span></span>
                    <span class="layer-tag">To Run Apps</span>
                  </div>
                  <div class="chip-row">
                    <span class="mini-chip">java.lang / util / io</span>
                    <span class="mini-chip">Core Class Libraries</span>
                  </div>

                  <div class="layer-box layer-jvm" tabindex="0" role="button" aria-pressed="false" data-layer="jvm">
                    <div class="layer-top">
                      <span class="layer-name">JVM <span style="color:var(--text-muted);font-weight:400">(Java Virtual Machine)</span></span>
                      <span class="layer-tag" style="color:var(--success)">Executes Bytecode</span>
                    </div>
                    <p style="margin:6px 0 0;font-size:0.76rem;color:var(--text-muted)">ClassLoader · Verifier · Memory · Interpreter · JIT · GC</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="arch-inspector" aria-live="polite">
              <div>
                <h4 data-el="layer-title"></h4>
                <p data-el="layer-desc"></p>
                <p><strong style="color:var(--text-primary)">Kitchen Analogy:</strong> <span data-el="layer-analogy"></span></p>
                <p style="margin-bottom:0"><strong style="color:var(--text-primary)">Spring Boot Use:</strong> <span data-el="layer-spring"></span></p>
              </div>
              <div class="chip-row">
                <button type="button" class="ghost-btn" data-pick-layer="jdk">JDK</button>
                <button type="button" class="ghost-btn" data-pick-layer="jre">JRE</button>
                <button type="button" class="ghost-btn" data-pick-layer="jvm">JVM</button>
              </div>
            </div>
          </div>
        </div>

        <div id="${uid}-p-pipeline" role="tabpanel" aria-labelledby="${uid}-t2" hidden="until-found">
          <div>
            <div class="stage-grid">
              <button type="button" class="stage-btn is-active" data-stage="0">
                <div class="stage-step-num">Step 01</div>
                <div class="stage-step-name">Employee.java</div>
                <div class="stage-step-sub">Source code</div>
              </button>
              <button type="button" class="stage-btn" data-stage="1">
                <div class="stage-step-num">Step 02</div>
                <div class="stage-step-name">javac → .class</div>
                <div class="stage-step-sub">Bytecode file</div>
              </button>
              <button type="button" class="stage-btn" data-stage="2">
                <div class="stage-step-num">Step 03</div>
                <div class="stage-step-name">Interpreter + JIT</div>
                <div class="stage-step-sub">JVM Engine</div>
              </button>
              <button type="button" class="stage-btn" data-stage="3">
                <div class="stage-step-num">Step 04</div>
                <div class="stage-step-name">Machine Code</div>
                <div class="stage-step-sub">CPU execution</div>
              </button>
            </div>
            <div class="arch-inspector" aria-live="polite">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
                <h4 data-el="stage-title" style="margin:0"></h4>
                <div style="display:flex;gap:6px">
                  <button type="button" class="ghost-btn" data-el="stage-prev">← Prev</button>
                  <button type="button" class="ghost-btn" data-el="stage-next">Next →</button>
                </div>
              </div>
              <p data-el="stage-desc" style="margin:0"></p>
              <pre class="output-pre" data-el="stage-code" style="padding:10px 12px;border-radius:6px;background:var(--bg-code);border:1px solid var(--border-subtle)"></pre>
            </div>
          </div>
        </div>

        <div id="${uid}-p-wora" role="tabpanel" aria-labelledby="${uid}-t3" hidden="until-found">
          <div>
            <div style="text-align:center;padding:12px;border-radius:10px;border:1px solid var(--accent-border);background:var(--bg-canvas)">
              <div style="font-family:var(--font-mono);font-size:0.88rem;font-weight:600;color:var(--text-primary)">EmployeeApp.class (Single Bytecode File)</div>
              <div style="font-size:0.78rem;color:var(--success);margin-top:3px">Platform-Independent — Write &amp; Compile Once</div>
            </div>
            <div style="text-align:center;font-size:0.78rem;color:var(--text-muted);margin:10px 0">↓ Same bytecode executes on any OS via its own JVM ↓</div>
            <div class="wora-grid">
              <div class="wora-card">
                <div style="font-weight:600;font-size:0.86rem">Windows JVM</div>
                <div style="font-size:0.77rem;color:var(--text-muted);margin:4px 0">Translates to Windows x64 instructions</div>
                <span class="kind-badge kind-abstract">OS-Dependent</span>
              </div>
              <div class="wora-card">
                <div style="font-weight:600;font-size:0.86rem">Linux JVM</div>
                <div style="font-size:0.77rem;color:var(--text-muted);margin:4px 0">Translates to Linux server instructions</div>
                <span class="kind-badge kind-abstract">OS-Dependent</span>
              </div>
              <div class="wora-card">
                <div style="font-weight:600;font-size:0.86rem">macOS JVM</div>
                <div style="font-size:0.77rem;color:var(--text-muted);margin:4px 0">Translates to Apple Silicon / macOS</div>
                <span class="kind-badge kind-abstract">OS-Dependent</span>
              </div>
            </div>
            <p style="margin:0;font-size:0.82rem;color:var(--text-secondary)">
              <strong style="color:var(--text-primary)">Interview Golden Rule:</strong> Java bytecode (<code>.class</code>) is platform-independent, whereas the <strong>JVM itself is platform-dependent</strong>.
            </p>
          </div>
        </div>
      </div>
    `;

    // Wire Layers Inspector
    const layerInfo = {
      jdk: {
        title: "JDK — Java Development Kit (JRE + Dev Tools)",
        desc: "The complete developer kit to write, compile, debug, disassemble, and package Java source code into .class or .jar files.",
        analogy: "The complete restaurant kitchen (stove, knives, ingredients, recipe tools) used by chefs.",
        spring: "Installed on your laptop and CI build server to run javac and mvn package on the Employee Management API.",
      },
      jre: {
        title: "JRE — Java Runtime Environment (JVM + Core Libraries)",
        desc: "Everything needed purely to run compiled Java applications without shipping compiler tools like javac.",
        analogy: "The dining & serving setup where an already-prepared dish is served cleanly.",
        spring: "Used in lean production Docker containers that only run java -jar employee-api.jar.",
      },
      jvm: {
        title: "JVM — Java Virtual Machine (Execution Engine)",
        desc: "Loads .class bytecode, verifies safety, manages Heap/Stack memory & Garbage Collection, and runs code via Interpreter + JIT.",
        analogy: "The cooking engine that turns standardized recipe steps into real heat and output.",
        spring: "Hosts your running Spring Boot server, handles concurrent HTTP threads, and optimizes hot controller methods via JIT.",
      },
    };

    function selectLayer(key) {
      const info = layerInfo[key];
      frame.querySelector('[data-el="layer-title"]').textContent = info.title;
      frame.querySelector('[data-el="layer-desc"]').textContent = info.desc;
      frame.querySelector('[data-el="layer-analogy"]').textContent = info.analogy;
      frame.querySelector('[data-el="layer-spring"]').textContent = info.spring;
      frame.querySelectorAll("[data-layer]").forEach((el) => {
        const active = el.dataset.layer === key;
        el.classList.toggle("is-selected", active);
        el.setAttribute("aria-pressed", String(active));
      });
    }

    frame.querySelectorAll("[data-layer]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        selectLayer(el.dataset.layer);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.stopPropagation();
          selectLayer(el.dataset.layer);
        }
        if (e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
        }
      });
      el.addEventListener("keyup", (e) => {
        if (e.key === " ") {
          e.stopPropagation();
          selectLayer(el.dataset.layer);
        }
      });
    });

    frame.querySelectorAll("[data-pick-layer]").forEach((btn) => {
      btn.addEventListener("click", () => selectLayer(btn.dataset.pickLayer));
    });
    selectLayer("jdk");

    // Wire Pipeline Steps
    const stages = [
      {
        title: "Step 1: Human-Readable Java Source Code",
        desc: "You write readable Java code in EmployeeApp.java. Your OS and CPU cannot execute .java text directly.",
        code: 'EmployeeApp.java  -->  System.out.println("Employee API Ready");',
      },
      {
        title: "Step 2: Compilation into Bytecode (.class)",
        desc: "The JDK's javac compiler checks syntax and types, producing EmployeeApp.class containing OS-neutral Bytecode.",
        code: "javac EmployeeApp.java  -->  EmployeeApp.class (0xCAFEBABE bytecode)",
      },
      {
        title: "Step 3: JVM ClassLoader, Interpreter & JIT Compiler",
        desc: "The JVM loads & verifies bytecode. The Interpreter starts executing immediately, while the JIT Compiler compiles frequently called ('hot') methods into native machine code.",
        code: "ClassLoader -> Bytecode Verifier -> Interpreter (fast start) + JIT Compiler (hot paths -> native)",
      },
      {
        title: "Step 4: Native Machine Code Execution",
        desc: "The CPU executes the native machine instructions directly. Subsequent calls to JIT-compiled methods skip interpretation completely.",
        code: "CPU runs native instructions  -->  Output: Employee API Ready",
      },
    ];

    let curStage = 0;
    function setStage(idx) {
      curStage = (idx + stages.length) % stages.length;
      const s = stages[curStage];
      frame.querySelector('[data-el="stage-title"]').textContent = s.title;
      frame.querySelector('[data-el="stage-desc"]').textContent = s.desc;
      frame.querySelector('[data-el="stage-code"]').textContent = s.code;
      frame.querySelectorAll("[data-stage]").forEach((b) => {
        b.classList.toggle("is-active", Number(b.dataset.stage) === curStage);
      });
    }

    frame.querySelectorAll("[data-stage]").forEach((b) => {
      b.addEventListener("click", () => setStage(Number(b.dataset.stage)));
    });
    frame.querySelector('[data-el="stage-prev"]').addEventListener("click", () => setStage(curStage - 1));
    frame.querySelector('[data-el="stage-next"]').addEventListener("click", () => setStage(curStage + 1));
    setStage(0);

    // Wire Tabs (selection follows focus + beforematch sync)
    const tabBtns = Array.from(frame.querySelectorAll(".diagram-tab"));
    const tabPanels = tabBtns.map((b) => frame.querySelector("#" + uid + "-p-" + b.dataset.tab));

    function switchTab(name) {
      tabBtns.forEach((btn, idx) => {
        const active = btn.dataset.tab === name;
        btn.setAttribute("aria-selected", String(active));
        btn.tabIndex = active ? 0 : -1;
        btn.toggleAttribute("focusgroupstart", active);
        if (active) {
          btn.scrollIntoView({ block: "nearest", inline: "nearest" });
          tabPanels[idx].removeAttribute("hidden");
        } else {
          tabPanels[idx].hidden = "until-found";
        }
      });
    }

    tabPanels.forEach((p, idx) => {
      p.addEventListener("beforematch", () => switchTab(tabBtns[idx].dataset.tab));
    });

    tabBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
      btn.addEventListener("keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = (idx + 1) % tabBtns.length;
        else if (e.key === "ArrowLeft") next = (idx - 1 + tabBtns.length) % tabBtns.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabBtns.length - 1;
        if (next !== null) {
          e.preventDefault();
          switchTab(tabBtns[next].dataset.tab);
          tabBtns[next].focus();
        }
      });
    });

    return frame;
  }

  function renderFlowDiagram(cfg) {
    const figure = document.createElement("figure");
    figure.className = "diagram-frame";

    if (cfg.title) {
      const head = document.createElement("div");
      head.className = "diagram-header";
      head.innerHTML =
        '<div><h3 class="diagram-title">' +
        escapeHtml(cfg.title) +
        "</h3>" +
        (cfg.subtitle ? '<p class="diagram-sub">' + escapeHtml(cfg.subtitle) + "</p>" : "") +
        "</div>";
      figure.appendChild(head);
    }

    const col = document.createElement("div");
    col.className = cfg.direction === "row" ? "vflow-row" : "vflow-col";

    (cfg.steps || []).forEach((step, idx) => {
      if (idx > 0 && !step.noArrow) {
        const arrow = document.createElement("div");
        arrow.className = "vflow-arrow";
        const sym = cfg.direction === "row" ? "→" : "↓";
        arrow.innerHTML =
          '<span aria-hidden="true">' +
          sym +
          "</span>" +
          (step.edgeLabel ? '<span class="vflow-pill">' + escapeHtml(step.edgeLabel) + "</span>" : "");
        col.appendChild(arrow);
      }

      if (step.grid) {
        const grid = document.createElement("div");
        const cols = Math.min(5, Math.max(2, step.cols || step.grid.length));
        grid.className = "vgrid vgrid-" + cols;
        step.grid.forEach((cell) => {
          const card = document.createElement("div");
          card.className = "vgrid-card" + (cell.tone ? " tone-" + cell.tone : "");
          card.innerHTML =
            (cell.kicker ? '<div class="vgrid-card-kicker">' + escapeHtml(cell.kicker) + "</div>" : "") +
            '<div class="vgrid-card-val">' + escapeHtml(cell.title || cell.val || "") + "</div>" +
            (cell.sub ? '<div class="vgrid-card-sub">' + escapeHtml(cell.sub) + "</div>" : "");
          grid.appendChild(card);
        });
        col.appendChild(grid);
      } else {
        const box = document.createElement("div");
        box.className = "vflow-box" + (step.tone ? " tone-" + step.tone : "");
        box.innerHTML =
          (step.kicker ? '<div class="vgrid-card-kicker">' + escapeHtml(step.kicker) + "</div>" : "") +
          '<div class="vflow-box-title">' + escapeHtml(step.title) + "</div>" +
          (step.sub ? '<div class="vflow-box-sub">' + escapeHtml(step.sub) + "</div>" : "");
        col.appendChild(box);
      }
    });

    figure.appendChild(col);

    if (cfg.caption) {
      const cap = document.createElement("figcaption");
      cap.className = "vcaption";
      cap.textContent = cfg.caption;
      figure.appendChild(cap);
    }

    return figure;
  }

  function renderGridDiagram(cfg) {
    const figure = document.createElement("figure");
    figure.className = "diagram-frame";

    if (cfg.title) {
      const head = document.createElement("div");
      head.className = "diagram-header";
      head.innerHTML =
        '<div><h3 class="diagram-title">' +
        escapeHtml(cfg.title) +
        "</h3>" +
        (cfg.subtitle ? '<p class="diagram-sub">' + escapeHtml(cfg.subtitle) + "</p>" : "") +
        "</div>";
      figure.appendChild(head);
    }

    const entries = cfg.items || cfg.cards || [];
    const cols = Math.min(5, Math.max(2, cfg.cols || (entries.length ? entries.length : 3)));
    const grid = document.createElement("div");
    grid.className = "vgrid vgrid-" + cols;

    entries.forEach((item) => {
      const card = document.createElement("div");
      card.className = "vgrid-card" + (item.tone ? " tone-" + item.tone : "");
      card.innerHTML =
        (item.kicker ? '<div class="vgrid-card-kicker">' + escapeHtml(item.kicker) + "</div>" : "") +
        '<div class="vgrid-card-val">' + escapeHtml(item.title || item.val || item.value || "") + "</div>" +
        (item.sub ? '<div class="vgrid-card-sub">' + escapeHtml(item.sub) + "</div>" : "");
      grid.appendChild(card);
    });

    figure.appendChild(grid);

    if (cfg.caption) {
      const cap = document.createElement("figcaption");
      cap.className = "vcaption";
      cap.textContent = cfg.caption;
      figure.appendChild(cap);
    }

    return figure;
  }

  function renderSummaryListDiagram(cfg) {
    const figure = document.createElement("figure");
    figure.className = "diagram-frame";

    if (cfg.title) {
      const head = document.createElement("div");
      head.className = "diagram-header";
      head.innerHTML =
        '<div><h3 class="diagram-title">' + escapeHtml(cfg.title) + "</h3></div>";
      figure.appendChild(head);
    }

    const list = document.createElement("div");
    list.className = "vsummary-list";
    (cfg.items || []).forEach((item) => {
      const row = document.createElement("div");
      row.className = "vsummary-row";
      row.innerHTML =
        '<div class="vsummary-left"><strong>' +
        escapeHtml(item.title) +
        "</strong><span>" +
        escapeHtml(item.desc || "") +
        "</span></div>" +
        (item.badge ? '<span class="kind-badge kind-interface">' + escapeHtml(item.badge) + "</span>" : "");
      list.appendChild(row);
    });

    figure.appendChild(list);

    if (cfg.caption) {
      const cap = document.createElement("figcaption");
      cap.className = "vcaption";
      cap.textContent = cfg.caption;
      figure.appendChild(cap);
    }

    return figure;
  }

  function renderDiagram(cfg) {
    if (cfg.type === "hierarchy") {
      return renderHierarchyDiagram(cfg);
    }
    if (cfg.type === "java-architecture") {
      return renderJavaArchitectureWidget(cfg);
    }
    if (cfg.type === "flow") {
      return renderFlowDiagram(cfg);
    }
    if (cfg.type === "grid") {
      return renderGridDiagram(cfg);
    }
    if (cfg.type === "summary-list") {
      return renderSummaryListDiagram(cfg);
    }
    return document.createElement("div");
  }

  window.Biblioteca.renderDiagram = renderDiagram;
})();

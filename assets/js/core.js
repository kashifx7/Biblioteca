(function () {
  "use strict";

  const courses = {};
  const topics = {};
  const loadedScripts = {};

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toAlphaKey(idx) {
    let n = idx + 1;
    let out = "";
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(97 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  }

  /**
   * Lightweight editorial syntax highlighter (zero external CDN bloat).
   */
  function highlightCode(code, lang) {
    const language = (lang || "").toLowerCase();
    const raw = escapeHtml(code);

    if (language === "java") {
      const placeholders = {};
      let counter = 0;
      const stash = (cls, text) => {
        const token = "\u0001__ph_" + toAlphaKey(counter++) + "__\u0001";
        placeholders[token] = '<span class="' + cls + '">' + text + "</span>";
        return token;
      };

      let out = raw.replace(
        /\/\*[\s\S]*?\*\/|\/\/[^\n]*|&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;|@[A-Za-z_][A-Za-z0-9_]*/g,
        (m) => {
          if (m.startsWith("/*") || m.startsWith("//")) return stash("tok-comment", m);
          if (m.startsWith("&quot;")) return stash("tok-str", m);
          return stash("tok-annot", m);
        }
      );

      const keywords =
        "\\b(public|private|protected|class|interface|abstract|extends|implements|static|final|void|return|new|if|else|for|while|do|switch|case|default|break|continue|try|catch|finally|throw|throws|import|package|this|super|boolean|byte|short|int|long|float|double|char|true|false|null|var|record|sealed|permits|synchronized|volatile|transient|enum|instanceof)\\b";
      const types =
        "\\b(String|System|Object|Number|Integer|Double|Float|Long|Short|Byte|Boolean|Character|BigDecimal|List|ArrayList|LinkedList|Set|HashSet|LinkedHashSet|TreeSet|Map|HashMap|LinkedHashMap|TreeMap|Queue|Deque|ConcurrentHashMap|CopyOnWriteArrayList|BlockingQueue|ArrayBlockingQueue|Optional|Stream|Comparator|Comparable|Predicate|Function|Consumer|Supplier|LocalDate|LocalTime|LocalDateTime|ZonedDateTime|ZoneId|Instant|DateTimeFormatter|Period|Duration|Throwable|Error|Exception|RuntimeException|InterruptedException|IOException|SQLException|FileNotFoundException|ClassNotFoundException|ArithmeticException|IllegalArgumentException|NullPointerException|NoSuchElementException|ArrayIndexOutOfBoundsException|File|Files|Path|Paths|FileReader|FileWriter|BufferedReader|BufferedWriter|InputStream|OutputStream|FileInputStream|FileOutputStream|ObjectInputStream|ObjectOutputStream|Serializable|AutoCloseable|Connection|DriverManager|Statement|PreparedStatement|ResultSet|Thread|Runnable|Callable|Future|CompletableFuture|ExecutorService|Executors|ThreadPoolExecutor|Lock|ReentrantLock|Semaphore|CountDownLatch|AtomicInteger|AtomicLong|TaskExecutor|EntityManager|EntityManagerFactory|Session|SessionFactory|Transaction|Query|TypedQuery|JpaRepository|CrudRepository|PagingAndSortingRepository|Pageable|Page|Slice|PageRequest|Sort|CascadeType|FetchType|GenerationType|EnumType|LockModeType|OptimisticLockException|Isolation|Propagation|PlatformTransactionManager|Method|Field|Class|Annotation|Retention|Target|RetentionPolicy|ElementType)\\b";

      out = out
        .replace(new RegExp(keywords, "g"), '<span class="tok-kw">$1</span>')
        .replace(new RegExp(types, "g"), '<span class="tok-type">$1</span>')
        .replace(/\b(\d[\d_]*\.?[\d_]*[lLfFdD]?)\b/g, '<span class="tok-num">$1</span>');

      return out.replace(/\u0001__ph_[a-z]+__\u0001/g, (tok) => placeholders[tok] || tok);
    }

    if (language === "sql" || language === "postgresql" || language === "postgres") {
      const placeholders = {};
      let counter = 0;
      const stash = (cls, text) => {
        const token = "\u0001__ph_" + toAlphaKey(counter++) + "__\u0001";
        placeholders[token] = '<span class="tok-str">' + text + "</span>";
        if (cls !== "tok-str") {
          placeholders[token] = '<span class="' + cls + '">' + text + "</span>";
        }
        return token;
      };

      let out = raw.replace(
        /--[^\n]*|\/\*[\s\S]*?\*\/|&#39;(?:[^&]|&(?!#39;))*?&#39;/g,
        (m) => {
          if (m.startsWith("--") || m.startsWith("/*")) return stash("tok-comment", m);
          return stash("tok-str", m);
        }
      );

      const sqlKw =
        "\\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|DATABASE|INDEX|VIEW|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|NOT|NULL|DEFAULT|CHECK|CONSTRAINT|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|ON|AS|AND|OR|IN|BETWEEN|LIKE|ILIKE|IS|ORDER|BY|ASC|DESC|GROUP|HAVING|LIMIT|OFFSET|DISTINCT|UNION|ALL|CASE|WHEN|THEN|ELSE|END|BEGIN|COMMIT|ROLLBACK|TRANSACTION|GRANT|REVOKE|CASCADE|EXISTS|EXPLAIN|ANALYZE|RETURNING|SERIAL|BIGSERIAL|VARCHAR|CHAR|TEXT|INT|INTEGER|BIGINT|DECIMAL|NUMERIC|BOOLEAN|DATE|TIMESTAMP|COUNT|SUM|AVG|MIN|MAX)\\b";

      out = out
        .replace(new RegExp(sqlKw, "gi"), '<span class="tok-kw">$1</span>')
        .replace(/\b(\d[\d_]*\.?[\d_]*)\b/g, '<span class="tok-num">$1</span>');

      return out.replace(/\u0001__ph_[a-z]+__\u0001/g, (tok) => placeholders[tok] || tok);
    }

    if (language === "dockerfile" || language === "bash" || language === "sh") {
      const placeholders = {};
      let counter = 0;
      const stash = (cls, text) => {
        const token = "\u0001__ph_" + toAlphaKey(counter++) + "__\u0001";
        placeholders[token] = '<span class="' + cls + '">' + text + "</span>";
        return token;
      };

      const out = raw
        .replace(/(^|\n)(#[^\n]*)/g, (_, pre, comment) => pre + stash("tok-comment", comment))
        .replace(
          /\b(FROM|WORKDIR|COPY|RUN|ENTRYPOINT|EXPOSE|ENV|AS|javac|java|javap|mvn|git)\b/g,
          '<span class="tok-kw">$1</span>'
        );

      return out.replace(/\u0001__ph_[a-z]+__\u0001/g, (tok) => placeholders[tok] || tok);
    }

    return raw;
  }

  function registerCourse(courseObj) {
    courses[courseObj.id] = courseObj;
  }

  function registerTopic(courseId, topicId, topicContent) {
    topics[courseId + "::" + topicId] = topicContent;
  }

  function getCourse(courseId) {
    return courses[courseId] || null;
  }

  function getAllCourses() {
    return Object.values(courses);
  }

  function getTopicContent(courseId, topicId) {
    return topics[courseId + "::" + topicId] || null;
  }

  function loadTopicScript(courseId, topicMeta) {
    const key = courseId + "::" + topicMeta.id;
    if (topics[key]) {
      return Promise.resolve(topics[key]);
    }
    if (!topicMeta.file) {
      return Promise.resolve(null);
    }
    if (loadedScripts[topicMeta.file]) {
      return loadedScripts[topicMeta.file].then(() => topics[key] || null);
    }

    loadedScripts[topicMeta.file] = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = topicMeta.file;
      script.onload = () => resolve(topics[key] || null);
      script.onerror = () => resolve(null);
      document.body.appendChild(script);
    });

    return loadedScripts[topicMeta.file];
  }

  // LocalStorage progress & reading-position helpers
  const STORAGE_KEY = "biblioteca_progress_v1";

  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        completed: parsed && typeof parsed.completed === "object" && parsed.completed ? parsed.completed : {},
        quizScores: parsed && typeof parsed.quizScores === "object" && parsed.quizScores ? parsed.quizScores : {},
        scrollPositions:
          parsed && typeof parsed.scrollPositions === "object" && parsed.scrollPositions ? parsed.scrollPositions : {},
        lastVisited:
          parsed && typeof parsed.lastVisited === "object" && parsed.lastVisited ? parsed.lastVisited : {},
        moduleLastTopic:
          parsed && typeof parsed.moduleLastTopic === "object" && parsed.moduleLastTopic ? parsed.moduleLastTopic : {},
      };
    } catch {
      return { completed: {}, quizScores: {}, scrollPositions: {}, lastVisited: {}, moduleLastTopic: {} };
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }

  function isTopicCompleted(courseId, topicId) {
    const p = loadProgress();
    return Boolean(p.completed[courseId + "::" + topicId]);
  }

  function toggleTopicCompleted(courseId, topicId, forceState) {
    const p = loadProgress();
    const key = courseId + "::" + topicId;
    const next = typeof forceState === "boolean" ? forceState : !p.completed[key];
    if (next) p.completed[key] = true;
    else delete p.completed[key];
    saveProgress(p);
    return next;
  }

  function setModuleCompleted(courseId, topicIds, completed) {
    const p = loadProgress();
    (topicIds || []).forEach((tid) => {
      const key = courseId + "::" + tid;
      if (completed) p.completed[key] = true;
      else delete p.completed[key];
    });
    saveProgress(p);
    return completed;
  }

  function getModuleCompletionStats(courseId, mod) {
    const p = loadProgress();
    const total = (mod.topics || []).length;
    let completed = 0;
    let ready = 0;
    (mod.topics || []).forEach((t) => {
      if (t.file) ready++;
      if (p.completed[courseId + "::" + t.id]) completed++;
    });
    return {
      total,
      ready,
      completed,
      isComplete: total > 0 && completed === total,
      isPartial: completed > 0 && completed < total,
    };
  }

  function saveTopicScroll(courseId, topicId, y, pct, heading) {
    if (!courseId || !topicId) return;
    const p = loadProgress();
    const cleanY = Math.max(0, Math.round(Number(y) || 0));
    const cleanPct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    const entry = {
      y: cleanY,
      pct: cleanPct,
      heading: heading ? String(heading).slice(0, 80) : "",
      updatedAt: Date.now(),
    };
    p.scrollPositions[courseId + "::" + topicId] = entry;
    if (p.lastVisited[courseId] && p.lastVisited[courseId].topicId === topicId) {
      p.lastVisited[courseId] = {
        topicId,
        y: cleanY,
        pct: cleanPct,
        heading: entry.heading,
        updatedAt: entry.updatedAt,
      };
    }
    saveProgress(p);
  }

  function getTopicScroll(courseId, topicId) {
    const p = loadProgress();
    return p.scrollPositions[courseId + "::" + topicId] || null;
  }

  function setLastVisited(courseId, topicId, moduleId) {
    if (!courseId || !topicId) return;
    const p = loadProgress();
    const existing = p.scrollPositions[courseId + "::" + topicId] || { y: 0, pct: 0, heading: "" };
    p.lastVisited[courseId] = {
      topicId,
      y: existing.y || 0,
      pct: existing.pct || 0,
      heading: existing.heading || "",
      updatedAt: Date.now(),
    };
    if (moduleId) {
      p.moduleLastTopic[courseId + "::" + moduleId] = topicId;
    }
    saveProgress(p);
  }

  function getLastVisited(courseId) {
    const p = loadProgress();
    return p.lastVisited[courseId] || null;
  }

  function getModuleLastTopic(courseId, moduleId) {
    const p = loadProgress();
    return p.moduleLastTopic[courseId + "::" + moduleId] || null;
  }

  function saveQuizScore(courseId, topicId, score, total) {
    const p = loadProgress();
    p.quizScores[courseId + "::" + topicId] = { score, total };
    saveProgress(p);
  }

  function getQuizScore(courseId, topicId) {
    const p = loadProgress();
    return p.quizScores[courseId + "::" + topicId] || null;
  }

  window.Biblioteca = {
    escapeHtml,
    highlightCode,
    registerCourse,
    registerTopic,
    getCourse,
    getAllCourses,
    getTopicContent,
    loadTopicScript,
    isTopicCompleted,
    toggleTopicCompleted,
    setModuleCompleted,
    getModuleCompletionStats,
    saveTopicScroll,
    getTopicScroll,
    setLastVisited,
    getLastVisited,
    getModuleLastTopic,
    saveQuizScore,
    getQuizScore,
  };
})();

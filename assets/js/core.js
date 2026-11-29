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
        "\\b(public|private|protected|class|interface|abstract|extends|implements|static|final|void|return|new|if|else|for|while|do|switch|case|default|break|continue|try|catch|finally|throw|throws|import|package|this|super|boolean|byte|short|int|long|float|double|char|true|false|null|var|record|sealed|permits)\\b";
      const types =
        "\\b(String|System|Object|Number|Integer|Double|Float|Long|Short|Byte|Boolean|Character|BigDecimal|List|ArrayList|LinkedList|Set|HashSet|LinkedHashSet|TreeSet|Map|HashMap|LinkedHashMap|TreeMap|Optional|Stream|Comparator|Predicate|Function|Consumer|Supplier|LocalDate|LocalTime|LocalDateTime|ZonedDateTime|ZoneId|Instant|DateTimeFormatter|Period|Duration|Throwable|Error|Exception|RuntimeException|IOException|SQLException|FileNotFoundException|ClassNotFoundException|ArithmeticException|IllegalArgumentException|NullPointerException|NoSuchElementException|ArrayIndexOutOfBoundsException|FileReader|BufferedReader|AutoCloseable|Connection|PreparedStatement|ResultSet|Thread)\\b";

      out = out
        .replace(new RegExp(keywords, "g"), '<span class="tok-kw">$1</span>')
        .replace(new RegExp(types, "g"), '<span class="tok-type">$1</span>')
        .replace(/\b(\d[\d_]*\.?[\d_]*[lLfFdD]?)\b/g, '<span class="tok-num">$1</span>');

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

  // LocalStorage progress helpers
  const STORAGE_KEY = "biblioteca_progress_v1";

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"completed":{},"quizScores":{}}');
    } catch {
      return { completed: {}, quizScores: {} };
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
    saveQuizScore,
    getQuizScore,
  };
})();

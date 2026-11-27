(function () {
  "use strict";

  const { escapeHtml, saveQuizScore, getQuizScore } = window.Biblioteca;
  const LETTERS = ["A", "B", "C", "D", "E"];

  function renderQuiz(courseId, topicId, quizData, onScoreSaved) {
    const wrap = document.createElement("div");
    wrap.className = "quiz-card";

    const questions = quizData.questions || [];
    let answers = new Array(questions.length).fill(null);
    let submitted = false;

    const prevSaved = getQuizScore(courseId, topicId);

    const form = document.createElement("form");
    form.noValidate = true;

    const top = document.createElement("div");
    top.className = "quiz-top";
    top.innerHTML =
      '<div>' +
      '<div style="font-weight:600;font-size:0.95rem;color:var(--text-primary)">' +
      escapeHtml(quizData.title || "Quick Knowledge Check") +
      "</div>" +
      '<div style="font-size:0.79rem;color:var(--text-muted);margin-top:2px">' +
      (prevSaved
        ? "Last saved score: " + prevSaved.score + " / " + prevSaved.total
        : "Select one answer for each question, then click Submit Quiz.") +
      "</div>" +
      "</div>";

    const statusBadge = document.createElement("div");
    statusBadge.className = "quiz-status";
    statusBadge.setAttribute("aria-live", "polite");
    top.appendChild(statusBadge);
    form.appendChild(top);

    const listEl = document.createElement("div");
    form.appendChild(listEl);

    const actions = document.createElement("div");
    actions.className = "quiz-actions";

    const summaryNote = document.createElement("div");
    summaryNote.style.fontSize = "0.84rem";
    summaryNote.style.color = "var(--text-secondary)";
    summaryNote.setAttribute("aria-live", "polite");

    const btnGroup = document.createElement("div");
    btnGroup.style.display = "flex";
    btnGroup.style.gap = "8px";

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.className = "primary-btn";
    submitBtn.textContent = "Submit Quiz";

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "ghost-btn";
    retryBtn.textContent = "Retry Quiz";
    retryBtn.hidden = true;

    btnGroup.append(submitBtn, retryBtn);
    actions.append(summaryNote, btnGroup);
    form.appendChild(actions);
    wrap.appendChild(form);

    function computeScore() {
      return questions.reduce((sum, q, idx) => sum + (answers[idx] === q.correct ? 1 : 0), 0);
    }

    function render() {
      const answeredCount = answers.filter((v) => v !== null).length;

      if (!submitted) {
        statusBadge.textContent = answeredCount + " / " + questions.length + " answered";
        statusBadge.style.borderColor = "var(--border-strong)";
        statusBadge.style.color = "var(--text-secondary)";
        summaryNote.textContent = "Optional check — review explanations right after submitting.";
      } else {
        const score = computeScore();
        const pct = Math.round((score / questions.length) * 100);
        statusBadge.textContent = "Score: " + score + " / " + questions.length + " (" + pct + "%)";
        const color = score >= 4 ? "var(--success)" : score >= 3 ? "var(--warning)" : "var(--error)";
        statusBadge.style.borderColor = color;
        statusBadge.style.color = color;
        summaryNote.innerHTML =
          score === questions.length
            ? '<strong style="color:var(--success)">Perfect score.</strong> Every core concept is solid.'
            : score >= 3
              ? '<strong style="color:var(--text-primary)">Good progress.</strong> Review any highlighted explanations above.'
              : '<strong style="color:var(--warning)">Worth a quick revisit.</strong> Check the explanations above and retry anytime.';
      }

      listEl.innerHTML = "";

      questions.forEach((q, qIdx) => {
        const fs = document.createElement("fieldset");
        fs.className = "quiz-q-block";

        const legend = document.createElement("legend");
        legend.className = "quiz-legend";
        legend.textContent = qIdx + 1 + ". " + q.prompt;
        fs.appendChild(legend);

        const optsWrap = document.createElement("div");
        optsWrap.className = "quiz-options";

        q.options.forEach((optText, oIdx) => {
          const inputId = "quiz-" + topicId + "-q" + qIdx + "-o" + oIdx;
          const isPicked = answers[qIdx] === oIdx;
          const isCorrect = oIdx === q.correct;

          const label = document.createElement("label");
          label.setAttribute("for", inputId);
          label.className = "quiz-opt";

          let rightTag = "";
          if (!submitted) {
            if (isPicked) label.classList.add("is-selected");
          } else {
            if (isCorrect) {
              label.classList.add("is-correct");
              rightTag = '<span style="color:var(--success);font-size:0.75rem;font-weight:600;flex-shrink:0">Correct</span>';
            } else if (isPicked && !isCorrect) {
              label.classList.add("is-wrong");
              rightTag = '<span style="color:var(--error);font-size:0.75rem;font-weight:600;flex-shrink:0">Your pick</span>';
            }
          }

          const left = document.createElement("span");
          left.className = "quiz-opt-left";

          const input = document.createElement("input");
          input.type = "radio";
          input.id = inputId;
          input.name = "quiz-" + topicId + "-q" + qIdx;
          input.value = String(oIdx);
          input.checked = isPicked;
          input.disabled = submitted;
          input.className = "quiz-radio";
          input.addEventListener("change", () => {
            if (!submitted) {
              answers[qIdx] = oIdx;
              render();
            }
          });

          const fallbackDot = document.createElement("span");
          fallbackDot.className = "quiz-radio-fallback";
          fallbackDot.setAttribute("aria-hidden", "true");

          const letter = document.createElement("span");
          letter.style.fontFamily = "var(--font-mono)";
          letter.style.fontSize = "0.78rem";
          letter.style.color = "var(--text-muted)";
          letter.textContent = LETTERS[oIdx] + ".";

          const text = document.createElement("span");
          text.textContent = optText;

          left.append(input, fallbackDot, letter, text);
          label.appendChild(left);

          if (rightTag) {
            const tagEl = document.createElement("span");
            tagEl.innerHTML = rightTag;
            label.appendChild(tagEl.firstElementChild);
          }

          optsWrap.appendChild(label);
        });

        fs.appendChild(optsWrap);

        if (submitted) {
          const right = answers[qIdx] === q.correct;
          const skipped = answers[qIdx] === null;
          const fb = document.createElement("div");
          fb.className = "quiz-feedback";
          fb.style.borderLeft = "3px solid " + (right ? "var(--success)" : "var(--error)");
          fb.innerHTML =
            (right
              ? '<strong style="color:var(--success)">Correct.</strong> '
              : skipped
                ? '<strong style="color:var(--error)">Unanswered</strong> (Correct: ' + LETTERS[q.correct] + ") — "
                : '<strong style="color:var(--error)">Incorrect</strong> (Correct: ' + LETTERS[q.correct] + ") — ") +
            escapeHtml(q.explanation);
          fs.appendChild(fb);
        }

        listEl.appendChild(fs);
      });

      submitBtn.hidden = submitted;
      retryBtn.hidden = !submitted;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = true;
      const score = computeScore();
      saveQuizScore(courseId, topicId, score, questions.length);
      render();
      if (typeof onScoreSaved === "function") {
        onScoreSaved(score, questions.length);
      }
    });

    retryBtn.addEventListener("click", () => {
      answers = new Array(questions.length).fill(null);
      submitted = false;
      render();
    });

    render();
    return wrap;
  }

  window.Biblioteca.renderQuiz = renderQuiz;
})();

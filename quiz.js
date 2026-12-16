"use strict";

const byId = id => document.getElementById(id);
const start = byId("start");
const questionScreen = byId("question");
const results = byId("results");
const startButton = byId("start-button");
const choices = byId("choices");
const unknownButton = byId("unknown");
const next = byId("next");
const selected = new Set();
let data;
let position = 0;
let unknown = false;
let grades = [];

try {
  data = QuizModel.validated(window.QUIZ_DATA);
  byId("question-total").textContent = `全${data.questions.length}問`;
  startButton.disabled = false;
} catch {
  const error = byId("start-error");
  error.hidden = false;
  error.textContent = "問題データを読み込めませんでした。調査の担当者にご確認ください。";
}

function showScreen(screen, focusTarget) {
  for (const element of [start, questionScreen, results]) element.hidden = element !== screen;
  window.scrollTo(0, 0);
  focusTarget.focus({ preventScroll: true });
}

function updateSelection() {
  for (const [index, button] of Array.from(choices.children).entries()) {
    button.setAttribute("aria-pressed", String(selected.has(index)));
  }
  unknownButton.setAttribute("aria-pressed", String(unknown));
  next.disabled = !unknown && selected.size === 0;
}

function showQuestion() {
  const current = data.questions[position];
  selected.clear();
  unknown = false;
  byId("category").textContent = current.category;
  byId("prompt").textContent = current.prompt;
  byId("progress-count").textContent = `${position + 1} / ${data.questions.length}`;
  const progress = byId("progress");
  progress.max = data.questions.length;
  progress.value = position + 1;
  progress.setAttribute("aria-valuetext", `全${data.questions.length}問中、第${position + 1}問`);
  choices.replaceChildren();
  current.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    const picture = document.createElement("img");
    picture.src = choice.src;
    picture.alt = choice.alt;
    const letter = document.createElement("span");
    letter.className = "choice-letter";
    letter.textContent = "ABC"[index];
    letter.setAttribute("aria-hidden", "true");
    const check = document.createElement("span");
    check.className = "choice-check";
    check.textContent = "✓";
    check.setAttribute("aria-hidden", "true");
    button.append(picture, letter, check);
    button.addEventListener("click", () => {
      unknown = false;
      if (selected.has(index)) selected.delete(index);
      else selected.add(index);
      updateSelection();
    });
    choices.append(button);
  });
  next.textContent = position === data.questions.length - 1 ? "結果を見る →" : "次へ →";
  updateSelection();
  showScreen(questionScreen, byId("category"));
}

function showResults() {
  const total = data.questions.length;
  const score = grades.filter(Boolean).length;
  byId("score").textContent = score;
  byId("score-total").textContent = ` / ${total} 問`;
  byId("accuracy").textContent = Number((score * 100 / total).toFixed(1));
  const list = byId("result-list");
  list.replaceChildren();
  data.questions.forEach((question, index) => {
    const row = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = question.category;
    const status = document.createElement("span");
    status.className = grades[index] ? "result-status correct" : "result-status incorrect";
    status.textContent = grades[index] ? "正解" : "不正解";
    row.append(label, status);
    list.append(row);
  });

  const formLink = byId("form-link");
  formLink.hidden = !data.formUrl;
  if (data.formUrl) formLink.href = data.formUrl;
  byId("form-note").textContent = data.formUrl
    ? "Googleフォームを開き、画面に表示された結果を入力してください。フォームは別のタブで開きます。"
    : "GoogleフォームのURLは準備中です。必要に応じて、この画面の結果を控えてください。";
  showScreen(results, byId("results-heading"));
}

startButton.addEventListener("click", () => {
  position = 0;
  grades = [];
  showQuestion();
});
unknownButton.addEventListener("click", () => {
  unknown = !unknown;
  selected.clear();
  updateSelection();
});
next.addEventListener("click", () => {
  if (next.disabled) return;
  grades.push(QuizModel.isCorrect(data.questions[position], selected, unknown));
  position += 1;
  if (position === data.questions.length) showResults();
  else showQuestion();
});
byId("restart").addEventListener("click", () => {
  selected.clear();
  grades = [];
  position = 0;
  unknown = false;
  showScreen(start, startButton);
});

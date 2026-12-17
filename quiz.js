"use strict";

const byId = id => document.getElementById(id);
const start = byId("start");
const questionScreen = byId("question");
const results = byId("results");
const startButton = byId("start-button");
const choices = byId("choices");
const unknownButton = byId("unknown");
const next = byId("next");
const answers = [];
const statusLabels = { correct: "正解", incorrect: "不正解", unknown: "分からない" };
let questions;
let position = 0;
let selected = null;
let copyText = "";

function loadQuestions() {
  if (QUIZ_QUESTIONS.length !== 12) throw new Error("問題数を確認してください。");
  return QUIZ_QUESTIONS.map(question => {
    const { choices, answer, prompt, topic } = question;
    if (!prompt || !topic || choices.length !== 3 || new Set(choices).size !== 3
        || !choices.includes(answer) || !choices.every(key => Object.hasOwn(QUIZ_IMAGES, key))) {
      throw new Error("出題データを確認してください。");
    }
    return question;
  });
}

try {
  questions = loadQuestions();
  byId("question-total").textContent = `全${questions.length}問`;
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

function shuffled(items) {
  const order = [...items];
  for (let index = order.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  return order;
}

function updateSelection(value) {
  selected = value;
  for (const button of choices.children) {
    button.setAttribute("aria-pressed", String(selected === button.dataset.choice));
  }
  unknownButton.setAttribute("aria-pressed", String(selected === "unknown"));
  next.disabled = selected === null;
}

function buildChoice(key, caption) {
  const image = QUIZ_IMAGES[key];
  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice";
  button.dataset.choice = key;
  const picture = document.createElement("img");
  picture.src = `images/${image.file}`;
  picture.alt = image.alt;
  picture.width = 400;
  picture.height = 400;
  const check = document.createElement("span");
  check.className = "choice-check";
  check.textContent = "✓";
  check.setAttribute("aria-hidden", "true");
  button.append(picture, check);
  if (caption) {
    const label = document.createElement("span");
    label.className = "choice-caption";
    label.textContent = caption;
    label.setAttribute("aria-hidden", "true");
    button.append(label);
  }
  button.addEventListener("click", () => updateSelection(key));
  return button;
}

function showQuestion() {
  const current = questions[position];
  const prompt = byId("prompt");
  prompt.textContent = current.prompt;
  byId("progress-count").textContent = `${position + 1} / ${questions.length}`;
  const progress = byId("progress");
  progress.max = questions.length;
  progress.value = position + 1;
  progress.setAttribute("aria-valuetext", `全${questions.length}問中、第${position + 1}問`);
  const options = shuffled(current.choices);
  choices.replaceChildren(...options.map(key => buildChoice(key, current.captions?.[key])));
  next.textContent = position === questions.length - 1 ? "結果を見る →" : "次へ →";
  updateSelection(null);
  showScreen(questionScreen, prompt);
}

function showResults() {
  const grades = questions.map((question, index) => {
    if (answers[index] === "unknown") return "unknown";
    return answers[index] === question.answer ? "correct" : "incorrect";
  });
  const total = questions.length;
  const score = grades.filter(grade => grade === "correct").length;
  const accuracy = Number((score * 100 / total).toFixed(1));
  byId("score").textContent = score;
  byId("score-total").textContent = ` / ${total} 問`;
  byId("accuracy").textContent = accuracy;
  const list = byId("result-list");
  const details = [];
  questions.forEach((question, index) => {
    const row = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `Q${index + 1}　${question.topic}`;
    const status = document.createElement("span");
    status.className = `result-status ${grades[index]}`;
    status.textContent = statusLabels[grades[index]];
    row.append(label, status);
    list.append(row);
    details.push(`${label.textContent}：${status.textContent}`);
  });
  copyText = ["ごみ分別クイズ", `正解数：${score} / ${total}問`, `正答率：${accuracy}%`, ...details].join("\n");

  showScreen(results, byId("results-heading"));
}

async function copyResults() {
  const status = byId("copy-status");
  const field = byId("copy-text");
  try {
    await navigator.clipboard.writeText(copyText);
    field.hidden = true;
    status.textContent = "結果をコピーしました。";
  } catch {
    field.value = copyText;
    field.hidden = false;
    field.focus();
    field.select();
    status.textContent = "表示されたテキストを選択してコピーしてください。";
  }
}

startButton.addEventListener("click", showQuestion);
unknownButton.addEventListener("click", () => updateSelection("unknown"));
next.addEventListener("click", () => {
  if (next.disabled) return;
  answers.push(selected);
  position += 1;
  if (position === questions.length) {
    next.disabled = true;
    showResults();
  } else {
    showQuestion();
  }
});
byId("copy-result").addEventListener("click", copyResults);

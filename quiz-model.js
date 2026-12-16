"use strict";

const QuizModel = (() => {
  const defaultPrompt = "該当する画像をすべて選択してください。";
  const rasterImage = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

  function formUrl(value) {
    const address = value.trim();
    if (!address) return "";
    let url;
    try { url = new URL(address); } catch {}
    if (!url || url.protocol !== "https:" || url.username || url.password) {
      throw new Error("GoogleフォームのURLを https:// で始まる形式で入力してください。");
    }
    return url.href;
  }

  function validated(data) {
    if (!data || data.version !== 1 || typeof data.formUrl !== "string" || !Array.isArray(data.questions)) {
      throw new Error("バージョン1のクイズデータを選択してください。");
    }
    if (!data.questions.length) throw new Error("問題を1問以上追加してください。");
    const questions = data.questions.map((question, index) => {
      const label = `第${index + 1}問`;
      if (!question || typeof question.category !== "string" || !question.category.trim()) {
        throw new Error(`${label}のカテゴリー名を入力してください。`);
      }
      if (typeof question.prompt !== "string" || !question.prompt.trim()) {
        throw new Error(`${label}の問題文を入力してください。`);
      }
      if (!Array.isArray(question.choices) || question.choices.length !== 3) {
        throw new Error(`${label}には画像が3枚必要です。`);
      }
      const choices = question.choices.map((choice, position) => {
        const choiceLabel = `${label}の画像${position + 1}`;
        if (!choice || typeof choice.src !== "string" || !rasterImage.test(choice.src)) {
          throw new Error(`${choiceLabel}にJPEG、PNG、WebPの画像を設定してください。`);
        }
        if (typeof choice.alt !== "string" || !choice.alt.trim()) {
          throw new Error(`${choiceLabel}の画像の説明を入力してください。`);
        }
        if (typeof choice.correct !== "boolean") {
          throw new Error(`${choiceLabel}の正誤設定を確認してください。`);
        }
        return { src: choice.src, alt: choice.alt.trim(), correct: choice.correct };
      });
      if (!choices.some(choice => choice.correct)) {
        throw new Error(`${label}の正解画像を1枚以上指定してください。`);
      }
      return { category: question.category.trim(), prompt: question.prompt.trim(), choices };
    });
    return { version: 1, formUrl: formUrl(data.formUrl), questions };
  }

  function isCorrect(question, selected, unknown) {
    return !unknown && question.choices.every((choice, index) => choice.correct === selected.has(index));
  }

  return { defaultPrompt, validated, isCorrect };
})();

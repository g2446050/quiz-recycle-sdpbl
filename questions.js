"use strict";

// 同じものを出題するときは、この一覧のキーを再利用します。
const QUIZ_IMAGES = {
  steel: { file: "steel-food-can.jpg", alt: "スチールの識別マークがある空の缶詰" },
  aluminum: { file: "aluminum-can-empty.jpg", alt: "アルミの識別マークがある飲料缶。中身は空" },
  glass: { file: "glass-bottle.jpg", alt: "緑色のガラス瓶" },
  cup: { file: "plastic-cup.jpg", alt: "透明なプラスチックカップ" },
  pet: { file: "pet-bottle-empty.jpg", alt: "キャップとラベルを外した空のペットボトル" },
  cap: { file: "pet-cap.jpg", alt: "ペットボトル用の青いプラスチックキャップ" },
  crown: { file: "metal-crown.jpg", alt: "縁がぎざぎざの金属製の王冠" },
  metalLid: { file: "metal-jar-lid.jpg", alt: "金色の瓶用の金属製フタ" },
  tray: { file: "clean-deli-pack.jpg", alt: "洗浄済みの透明な惣菜パック" },
  jamJar: { file: "jam-jar.jpg", alt: "フタを外した空のガラス製ジャム瓶" },
  copyPaper: { file: "copy-paper.jpg", alt: "汚れていない白いコピー用紙" },
  tissue: { file: "dirty-tissue.jpg", alt: "汚れたティッシュ" },
  shoppingBag: { file: "plastic-bag.jpg", alt: "透明なビニール袋" },
  oilyPaper: { file: "oily-paper.jpg", alt: "油じみが付いた紙" },
  label: { file: "pet-label.jpg", alt: "ペットボトルから外したラベル" },
  petWithCap: { file: "pet-bottle-with-cap.jpg", alt: "キャップが付いた空のペットボトル。ラベルなし" },
  petWithLabel: { file: "pet-bottle-with-label.jpg", alt: "ラベルが付いた空のペットボトル。キャップなし" },
  aluminumWithDrink: { file: "aluminum-can-with-drink.jpg", alt: "飲み残しが入ったアルミ缶" },
  aluminumWithTrash: { file: "aluminum-can-with-trash.jpg", alt: "紙くずが入ったアルミ缶" },
  memo: { file: "memo-paper.jpg", alt: "汚れていないメモ用紙" },
  foodPaper: { file: "food-stained-paper.jpg", alt: "ソースと食べかすが付いた紙" },
  wrapper: { file: "plastic-wrapper.jpg", alt: "プラスチックの包装袋" }
};

// answer に choices 内の画像キーを1つ指定します。配列の順番が出題順です。
const QUIZ_QUESTIONS = [
  {
    topic: "スチール缶",
    prompt: "スチール缶に該当するものを選んでください。",
    choices: ["steel", "aluminum", "glass"],
    answer: "steel"
  },
  {
    topic: "アルミ缶",
    prompt: "アルミ缶に該当するものを選んでください。",
    choices: ["aluminum", "steel", "cup"],
    answer: "aluminum"
  },
  {
    topic: "ペットボトルの回収",
    prompt: "ペットボトル回収ボックスに入れるものを選んでください。",
    choices: ["pet", "glass", "cup"],
    answer: "pet"
  },
  {
    topic: "ペットボトルキャップ",
    prompt: "ペットボトルキャップ回収ボックスに入れるものを選んでください。",
    choices: ["cap", "crown", "metalLid"],
    answer: "cap"
  },
  {
    topic: "プラスチックの回収",
    prompt: "プラスチック回収ボックスに入れるものを選んでください。",
    choices: ["tray", "glass", "aluminum"],
    captions: { tray: "洗浄済み" },
    answer: "tray"
  },
  {
    topic: "ビンの回収",
    prompt: "ビン回収ボックスに入れるものを選んでください。",
    choices: ["jamJar", "pet", "aluminum"],
    answer: "jamJar"
  },
  {
    topic: "ミックスペーパー（コピー用紙）",
    prompt: "ミックスペーパーとして回収できるものを選んでください。",
    choices: ["copyPaper", "tissue", "shoppingBag"],
    captions: { copyPaper: "汚れなし", tissue: "使用済みで汚れあり" },
    answer: "copyPaper"
  },
  {
    topic: "もえるゴミ",
    prompt: "もえるゴミとして捨てるものを選んでください。",
    choices: ["oilyPaper", "copyPaper", "steel"],
    captions: { oilyPaper: "油汚れあり", copyPaper: "汚れなし" },
    answer: "oilyPaper"
  },
  {
    topic: "ペットボトルのラベル",
    prompt: "プラスチック回収ボックスに入れるものを選んでください。",
    choices: ["label", "cap", "pet"],
    captions: { label: "外したラベル", cap: "外したキャップ", pet: "ボトル本体" },
    answer: "label"
  },
  {
    topic: "ペットボトルの捨て方",
    prompt: "ペットボトルの正しい捨て方を選んでください。",
    choices: ["pet", "petWithCap", "petWithLabel"],
    captions: {
      pet: "空・キャップなし・ラベルなし",
      petWithCap: "空・キャップあり・ラベルなし",
      petWithLabel: "空・キャップなし・ラベルあり"
    },
    answer: "pet"
  },
  {
    topic: "アルミ缶の捨て方",
    prompt: "アルミ缶の正しい捨て方を選んでください。",
    choices: ["aluminum", "aluminumWithDrink", "aluminumWithTrash"],
    captions: { aluminum: "中身は空", aluminumWithDrink: "飲み残しあり", aluminumWithTrash: "中に紙くずあり" },
    answer: "aluminum"
  },
  {
    topic: "ミックスペーパー（メモ用紙）",
    prompt: "ミックスペーパーとして回収できるものを選んでください。",
    choices: ["memo", "foodPaper", "wrapper"],
    captions: { memo: "汚れなし", foodPaper: "食べ物の汚れあり" },
    answer: "memo"
  }
];

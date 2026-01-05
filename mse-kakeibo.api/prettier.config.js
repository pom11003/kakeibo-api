/** @type {import("prettier").Config} */
module.exports = {
  // 文末にセミコロンを付ける
  semi: true,

  // ダブルクォートを使う
  singleQuote: false,

  // 最後の要素にもカンマを付ける
  trailingComma: "all",

  // 1行の最大文字数を80文字にする
  printWidth: 80,

  // インデントは2スペース分
  tabWidth: 2,

  // アロー関数の引数は必ずカッコを付ける
  arrowParens: "always",
};

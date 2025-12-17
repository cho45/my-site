const fs = require("fs");
const path = require("path");

const srcDir = path.join(__dirname, "src");
const publicDir = path.join(__dirname, "public");

// GitHub Actionsの実行環境では、GITHUB_SHA という「環境変数」にコミットIDが自動で設定されます。
// process.env.GITHUB_SHA でその値を取得できます。
// ローカル実行時など、その環境変数がない場合は `||` の後ろの "local-build" という文字列を使います。
const commit = process.env.GITHUB_SHA || "local-build";

function build() {
  // 共通部分を読み込む
  const header = fs.readFileSync(path.join(srcDir, "header.html"), "utf8");
  const footerTemplate = fs.readFileSync(path.join(srcDir, "footer.html"), "utf8");
  const footer = footerTemplate.replace("{{commit}}", commit);

  // 出力先ディレクトリを用意する
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  // src ディレクトリ内の *.body.html を列挙する
  const files = fs
    .readdirSync(srcDir)
    .filter((file) => file.endsWith(".body.html"));

  for (const file of files) {
    const body = fs.readFileSync(path.join(srcDir, file), "utf8");
    const html = header + body + footer;

    const outName = file.replace(/\.body\.html$/, ".html");
    const outPath = path.join(publicDir, outName);

    fs.writeFileSync(outPath, html, "utf8");
    console.log(`generated: ${outName}`);
  }
}

build();

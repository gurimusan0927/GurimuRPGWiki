# GurimuRPG Wiki

GurimuRPG 0.18.114 の日本語Wikiです。site/index.html をブラウザーで開くと、検索や計算機も使えます。

## GitHub Pages に載せるファイル

site フォルダーの中身が閲覧用のファイル一式です。index.html、.nojekyll、assets、個別ページのフォルダーを同じ位置関係のまま配置してください。リンクと画像には相対パスを使っているため、リポジトリ名を含むURLでも参照先をたどれます。

## アドオンを更新したとき

Node.js 22 以降を使います。Wikiのフォルダーで PowerShell を開き、展開先と生成先に空のフォルダー名を指定してください。下記のファイル名は、確認するアドオンに合わせて変更します。

    New-Item -ItemType Directory -Path '.\addon-extracted'
    tar -xf '.\GurimuRPG_更新版.mcaddon' -C '.\addon-extracted'
    node '.\tools\build.mjs' '.\addon-extracted' '.\site-next'

生成処理は、ビヘイビアーパック・リソースパックのフォルダーを含む展開先を読みます。スクリプトに埋め込まれた設定、日本語の表示、アイテム、レシピ、画像を抽出し、個別ページと検索用データを作り直します。アドオンのJavaScriptは、設定を読み取る際に実行しません。

新版の設定や処理が変わった場合、表の数値とあわせて、手書きの解説、計算順、能力の条件分岐を確認してください。説明は tools/guides.mjs と tools/catalog.mjs、計算式は assets/calculators.js にあります。生成後は、site-next/index.html を開いて、検索やリンク、画像、計算結果を確かめてください。

## 確認資料

各ページ末尾に、使用したアドオン内のファイルや設定名を掲載しています。バージョン 0.18.114 の配布版を静的に調べた内容です。ゲーム内での実機確認や、外部アドオンの個別バージョンとの併用確認は含みません。

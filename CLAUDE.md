# なぞりえ — Claude Code 向けの説明書

4歳の 子どもが タッチペンで 絵を なぞる・食べものを 切る iPad 用 Web アプリ。

## 持ち主の きまり(かならず まもる)
- **返事は 日本語**で、短く わかりやすく(持ち主は プログラム初心者)
- プログラムには **コメントを たくさん** 書く
- 機能を 足したら **README.md も 更新**する
- bat ファイルは **CP932・改行 CRLF・BOM なし**(`voice_tools/make_voices.bat`)。ps1 は BOM付き UTF-8・CRLF
- **外部と 通信する 機能を 足すときは、作る前に 持ち主に 確認**する

## 公開の しくみ
- GitHub Pages で 公開している(main に push すると 1〜2分で iPad に 反映)。**main は いつも 動く 状態に**
- 同じ `yuukind617.github.io` の 下に yarukoto / haitatsu / nazori が あるので、
  Service Worker の キャッシュ名は アプリごとの 前置き(`PREFIX`)を つけ、**自分の 前置きの キャッシュだけ 消す**
- `web` の ファイルを 変えたら **`sw.js` の `CACHE` の 番号を 1つ 上げる**。新しい ファイルは `FILES` にも 足す

## 声
- `voice_tools/phrases.json` の ことばを、Windows の VOICEVOX + `make_voices.bat` で `voices/voices_1.wav` と `manifest.json` に する
- 新しい ことばを 話させるときは `phrases.json` に 足して、持ち主に「make_voices.bat を 実行して voices を アップロード」と つたえる
- 作り置きに ない ことばは iPad の 読み上げ(Web Speech API)で 話す

## ためしかた
- `node --check *.js` → `python3 -m http.server` で 開いて Playwright(`/usr/bin/google-chrome`)で スクリーンショット
- iPad の 横向き(1180×820 くらい)で 文字が はみださないか 見る

## ファイル
| ファイル | 役わり |
|---|---|
| `config.js` | 判定の きびしさ(tolerance・complete_ratio)などの 設定 |
| `patterns.js` | なぞる 絵の 一覧 |
| `cuts.js` | 切る 線の 一覧 |
| `app.js` | アプリ本体 |
| `voice.js` | 声 |
| `sw.js` | Service Worker(PREFIX `nazori-`) |

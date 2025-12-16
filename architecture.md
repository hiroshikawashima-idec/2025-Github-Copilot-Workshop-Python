# ポモドーロタイマーWebアプリ アーキテクチャ案

## 目的

シンプルな構成で、初学者でも開発・拡張しやすいポモドーロタイマーWebアプリをFlask＋HTML/CSS/JavaScriptで作成する。

---

## ディレクトリ構成（案）

```
/workspaces/2025-Github-Copilot-Workshop-Python/
├── app.py                # Flaskアプリ本体（全てここにまとめる）
├── templates/
│   └── index.html        # メイン画面テンプレート
├── static/
│   ├── style.css         # CSS
│   └── timer.js          # JavaScript
└── (必要なら progress.json などのデータ保存ファイル)
```

---

## 各ファイルの役割

- **app.py**  
  Flaskアプリの全ての処理（ルーティング、API、データ保存）を1ファイルにまとめる。

- **templates/index.html**  
  画面のHTMLテンプレート。Flaskからレンダリング。

- **static/style.css**  
  見た目を整えるCSS。

- **static/timer.js**  
  タイマーや進捗管理のJavaScript。

- **progress.json**（必要なら）  
  進捗データを保存するファイル。最初はメモリ管理でもOK。

---

## アプリケーション構成・設計方針

- タイマーのカウントダウンやUI制御はJavaScriptで実装。
- 進捗データ（例：今日の完了数・集中時間）はAPI経由でFlaskに保存・取得。
- 画面の見た目は添付のUIモックを参考にCSSで整える。
- まずはシンプルな構成で実装し、慣れてきたら機能分割やテスト導入を検討。

---

## ユニットテスト容易化のためのポイント

- すべての処理をapp.pyにまとめるが、ロジックは関数化しておくとテストしやすい。
- 進捗データの保存・取得も関数化し、将来的にテストや拡張がしやすいようにする。
- テストは慣れてきたら`test_app.py`などでFlaskのテストクライアントを使うと良い。

---

## 今後の拡張例

- ユーザー認証（ログイン機能）
- 履歴表示やグラフ化
- 通知機能（ブラウザ通知や音）
- ディレクトリやロジックの分割、テスト導入

---

## まとめ

- まずは「app.py」「templates/index.html」「static/style.css」「static/timer.js」だけでOK
- すべての処理をapp.pyにまとめて、慣れてきたら分割・テスト導入を検討
- シンプルな構成で開発を始め、拡張性も意識する

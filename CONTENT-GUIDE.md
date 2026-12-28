# CONTENT-GUIDE — コンテンツ編集規約

このサイトを更新する前に必ず読む。禁止事項は README.md を参照。

## 大原則

- 編集してよいのは `<!-- CONTENT:xxx -->` 〜 `<!-- /CONTENT:xxx -->` ブロックの**内側だけ**。
- ブロックの外（`<head>`・ヘッダー・ナビ・フッター・`<script>`参照）は**編集禁止**。構造変更が必要なときは白都さんに相談する。
- ナビ・チーム一覧・カウントダウン・TODO・更新履歴は `ops-jx9rmblg/js/ops-config.js` から自動生成される。**表示内容の変更はconfigを編集する**（HTMLを直接触らない）。

## 記法規約

| 記法 | 用途 | 例 |
|---|---|---|
| `<!-- CONTENT:id -->`〜`<!-- /CONTENT:id -->` | 編集可能ブロックの境界 | — |
| `<span class="tbd">未定</span>` | 画面上の未確定バッジ | `参加費 <span class="tbd">後日ご案内</span>` |
| `<!-- TODO(項目名): 説明 -->` | 未確定箇所のソース内マーカー | `<!-- TODO(参加費): 確定後に記載 -->` |
| `<!-- APPEND:ここに新しい行を上から追加 -->` | 追記式テーブルの挿入位置（`<tbody>`先頭） | 直下に`<tr>`を挿入 |

- 未確定が確定したら: ①本文を書き換え ②`tbd`バッジ削除 ③`TODO(...)`コメント削除 ④`ops-config.js` の `todos` から該当行を削除。
- 未確定箇所の全件把握: `grep -rn "TODO(" --include="*.html" .`

## ops-config.js の編集（設定集中点）

| キー | 内容 | 反映先 |
|---|---|---|
| `eventDate` | 開催日 | ハブトップのカウントダウン |
| `nav` | グローバルナビ（`minor: true` はリーダー向けの小リンク） | 全運営ページのナビ |
| `notice` | お知らせの帯 | 全員向けトップ |
| `teams` | チーム定義（slug/name/leader/members/mission/status） | ナビ・チーム一覧・ハブトップ |
| `updates` | 更新履歴（新しい順・先頭に追加） | 全員向けトップ（直近3件）・リーダー向け（全件） |
| `todos` | 未確定事項 | リーダー向けの未確定一覧・件数 |
| `decisions` | 決まったこと（`level`: `done`=決定／`doing`=方向・検討中。新しいものを先頭に） | リーダー向け「決まったこと」 |
| `upcoming` | 次の日程（`state`: `done`／`fixed`／`plan`／`tbd`） | リーダー向け「次の日程」 |
| `actions` | 今やること（`team` はチームのslug、`all` は全チームのリーダー向け。`status`: `todo`／`doing`／`done`） | リーダー向け「今やること」（チーム別）と、各チームページの「今やること」 |

`status` は `"todo"`（準備中）/`"doing"`（進行中）/`"done"`（完了）。

## チーム追加の4ステップ

1. `ops-jx9rmblg/teams/_template.html` を複製し `teams/<slug>.html` を作成（slugは小文字英字ローマ字）
2. 複製ファイルの `<title>`・page-heroの`<h1>`・パンくず末尾のチーム名と `#actionBoard` の `data-team` をslugに書き換える
3. `ops-jx9rmblg/js/ops-config.js` の `teams` 配列に1行追加
4. 新チームの役割・基本情報・前日と当日の動き・持ち物と関連リンクを記入し、変更を確認する。チーム一覧とリーダー向けの宿題は設定から生成される。

チーム削除は逆順（configから行削除→HTMLを削除）。改名はconfigの`name`変更＋該当HTML内の表記変更（slugとファイル名は変えない方が安全）。

## ページ別の編集ポイント一覧

| ファイル | CONTENT ID | 内容 |
|---|---|---|
| `index.html`（参加者） | purpose / theme / overview / program / guide / access / first / faq / cancel / contact / updated | 参加者向け全セクション。faqにAPPENDあり。**updated=フッターの最終更新日（参加者ページを編集したら必ず当日日付に書き換える）** |
| `stay-access.html`（参加者） | intro / stay / outbound / return / checks / updated | 宿泊施設・往復の時刻と注意点。宿名・料金・時刻はこのページで管理し、診断の案内文と絞り込みは `assets/js/stay-access.js` で編集する。見た目は `assets/css/stay-access.css` だけで決まり、`site.css` は読み込まない。宿を足す・外すときは宿カード（`<article class="card">`）を直す。絞り込みの対象は `data-tags`（rail / car / spa / park / solo）で決まり、件数は自動で数える。便の時刻は行き・帰りの両方の出発地パネルにあるため、同じ便をページ内検索して全部直す。宿カードの施設写真は assets/img/hotels/ に WebP で配置し、各カードの画像パスと代替テキストを更新する。 |
| `ops-…/index.html` | countdown / updatesList | お知らせ・開催情報・6つの入口・直近3件の更新 |
| `ops-…/leaders.html` | actions / decisions / todos / upcoming / pages / updates | リーダー向け一覧。データは ops-config.js から生成 |
| `ops-…/faq.html` | — | 運営メンバー向けFAQの正本Markdownに合わせる |
| `ops-…/overview.html` | basic / venue-status / policy / results2026 / notation | 概要・会場ステータス・方針 |
| `ops-…/venue.html` | kodo / layout / videos / inspection / kakurinbo / kuonji / access / visits | 大学講堂の状況・席レイアウト図・下見動画・視察メモ・覚林坊・入場と退場の動線・アクセス＋下見記録（APPEND）。図や静止画は `ops-jx9rmblg/img/` に置く |
| `ops-…/schedule.html` | milestones / daybefore / dayof / ref2026 | 工程・前日・当日 |
| `ops-…/rules.html` | seminar / tablestaff / info-handling | 運営ルール |
| `ops-…/budget.html` | items / cost2026 / sheets | 制作物（APPEND）・収支 |
| `ops-…/log.html` | howto / log | 決定事項ログ（APPEND） |
| `ops-…/links.html` | links | リンク集カード |
| `ops-…/teams/<slug>.html` | now / basic / site / mission / tasks / timeline / items / handover / log / links | チーム個別。now は ops-config.js の actions から自動生成（HTMLは触らない）。site は視察メモ・下見動画。logにAPPEND |

### 宿泊・交通アクセスガイドの更新

- 宿を追加・削除したら、先頭の「周辺の宿17施設」、料金と所要時間の説明の「全17施設」、JavaScriptが読み込めない場合にも表示される各エリア見出しの件数（`h3 > small`）を更新する。エリアボタンの初期件数（`#filters [data-area] span`）も揃える。操作中の件数は宿カードをもとに自動で数える。
- 3月のダイヤ改正後は、HTMLの往復時刻表に加えて `assets/js/stay-access.js` の診断文（`places` と `plans`）にある時刻も照合する。富士6:49発、甲府6:43発、新宿7:45発は、それぞれの改正後の時刻を確認して更新する。

## 決定事項ログの行フォーマット

```html
<tr><td class="num">2027-01-15</td><td>会場を身延山大学 本館5F講堂に確定</td><td>白都／運営MTG議事録</td></tr>
```

- 新しい行を**一番上**（APPENDマーカー直下）に追加。日付は `YYYY-MM-DD`。
- 議事録原本はGoogle Docs等に置き、ここには要点＋出典だけ。

## リンク集の追加ルール

- `ops-…/links.html` に載せるカードは、閲覧者が開ける公開URLまたは権限設定済みのGoogle Drive共有リンクにする。
- ローカル参照（PC内パス、Dropbox内パス、`_work/` 参照、社内フォルダ名だけの案内）は載せない。リンク先が未準備ならURL未設定カードに留める。
- Google Drive資料を載せる場合は、共有範囲を確認し、必要なら「リンクを知っている全員が閲覧可」にしてからURLを入れる。

## 命名規則

- HTMLファイル名: 小文字英字ローマ字slug（例: `uketsuke.html`）
- 画像: WebP形式（PIL: quality=85, method=6）、内容がわかる名前。参加者ページ用は `assets/img/`、運営ハブ用は `ops-jx9rmblg/img/`（運営専用ファイルを `assets/` に置かないため）
- 日付表記: 本文は「2027年4月27日（火）」、属性・テーブルは `2027-04-27`
- 人数表記: 2027は「246名（予定）」とし、「会場レイアウトの最終調整により多少変動する可能性がある」と添える。2026実績は「約350名規模」（公開LP文脈では「280名予定」基準。参加者向けページには内部数値を書かない。運営ハブには書いてよい）

## 載せてよい情報／ダメな情報

運営ハブ（`ops-jx9rmblg/`）と、参加者向けのページで扱いを分ける。

- 運営ハブ：見る人は運営メンバーだけなので、金額（会場費・見積額・請求額・単価）、内部の人数、運営メンバーの氏名、決定の経緯は全部載せてよい。「権限管理された資料で扱う」として伏せない（2026-11-27 白都さんの指示）。
- 運営ハブに載せないもの：個人の電話番号・メールアドレス・住所、参加者の名簿、議事録・録音・動画の原本（要点とリンクを載せる）。
- 参加者向けのページ（`index.html` など）：公開済みの数字（280名基準・約350名規模）と参加者に要る情報だけにする。内部の人数・売上・金額の内訳は書かない。

## デザインシステム簡易リファレンス

- 運営ハブのスタイルは `ops-jx9rmblg/css/ops.css` に集約する。
- 白 `#FFFFFF`、区切り面 `#F5F6F7`、本文 `#2B2B30`、補足 `#6B6B72`、罫線 `#E3E4E8`。アクセントは紺 `#1C2B4A`、注意は朱 `#B5442C` を1画面2か所まで。金は使わない。
- Noto Sans JP 400・500・700。本文16px・行高1.8、ページ見出し28px・区切り見出し20px。スマホでは24px・18px。
- カードの角は12px、ボタンは8px。影は使わないかごく薄く。区切り間は56px、スマホでは40px、左右16px。
- 状態札は灰色の濃淡と文字で区別し、進行中は紺の枠。入口のアイコンは単色のインラインSVG。英字の小ラベルは使わない。
- スマホでは表を縦のカードにし、各 `td` の `data-label` に列見出しを設定する。
- 全員向けページで途中経過だけを伝える文や未定の行は、同じページ末尾の「リーダー向けのメモ」に移し、元のIDとリンクを保つ。

### 運営ハブの運用補足

- 会場名は確定まで「候補」を付ける。
- 公開リポジトリではURLを知る第三者が運営ハブのソースやパスを閲覧できる。短縮URLやQRコード生成サービスに運営URLを入力しない。
- 決定事項はログに集約し、新しい決定を表の一番上に追加する。議事録の原本はGoogle Docs等に置き、ログには要点とリンクを残す。
- 最新の決定と途中経過を同じ並びに置かない。新しい決定で前の決定が変わったら、`ops-config.js` の `decisions` と各ページの本文を最新の内容に書き換え、前の決定は `decisions` から外す。決定事項ログ（`log.html`）では、前の決定の行を消さずに、その行の末尾に「→ ○/○に置き換え（新しい内容）」を足し、新しい決定は新しい行として一番上に足す。古い図や案は「過去の版」として折りたたむ。
- 白都さんが「更新して」と言ったら、ハブ全体を最新にする。運営リーダー会のChatwork、チームの報告、会議の記録を確かめ、`ops-config.js`（updates・todos・decisions・upcoming・actions）、会場・スケジュール・概要・予算・よくある質問・決定事項ログ・各チームページの体制と履歴まで、古い記述が残らないように直してから公開し、公開画面で確かめる。
- チームページは `_template.html` の役割・リーダーと人数・今やること・前日と当日の動き・持ち物と関連リンク・末尾の参考情報の順に編集する。
- 運営ハブは検索エンジン非掲載（noindex, nofollow）の限定URLで運用する。

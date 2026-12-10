(() => {
  'use strict';

  // ツールを追加するときはこの一覧だけ更新する。リンクはGitHub Pages用の相対パス。
  // 日付は日本時間の公開日・更新日。未確認の日付は省略する。
  const tools = [
    ['guitar-tuner', 'music', 'ギターチューナー', 'マイク入力を端末内で解析。標準6弦の自動判定と手動選択、ブロックメーターに対応。', 'HTTPS・マイク必須・スマートフォン／PC向け（実機未検証）', '開く', '', '2026-11-01'],
    ['quick-memo', 'utility', 'さっとメモ', '上部の紙をタップしてすぐ手書き。横スクロールのメモ一覧・再タップで画像保存・削除・2本指拡大・自動保存に対応。', 'スマートフォン・PC・ペン対応・端末内保存', '書く', '2026-10-22', '2026-10-22'],
    ['offset-capability-lab', 'work', 'Offset Capability Lab', 'Cp・Cpkと規格範囲・平均±3σを図で比較。平均のずれとばらつきの影響を確認できます。', 'PC・スマートフォン対応', '開く', '', '2026-11-01'],
    ['drawing-annotation', 'work', '図面注釈ツール', '図面と注釈を自動保存して次回も編集。ダークモード固定、PCの操作配置を整理。PNGで出力できます。', 'PC・スマートフォン・ペン対応・端末内保存', '開く', '', '2026-10-23'],
    ['screw-diameter-comparator', 'work', 'スクリュ径A/B比較ツール', '帯をドラッグしてクッション位置を調整。計量完・V-P・充填率も変更してスクリュ径A/Bを比較。', 'PC・スマートフォン対応', '開く', '', '2026-10-24'],
    ['train-crossing', 'trains', 'でんしゃを走らせよう！', '3種類の電車で星集めの旅へ。車体・駅・沿線の描写を磨いた、タップで遊べる電車ゲームです。', 'PC・スマートフォン対応', '遊ぶ', '', '2026-10-21'],
    ['sakamoto-railway', 'trains', 'S電鉄 海岸線', '海岸の風景を見ながら電車を運転。スマホでも大きめの速度推移と操作盤を1画面に表示。', 'PWA・スマートフォン対応', '運転する', '', '2026-10-21'],
    ['plarail-layout', 'trains', 'レールタウン・レイアウト', '線路をつないで3両編成を運転。3D表示で視点回転・拡大・列車への追従も楽しめます。', 'PC・スマートフォン対応・端末内保存', '遊ぶ', '', '2026-10-24'],
    ['sakamoto-kiss-fishing', 'fishing', 'Sのキス釣り', '海底・巻く速さ・誘いの間を読み、ジャストアワセで大ギスを狙う釣りゲームです。', 'PC・スマートフォン対応・端末内記録', '釣る', '2026-07-29', '2026-10-21'],
    ['table-editor', 'utility', '表整形・編集ツール', 'Excelから直接読み込み、番地を見ながらセル編集。TSVコピー・Undo・任意の端末保存に対応。', 'PC・スマートフォン対応・任意の端末内保存', '編集する', '', '2026-10-23'],
    ['chord-piano', 'music', 'コード鍵盤', '押さえる位置と左右の指番号を見ながらコード練習。苦手コードを保存し、3回正解まで反復できます。', 'PC・スマートフォン対応・Web Audio', '練習する', '', '2026-10-23'],
    ['investment-simulator', 'finance', '積立投資シミュレーター', '一括・分割・現金比較、暴落、目標逆算、インフレ調整、老後の取り崩しを試算します。', 'PC・スマートフォン対応・端末内計算', '試算する', '', '2026-09-19'],
    ['drawing-pdf-dimension-manager', 'work', '図面PDF 寸法ID管理', '寸法IDから図面・編集へ移動。公差・確認方法の未設定を抽出し、PDF図面の寸法情報を管理。', 'PC・スマートフォン対応・端末内処理', '管理する', '2026-09-17', '2026-10-23'],
    ['clamp-force-calculator', 'work', '型締力 Calculator', '寸法連動の投影図と面積内訳・計算過程を確認し、射出成形金型の必要型締力を概算します。', 'PC・スマートフォン対応・端末内保存', '計算する', '2026-09-17', '2026-10-23'],
    ['life-dashboard', 'utility', '人生ダッシュボード', '今週・今年の位置と直近の予定を確認。週の振り返り・次週の目標・充実度を端末に記録します。', 'PC・スマートフォン対応・端末内保存', '開く', '', '2026-10-23'],
    ['gyro-rush', 'games', 'GYRO RUSH ジャイロ宇宙船', '金属の宇宙船で隕石を回避。ジャイロ・タッチで移動し、画面下部のどこでもタッチでブースト。', 'スマートフォン・PC対応・端末内記録', '遊ぶ', '2026-09-19', '2026-10-21'],
    ['gyro-crane', 'games', 'ぐらぐらクレーン！', '夕暮れの港で吊り荷を運搬。予測軌道を読み、位置・速度・傾きをそろえて着地。4種の荷物と4モードで挑戦。', 'スマートフォン・PC対応・ボタン操作・端末内記録', '遊ぶ', '2026-09-19', '2026-10-21'],
    ['text-formatter', 'utility', '文字列整形アプリ v7', '13種類の文字列変換。検索、お気に入り、連続変換、変換前後の比較とコピーに対応します。', 'PC・スマートフォン対応・端末内処理', '整形する', '2026-09-19', '2026-09-19'],
    ['thermal-fit-map', 'work', '金型の熱膨張 × 公差マップ', '金型温度固定・インサート温度10点のすきまマップ。条件A/B比較、寸法・加熱温度の逆算に対応します。', 'PC・スマートフォン対応・端末内保存', '計算する', '2026-09-20', '2026-10-03'],
    ['family-tasks', 'utility', 'タスク管理', '家族共有タスクを3つのカテゴリに整理。長押しドラッグで分類・並び替え、スワイプで完了できます。', 'PC・スマートフォン対応・デモは端末内保存', '開く', '2026-09-21', '2026-09-22'],
    ['gear-mesh-lab', 'work', '歯車かみ合いラボ', 'モジュール・圧力角・転位と中心距離を操作し、インボリュート歯形・基準円・作用線・かみ合いを可視化します。', 'PC・スマートフォン対応・端末内保存', '観察する', '2026-09-21', '2026-09-21'],
    ['flag-learner', 'music', '国旗覚える君', '5問からの国旗クイズ、苦手の復習、検索できる国旗図鑑と世界地図で195か国を覚えます。', '…5589 tokens truncated…から±0.25/±1/±2度の微小傾きと0度で、左右の入力が連続しデッドゾーンを持たないことを独立した期待座標と比較します。終了と被弾は明示的な状態設定を使い、観測口は本番に含めません。実機のジャイロ性能確認とは区別します。保存・音が使えない場合、モーション低減設定、公開サブパスも確認します。

## レールタウン・レイアウト

`node tests/plarail-layout.cjs` で曲線中点・直線・弧長を独立した期待値と照合します。Playwright/Chromiumを用意し、`TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/plarail-layout.cjs --browser`。`TEST_PLAYWRIGHT_MODULE` と `TEST_SCREENSHOT_DIR` に対応します。

320pxからPC・横向きの操作、3両の曲線・分岐走行、駅の停車と発車、ポイントの占有ロック、最後尾と踏切、位置を保つ折り返し、複数周回を確認します。タッチ配置・回転・長押し削除・キャンセル・Undo、拡大と移動、保存と旧形式、不正データと保存失敗、公開サブパスを検証します。経路や折り返し等の境界は明示的なテスト状態で確認し、観測口は本番に含めません。実機の確認とは区別します。


## ぐらぐらクレーン！

`node tests/gyro-crane.cjs` で短い画面の作業空間と、手計算した放物運動3ケースを確認します。Playwright/Chromiumを用意し `TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/gyro-crane.cjs --browser`。`TEST_PLAYWRIGHT_MODULE` と `TEST_SCREENSHOT_DIR` に対応します。

320×568・375px・768px・PCの画面とタッチ操作、キーボード・キャンセル、実時間での落下・加点、風を含む予測と着地点、荷物の速度・傾き境界、精密着地5回・小画面での8段積み・位置ずれによる崩壊・タイマー終了、一時停止・横向き案内・再プレイ、記録と効果音設定、保存失敗・破損データの保持、音未対応・動きの低減・公開サブパスを検証します。完走や境界の確認は荷物の姿勢・タイマーを明示的に設定し、観測口はテスト側でレスポンスに追加します。本番に観測口は含めません。実機の操作・音は未確認です。小画面の作業空間テストは改修前のコードで失敗を確認しています。


## さっとメモ

PlaywrightとChromiumを用意し、HTTPサーバー起動後に `TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/quick-memo.cjs`。`TEST_PLAYWRIGHT_MODULE` と `TEST_SCREENSHOT_DIR` に対応します。

保存実行と表示更新の分離（仮想時計で499msは据え置き・500msで更新、連続筆記で延期、保存エラーは即時表示）、筆記画面の拡大抑制（touch-action・iOSジェスチャーイベント・2本指の既定動作抑制）と安定したsvh指定、保存表示・タイトル・日付のドラッグによる文字の誤選択防止（修正前の失敗を確認）、初回からの実際のタッチ筆記・保存と再読み込み、部分消しゴム・Undo/Redo、色・太さ、新しい紙と一覧からの再編集、回転時の座標維持、実際のPNGダウンロードと白背景、消しゴム選択中の再タップによる現在の紙だけの削除・キャンセル・復元、一覧を開いたままの削除と復元、他の紙に切り替えないカード単位のプレビュー、共有APIのモックでPNGファイルを確認します。320×568・375px・768px・PCで表示と操作、キャンセル・複数指、容量不足と再保存、別タブによる競合、破損・不正形式の保護、公開サブパスを検証します。タッチと画面サイズはChromiumのエミュレーションで、iPhone/Android実機や実際の共有シートは未確認です。既存アプリに変更はなく、新規ツールなので変更前の専用テストはありません。

手書きメモの表示操作は `TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/quick-memo-navigation.cjs`。`TEST_PLAYWRIGHT_MODULE` と `TEST_SCREENSHOT_DIR` に対応します。実際の2本指イベントでピンチ・移動、指の中点を保つ2倍拡大、100〜500%の上下限、3本指・キャンセル、メモとRedo履歴の維持、拡大移動後の筆記座標、マップ上の表示枠、全体復帰、回転・再読み込み・紙の切り替え・PNG全体出力を検証します。320pxからPCまでの表示と各ボタンも確認します。Chromiumのタッチエミュレーションであり、実機の指やApple Pencilの操作感は未確認です。

上部の紙の束は `TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/quick-memo-strip.cjs`。Playwright/Chromiumを使い、`TEST_PLAYWRIGHT_MODULE` と `TEST_SCREENSHOT_DIR` に対応します。上部一覧の常時表示・ネイティブの横スワイプ・誤選択防止・長押しで開かないこと・タップ編集と編集中の再タップでPNG保存と共有・画像保存画面から削除／キャンセル／復元（一覧から開いた別の紙も含む）・筆記後のサムネイル更新・新規作成と選択中の紙のスクロール追従・削除と復元・4画面幅を確認します。ネイティブ写真アプリへの保存は実機未確認、共有APIはモックで確認しています。



## 図面注釈ツール

`TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/drawing-annotation.cjs`。Playwright/Chromiumを使い、`TEST_PLAYWRIGHT_MODULE` と `TEST_SCREENSHOT_DIR` に対応します。元画像・各注釈・設定の再読み込み復元、移動・変形・消去・削除とUndo/Redo、実PNGダウンロードと復元・テーマ変更前後の一致、明暗の端末設定で320・375・768・1024・1280・1920px、PCの2段配置と全操作の到達性・ヘルプ表示、タッチ番号入力、画像読込失敗と非同期競合、保存失敗と再保存、別タブ競合、破損データ保護、保存禁止、Pagesのサブパスを確認します。旧版では画像を開いて再読み込みすると1280×720の白紙に戻ることを再現済みです。実機とネイティブペン入力は未確認です。



## スクリュ径A/B比較

`TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/screw-diameter-comparator.cjs`。Playwright/Chromiumを用意し、`TEST_PLAYWRIGHT_MODULE` と `TEST_SCREENSHOT_DIR` に対応します。独立した3ケースの想定V-P位置・計量完位置・前進量、丸め前の移動量を使うこと、共通体積・両側の径と移動量の連動、既存の速度・回転数換算、0・空欄・負値・非数値・上限、4画面幅、タッチ、Pagesサブパスを確認します。実機確認は未実施です。



表編集の操作改善：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/table-editor-quality.cjs`。実クリップボードからの読込・TSVコピー、番地と列名、タッチ改行編集、Undo/Redo・列移動・保存復元、クリップボード拒否と4画面幅を確認。共通回帰は `tests/tools-regression.cjs --browser`。実機未確認。

CSVの該当箇所表示：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/csv-inspector-quality.cjs`。数値異常・行異常・ヘッダー・列数不一致、引用符内改行のレコード番号、前後と戻る、結果の無効化、320/375/768/1280pxを確認します。実機未確認。

工程能力の説明表示：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/offset-capability-quality.cjs`。独立した4ケースのCp/Cpk・図の幾何、同一標本での比較と再抽選、エラー時の無効化、4画面幅を確認します。実機未確認。

型締力の図と根拠：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/clamp-force-quality.cjs`。独立した6形状の面積・3ケースの型締力、寸法図と穴径比、面積内訳・数値式、入力無効化・複合・直接入力、保存復元、印刷生成と4画面幅。印刷呼出はモック、実機未確認。



図面PDFの一覧操作：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/drawing-pdf-dimension-quality.cjs`。Playwright/Chromiumを利用し、`TEST_BROWSER_PATH`、`TEST_PLAYWRIGHT_MODULE`、`TEST_SCREENSHOT_DIR`に対応します。内蔵PDFライブラリで生成した架空の2ページPDFを使い、片側空欄・0公差・確認方法の未設定抽出、検索との併用、図面／編集への移動、Undo/Redo、実JSON・PDFダウンロード、自動保存復旧と320/375/768/1280pxを確認します。旧版ではPDF読込・図面移動・0公差のJSON保存を確認済み。新しいUIの専用テストは旧版未実行、実機未確認です。


スクリュ位置図も `tests/screw-diameter-comparator.cjs` で確認します。独立した3ケースの位置と図の数値の一致、位置の向き、A/Bの共通縮尺、体積0の重なり、入力連動・既存換算、4画面幅・タッチ・公開サブパスに合格。実機未確認。


コード鍵盤：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/chord-piano-quality.cjs`。3コードの独立参照、具体的な鍵盤位置・左右の指番号、タッチ・Enter回答、間違いと再出題・3回正解、自己評価、苦手の保存・破損保護・保存拒否、音声未対応、テーマ、4画面幅と公開サブパスを確認します。旧版で選択・クイズを確認、新UIの専用テストは旧版未実行。実機未確認。


人生ダッシュボード：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/life-dashboard-quality.cjs`。旧保存データ、充実度・年週別メモ、自動保存と離脱時保存、予定・文字の安全な表示、うるう年・夏時間を含む独立した4日付、破損保護・容量不足・明示初期化、4画面幅・タッチ・公開サブパスを確認します。旧版で生年月日と週記録の復元を確認、新UIの専用テストは旧版未実行。実機未確認。


スクリュ位置図と目盛りの整列：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/screw-position-alignment.cjs`。Playwright/Chromium、`TEST_BROWSER_PATH`、`TEST_PLAYWRIGHT_MODULE`、`TEST_SCREENSHOT_DIR`に対応します。SVG属性の値だけでなく画面上に変換された座標を検査し、目盛りとA/B図の両端・各位置が0.5px以内で一致することを確認します。320/375/768/1280/1920px、独立した3位置、径違い・0・上限を検証。旧版の1280px幅では原点が約137pxずれて失敗、修正版で合格。既存の換算・タッチ・公開サブパスの回帰も合格。実機未確認。


スクリュ位置図の旧CSS再現は `SIMULATE_STALE_CSS=1 TEST_BASE_URL=http://127.0.0.1:8000 node tests/screw-position-alignment.cjs`。旧CSSの高さ上限を後から重ね、目盛りとマーカーが同一SVGにあること、5画面幅の表示座標、内容ハッシュ付きのCSS/JS読込を確認します。前回修正版では約137pxずれて失敗、新構造で合格。実機のキャッシュ状態は未確認です。


スクリュ位置調整：`TEST_BASE_URL=http://127.0.0.1:8000 node tests/screw-position-drag.cjs`。帯のドラッグ、A/B個別のクッション、計量完と共通体積、V-Pと充填率、独立した3計算例、軸の固定、マウス・実タッチイベント・Esc・キャンセル・キーボード、入力フォーカス中の同期、0・上限・不正値、4画面幅を確認します。`TEST_BROWSER_PATH`、`TEST_PLAYWRIGHT_MODULE`、`TEST_SCREENSHOT_DIR`対応。既存の換算・目盛り・公開サブパスも回帰確認します。実機未確認。


レールタウン3D：`node tests/plarail-3d.cjs` で独立した投影・逆投影・手前の面の切り取りを確認。`TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/plarail-3d.cjs --browser` で周回4辺の可視性、2D/3Dの状態継続、実タッチの回転・ピンチ・中断、移動・追従・ポイントとロック・倍率上下限・キーボード・保存形式、320/375/768/1280pxと横向き、最大96マス・9両、空の配置を検証します。既存 `tests/plarail-layout.cjs --browser` も回帰確認。`TEST_PLAYWRIGHT_MODULE`、`TEST_SCREENSHOT_DIR`に対応。テスト観測口は本番に含めず、実機・実機FPSは未確認です。


MINI KART PARK：`node tests/mini-kart-park.cjs` で独立した4方向の操舵基準、楕円周長、4コースの道幅・曲率半径・境界交差を照合。`TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/mini-kart-park.cjs --browser` でCPの左右移動と前走車回避、全コース完走、周回・ゴール時刻・順位、接触・路外、実タッチ・2本指・キー併用・キャンセル・フォーカス喪失・停止、コース選択、コース別保存と旧記録・容量不足・破損保護、5画面サイズとPagesサブパスを確認します。`TEST_PLAYWRIGHT_MODULE`、`TEST_SCREENSHOT_DIR`対応。完走などの状態進行はテスト側で挿入し、本番に観測口はありません。旧版では右入力が外側へ移る点とCP横位置の固定を確認。実機未確認。

MINI KART PARKの箱庭編集・荷物集め：`node tests/mini-kart-builder.cjs` で曲線の座標・接線・二階微分を独立照合し、保存値を検証。`TEST_BASE_URL=http://127.0.0.1:8000 TEST_BROWSER_PATH=/usr/bin/chromium node tests/mini-kart-builder.cjs --browser` でタップ選択・スライダー・Undo・タッチ中断、仕掛け配置・削除と保存復元、ジャンプ・コーン減速、CPと自作コース完走、荷物の回収とゴール、5画面サイズ、破損保護・保存禁止を確認。既存 `mini-kart-park.cjs --browser` も併用。Pagesサブパス、`TEST_PLAYWRIGHT_MODULE`、`TEST_SCREENSHOT_DIR` 対応。状態設定はテスト側のみの観測口で行います。実機未確認。

## MINI KART PARK ラジコン操作

`node tests/mini-kart-rc.cjs`（HTTPサーバーとPlaywright/Chromiumが必要）。無入力停止、手動アクセル、車体の旋回、減速停止、後退、blur一時停止、編集UI削除、4コース、5画面サイズを検証します。旧ブラウザテストは自動アクセル・編集機能時代の仕様用です。

## MINI KART PARK 立体コース

`node tests/mini-kart-elevation.cjs` で立体交差の高さ・連続した高低差と勾配を検証します。HTTPサーバーとPlaywright/Chromiumを用意し `node tests/mini-kart-elevation.cjs --browser` で、新2コースのガイド運転による3周完走、記録保存、上り下りの速度差、交差地点の経路維持と4方向の表示を確認します。ガイド運転はテスト側でハンドルを操作するもので実機プレイではありません。

`node tests/mini-kart-framing.cjs` は7コース×回転16方向×5画面サイズの560通りで、道路・ガードレールとカート上部の表示領域、中央パネルの削除、ボタンの到達性を確認します。HTTPサーバーとPlaywright/Chromiumが必要です。

`node tests/mini-kart-buttons-weather.cjs` は、4ボタンの2本指タッチ・逆方向同時押し・同時加速旋回・片指解除・後退・中断／blur、天候4種類の描画と進行状態の維持、雨のアニメーション／動きを減らす設定、5画面サイズの操作領域を検証します。HTTPサーバーとPlaywright/Chromiumを使用します。

`node tests/mini-kart-countdown.cjs` は旋回率48%の4ケースと、ブラウザ時計による3・2・1・GOの境界、開始前のカート／CP停止・タイム除外、入力準備、連打、再開／再プレイ、blurキャンセルを検証します。

`node tests/mini-kart-results.cjs` は、ゴール通過での結果表示（順位・タイム・ベスト・荷物集め）、5画面サイズの再プレイボタン到達性、再プレイのカウントダウン・コース変更での解除を確認します。修正前に結果非表示で失敗することを確認しています。立体コースの拡張は `mini-kart-elevation.cjs --browser` で、従来のガードレール位置を越えた走行と完走を確認します。

`node tests/mini-kart-touch-menus.cjs` はスマホ相当の環境で、文字選択・長押しメニューの抑止と、標準のコース／天候／遊び方選択・カウントダウン・操作ボタン長押し／解除を確認します。iPhone Safari実機は未確認です。

`node tests/mini-kart-drag-view.cjs` はレース画面のマウス／タッチドラッグ、左右の回転、タップとドラッグの区別、自動回転への復帰、アクセルとカメラ操作の独立性、解除・キャンセル・blurを検証します。

長押し対策は `mini-kart-touch-menus.cjs` でブラウザ既定touchstart／touchmoveのキャンセルと、標準選択欄の例外・16px以上の文字サイズを確認します。iOSのシステム拡大鏡自体は実機未確認です。

`node tests/mini-kart-heart.cjs` はハートの左右対称・くぼみと先端の独立した節点平均値・曲率を検証します。`--browser` は実際の4ボタンと同じデジタル入力による3周完走、CPレース結果・荷物集め・ベスト保存・旧記録保持を確認します。ガイド運転はテスト側の自動操作で、実機確認とは区別します。

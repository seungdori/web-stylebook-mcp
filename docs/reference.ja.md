# web-stylebook-mcp リファレンス

[← README](../README.ja.md) · [English](./reference.md) · [한국어](./reference.ko.md) · **日本語**

[README](../README.ja.md) に載せていない内容すべてです。ツールごとの例、結果の契約、リソース、プロンプト、CLI と互換性について説明します。

---

`web-stylebook-mcp` は、コーディングエージェントにデザインの知識と、作業結果を示す手段を与えます。既存の画面では、エージェントは動いている部分を残し、文脈に合った修正を選び、実際のソースを編集して、結果を検証し、変更前後の違いを示します。サーバーは調査済みのデザイン原論を提供し、エージェントが提出した証拠を検査します。編集を行い、キャプチャを取るのはエージェント自身です。新規の構築では、キュレーション済みの [Web Stylebook](https://webstylebook.com) カタログにあるビジュアルの方向性、UX 原則、UI 状態、トークンも使えます。

API キーは不要です。モデル呼び出しもネットワークも使いません。プロジェクトのファイルシステムにもアクセスしません。**決定的で、読み取り専用で、完全にローカルで動作します。**

## 使わない場合と使う場合

| | `web-stylebook-mcp` を使わない場合 | `web-stylebook-mcp` を使う場合 |
|---|---|---|
| **方向性** | 見た目を 1 つ推測して、そのまま決める | 点数付きの候補 + 理由コード + 却下した候補とその理由 |
| **作り込み** | 原則の名前を文書に並べるだけで、検証しない | 原則ごとの配置ガイダンス、観察可能な検査、注意点 |
| **UX の根拠** | 「ヒックの法則によれば…」と言って議論を終わらせる | 根拠の強さのラベル（`strong` / `contextual` / `contested`）付きのプロンプト。法則として言い換えることはできない |
| **UI の状態** | 正常系だけ。空・エラー・読み込み中は後から付け足す | 画面ごとに、必須・推奨・ドメイン固有の状態を最初から用意する |
| **トークン** | 手で選んだ 16 進数。コントラストはほとんど確認しない | 役割ベースのトークンと WCAG コントラストの警告 |
| **見た目** | トークンでデフォルトのヒーロー、ロゴ、3 枚のカードのテンプレートを再着色するだけ | 雰囲気を 6 つずつ持つ 48 のスタイル、製品から決まるレイアウト、作ったページ内のテンプレートを見つける監査 |
| **監査** | 要約を見て「良さそう」と判断する | 安定した ID、重大度、必要な証拠、未検証の状態を明示した、画面種別を考慮した検査 |
| **結果** | 変更のない UI に対する指摘だけ | 実際の実装、対応づけた比較、証拠にリンクした報告 |

## 既存の UI を改善する — 基本のワークフロー

改善の依頼は **検査 → 判断 → 実装 → 検証 → 比較・報告** の流れで進めます。
ホストのエージェントが実際の UI を編集し、MCP を使って判断を導き、完了を確認します。
批評だけで止めることはありません。レビューのみを明示的に求められた場合は、引き続き読み取り専用です。新規の構築や新しいビジュアルの方向性には、既存の方向性ツールを使います。

`get_design_improvement_plan` が入口です。英語・韓国語・日本語で書かれた **31 件の調査済みデザイン原論、62 件の例示的な適用、45 件の出典** と、構造化されたホストのワークフローを提供します。まず元の UI をキャプチャし、実際のタスクと対象の条件を `context` に記録してください。

```jsonc
// → get_design_improvement_plan
{
  "surface": "data-table",
  "concerns": [
    "scanability",
    "focus",
    "consistency"
  ],
  "limit": 6,
  "locale": "ja",
  "context": {
    "userTask": "最初に対応すべきインシデントを見つける。",
    "targets": [
      {
        "id": "incidents-desktop",
        "surface": "data-table",
        "route": "/incidents",
        "conditions": {
          "viewport": {
            "width": 1280,
            "height": 900
          },
          "theme": "light",
          "locale": "ja-JP",
          "state": "populated",
          "dataKey": "incident-fixture-v1@fixed-clock",
          "scrollAnchor": "first-row",
          "zoom": 1,
          "deviceScaleFactor": 1
        }
      }
    ]
  }
}
```

各原論は、観察、条件付きの対処、反例、維持すべき点、観察可能な検査をつなげています。関連するルールを適用し、実際のソースを編集してください。製品の固有性と既存の動作は維持します。新しいスタイルは任意です。既定は 6 件で、最大は 12 件です。除外された一致は `coverage.omittedIds` に示されます。取得対象を絞るには `category` か、明示的な `foundationIds` を使います。フィルターは AND で組み合わせ、同じフィルター内の concerns は OR で扱います。`webstylebook://foundations` を参照してください。

修正を決める前に探索します(`explore` 段階)。計画の `exploration` は、主なタスクを実際に行う 8 つの領域(最初の画面、階層、ナビゲーション、入力、状態、狭い画面、キーボード、繰り返しの利用)、優先度 P0〜P3、見たものを呼ぶ症状の一覧、最初に探す UX 法則を最大 6 件返します。法則ごとに `inspect` が付きます。問うべき質問、エージェントが自分で行える確認、調査でしか答えられない確認、法則が当てはまらない場合です。狭い画面と広い画面で craft probe(UX も測ります)を実行し、**`audit_rendered_ux`** に渡します。24×24px 未満の操作対象、選択肢の多い判断、競合する塗りつぶしボタン、名前のない入力欄、直し方を示さないエラーなどの候補を返し、候補ごとに症状、法則、確認する操作が付きます。`get_ux_principle_plan` に `symptoms` を渡すと、観察した症状に関係する法則を優先して選びます。P3 は見た目の仕上げで、それだけでは UX 改善になりません。

実装後は、`plan`（`get_design_improvement_plan` に送った入力そのもの）、`expectedPlanHash`（返された `workflow.planHash`）、そして実際のキャプチャ、変更されたファイルや差分、観察した検査、対象ごとの結果、制約を含む `submission` を渡して、**`validate_design_improvement_result`** を呼び出します。 探索で見つけたもの(`findings`)と確認した領域(`exploration`)も入れます。発見事項ごとに症状、法則、優先度、結果を書き、`fixed` には実装した変更と合格した再確認が必要です。どちらも検証バージョン 4 では任意(省くとこれらの規則は適用されません)、バージョン 5 から必須です。

```jsonc
// → validate_design_improvement_result
{
  "plan": { "surface": "data-table", "concerns": ["scanability", "focus", "consistency"], "context": { … } },
  "expectedPlanHash": "sha256:…",
  "submission": { "captures": […], "changes": […], "checks": […], "outcomes": […], "limitations": […], "exploration": […], "findings": […] }
}
```

返される内容は次のとおりです。

- `complete`: 提出された実装と比較の証拠が、計画されたすべての対象を網羅している。
- `needs-work`: `nextActions` に従ってください。変更前の画像が不足している、データ・フォント・ビューポートが一致しない、提案だけで編集がない、対象をスキップしている、根拠のない PASS 判定がある、退行がある場合は、完了になりません。
- `no-change`: 実装も提案もなく、変更がないことが完全に検証された UI です。改善として示してはいけません。
- `reportMarkdown`: 変更前後の対応するリンク、変更内容と理由、検証、トレードオフ、未検証の残作業。ホストは実際のスクリーンショットを左右に並べるか、切り替えて表示できます。

各対象には、ビジュアル、動作、維持、影響を受けるアクセシビリティの検査が必要です。静的なマークアップの維持確認だけでは不十分です。ビジュアルと維持の検査は、両方の結果キャプチャを参照しなければなりません。比較条件が無効な場合や、フォントが読み込まれていない場合は、それに依存する検査は合格しません。1 枚のスクリーンショットで、異なるルート、条件、ソースのスナップショットを表すことはできません。検証ルールを更新したら、新しいプランを取得し、その `workflow.planHash`（`validationVersion: 4`）を使ってください。

省略可能なフィールドが 3 つあり、証拠が何を主張できるかを示します。`checks[].method` は、誰がどの方法で検査を観察したかを記録します（`static`、`browser`、`agent-review`、`participant`、`analytics`）。`static` または `agent-review` で観察した動作・アクセシビリティの合格、および `static` で観察した見た目の合格は、`CHECK_METHOD_INSUFFICIENT` となり、未検証として数えられます。`changes[].claim` は、変更が何を主張するかを示します（`observed-defect`、`grounded-concern`、`improvement-hypothesis`、`style-preference`）。スタイルの好みだけに基づく `improved` の結果は `STYLE_PREFERENCE_NOT_IMPROVEMENT` です。懸念や仮説を根拠に改善を主張する場合は、`changes[].successCriterion` が必要です。どの条件で何が変われば改善とみなすかを書いてください。選択時間や完了率のようなユーザーの成果には、`participant` か `analytics` の証拠が必要です。エージェント自身の実行では示せません。
MCP が検証するのは、提供されたカバレッジと整合性だけです。**アーティファクトの内容やデザインの品質は検証しません。** 編集、キャプチャ、観察はホストが行います。ユーザー調査の結果や、数値化された使いやすさの改善を捏造することはありません。コンテキストなしのクエリは、知識の探索には有効ですが、改善の完了には使えません。コミット・プッシュ・リリース・デプロイには、別途の承認が必要です。

[結果の契約とクロス UI の例](../skills/web-stylebook-design/references/improvement-result.md)と、[調査記録](./research/design-foundations.md)（韓国語）を参照してください。機械可読なワークフローは `webstylebook://workflows/improve-ui` にあり、`manifest.improvementWorkflow` でも案内されています。

## 判断の過程を見る

> *「SRE 向けの高密度なモニタリングダッシュボード。オンコール中は一日中見ている。落ち着いていて技術的。cyberpunk は避ける。」*

```jsonc
// → recommend_design_direction  (入力)
{
  "productDescription": "High-density monitoring dashboard for SREs, watched all day on call",
  "productType": "operational-saas",
  "tone": ["calm", "technical"],
  "density": "high",
  "usageFrequency": "daily",
  "avoid": ["cyberpunk"],
  "locale": "ja"
}
```

```jsonc
// ← 結果 (一部のみ表示)
{
  "confidence": "high",
  "candidates": [
    { "styleId": "quiet-utility",      "score": 0.87 },
    { "styleId": "runtime-signal",     "score": 0.86 },
    { "styleId": "notion-style",       "score": 0.79 },
    { "styleId": "platform-core",      "score": 0.75 },
    { "styleId": "macos-liquid-glass", "score": 0.72 }
  ],
  "ranking": {
    "winner": "quiet-utility",
    "runnerUp": "runtime-signal",
    "gap": 0.01,
    "tied": false,
    "reasonCodes": ["FARTHER_FROM_AVOIDED"],
    "explanation": "quiet-utilityがruntime-signalを0.01上回る: 回避対象(cyberpunk-glitch)から遠い(runtime-signalの共通特性: dark, tech)。"
  },
  "rejected": [                        // 全30件のうち3件を表示
    { "styleId": "aurora-gradient",  "reasonCodes": ["PRODUCT_NOT_IDEAL"] },
    { "styleId": "claymorphism",     "reasonCodes": ["PRODUCT_NOT_IDEAL"] },
    { "styleId": "cyberpunk-glitch", "reasonCodes": ["EXPLICITLY_AVOIDED"] }
  ],
  "pairings": [
    {
      "styleId": "notion-style",
      "pairWith": "quiet-utility",
      "role": ["forms", "navigation", "repetitive surfaces"],
      "rationale": "operational-saas向けの補助スタイル — quiet-utilityの静かで反復的な画面を補う。"
    },
    {
      "styleId": "macos-liquid-glass",
      "pairWith": "quiet-utility",
      "role": ["forms", "navigation", "repetitive surfaces"],
      "rationale": "operational-saas向けの補助スタイル — quiet-utilityの静かで反復的な画面を補う。"
    }
  ],
  "guidance": "候補は点数化された根拠だ — 製品文脈で選ぶこと。candidates[0]は最有力だが強制ではない。"
}
```

注目してください。候補ごとにスコアが異なります（0.87、0.86、0.79）。`ranking` は、1 位が 2 位を上回った理由を示しています。この例では差は 0.01 です。`runtime-signal` が、避けるよう指定された `cyberpunk-glitch` と dark・tech の特性を共有しているためです。これほど小さな差でも勝者として報告し、エージェントがプロダクトの文脈とあわせて判断します。上位 2 件が本当に同程度のスコアであれば、`ranking.tied` がそのことを示し、勝者を無理に作ることはありません。同点の場合は、モーションと保守の負担が小さく、トーンが控えめで、ライトモードのあるスタイルを先に示します。その中の順序は依頼の内容で決まるため、同じ依頼には常に同じ結果を返します。`guidance` は同点を分ける入力を示します。却下されたスタイルには理由コードが付きます。ペアリングは提案であり、必須ではありません。サーバーは証拠を提供し、判断はエージェントが行います。

ページの役割は `pageRole` で伝えてください（例: `marketing-landing`、`dashboard`、`settings`、`docs`、`product-detail`）。`operational-saas` 製品のランディングページは、購入を検討する人が一度読むページです。そのため `density` や `usageFrequency` を指定しない場合は、プロダクトタイプではなくページの役割がこれらを決め、プロダクトの適合度にもページの役割（ランディングページなら `campaign`）を加えます。`pageRole` を省略すると、説明文のページ名（"landing page"、"랜딩 페이지"、"ランディングページ" など）から推定します。事業者のサイト（「歯科医院のホームページ」）は `marketing-landing` と読みますが、`productType` がなければキャンペーンとしては評価しません。

`constraints` は日本語、英語、韓国語で書けます。1 項目には要件を 1 つだけ書いてください。「ダークモード、グラデーション禁止」を 1 項目で書くと順位には使いません。サーバーが知らない部分がダークモードも禁じているのか判断できないためです。カラーモード（「ダークモード対応」、"dark mode required"、"다크 모드 필수"）を書くと、その明るさの雰囲気もウェブサイト版もないスタイルの点数を下げます。却下はしません。ほぼすべてのスタイルに両方があります。動きの低減とハイコントラストを満たせないスタイルは却下します。キーボード優先と装飾なしは点数を下げます。それ以外の制約や制約の一部は `resolvedContext.missingInformation` に入るので、エージェントが制作時に適用します。「任意」とだけ伝える制約は入りません。`productDescription` に書いたカラーモードは、要求がはっきりしている場合だけ順位に使います（「ダークモード必須」）。はっきりしない場合は、使わなかったことを `missingInformation` で知らせます。

次に、選んだ方向性を実際のトークンに変換します。

```jsonc
// → compose_design_tokens({ primaryStyleId: "quiet-utility", format: "css-variables" })
// WCAG コントラスト警告 0 件
:root {
  --color-canvas: #edf0dc;
  --color-text:   #1f2c20;
  --color-accent: #a12a1e;
  --color-border: #c0c5b3;
  /* … 役割別の色・タイポグラフィ・余白・角丸・モーション・密度 */
}
```

呼び出しは 2 回です。エージェントは方向性を選び、却下された候補とその理由を確認し、コードを 1 行も書かずに WCAG を満たすトークンを得ました。

コントラストの検査は、レンダリングされたページを計測したものではなく、トークンの値から計算されます。`accentOverride` は 3 桁・6 桁・8 桁の 16 進数を、`#` の有無を問わず受け付け、`#` 付きで返します。半透明の 8 桁のアクセントはアルファ値を保ち、レンダリングした画面でのコントラスト確認が必要だと警告します。最終的なコントラストは、ページが実際に描画される場所で確認してください。

## レイアウトではなく見た目

スタイルが決めるのは見た目だけです。何をどこに置くかは決めません。`recommend_design_direction` のすべての候補には `look` があります。スタイルを 1 行で表した文、雰囲気の名前、そして残りの内容があるリソースの URI です。`webstylebook://styles/{id}` には見た目の全体があります。配色、書体、質感、形、余白、動き、画像、そしてそれを作る CSS の技法です。避けるべきことの一覧はありません。ページに合わないものは、画面を見ればわかります。すべてのスタイルには `moods` もあります。1 つのスタイルに合う 6 つの雰囲気で、それぞれに素材、光、写真、2 つの場面、いくつかの色があります。場面は、ページを開いたときに見えそうな光景です。たとえば、大きな単語を模様になるまで繰り返した画面です。`start_ui_design` は依頼ごとに雰囲気と場面を 1 つずつ選んで先頭に置くので、すべての製品が同じ雰囲気から始まることはありません。エージェントは雰囲気を選ぶか、混ぜるか、新しく作り、この製品の場面を文章で書いてから、その場面を最初に作ります。次に、雰囲気を `compose_design_tokens` の `mood` に、下書きの色を `overrides.colors` に渡します。残りの色はツールが合わせます。`mood: "original"` はウェブサイトの色を返します。ウェブサイトは各スタイルを例のページ 1 つで見せますが、サーバーはそのページの冒頭、セクションの順序、スクロール効果を伝えません。そのため、同じスタイルで作った 3 つの製品が同じページにはなりません。

レイアウトは場面が決めます。作業する画面では作業そのものが、読むページでは文章が場面になります。そうしたページでは、雰囲気は配色、書体、線、状態の表示に現れます（`start_ui_design` の `layout.rule`）。`compose_design_tokens` はトークンと一緒に CSS の技法（`techniques`）を返し、`DESIGN.md` には見た目の全体が入ります。

ページを作ったら、スマートフォンとデスクトップの幅で画面を見て、おかしいところを直し、`audit_copy` を 1 回実行します。新しいページの確認はこれだけです。以下の監査は、レビューを依頼したときに使います。

レビューでは、ページの HTML と CSS を `audit_page_structure` に渡します。以下は、エージェントがデフォルトの SaaS テンプレート（[`generic-saas-tailwind.html`](https://github.com/seungdori/web-stylebook-mcp/blob/master/tests/fixtures/page-structure/generic-saas-tailwind.html)）から作ったページを監査した実際の出力です。

```jsonc
// → audit_page_structure({ html, styleId: "quiet-utility", locale: "ja" })
// ← 構造監査の結果 (一部)
{
  "summary": {"clean": false, "findings": 7, "major": 6, "minor": 1, "notVerified": 0, "checked": 9, "claims": {"shape-observation": 7, "required-element": 0}},
  "findings": [
    {
      "patternId": "logo-strip",
      "name": "ロゴの帯",
      "claim": "shape-observation",
      "severity": "major",
      "locations": ["section#customers > div.mx-auto"],
      "observed": {"logos": 5, "marquee": false, "muted": true},
      "fix": "タスクを妨げる場合だけ変えてください。実際の顧客名を出す許可と理由がなければ削除してください。代わりに、訪問者が確かめられる根拠(実際の結果・成果物・名前のある事例)を見せてください。"
    },
    {
      "patternId": "generic-saas-skeleton",
      "claim": "shape-observation",
      "observed": {"sections": "opening → proof → features → testimonials → cta", "templateSections": 5},
      "fix": "タスクを妨げる場合だけ変えてください。この製品を見に来た人が次に知りたい順にページを組み直し、製品固有の内容がないテンプレートのセクションは外してください。"
    }
    // 残り5件: centered-stack-hero, trusted-by-band, icon-feature-grid, testimonial-carousel, closing-cta-banner
  ]
}
```

各検出結果は、パターンの場所、観測値、そしてすべきこと（`fix`）を示します。代わりのレイアウトは示しません。そこに合う内容は製品ごとに違うからです。タスクを妨げるものを直して監査を再実行し、`get_design_audit_plan.includeGroups` に `"structure"` を加えてから、返された `evidence` と `results` を `validate_design_audit_result` に渡してください。ビューポートごとに、それぞれの `targetId` で監査します。evidence の ID にはそれが含まれるので、実行結果がまとめて検証されます。この検査は、提出された HTML と CSS に対する決定的なヒューリスティックで、ブラウザでのレンダリングではありません。そのため `clean` は、すべての検査が実行され、これらのパターンが見つからなかったことを意味します。デザインが合格したことを意味するわけではありません。スタイルの見た目は英語で書かれています。パターン名と指示は `locale` に従います。

すべての検出結果と検査には `claim` があり、`summary.claims` は claim ごとに検出結果を数えます。形状があるというだけでは、タスクの欠陥とは限らないからです。

| `claim` | いつ | 検出されたときの結果 |
|---|---|---|
| `shape-observation` | よくあるページパターン。`styleId` があっても同じです | `cant-tell` の証拠付きで NOT_VERIFIED: 形状は存在するが、それがタスクの妨げになるかは確認していない。タスクに照らして判断し（異なるタスクへ導く 3 枚のカードは問題ありません）、`manual` の証拠を付けて PASS、RISK、FIX_NOW のいずれかを提出します。形状が存在しない場合は NOT_APPLICABLE |
| `required-element` | `productType` の必須要素 | 欠けている場合は FIX_NOW。ファーストビューにない場合は下を参照 |

`severity` は、claim が確定したあとの重大度です。`stock-photo-hero` では、写真が製品の実際の場所・素材・使われ方を示しているか判断してください。検出結果は、ページが写真のストックサイトを示しているか（"Photo by … on Unsplash" やそのサイトへのリンク）も伝えます。プレースホルダーのサービスは出典の表記とみなしません。

### スタイルでは消せない必須要素

方向性によって、ページが機能を失ってはいけません。以前のショーケースの実行（[#7](https://github.com/seungdori/web-stylebook-mcp/issues/7)）では、MCP で作った高級スキンケアのページに購入ボタンが 1 つだけファーストビューに残っていました。一方、比較用のコントロールページには、サイズ、1 晩あたりの価格、カートに入れるボタン、配送と保証の詳細がありました。そのため `recommend_design_direction` は `mustHaves` も返します。これは、解決された製品タイプが必要とする要素と、それぞれが置かれるべきゾーンです。スタイルは見た目を変えられますが、要素を削除したり、ゾーンの外へ移したりすることはできません。冒頭をすっきり見せることより、これらの要素が優先されます。ファーストビューの項目は、すべてスクロールの前に見える必要があります。

| 製品タイプ | ページ | ファーストビュー | ページ内の任意の位置 |
|---|---|---|---|
| `operational-saas` | メインダッシュボード | 現在の状態 (`current-status`)、何が変わったか (`recent-changes`) | — |
| `developer-tool` | 製品のランディングページ | コードサンプル (`code-sample`)、ドキュメントへのリンク (`docs-link`) | — |
| `documentation` | ドキュメントのトップ | 検索 (`search`)、クイックスタート (`quickstart`) | — |
| `data-analytics` | 分析ダッシュボード | 現在の状態 (`current-status`)、何が変わったか (`recent-changes`)、期間の指定 (`time-range`) | — |
| `security-console` | セキュリティの概要画面 | 現在の状態 (`current-status`)、何が変わったか (`recent-changes`) | — |
| `finance-admin` | 財務の概要画面 | 現在の状態 (`current-status`)、何が変わったか (`recent-changes`) | — |
| `healthcare-portal` | ポータルのトップ | 主要なアクション (`primary-cta`) | 連絡先 (`contact`)、プライバシー通知 (`privacy-notice`) |
| `commerce` | 商品詳細ページ | 価格 (`price`)、バリエーションの選択 (`variant-choice`)、カートに入れる (`add-to-cart`)、配送と保証の詳細 (`purchase-assurance`) | — |
| `ai-chat` | チャット画面 | メッセージの入力欄 (`composer`) | AI の制限に関する注記 (`ai-limits`) |
| `content-editorial` | 記事ページ | 著者 (`author`)、公開日 (`publish-date`) | — |
| `knowledge-base` | ヘルプセンターのトップ | 検索 (`search`) | トピックの一覧 (`topic-index`) |
| `portfolio` | ポートフォリオのトップ | — | 作品サンプル (`work-samples`)、連絡先 (`contact`) |
| `campaign` | ランディングページ | 主要なアクション (`primary-cta`) | 証拠 (`proof`) |
| `consumer-app` | アプリのランディングページ | 主要なアクション (`primary-cta`) | 証拠 (`proof`) |

ファーストビューとは、ページの `h1` を含むオープニングのセクションの末尾までです。加えて、それまでの各セクションが短い（40 語以下で、画像・動画・表・大きな SVG がなく、ビューポートを埋めるサイズでもない）限り、続く 2 セクションまでを含みます。サイトのヘッダーは含み、フッターは含みません。製品タイプが指定されず、推定もできない場合は `other` になります。`other` にはリストがなく、結果はリストを作り出す代わりにその旨を示します。すべての基準は `webstylebook://structure/must-haves` にあります。

必須要素が欠けている場合は FIX_NOW です。ファーストビューより下にしかない場合は RISK です。ファーストビューはマークアップから推定した範囲で、実測ではないためです。要素を上に移すか、そのビューポートで最初のスクロールの前に表示されていることを示すブラウザキャプチャを示してください。例外は、人が行動する前に必要な情報です。「カートに入れる」がファーストビューにあるのに、価格・バリエーションの選択・配送と保証の詳細がファーストビューにない場合、人は内容を見る前に購入できてしまいます。その場合は FIX_NOW のままです。

リストには、ページに不要な要素を求めるものがあります。その場合は、次のいずれかの名前付き条件と観察した事実（`reason`、12〜500 文字）を `mustHaveConditions` に指定し、`audit_page_structure` と `get_design_audit_plan` の両方に渡してください。条件が指す必須要素は任意になります。ある場合は PASS のまま、ない場合は NOT_APPLICABLE です。自由記述では必須要素を対象外にできません。

| 条件 | 製品タイプ | 対象外にする要素 | いつ |
|---|---|---|---|
| `single-variant` | `commerce` | `variant-choice` | 商品が 1 種類だけで販売されている |
| `no-code-interface` | `developer-tool` | `code-sample` | ツールを画面から使う。代わりに実際の画面を見せる |
| `docs-article` | `documentation` | `quickstart` | ページがドキュメントのトップではなく、1 本の記事である |
| `not-time-series` | `data-analytics` | `recent-changes`, `time-range` | ビューが 1 時点の分布やグループを比較する |

`audit_page_structure` に同じ `productType` を渡すと、構築されたページに欠けている必須要素が報告されます。以下は、先ほどのショーケースの失敗を fixture として再現したもの（[`commerce-buy-button-only.html`](https://github.com/seungdori/web-stylebook-mcp/blob/master/tests/fixtures/must-haves/commerce-buy-button-only.html)）に対する実際の出力です。

```jsonc
// → audit_page_structure({ html, styleId: "midnight-noir", productType: "commerce", locale: "ja" })
// ← 必須要素監査の結果 (一部)
{
  "mustHaves": {
    "productType": "commerce",
    "page": "商品詳細ページ",
    "missing": [],
    "misplaced": ["price", "variant-choice", "purchase-assurance"],
    "items": [
      { "id": "price", "checkId": "structure-must-have-price", "zone": "first-screen", "status": "misplaced", "count": 1,
        "locations": ["section#buy > div > p.price:nth-of-type(1)"] },
      { "id": "add-to-cart", "checkId": "structure-must-have-add-to-cart", "zone": "first-screen", "status": "present", "count": 1,
        "locations": ["body > main > section.masthead:nth-of-type(1) > div > a.button"] }
      // 残り2件: variant-choice, purchase-assurance
    ]
  },
  "findings": [
    {
      "patternId": "must-have/price",
      "scope": "must-have",
      "severity": "major",
      "observed": { "status": "misplaced", "zone": "first-screen", "found": 1, "inZone": 0 },
      "fix": "ファーストビューに移してください。検査ではページのもっと下でしか見つかりませんでしたが、「カートに追加」はファーストビューにあるため、この情報を見る前に行動できてしまいます。商品名の横に通貨付きで価格を表示します。サイズで価格が変わる場合は、選択中のサイズの価格を表示します。"
    }
    // 残り2件: must-have/variant-choice, must-have/purchase-assurance
  ]
}
```

各必須要素は、`present`（存在する）、`missing`（欠けている）、`misplaced`（ページにはあるが、ファーストビューにない）、`not-verified`（スタイルシートがセレクタの予算を超えた、ページの末尾に達する前に解析が止まった、またはファーストビューを配置できるセクションがない）のいずれかになります。各要素には `structure-must-have-<id>` の検査も対応します。`get_design_audit_plan` の `structure` グループに `productType` を渡すと、監査の evidence と results はそのまま検証されます。検出は、マークアップ、ARIA ロール、英語・韓国語・日本語の可視テキストを読みます。非表示のもの（`hidden`、`display: none`、視覚的に隠された `sr-only` のボックス、`aria-hidden="true"`）は数えません。ネイティブのコントロールは確実に見つかります。バリエーションには `select` かラジオグループ、検索には `input type="search"`、日付には `time` 要素が使われます。

## 描画した画面の仕上がり

ユーザビリティの検査は壊れている箇所を見つけます。仕上がり(craft)は、ページを整って調和して見せる技術です。
技術は七つあり、それぞれにブラウザで測る検査が付いています。

| 技術 | `audit_rendered_craft` が測るもの |
|---|---|
| 書体の組み合わせと文字の調和 | 役割ごとの書体数、同じ系統の書体二つ、ブランドや編集ページの既定のシステムフォント、合成された太字、欧文に対するハングル・仮名の高さと画の太さ |
| サイズ別の字間と行送り | サイズ帯・文字体系ごとの字間と行送り、触れ合う行 |
| 少ないサイズ段階、はっきりした差 | サイズと段階の数、ほぼ同じ見出しサイズ、本文に対する主見出しのサイズ |
| 読みやすい改行 | 韓国語の語節途中の改行、語一つで終わる短い段落、最終行が最長行の30%未満か短い語一つの見出し(`text-wrap: balance`、韓国語の見出しの `word-break: keep-all`、日本語・中国語の見出しの `<wbr>` か `word-break: auto-phrase` が欠けているかも示す)、横スクロール |
| 色の節制と余白のリズム | 強調色と有彩色の面積(状態色は別)、余白の値とグリッド |
| アセットの一貫性 | アイコンの方式・線の太さ・大きさ、画像の処理、図版の書体と色、隠して比べる装飾 |
| 参考サイトで合わせる | 参考ページ二、三件で測った同じ値と、判断すべき差 |

フォントを読み込んだ後、描画したページでスマートフォン幅と広い幅の probe を実行します。先に最後までスクロールして戻り、
スクロールで現れる内容を表示させます。probe が見られなかった文字は `hiddenChars` で示し、測った文字が少なすぎる
ページには合格ではなく `NOT_VERIFIED` を返します。

```bash
npx -y web-stylebook-mcp read webstylebook://craft/probe.js > craft-probe.js
```

```js
const measurement = await page.evaluate(readFileSync('craft-probe.js', 'utf8')); // Playwright
```

`webstylebook://craft/probe-playwright.js` は同じ probe を Playwright の関数 `async (page) => ...` で包んだもので、
ファイルから Playwright のコードを実行するツールで使います。結果は `pageRole`、`locale` と一緒に `measurements` に
渡し(1 回の呼び出しで二つ)、`targetId` は監査対象に合わせます。参考ページで同じ probe を実行した結果は
`reference` に入れます。

ツールはビューポートごとの結果、`fixes`、そして `get_design_audit_plan` のオプションの `craft` グループに使う
evidence と results を、指定した言語で返します。結果を 16 KiB 以内に保つため必要なら一覧を短くし、そのことを `limits` に書きます。結果ごとに `targetId` を繰り返すため、この上限が守られるのは 64 文字以下の id です。URL のような長い id では上限を超えることがあります。`webstylebook://craft/guide/{locale}` には技術、検査、基準範囲、手順があります。
基準範囲は作成した出発値で、欠陥を仕込んだページとよくできたサイト十一件で調整しました([調整の記録](./research/craft-calibration.md))。
PASS は測った値が基準範囲内にあるという意味で、ページが美しいという意味ではありません。`craft-decoration-purpose` と
`craft-reference-match` は自分で撮影して判断する必要があります。`get_design_principle_plan` は選んだ原則を磨く
craft の技術を示し、`get_design_improvement_plan` は `category: "craft"` でその技術を返します。

## 描画検査、状態の規則、スタイル見本

probe 3 は craft probe に三つの測定を加えます。ページが横にどれだけスクロールし、どの要素がはみ出すか。見える文字とその CSS の背景のコントラスト。probe がフォーカスを与えたコントロールごとに何が変わったか。`no-horizontal-scroll` の帯(≤390px、391–1439px、≥1440px)ごとに一つの幅で実行し、結果を最大 3 件、自分で撮ったスクリーンショットと一緒に **`audit_rendered_checks`** に渡してください。

| `shows` | 撮影するもの | 確定する検査 |
|---|---|---|
| `page` | 測ったビューポートごとの描画した画面 | `no-horizontal-scroll` |
| `focus` | Tab を押した後の画面 | `keyboard-focus-is-visible` |
| `hover` | ポインターを当てたボタン、`selector` と `changed` 付き | `interaction-hover-feedback`(オプション、スマートフォンの幅は対象外) |

コントラストは丸める前の比で WCAG AA(4.5:1、24px 以上または太字 18.66px 以上は 3:1)を判定し、スクリーンショットは不要です。画像・グラデーション・覆い・フィルターの上の文字は判断できずと数え、スクリーンショットで判断するまで `NOT_VERIFIED` のままです。`:focus-visible` に一致するのに何も変わらなければ不合格です。スクリプトでのフォーカス後に一致しなかったコントロールは判断できずとし、Tab 後のスクリーンショットで確定します。別の幅で同じ結果は最初の結果を指し、テキストは直し方を一度だけ書きます。

probe 4 は描画のテーマも記録します。ブラウザーが `prefers-color-scheme: dark` や `forced-colors: active` を求められたか、ルートの `color-scheme`、塗った面積のうち暗い割合です。オプションの `themes` グループでは、ページをダークテーマで描画し直し(Playwright の `page.emulateMedia({ colorScheme: 'dark' })` か、ページのテーマ切り替え)、`forced-colors: active` でも描画して、それぞれ測ってください。`theme-*` の検査は別の呼び出しで尋ねます。この呼び出しは測定値を 5 件まで受け取ります。ほかの呼び出しに渡した明るい描画と、ダーク・強制カラーの描画を一緒に渡すと、すべての対象にテーマの結果が付きます。`theme-dark-text-contrast` と `theme-dark-color-scheme` はダークの描画で、`theme-forced-colors-focus` は強制カラーの描画で Tab を押した後に判定します。ほかの描画では `NOT_APPLICABLE` です。ダークの設定でも明るいままのページには、判定するダークテーマがありません。ダークと強制カラーの描画の既定の検査は `theme-*` の検査を含まない呼び出しで答え、直し方はそのテーマに合わせます。強制カラーモードはページの色を置き換えるので、その描画では `body-text-meets-contrast` は `NOT_VERIFIED` です。対象ごとに `theme` があるので、対象と一緒に提出してください。すべての呼び出しの evidence と results も一緒に提出します。テーマの呼び出しの evidence の id は `themes:` で始まります。`scripts/craft-measure.mjs --media prefers-color-scheme=dark`(または `--media forced-colors=active`)で同じように測れます。

`audit_page_structure` に `includeGroups: ["interaction-states"]` を指定すると、渡した CSS と Tailwind のクラスの状態の規則を読みます。ほかのフォーカス表示なしに消した outline(`:focus:not(:focus-visible)` はポインターのときだけ消します)、hover の規則がない装飾したボタンとボタン型リンク、`:disabled` や `[aria-disabled]` の規則がない装飾した無効のコントロールを示します。渡していないスタイルシートを読み込むページは、合格ではなく `NOT_VERIFIED` になります。

**`build_style_specimen`** はスタイルをひとつのムードで見せる HTML 見本を返します。ブラウザで開き、`document.fonts.ready` を待ってから 390×844 と 1440×900 で撮影し、`captures` を付けてもう一度呼んでください。キャプチャごとに `ok`、`stale`(別の `specimenHash`)、`fonts-loading`、`unplanned`、`duplicate` のいずれかが返ります。両方の幅が `ok` になると、`reference` が `style-direction-is-visible` のスクリーンショット証拠の `expected` に引用するキャプチャを示します。サーバーはブラウザを開きません。見本の Web フォントはあなたのブラウザが読み込みます。

## エージェントがこれで作るもの

別の依頼です。*「**Throughline** のマーケティング用ランディングページ。散らばった顧客のフィードバック（サポートチケット、営業通話、アプリレビュー、Slack）を、優先順位付きの 1 つのロードマップにまとめる B2B SaaS です。」* レイアウトも、ヒーローも、スタイルも指定されていません。付属スキルに従い、エージェントは既製のヒーローに頼らず、製品の中核となるアイデアからオープニングを組み立てました。右半分は、製品の実際の仕組みを表す専用の図です。フィードバックの各ソースが、自動で順位付けされたロードマップに集まっていきます。どのサイトにも貼り付けられる装飾的なカードではありません。

<div align="center">
<img src="https://raw.githubusercontent.com/seungdori/web-stylebook-mcp/master/docs/example-throughline-hero.png" alt="web-stylebook-mcp を使って AI エージェントが組み立てたランディングページのヒーロー。汎用的なヒーローではなく、フィードバックからロードマップへと流れる専用の可視化" width="840">
</div>

<div align="center"><sub>付属スキルに従って AI エージェントが組み立てたもの。プロンプトはプロダクトとスタックを説明しただけで、レイアウトについては何も指定していません。</sub></div>

## 仕組み

```mermaid
flowchart LR
    A[既存のUI + ユーザーのタスク] --> B[ホストが変更前をキャプチャ]
    B --> C[get_design_improvement_plan]
    C --> X[ホストが探索: probe、audit_rendered_ux、実際の操作]
    X --> D[ホストが実際に修正・検証]
    D --> E[validate_design_improvement_result]
    E -->|needs-work| D
    E -->|complete / no-change| F[変更前後の比較レポート]
```

既存の UI の場合はこの流れになります。検証ツールは、提出された証拠を検査しますが、参照先の成果物は開かず、見た目の品質も判定しません。新規に作る場合は、エージェントが製品を説明し、サーバーがキュレーション済みのカタログを採点して、構造化された証拠を返します。ページを作ったら、エージェントはページのマークアップを構造監査に渡します。構造監査は、ファイルを自分では読みません。コードは生成されず、データがお使いのマシンの外に出ることもありません。

## インストール

**Node ≥ 20** が必要です（`skills` インストーラーは Node ≥ 22.20 が必要です）。

**スキル**（Claude Code、Codex、Cursor など、スキルに対応する任意のエージェント向け）。MCP 接続がない場合、スキルは同じツールを [CLI](#cli) 経由で実行します:

```bash
npx skills add seungdori/web-stylebook-mcp
```

**Claude Code プラグイン**（スキルとこの MCP サーバーのセット。Claude Code 2.1.275 以降）:

```text
/plugin install web-stylebook --marketplace seungdori/web-stylebook-mcp
```

**MCP サーバーのみ**、クライアントごと:

<details open>
<summary><b>Codex CLI · IDE 拡張機能</b></summary>

Codex CLI を使う場合:

```bash
codex mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

または `~/.codex/config.toml` に追加します。信頼されたリポジトリでは、プロジェクト単位の `.codex/config.toml` も使えます:

```toml
[mcp_servers.web-stylebook]
command = "npx"
args = ["-y", "web-stylebook-mcp@latest"]
```

設定を編集した後は、Codex を再起動するか新しいセッションを開いてください。Codex の TUI で `/mcp` を実行すると、サーバーが有効か確認できます。

</details>

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

</details>

<details>
<summary><b>Cursor · Windsurf · 汎用 MCP クライアント</b></summary>

Cursor では、[Add to Cursor](https://cursor.com/install-mcp?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==)
リンクを開きます。Cursor のインストール用ディープリンクが開きます:

```text
cursor://anysphere.cursor-deeplink/mcp/install?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==
```

手動で設定する場合は、下のブロックをプロジェクトの `.cursor/mcp.json` に追加するか、すべてのプロジェクトで使う場合は `~/.cursor/mcp.json` に追加します。他のクライアントも、MCP 設定に同じブロックを記述します:

```json
{
  "mcpServers": {
    "web-stylebook": {
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

</details>

<details>
<summary><b>Claude Desktop</b></summary>

同じブロックを `claude_desktop_config.json` に追加し、再起動してください:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "web-stylebook": {
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

</details>

## コンパニオンスキル

[`skills/web-stylebook-design/`](../skills/web-stylebook-design/SKILL.md) にあるスキルは、いつどのツールを呼ぶか、結果をどう使うかをエージェントに伝えます（色を変えるのではなく組み立てる、候補を複数提示する、信頼は見せかけでなく実際に得る、再利用できるコンポーネントに落とし込む）。[インストール](#インストール) では `npx skills add` と Claude Code プラグインを扱います。スキルは npm パッケージの `skills/` 配下にも含まれています。

スキルに対応していないエージェントの場合は、[`skills/AGENTS.md`](../skills/AGENTS.md)（Codex）または [`skills/CLAUDE.md`](../skills/CLAUDE.md)（Claude Code などのルールファイル）の内容を、プロジェクトのルールファイルにコピーしてください。どちらのブロックも、新しいページの手順を `start_ui_design` から始めます。Claude Code は MCP ツールを読み込むまで名前だけを表示するため、`skills/CLAUDE.md` の先頭行にツールの名前を両方とも書いています。`claude mcp add` でサーバーを追加した場合は `mcp__web-stylebook__start_ui_design`、プラグインでインストールした場合は `mcp__plugin_web-stylebook_web-stylebook__start_ui_design` です。ブロックは、ToolSearch で `start_ui_design` をキーワード検索してツールを読み込むよう案内します。この検索はどちらの名前も見つけます。

Cursor では、次のルールを `.cursor/rules/web-stylebook.mdc` として追加します。`alwaysApply: true` にすると、Cursor はすべてのチャットにこのルールを含め、`globs` を無視します。そのため、このルールには `globs` を書いていません。

```markdown
---
description: Call Web Stylebook before writing UI code
alwaysApply: true
---

Before writing HTML, CSS, JSX or other UI code for a new page or screen, call `start_ui_design`
(web-stylebook MCP server) once with the product context and `pageRole`. If tools are listed by
name only, load it first. For dashboards and charts, use it with your chart skill. Call
`compose_design_tokens` when you write CSS or a theme. After building, look at the page at a phone and
a desktop width, fix what looks wrong and run `audit_copy` once. Run the other audits only when I ask
for a review.
```

## ツール

| ツール | 得られるもの | 限界 |
|------|--------------|-----------------|
| **`get_design_improvement_plan`** | 選ばれたデザイン原論と、キャプチャ → 判断 → 実装 → 検証 → 報告のワークフロー、対象コンテキスト、ワークフローハッシュ | 実際の UI を編集するのはホストです。コンテキストなしの呼び出しは探索にしか使えません |
| **`validate_design_improvement_result`** | 完了状態、不足作業のアクション、正規化された結果、実際の変更・キャプチャ・検査の参照からつくる変更前後のレポート | 提出された証拠の網羅性と整合性を検査します。成果物の中身や、独立に測定したデザイン品質は検査しません |
| **`start_ui_design`** | 新しいページの最初の呼び出し: 上位 3 つの方向性、選んだスタイルの見た目と雰囲気、レイアウトが何から決まるかを示す 1 行、ページの must-have、既定のフォントと読み込みコード付きの組み合わせ最大 2 つ、写真の計画、文言の指針、引数付きの次の呼び出しを 16 KiB 以内で返します | 写真と文言は計画だけを返します。検索も執筆もせず、方向性は判定ではなく根拠です |
| **`recommend_design_direction`** | 理由コード付きで採点されたスタイル候補、#1 が #2 に勝った理由を示す `ranking`（または同点の報告）、*なぜ*却下されたかを示す**却下された**スタイル、補助的な組み合わせ、確信度、候補ごとの `look`、製品タイプの `mustHaves` と、それぞれが置かれるべきゾーン | 最終的に選ぶのはモデルです。このツールは根拠を提供する役割です |
| **`compare_design_directions`** | 2〜4 の方向性を、製品適合、反復利用、密度、信頼、独自性、アクセシビリティのリスク、モーション、保守性で比較 | 単一の勝者は示されません |
| **`search_design_references`** | テキスト、カテゴリ、タグで実在の参考事例を範囲を絞って検索し、簡潔でローカライズされた観察を添える | 出典を明記した調査の要約を返します。スクリーンショットやブランド素材を複製するものではありません |
| **`get_design_reference`** | ローカライズ済みの完全な参考事例 1 件。配色・レイアウト・インタラクション・モーションの観察、正規化されたトークン、ソースのリビジョン、帰属表示、権利表示を含みます | 元サイトの文章、書体、スクリーンショット、ビジュアルアイデンティティは、それぞれの権利者に帰属します |
| **`get_design_principle_plan`** | 視覚的な関心事、対象画面、フェーズ、原則 ID で絞り込んだ、配置・適用・検証の計画。参照元が得られる場合は出典も付きます | 制作上のヒントは検証可能な指針であり、実証済みの法則でも固定のレシピでもありません |
| **`get_ux_principle_plan`** | 観察した症状、成果、対象画面、フェーズ、原則 ID で絞り込んだ、適用と検証の計画。確認事項、注意点、確信度、参照と `inspect`(実際のページで法則を探す方法)を含みます | 原則は文脈に応じた指針であり、普遍的な法則ではなく、調査の代わりにもなりません |
| **`get_ui_state_plan`** | 対象画面（data-table、form、checkout、chat、developer-console）ごとの必須・推奨・ドメイン固有の UI 状態。トリガー、表示必須、表示禁止、a11y、モーション | エージェントが見落としやすい状態（空、エラー、読み込み中、エッジケース）を網羅します |
| **`compose_design_tokens`** | ロールごとのトークンを `json` / `css-variables` / `tailwind` / `typescript` の形式で、見た目を作る CSS の技法と一緒に返します。または `DESIGN.md` ファイル全体（`design-md`）を返します。共有のビジュアル契約を指定すると、作成時のスタイル値とエディターでの変更を保持します | 契約モードでは、作成時の配色モードを使い、明示的に承認されたコントラスト修正だけを適用します |
| **`build_style_specimen`** | スタイルをひとつのムードで見せる自己完結した HTML 見本:8 つの文字の役割、13 色、コントロール、面を `compose_design_tokens` と同じ CSS 変数で作り、`specimenHash` を付けます。390×844 と 1440×900 で撮影したキャプチャを渡すと、引用する reference として返します | サーバーは描画もスクリーンショットもしません。見本は真似る配置ではなく、スタイルの見た目を示します |
| **`get_design_audit_plan`** | ローカライズされ、対象画面を考慮した検査。安定 ID、重大度、適用条件、必要な証拠、修正案、ユーザー向けコンテンツの検査、選ばれた原則の検査、UI 状態の網羅を含みます | 監査の計画を立てるだけで、プロジェクトを検査したように振る舞うことはありません。証拠が欠けている項目は `PASS` ではなく `NOT_VERIFIED` になります |
| **`validate_design_audit_result`** | プラン照会、ターゲットの組み合わせ表、永続的な証拠参照、項目とターゲットごとに 1 つの判定について契約を検証します。判定の正規化と安定したハッシュを付けます | 網羅性と証拠の整合性を検証するもので、見た目の品質は検証しません。`valid: true` が、デザイン全体の合格を意味することはありません |
| **`audit_copy`** | ページの表示テキスト（またはプレーンテキスト）にあるテンプレートの文言と出典のない主張を、セレクターか行、一致した文言、直し方とともに返します。`productType` を指定すると、声の文体と文の長さも確認します。`copy` グループの証拠と結果を 16 KiB 以内で返します | 読解ではなくパターン検査です。テンプレートの文言は判断するまで観察であり、問題がない結果は良い文言を意味しません |
| **`audit_rendered_craft`** | craft probe が描画した画面で測った書体の組み合わせ、サイズ別の字間と行送り、サイズ段階、改行、色の節制、余白、アイコン・画像・図版:ビューポートごとの結果、修正方法、参考ページとの差、`craft` グループ用の evidence と results を 16 KiB 以内で | probe はホストが実行し、サーバーはその JSON を判定します。PASS は値が基準範囲内にあるという意味で、ページが美しいという意味ではありません |
| **`audit_rendered_checks`** | 帯ごとに一つずつ測った probe 3 の測定値(最大 3 件)と自分で撮ったスクリーンショットから答える `no-horizontal-scroll`、`body-text-meets-contrast`、`keyboard-focus-is-visible`、ポインターで指したコントロールから答えるオプションの `interaction-hover-feedback`、測定値を 5 件まで受け取る別の呼び出しで、ダークと強制カラーの描画の probe 4 の測定値から答えるオプションの `theme-*`:`validate_design_audit_result` 用の evidence と results、まだ足りない帯を 20 KiB 以内で | コントラストは CSS の色から計算するため、画像・グラデーション・覆いの上の文字は判断できずとします。フォーカスは `element.focus()` で与え、計画がスクリーンショットを求める判定はスクリーンショットがなければ `NOT_VERIFIED` のままです |
| **`audit_rendered_ux`** | craft probe(probe 2 以降)が描画した画面で測った UX 法則の候補: 余白なしで 24×24px 未満の操作対象(WCAG 2.5.8)、選択肢の多い判断、最初の画面で競合する塗りつぶしの操作、名前がないか placeholder だけの入力欄、まとまりのない長いフォーム、メール・電話・URL を受けるテキスト欄、autocomplete の欠落、結び付いていないか曖昧なエラー。候補ごとに症状、法則、優先度の目安、確認する操作 | 判定ではなく候補です。エージェントがページで一つずつ確認します。送信後の状態、キーボード、応答時間は実際の操作が必要です |
| **`audit_page_structure`** | 渡された HTML と CSS に含まれる、よくあるページパターン。それぞれに場所、観測値、直し方を添えます。`productType` を指定すると、ページに不足している、またはファーストビューから外れている必須要素を示します。さらに `structure` 監査グループの証拠と結果も返します。`includeGroups: ["interaction-states"]` を指定すると、コントロールの `:hover`、`:focus-visible`、`:disabled` の規則も調べます | 宣言されたスタイルに基づくヒューリスティックで、ブラウザは使いません。問題がなくても、デザインの合格を意味しません |
| **`compare_page_revisions`** | リデザインの変更前後比較。残した、言い換えた、削除したリンク、フォームの項目とラベル、項目の選択肢、フォームのボタン、ハンドラー、テストフック、スクリプトのセレクター、見出し、図版、ランドマーク、表示される単語、製品の必須要素を示します。意図した削除は `acknowledged` で記録できます。さらに `revisionPreservation` 監査計画の証拠と結果も返します | 静的なマークアップを比較するもので、ブラウザではありません。スクリプトは実行せず、スクリーンショットも記録しません |

**カタログ:** 実在のデザイン参考事例 520 件 · スタイル 48 件 · インターフェースのデザイン原則 37 件 · UX 原則 29 件 · 構造化された監査項目 51 件 · コンポーネント 37 件 · 対象画面 5 種 · UI 状態のレシピ 57 件 · モーションプロファイル 29 件 · プロダクトアーキタイプ 14 種。

**スタイルの見た目とページ監査:** スタイル 48 · 雰囲気 288 · よくあるページパターン 9 · プロダクトタイプ 14 種の必須要素 21 種。

参考事例ライブラリは、[OpenDesign](https://opendesign.cc) から記述の揃った項目を選び、改変したものです。構造化された仕様は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) のもとでライセンスされています。Web Stylebook は、上流のスクリーンショットやブランド素材を含みません。元サイト、ブランド、文章、書体、ビジュアルアイデンティティは、それぞれの権利者に帰属します。使用前に、各項目の帰属表示と権利表示を確認してください。

## Web サイトのビジュアル仕様を保つ

選んだスタイルや Web エディターでの調整を、トークン生成後も残す必要がある場合は、共有契約を指定してください:

```json
{
  "primaryStyleId": "brutalist-grid",
  "format": "css-variables",
  "contract": { "schema": "webstylebook.visual.v1" },
  "locale": "ko",
  "overrides": {
    "colors": { "text": "#111111" },
    "typography": { "body": { "lineHeight": 1.75 } }
  }
}
```

`webstylebook://manifest` からは `visualContract.contractSchema` と、同梱ライブラリの `visualContract.contentHash` を読み取ります。`webstylebook://styles/brutalist-grid` からは、選んだスタイルのネイティブ契約と `visualContract.revision` を読み取ります。これらの値を `contract.schema`、`contract.contentHash`、`contract.revision` として渡すと、ソースを固定できます。一致しない場合は `INVALID_INPUT` を返します。`colorMode` は明るい雰囲気か暗い雰囲気を選びます。`mood` がなければ、地がその明るさである最初の雰囲気を使います。選んだ雰囲気の地が逆の明るさのときと、`both` の 2 つ目のセットでは、地と文字の色を入れ替えます。`overrides.colors.canvas` で地の色を渡すと、その色がモードを決めます。ウェブサイトにあるモードに限られるのは `mood: "original"` だけです。

`overrides` は、意味的な色、タイポグラフィのロール、余白、密度、フォントのメタデータを受け付けます。別のスタイルから選んだ値には、これらの明示的な値を使ってください。`secondaryStyleId` はそのスタイルのアクセントだけを補助色として加えます。`mood: "original"` と `contract` を併用すると拒否されます。未知のフィールドや、競合する `density` と `accentOverride` の別名は拒否されます。`contract` は任意です。省略すると、指定した形式の値と、読み込むフォントの一覧 `fonts` を受け取ります。`json` 形式には、バージョンを固定しない `visualContract` も含まれます。

`contract` を渡すと、結果には、選ばれた `visualContract`、`contract` のソース識別情報、`repairProposals` が含まれます。修正案は、正確な提案オブジェクトを `acceptedRepairs` に送り返すまで適用されません。古い提案は拒否されます。承認した修正は、`light` または `dark` の単一のリクエストで適用してください。`both` のリクエストでは、モードごとに別々の提案を返します。書き出した CSS と一緒に `visualContract` も保管してください。コンポーネントの色の組み合わせ、フォントの読み込みとライセンスのメタデータ、利用ルール、出典、承認済みの修正が含まれています。テーマの出力には `roleStyles` と完全な `metadata` のコンパニオンも含まれます。フォントの読み込みと実際の見た目は、利用するアプリ側で確認が必要です。共有ランタイムには、移植可能な MIT ライセンスのソース 7 件が含まれます。その中には、韓国語・日本語の太字ディスプレイ用フォールバックのための `fontSources.ts` メタデータも含まれますが、ブラウザ用のフォントローダーやフォントファイルは含みません。

## DESIGN.md を書き出す

`compose_design_tokens` で `format: "design-md"` を指定すると、選んだ方向性が [DESIGN.md](https://github.com/google-labs-code/design.md) ファイル（仕様バージョン `alpha`）として返されます。他のエージェントやツールがそれを読めるようになります。サーバーはファイルを書き込みません。`content` を、プロジェクトの `DESIGN.md` として保存してください。`locale` は見出し、説明、規則の言語を決めます。スタイルの見た目（`look`）は英語だけで提供します。

```json
{
  "primaryStyleId": "brutalist-grid",
  "format": "design-md",
  "contract": { "schema": "webstylebook.visual.v1" },
  "locale": "ko",
  "designMd": { "tokenPlacement": "interleaved", "productType": "developer-tool" }
}
```

- `designMd.tokenPlacement`: `front-matter`（既定）は、すべてのトークンを先頭の 1 つの YAML ブロックにまとめます。`interleaved` は、先頭には `name` と `description` だけを残し、各トークングループを該当するセクション内の YAML ブロックに置きます。
- `includeProse`、`includeDoDont`、`includeStructure`（いずれも既定は `true`）は、説明文、よくあるページパターンから作る「やること・やらないこと」、Overview に含めるスタイルの見た目を制御します。`productType` を指定すると、その製品タイプの必須要素を Layout に追加します。
- 色は DESIGN.md の名前を使います。`primary` は文字色、`surface` はページの背景、続いて `accent`、`on-accent`、`surface-container`、`outline` などです。Colors の説明文には、各色に対応する `compose_design_tokens` のロールを記載します。色の値は 16 進数です。透明度のある色は 8 桁の 16 進数になります。コンポーネントは `{colors.action-primary}` のようにトークンを参照します。寸法は px、em、rem だけを使います。流動的なタイプスケールでは、最大サイズを保持します。
- 結果には `sections`、`omitted`（除外されたセクションと、その理由）、`lossy`（DESIGN.md に対応するキーがない値。2 つ目の配色モード、ステータスの色、モーション、影など）、`specVersion`、`sourceHash` が含まれます。同じ入力からは同じバイト列が返ります。
- `webstylebook://design-md/{id}` は、1 つのスタイルについて、固定されたビジュアル契約から同じファイルを返します。省略可能なクエリパラメーターは `locale`、`mode`、`placement` です。ファイルはスタイルの最初の雰囲気で作ります。

すべてのスタイルについて、両方の配置、3 つのロケールすべて、契約の有無のすべての組み合わせで、`npx @google/design.md lint`（0.4.0）がエラーなしで通ります。警告は、4.5:1 未満のテキストと背景の組み合わせだけです。`compose_design_tokens` も同じ警告を報告します。

## 出力の言語

すべてのツールは、省略可能な `locale` を受け付けます。理由コード、ガイダンス、ラベルは、指定した言語で返されます:

```text
"en" | "ko" | "ja"     // English · 한국어 · 日本語
```

## リソース

MCP リソースで、カタログを直接参照できます:

```
webstylebook://manifest
webstylebook://styles · /styles/{id}
webstylebook://motion · /motion/{id}
webstylebook://components · /components/{id}
webstylebook://principles · /principles/{id}
webstylebook://design-principles · /design-principles/{id}
webstylebook://foundations · /foundations/{id}?locale=ko · /foundations/sources
webstylebook://states/surfaces · /states/{surface} · /states/{surface}/{state}
webstylebook://products · /products/{id}
webstylebook://references · /references/{id}
webstylebook://policies/anti-patterns · /policies/verification · /policies/audit-checks
webstylebook://structure/banned-patterns · /structure/must-haves
webstylebook://design-md/{id}
webstylebook://workflows/improve-ui · /workflows/new-ui
webstylebook://typography/pairings · /typography/pairings/{id}
webstylebook://copy/guide/{locale} · /copy/patterns/{locale}
webstylebook://craft/guide/{locale} · /craft/probe.js · /craft/probe-playwright.js
```

スタイルの詳細は、省略可能な `locale`、`mode`、期待される `revision` のクエリパラメーターを受け付けます（例: `webstylebook://styles/brutalist-grid?locale=ko&mode=light`）。解決された 1 つのロケールとモードを返します。対応していない値、重複したパラメーター、未知のクエリ名は、明示的なエラーを返します。

原論の詳細は、省略可能な `locale=en|ko|ja` パラメーターを 1 つ受け付けます。`manifest.designFoundations` は、独立してバージョン管理される MCP の知識レイヤーを説明します。Web サイトの正式なカタログとそのコンテンツハッシュは、これとは別のままです。

`webstylebook://workflows/new-ui` には、新しいページや画面を作る流れと構成の指針がすべて入っています。起動時の instructions は短くしてこのリソースを指し、`manifest.newUiWorkflow` が入口のツールを示します。

`webstylebook://typography/pairings` は、代わりのフォントの組み合わせの一覧と、スタイルごとの既定のフォントと合う組み合わせを示します。`/typography/pairings/{id}?locale=ko` は、1 つのスタイルの組み合わせを、韓国語または日本語の書体、貼り付けて使う `<link>` タグと CSS のフォントスタック、ライセンスとともに返します。既定は引き続き `compose_design_tokens` が返すフォントです。

`webstylebook://copy/guide/{locale}` は、ボタン・空の状態・エラー・読み込み・確認ダイアログ・数字・文体の規則と、製品タイプごとの文章の声、hero・空の状態・エラーの例を返します。`webstylebook://copy/patterns/{locale}` は、ページの文言を確かめるパターンの一覧です。生成されたページで繰り返された型は `observation`、出典のないユーザー数や成果の割合は `fix-now` です。

## プロンプト

よく使うワークフロー向けの、すぐに使える MCP プロンプト:

`build-page` · `improve-ui` · `design-product` · `design-screen` · `complete-ui-states` · `redesign-with-style` · `audit-design-direction` · `review-in-fresh-context` · `audit-design-principles` · `audit-ux-principles`

`review-in-fresh-context` は `request`、`target` と、省略できる `styleId`、`locale` を受け取ります。ページを作っていないレビュー担当が、作った人のメモを読まずに、依頼とページだけを見て新しいセッションで確かめます。ツールを使う前に 390px と 1440px で第一印象を書き、マウスとキーボードでタスクを試します。その後 `audit_rendered_checks`、`audit_rendered_ux`、`audit_rendered_craft`、`audit_page_structure`(`interaction-states` 付き)、`audit_copy`、スタイルがあれば `build_style_specimen` で測り、既定のグループと測ったグループをすべて含む計画で検証します。読み取りだけで、直し方は適用せずに報告します。

`build-page` は `product`、`pageRole`、`locale` を受け取り、新しいページひとつを `start_ui_design` から、画面の確認と 1 回の `audit_copy` まで進めます。

`improve-ui` は、既存のインターフェースの実装と比較のワークフローを開始します。実行を妨げる不足情報だけを尋ね、定型的な再承認は求めません。`audit-design-direction` は、明示的なレビュー用のプロンプトです。対象範囲を省略すると、既定では読み取り専用の見た目とコンテンツの検査になります。`auditScope` と `changeScope` のパラメーターで、より狭いレビュー、提案、実装を指定できます。`implement-and-verify` は、改善ワークフローを最後まで進めます。

コンテンツの検査は、専門用語のチェックにとどまりません。重要な主張、結論、推奨事項が、その根拠と示された確信度に合っているかを確認します。目立つ文章が、具体的で文脈に即した情報を伝えているかも見ます。視覚的な強調が、情報の価値、タスクとの関係、根拠の強さに見合っているかも確認します。カード、統計、サイトマップのリンクは、種類として一律に禁止されるのではなく、実際のユーザーのタスクにどれだけ役立つかで判断されます。

## リデザインでも機能していた部分を残す

リデザインでは、リンク、フォームの項目、ハンドラー、スクリプトが参照するセレクター、必須要素が、気づかないうちに失われがちです。ページをリデザインする前に、そのレンダリング後の HTML（例: `document.documentElement.outerHTML`）と CSS を保存してください。リデザインが完成したら、両方のバージョンを `compare_page_revisions` に渡します:

```json
{
  "before": { "html": "<!doctype html>…", "css": ["…"] },
  "after": { "html": "<!doctype html>…", "css": ["…"] },
  "scriptSelectors": ["#cart-form", ".js-variant"],
  "productType": "commerce",
  "acknowledged": [
    { "kind": "link", "key": "/pricing", "change": "dropped", "reason": "料金案内を営業問い合わせページに移しました" }
  ]
}
```

| インベントリ | 比較の対象 | 失われたときの扱い |
|---|---|---|
| links | `a[href]`。スキームとホストは小文字にし、末尾のスラッシュは取り除き、クエリパラメーターは並べ替えます | FIX_NOW、major |
| fields | `input`、`select`、`textarea` を、所属するフォーム内で `name`（なければ `id`）で照合し、各項目がラベルを保っているかを見ます | FIX_NOW、major |
| options | 両方のページにある項目について、ラジオボタンとチェックボックスの値、`select` の選択肢を値で照合します。新しい選択肢のラベルは `reworded`（言い換え）とします | RISK |
| form buttons | 各フォームの `button`、送信・画像・リセットのボタン、`input` のボタンを、役割と名前で照合します | フォームに送信ボタンが残らない場合は FIX_NOW、major。それ以外は RISK |
| handlers | フォームの action と method、`formaction`、インラインの `on*` 属性 | FIX_NOW、major |
| test hooks | `data-testid`、`data-test`、`data-cy` | FIX_NOW、minor |
| script hooks | 元のページで一致していた各 `scriptSelectors` の項目 | FIX_NOW、major |
| headings, figures, landmarks | h1〜h3 のテキスト、画像の alt と図のキャプション、`main`/`nav`/`footer` | RISK |
| words | 表示される単語。韓国語、中国語、日本語は文字単位で数えます | 元のページが 80 語を超え、リデザイン後に残る単語が 60% 未満の場合は RISK |
| must-haves | `productType` を指定した場合に `audit_page_structure` が見つける必須要素 | 変更前にあった必須要素が変更後に欠けているか、ファーストビューから外れている場合は FIX_NOW |

配置や遷移先は変わらず、文言だけが変わった見出しやリンクは、`reworded`（RISK）として報告されます。フォームは、method と action で照合し、次に共有しているフィールドとボタンで照合し、最後に位置で照合します。ページに複数のフォームがあってフィールドやボタンが存在する場合は、キーにフォームを示します。例: `form POST /login > name=email`。選択肢とフォームのボタンは `redesign-kept-fields` の下に報告され、`kind` が `option` または `control` の `acknowledged` で承認できます。`acknowledged` の項目には、対応する `kind`、`key`、`change` と、12 文字以上の理由が必要です。12 文字未満の理由では損失は免除されず、RISK の検出項目が追加されます。リンク、見出し、図版、ランドマーク、単語、必須要素は、表示される要素だけを数えます。フィールド、選択肢、フォームのボタン、ハンドラー、両方の種類のフックは、非表示の要素も数えます。非表示の CSRF フィールド、閉じたダイアログ、`display: none` の背後にあるカートのドロワーも、ページの動作の一部だからです。

結果には `verdict`（`PASS`、`FIX_NOW`、`RISK` のいずれか）、残った・失われた・言い換えられた・承認された項目を含む `inventory`、`wordCount`、`findings`、そして `redesign-kept-<inventory>` 検査の `evidence` と `results` が含まれます。記録するには、`revisionPreservation: true`（および同じ `productType`）を指定して `get_design_audit_plan` を呼び出します。この計画にはこれらの検査だけが含まれるため、`validate_design_audit_result` は証拠と結果をそのまま受け付けます。`revisionPreservation` を指定しない計画は、従来の検査とハッシュを保ちます。

### 原則ごとの検査と証拠の方法

`designPrincipleIds` または `uxPrincipleIds` で原則を選ぶと、原則の verify 文ごとに `principle-<design|ux>-<id>-verify-<n>` の検査が 1 つずつ加わります。これは一般の `principles` 検査 4 つとは別です。`principles` の各原則は `checkIds` を示し、`coverage.principleChecks` はその数を数えます。一般の検査に答えても、これらの検査に答えたことにはなりません。`src/audit/principle-verify.ts` の検討済みの表が、文ごとに答えられる方法を割り当てています。判定を主張するには、検査が受け入れる `method`（`evidenceMethods`）の、結論の出ている証拠が必要です。そうでなければ validator は `EVIDENCE_METHOD_NOT_ACCEPTED` を報告し、判定は `NOT_VERIFIED` になります。

| 証拠の `method` | 裏付けるもの | 確定できないもの |
|---|---|---|
| `static` | ラベル・属性・構造・トークンが存在すること | クリックできること、理解されること |
| `browser` | 押せる範囲、フォーカスの順序、復旧、状態の保持、ビューポートやモードでの描画 | 人が選ぶまでにかかる時間 |
| `agent-review` | 階層・グループ・密度に関する、根拠のある懸念や改善仮説 | ユーザーの成功や満足度 |
| `participant`、`analytics` | 明示した条件で測った時間・エラー・完了・想起 | 他のユーザー・タスク・製品でも同じ結果になること |

たとえばヒックの法則の 1 文目（最初の意味のある選択までの時間）は、`participant` か `analytics` の証拠だけを受け付けます。エージェントが自分のクリック時間を測っても `NOT_VERIFIED` のままです。2 文目（優先度に応じた見た目が頻度と影響に合っているか）は `agent-review` を受け付けます。これらの検査は `when-present` です。ページにない機能についての文は、`inapplicable` の証拠とともに `NOT_APPLICABLE` と答えます。

## 監査結果の契約

`get_design_audit_plan` は、カタログのバージョンとハッシュを含む `identity`、決定的な `planHash` を返します。実際の実装を確認したら、同じプラン照会に以下を加えて提出します:

- 確認したルート、画面、状態、ビューポート、テーマ、ロケール、役割ごとに 1 つのターゲット。検査の基準でビューポートが指定されている場合、その検査はそのビューポート内のターゲットでのみ数えられます（`mobile-renders-cleanly` は 390px 以下、`desktop-composition-holds` は 1280px 以上。それ以外のターゲットでは `NOT_APPLICABLE` と答えます）。`no-horizontal-scroll` は、狭い（390px 以下）、中くらい（391〜1439px）、広い（1440px 以上）の 3 種類のターゲットがそろっている場合にだけ、その範囲を対象にします;
- 永続的な成果物の参照、コンテンツハッシュ、または正確なルート・セレクター・ファイル・領域を持つ証拠。静的な証拠と `before` の証拠は、そのターゲットの `route` と一致する必要があります。`input`、`after`、`recovery` の証拠は、操作の結果たどり着いたルートを記録できます（例: `/checkout` → `/confirmation`）;
- 操作に関する証拠には before／input／after／recovery のフェーズを付けます。キーボードのフォーカス、reduced motion（動きの抑制）、フォームのエラー、ナビゲーションなど、操作の結果を検査する項目では、`passed` または `failed` の結果を持つ `after` の観察が必要です;
- 計画された項目とターゲットの組ごとに 1 つの結果。任意で、前の項目を置き換える証拠（修正後の再実行や、誤検知の訂正）には `supersedes` を付けられます。意図的に外した、計画された対象画面、必要な状態、ビューポート範囲には、それぞれ理由を付けた `scopeExclusions` を付けられます。

`validate_design_audit_result` は、プランを再生成したうえで、次のものを拒否します。古いプランのハッシュ、欠けた結果のスロットや重複したスロット、壊れた証拠の参照、別のターゲットの証拠、別のルートの証拠、不正な領域、根拠のない `NOT_APPLICABLE`（合格、不合格、判定不能の証拠を引用するものを含む）。さらに、必要な証拠や操作後の結果がない `PASS`、指定されたビューポートの外の `PASS`、不合格の証拠と矛盾する `PASS` も拒否します。欠けている結果のスロットは、隠さず `NOT_VERIFIED` として補われます。`coverage.reportingState` は、提出したターゲットのすべてのスロットに結果があるかを示します。`coverage.scope` は、プランの対象画面、必要な状態（`stateCoverage`）、ビューポート範囲を、検証済みの結果があるターゲットと比べ、不足しているものを警告として挙げます。`coverage.state` は、両方が満たされたときにだけ `full` になります。`global` のみを指定したプランは、基準として `submitted-targets-only` を報告します。これらのビューポート、フェーズ、範囲の規則は検証ツールの中にあり、`planHash` には含まれません。`supersedes` と `scopeExclusions` は任意です。結果のハッシュには、`scopeExclusions` を指定した場合にだけそれが含まれます。

`includeGroups` に `structure` を含めると、よくあるページパターンごとに検査が 1 つずつ追加されます。パターンがある場合は、タスクを妨げるかどうかを判断した `manual` の証拠が必要です。`productType` を指定すると、必須要素ごとに検査が 1 つずつ追加されます。`audit_page_structure` は、検証ツールがそのまま受け入れる検査 ID について、証拠と結果を返します。オプションの `copy` グループは、プランの `locale` の文言パターンごとに検査を 1 つずつ追加し（`productType` を指定すると声の検査も追加されます）、`audit_copy` が回答します。オプションの `assets` グループはフォントと画像の検査を追加し（`assets-font-choice` は `styleId` があるときだけ）、`audit_page_structure` の `assets.evidence` と `assets.results` が回答します。オプションの `craft` グループは craft の検査 15 個を追加し、`audit_rendered_craft` が回答します。`craft-decoration-purpose` と `craft-reference-match` にはスクリーンショットと manual の証拠が必要です。オプションの `interaction-states` グループは `interaction-focus-style`、`interaction-hover-style`、`interaction-disabled-style` を追加し、`audit_page_structure` の `interactionStates.evidence` と `interactionStates.results` が回答します。`interaction-hover-feedback` は `audit_rendered_checks` が回答します。オプションの `themes` グループは `theme-dark-text-contrast`、`theme-dark-color-scheme`、`theme-forced-colors-focus` を追加し、`audit_rendered_checks` がダークの描画と強制カラーの描画で回答します。判定は、対象の `theme` が検査の指すテーマ(`dark` か `high-contrast`)のときだけ数えます。検証済みの対象がないテーマがあると、`scopeExclusions` に理由を書くまで `THEME_NOT_VERIFIED` の警告が出ます。`includeGroups` の一覧は既定のグループを置き換えるため、全体のレビューにオプションのグループを加えるときは既定のグループも書いてください。`audit_rendered_checks` は既定のグループの `no-horizontal-scroll`、`body-text-meets-contrast`、`keyboard-focus-is-visible` にも回答します。`revisionPreservation: true` を指定すると、プランには `compare_page_revisions` が回答する `redesign-kept-*` の検査だけが含まれます。結果には、再チェックを比較できるように、コンテンツアドレス方式のプランのハッシュ、証拠バンドルのハッシュ、正規化された結果のハッシュが含まれます。このツールは証拠の参照先を開かず、契約が有効かどうかをデザインの品質スコアに変換することもありません。

このリポジトリには、契約の品質を再現できるベンチマークが含まれています:

```bash
npm run eval:audit-contract
```

ラベル付きの通常ケースと敵対的ケースを 24 件使って評価しました（そのうち 14 件は人手でラベル付けし、#22 と #23 のために追加した 10 件は、それぞれの issue からラベルを取っています）。従来の素通し方式の判定は、24 件中 9 件（37.5%）の正解で、誤って `PASS` とした結果が 13 件ありました。検証ツールは 24 件中 24 件で正解し、誤って `PASS` とした結果は 0 件でした。契約として有効なケースと無効なケースは、すべて正しく分類されました。このコーパスには、欠けている、説明文だけの証拠、不明、ターゲットをまたぐ、判定不能、フェーズのない、blocker/major/minor の不合格、`NOT_VERIFIED` を正しく返すケース、有効と無効の `NOT_APPLICABLE` のケースを含みます。さらに、不合格の証拠を引用する `NOT_APPLICABLE`、操作前の証拠だけの操作、別のルートからの証拠、誤ったビューポートで判定された検査も含みます。それぞれに、正しく扱うべき対照ケース（該当しない証拠、ルートの遷移、置き換えられた不合格、範囲内のビューポート）を付けています。このベンチマークが評価するのは、スロットごとの判定と契約の妥当性であり、計画された対象範囲の網羅性は評価しません。これは結果の契約の正しさを示すもので、主観的な見た目の判断そのものが 100% 正確であるとは主張しません。

## CLI

MCP クライアントが、サーバーを自動的に起動します。引数なし（または `--stdio`）で実行すると、stdio 上でサーバーが動き、クライアントの接続を待ちます。以下のオプションは、表示して終了します:

```bash
npx -y web-stylebook-mcp --help
npx -y web-stylebook-mcp --version
npx -y web-stylebook-mcp --catalog-info       # カタログのバージョン・ハッシュ・件数
npx -y web-stylebook-mcp --validate-catalog   # 失敗すると 0 以外の終了コード
```

同じツールは、MCP クライアントがなくても実行できます。各コマンドはサーバーをプロセス内で起動するため、引数は同じスキーマでチェックされ、結果は MCP の呼び出しとまったく同じになります:

```bash
npx -y web-stylebook-mcp tools                            # ツール名と1行の概要
npx -y web-stylebook-mcp schema compose_design_tokens     # 入力の JSON Schema
npx -y web-stylebook-mcp call compose_design_tokens --input args.json
echo '{"primaryStyleId":"quiet-utility","format":"json"}' | npx -y web-stylebook-mcp call compose_design_tokens -
npx -y web-stylebook-mcp read webstylebook://workflows/improve-ui
```

`call` は構造化された結果を JSON で表示します。`--text` を付けると、短いテキストの要約を表示します。引数は、JSON 文字列、標準入力の `-`、または `--input <file>` で渡せます。一部のシェル、特に Windows PowerShell では、インラインの JSON が壊れることがあるため、ファイルを使うことを推奨します。終了コード 0 は成功です。終了コード 1 は、ツールがエラーを返したことを示します。その場合も `error` オブジェクトは標準出力に表示されます。終了コード 2 は使い方の誤りを示し、ヘルプは標準エラー出力に表示されます。

## プライバシーとセキュリティ

| 項目 | |
|----------|---|
| APIキー | なし |
| モデルの呼び出し | なし |
| ネットワークアクセス | なし。完全にオフラインで動作します |
| プロジェクトのファイルシステムへのアクセス | なし。サーバーは同梱されたカタログのスナップショットだけを読みます |
| 動作 | 決定的で、読み取り専用 |

サーバーは、パッケージに同梱されたカタログのスナップショットを読みます。何も外部に送信されません。同じ入力からは、常に同じ契約が返ります。脆弱性を報告する場合は、[SECURITY.md](../SECURITY.md) の手順に従ってください。

## 互換性

- **Node:** ≥ 20
- **トランスポート:** stdio（Model Context Protocol）
- **クライアント:** Codex CLI / IDE 拡張機能、Claude Code、Claude Desktop、Cursor、Windsurf、その他の MCP 対応クライアント

ツールの入力は、新しい任意の値が追加された以外は変わりません。スタイルの案内は `look` にあります。0.26 までは `structure` で、ページのレイアウトも含んでいました。`includeGroups` を指定しないプランは、従来の検査とハッシュを保ちます。`structure` グループはオプションだからです。`contract` を指定しない呼び出しも、同じ書体、余白、枠線、角丸、影、モーションの値を使い、色はスタイルの最初の雰囲気から取ります。作成時の仕様をすべて使うには、`contract` を渡してください。共有契約は追加的なもので、新しいツールは必要ありません。

## 開発

```bash
npm ci
npm test       # ビルドしてからテストを実行
npm run dev    # ソースから stdio サーバーを直接起動
```

変更内容は [CHANGELOG.md](../CHANGELOG.md) に記載しています。[リリースガイド](../RELEASING.md) では、このリポジトリからの公開と、同梱カタログの更新について説明しています。

## ライセンス

[MIT](../LICENSE) — コードと**同梱のカタログのスナップショットの両方**に適用されます（商用利用も無償で可能です）。

> [webstylebook.com](https://webstylebook.com) の Web サイトは CC BY-NC でライセンスされています。同じ権利者が、このパッケージに同梱したカタログのスナップショットに MIT ライセンスを付与しています。
>
> UX 原則の項目は、独自に執筆した適用・検証のガイドです。[Laws of UX](https://lawsofux.com)
> (CC BY-NC-ND 4.0) と補助的な参考資料を出典として示し、リンクしています。Laws of UX の文章、
> イラスト、ページレイアウトは同梱していません。
>
> インターフェースデザイン原則の項目は、現代のインターフェース向けに独自に執筆した、タスク中心の
> レビュー体系です。意味構造、レスポンシブなリフロー、ローカライズ、トークンとテーマ、複数の入力方式、
> 完全な状態モデル、復旧、モーションに関するユーザー設定を扱います。

# AOI 仕様 — 整合監査

**種別**: 保守用作業文書（仕様本体ではない）
**対象**: `AOI-spec-<version>.md` および `.ja.md`
**最終更新**: 2026-07-26

本書は英語版を持たない。仕様本体（正文=英語 + 日本語版）と違い、本書は保守者向けの手順書であり、二言語化すれば本書自身が扱う欠陥——同じ内容が複数箇所にあり片方だけ改訂される——を再生産するからである。

---

## 1. 何を捕まえるための監査か

仕様改訂で繰り返し現れた欠陥は、ほぼ単一の型に収束した。

> **同じ量が複数の節に現れ、改訂が一箇所にしか適用されない。**

実例（すべて実際に発生）:

| 量 | 定義を持っていた箇所 | 結果 |
|---|---|---|
| I_coverage の分母 | §0.3 用語表 / §5.2-I の式 / §5.2-I 末尾 | 3通りの分母。§5.3 の恒等式が成立しない |
| B 変換関数 | §6.3 本文 / §6.4 レジストリ / §12 段5 | §6.4 が §6.3 を名指しで否定 |
| L の読み出し | §5.1 概観表 / §5.2-L | 軸内集約が未定義のまま両方が別表現 |
| 軸の重み | 7箇所が数値を再述 | 重み改訂で一斉に陳腐化する構造 |

仕様 §0.4「規範的定義箇所」はこの型を構造的に潰すために導入された。本監査は **§0.4 の宣言が実際に統制として機能しているかを機械的に検査する**手続きである。

**§0.4 だけでは足りないことの実証**: 0.4 版の監査で見つかった blocking 11件のうち **5件は §0.4 の表に列挙されていない量**（P、I_coverage の分母、AOI-core、error observation rate、D_conv）で発生していた。表に載っていない量には統制がかからない。したがって **§0.4 の表の網羅性そのものが監査項目**である。

---

## 2. いつ走らせるか

- **必須**: 版を公表する前（§9-4 が凍結を規定する以上、公表後の修正は新版になる）
- **必須**: §0.4 の定義箇所表に載る節を改訂したあと
- **推奨**: 軸・ゲート・レジストリ・重みのいずれかに触れたあと

改訂の直後に走らせること。監査は「改訂が生んだ不整合」を捕まえる道具であり、複数の改訂が積み重なると原因の切り分けが効かなくなる。

---

## 3. 4つの観点

各観点を独立エージェントに並列で担当させる。独立性が要点である——同一エージェントに全観点を渡すと、自分が直前に確認した箇所を再検査しなくなる。

### 3.1 definition-sites（定義箇所）

対象は **量と、量を作る操作**である（回E の教訓 §6）。値だけを見ると、再正規化・結合・受入・写像族・集計といった操作が所有者不在のまま通過する。§0.4 の表の各項目、および表に**載っていない**項目について:

- その項目に言及する全節を列挙する
- **多すぎ**: 定義（式・閾値・算出規則・手続き）を述べている節が2つ以上ないか
- **少なすぎ**: 「§6.4 に登録する」「§7.1 による」と参照されているのに、**参照先に定義が存在しない**ものはないか。参照が実在節に解決することは定義の存在を意味しない——引用先を開いて定義の実在を確認する
- 参照が定義を再記述していないか（将来ドリフトする種になる）
- §X.Y / §NN-N の相互参照がすべて実在節に解決するか、かつ**内容的に正しい節か**（実在するが無関係な節を指す誤りが実際に発生した）

**検査は双方向に行う。** 片方向（多すぎの検査）だけでは、参照先が実在節を指す限り「参照だけあって定義がない」状態が通過する。回D の F-04 と回E の I-05 は同型・別パラメータの同じ欠陥であり、後者は回D の後に混入したのではなく**初めから見落とされていた**。

**値と規則の所有権分離**も検査する: §6.4 はパラメータの*値*を所有し、それを消費する*規則*は別節が所有する。レジストリの判定規則列が本文の式を再述していないか。

**消費側の逆引き**も併せて行う: §6.4 の各行・新規に定義した各量について、それを消費する節を洗い出し、値や規則を再述せず**パラメータ名で参照している**ことを確認する。定義箇所表は「どこで定義されるか」を与えるが「どこが消費するか」を与えないため、この走査は表からは導けない。

### 3.2 arithmetic（算術）

文書が主張する計算・恒等式をすべて再導出する。

- 恒等式（例: `I_coverage + silent_share = 1`）が成立するか、成立条件は明示されているか
- 重みの合計、群小計、実効重み表の数値
- コスト見積り（課題数 × 条件 × 言い換え × シード）
- 検出力の主張（s_trap と n_min の関係など）
- 正規化の**値域と向き**——0〜100 の主張が全ケースで保たれるか、小さいほど良い量の反転が規定されているか、写像の節点が値域外の入力に対しても値域内へ落ちるか
- **各公表尺度の到達可能域**（後述 §6 の教訓により追加）
- **軸内ビュー・セル単位の到達可能域**（同、回E の教訓により追加）——各軸をビューとセルへ分解し、**構成上すべての FW で一定になるビュー／セル**がないか。一定のビューは名目重みを占めながら弁別幅を持たず、したがって測定ではない。順位を歪めない（全 FW 一律の下駄）ため公表尺度の検査では素通りする

### 3.3 bilingual-parity（日英整合）

正文（英語）と日本語版を節ごとに突き合わせる。規範的言明・式・閾値・表の行・レジストリ項目が両方に同じ意味で存在するか。文体差は対象外。

### 3.4 adversarial（敵対的）

直近の改訂内容を明示的に渡したうえで、**その改訂が生んだ帰結で文書が手当てしていないもの**を探させる。

- 改訂前の挙動を前提にした記述が残っていないか
- 改訂が作った / 反転させたインセンティブ
- 新規則が未定義・倒錯した結果を出す境界事例
- 改訂前には不可能だった新しいゲーミング経路

この観点が最も高収量である（0.4 版で blocking 5件）。改訂内容を渡さないと機能しないので、プロンプトに毎回書き下すこと。

---

## 4. 実行方法

Workflow ツールで4エージェントを並列実行する。スクリプトは以下を出発点とし、`REVISIONS` を毎回書き換える。

```js
export const meta = {
  name: 'consistency-audit',
  description: 'AOI 仕様の整合監査（定義箇所・算術・日英・敵対的）',
  phases: [{ title: 'Audit' }],
}

const EN = '<path>/AOI-spec-<ver>.md'
const JA = '<path>/AOI-spec-<ver>.ja.md'

// ← 毎回書き換える。直近改訂で何を変えたかを列挙する
const REVISIONS = `(i) ...; (ii) ...; (iii) ...`

const FINDINGS = {
  type: 'object',
  properties: {
    findings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          quantity: { type: 'string' },
          location: { type: 'string' },
          problem:  { type: 'string' },
          fix:      { type: 'string' },
          severity: { type: 'string', enum: ['blocking', 'important', 'minor'] },
        },
        required: ['quantity', 'location', 'problem', 'fix', 'severity'],
      },
    },
  },
  required: ['findings'],
}

phase('Audit')

const results = await parallel([
  () => agent(`Read ${EN}. §0.4 declares every quantity has exactly ONE normative
definition site. Audit that claim mechanically and BIDIRECTIONALLY, for each item in
the §0.4 table AND for items absent from it.
Direction 1 (too many): multiple definition sites; references that restate definitions;
registry rows (§6.4) that restate a rule owned elsewhere; weights restated outside §7.1.
Direction 2 (too few): anything REFERENCED as defined somewhere ("registered in §6.4",
"per §7.1") for which NO definition exists at the cited site. A reference resolving to a
real section is not evidence the definition is there — open the section and confirm.
Cover OPERATIONS as well as values: <各版で列挙する。例: 降格再正規化・トレースと成果物
の結合・カタログ受入・反転写像族とその節点・F のクラス統合・セル条件集計>.
Do consumer-side reverse lookup: for each §6.4 row and each new quantity, find the
sections that consume it and verify they name it by parameter name rather than restating
its value or rule.
Verify every §X.Y / §NN-N cross-reference resolves to an existing AND contentually
correct section. Answer in Japanese.`,
    { label: 'audit:definition-sites', phase: 'Audit', schema: FINDINGS }),

  () => agent(`Read ${EN}. Re-derive every arithmetic claim and identity; do not trust any
number the document asserts. Include: weight sums and subtotals; effective-weight table;
composites in every branch of their conditional forms; cost estimates; power claims;
normalization range AND direction for every view, including whether mapping nodes keep
out-of-range inputs in range; for every published scale (each axis, AOI-total, AOI-core,
each rank band) the ATTAINABLE range given all structural couplings between axes, not
just the nominal range; and — pushing the same check DOWN TO THE WITHIN-AXIS LEVEL —
whether any view or cell of any axis is CONSTANT BY CONSTRUCTION across frameworks
(a constant carries nominal weight but zero discriminating width, so it is not a
measurement). Report any claim that does not follow. Answer in Japanese.`,
    { label: 'audit:arithmetic', phase: 'Audit', schema: FINDINGS }),

  () => agent(`Compare ${EN} (normative) and ${JA} section by section. Report
substantive divergences only: missing content, differing numbers, meaning drift,
mismatched section numbering. Answer in Japanese.`,
    { label: 'audit:bilingual-parity', phase: 'Audit', schema: FINDINGS }),

  () => agent(`Read ${EN}. It was just revised: ${REVISIONS}. As an adversarial
reviewer, hunt for consequences these changes created that the document has NOT
accounted for: statements still assuming pre-revision behavior; incentives created or
inverted; edge cases producing undefined or perverse results; new gaming routes.
Answer in Japanese.`,
    { label: 'audit:adversarial', phase: 'Audit', schema: FINDINGS }),
])

const dims = ['definition-sites', 'arithmetic', 'bilingual-parity', 'adversarial']
const all = results.map((r, i) => ({ r, dim: dims[i] })).filter(x => x.r)
  .flatMap(x => (x.r.findings || []).map(f => ({ ...f, dimension: x.dim })))
log(`監査完了: ${all.length} 件（blocking ${all.filter(f => f.severity === 'blocking').length}）`)
return { findings: all }
```

出力は JSON。件数が多いので、観点別・重大度別に集計してから読むこと。

---

## 5. 重大度と処置

| 重大度 | 定義 | 処置 |
|---|---|---|
| **blocking** | 文書が自分の主張と矛盾する / 記述どおりに計算不能 / 公表値が到達不能 | 公表前に必ず修正 |
| **important** | ドリフトの種、未定義の量、統計的に不健全な基準 | 公表前に修正するのが既定。見送る場合は理由を記録 |
| **minor** | 表記揺れ、冗長な再述、参照の不足 | 次版までに解消 |

**指摘は無批判に受け入れないこと。** 実際に、処方が誤っていた指摘・前提の見落としがあった指摘・原理は正しいが処方に自己欠陥がある指摘がいずれも発生している。判定は「正しければ修正、誤りなら理由を明記」で行い、処方を変更した場合はその理由を仕様本文か本書に残す。

---

## 6. 監査ログ

| 回 | 対象 | 観点 | 指摘数 | 最重度 | 主な発見 |
|---|---|---|---|---|---|
| A | 0.3 草案（正典化直後） | 出自残存・網羅性・自己完結・内的整合 | 28 | must-fix 3 | 「14セル」と行列の●配置の不一致、`v1` の二義使用 |
| B | 0.3 EN/JA | 忠実性・自己完結・英文品質 | 53 | must-fix 2 | pull の定義と C-obs の open web が矛盾、§11 の時制が未実施の検証を実施済みに見せていた。**忠実性の指摘は 0 件** |
| C | 0.4 | 定義箇所・算術・日英・敵対的 | 64 | blocking 11 | 採点式のスケールが100倍ずれ、AOI-total が記述どおり計算不能、I_coverage の分母3通り、w_rt の逆インセンティブ、ランタイム診断がスキーマ上に不在 |
| D | 0.6 | （外部監査。記録は `AOI-spec-0.6-consistency-audit.ja.md`） | 30 | 阻害3 | `I_coverage + silent_share = 1` が分母の非対称により不成立 → AOI-total が 118.1 に到達しうる、段階的被覆の残骸、記号 A の衝突 |
| E | 0.6（回D 収束後） | **実装可能性**（整合性ではない。記録は `AOI-spec-0.6-implementability-review.ja.md`） | 12 | 段1阻害4 | トレースと成果物の結合が不在（B・D・F・T・R4/R5 が読む量が公開トレースから導出不能）、反転写像3件が未登録で V・K の25点が算出不能、降格再正規化に定義箇所なし、二値被覆の単調性が §5.2-R の Level 等重みにより破れる |
| F | 0.6（回E 修正後） | 4観点（§3.1 双方向化・§3.2 軸内粒度を適用した初回。記録は `AOI-spec-0.6-consistency-audit.ja.md` §12） | 96 | blocking 18 | 単調性が依然破れる（R の平均母集団はトラップ行を支える4規範以下、silent_share の分母は全沈黙規範。`\|silent\| > 4` で診断追加が合成 −11.3点）、接触ファイル節点 0/10 が I-12 の修正後に到達不能で「100 到達可能」が偽、提出境界がエージェント方針依存で pass@1 が実質 eventual-green、§10-3 が tree_hash も全 submission 公開も規定していない |

観点別内訳（blocking/important/minor）:

| 回 | definition-sites | arithmetic | bilingual-parity | adversarial |
|---|---|---|---|---|
| C | 5/14/7 | 1/8/7 | 0/0/4 | 5/8/5 |
| F | 7/18/15 | 3/13/8 | 0/1/8 | 8/10/5 |

**記録の置き場所**: 手続きは本書が定め、各回の実施記録は `AOI-spec-<version>-consistency-audit.ja.md` に置く。上表は索引であり、指摘の全文は各回の記録側にある。本書に指摘本文を写せば、本書自身が扱う欠陥の再生産になる。

### 監査が取りこぼしたもの

**回C は「§8.1 の最上位ランク帯が構成上空である」ことを検出できなかった。** 対象文書には既に §13-5 として「I と R_effective の予算には到達不能な部分がある」という開示が入っていたにもかかわらず、である。arithmetic 観点は §7.1 の重みの合計が100であることは検証したが、**軸間の構造的結合を考慮した到達可能上限**（実際には88）は検証しなかった。この欠陥は後続の人手レビューで発見された。

対処として §3.2 の検査項目に「各公表尺度の到達可能域」を追加済み（§4 のスクリプトにも反映）。教訓は一般化できる:

> **公表される尺度は、名目上の値域ではなく到達可能な値域を検査せよ。** 軸が独立でない場合、名目と到達可能は乖離する。

もう一つの教訓: **正しい発見が波及しないことがある。** §13-5 の開示は正しかったが、それが §8.1 に何を意味するかは誰も辿らなかった。派生量（到達可能上限）に §0.4 の所有者がいなかったためである。派生量も定義箇所表に載せること。

### 修正が新たな不整合を生む（回D の教訓）

回D の阻害1件（I_coverage と silent_share の分母不一致）の修正で分母を共通コアへ統一したところ、**同じ構造がトラップ抽出域へそのまま移動した**。silent_share はコアのみになったが、§0.3 の残余規範面・§4.3 のトラップ抽出は二層のまま残り、「層 (b) の規範はトラップされるが乗数に寄与しない」という、修正前と鏡像の不整合が開いた。同時に、撤回した非対称に依拠する記述が3箇所（§5.2-I 末尾・§0.3・§7.5）に残った。

したがって**修正の検証は、修正した節だけでなく、修正した量に依存する全節に対して行う**。§0.4 の定義箇所表は「その量がどこで定義されるか」を与えるが、「その量をどこが消費するか」は与えない。定義箇所表に**消費側の逆引き**がないことが、この取りこぼしの構造的原因である。

同回では、上限パラメータ（F_max）をレジストリに登録しながら消費側の節（§6.2）がそれを名指ししないという §0.4 違反も新規に混入した。既存の同型欠陥（§6.3 の B_max）を複製した形である。**§6.4 に行を足したら、その値を消費する節がパラメータ名で参照しているかを必ず確認すること。**

### 定義が「1つ以上あるか」も検査項目（回E の教訓）

回E は整合監査が収束した文書に対して**実装可能性**（文書どおりに算出できるか）を問い、12件を検出した。うち6件は §0.4 の定義箇所表に owner のない量であり、その内訳が本監査の設計上の盲点を示している。

> **§0.4 は「値」に owner を与えたが、「演算・手続き」には与えていなかった。**

owner を欠いていたのは、降格時の再正規化・トレースと成果物の結合・カタログ受入・反転写像・F のクラス統合・セル条件集計 — いずれも量そのものではなく**量を作る操作**である。回Cの取りこぼしから引き出した「派生量も定義箇所表に載せること」は導出*値*には適用されたが、操作には適用されていなかった。表に載せる対象を「量」から「量と、量を作る操作」へ広げること。

もう1つの盲点は検査の向きである。§3.1 は「定義を述べている節が2つ以上ないか」を問うが、**「定義を述べている節が1つ以上あるか」を問わない**。参照先が実在節を指している限り、参照だけがあって定義が存在しない状態は通過する。回E の I-05（§7.1 が「反転写像は §6.4 に登録する」と述べるが §6.4 に該当行がない）は、回D の F-04（同型・別パラメータ）と同じ欠陥であり、回D の後に混入したのではなく**初めから見落とされていた**。§3.1 の検査を双方向にすること。

3つ目は到達可能域の粒度である。回Cは AOI-total の到達可能上限（88）を取りこぼし、教訓が §3.2 に追加された。回E の I-12 は同じ欠陥が**1軸の内部**で起きていた例である — 読解系課題は構成上ファイルを編集しないため、K の接触側が読解系セルで常に満点となり、K の名目15点に全 FW 共通の定数3.75点が含まれていた。順位を歪めないため整合監査では検出されにくいが、K の実効弁別幅は15点ではなく11.25点であった。**検査の粒度を公表尺度から軸内ビューまで下げること。構成上一定になるビューは値域を持たず、したがって測定ではない。**

### 「収束」は観点に対して相対である（回F の教訓）

回D は37件を処理して「v0.6 の整合監査は収束した」と記録した。回E が実装可能性を問うと12件、その修正へ整合監査を掛け直した回F が96件（blocking 18）。**回F の blocking 18件のうち14件は回E で触れた箇所またはその帰結である。**

読み方を誤らないこと。件数の増加は文書の劣化ではなく、**検査の網が変わったことの反映**である。回F は §3.1 の双方向化と §3.2 の軸内粒度を初めて適用しており、定義箇所の blocking 7件のうち6件は新設した方向2（参照はあるが参照先に定義が無い）由来、算術の1件は新設した軸内到達可能域由来である。これらは回E で混入したのではなく、**それまでの検査が見る形を持っていなかった**。

したがって:

> **版公表の判断は「監査が0件になったこと」ではなく、「どの問いに対して0件なのか」を明示したうえで下す。** 新しい問いを立てるたびに欠陥が出るなら、収束の宣言は問いとセットでしか意味を持たない。

もう1点。回F の最重要指摘（A-01 / X-03）は、回E の I-11 が集計規則を正しく直したにもかかわらず、**その規則が支える証明文の前提が別の理由で成立していなかった**という形をしている。§11.3-2 の「量が乗る集合を変えたら参照箇所を機械的に列挙せよ」を、**その量に依存する主張・証明**にまで広げること。消費側の逆引きは式だけでなく証明文にも要る。

### 人手レビューとの分業

自動監査と人手レビューは異なる欠陥を捕まえている。

- 自動監査が強い: 網羅的な相互参照検査、日英突き合わせ、恒等式の再導出、改訂の副作用列挙
- 人手レビューが強い: 「この量は何を測っているのか」という構成妥当性、名目と実態の乖離、指標の立場表明の欠落

どちらも他方の代替にならない。

---

## 7. 未処理

- **回F の blocking 18件は全件処理済み**（記録は `AOI-spec-0.6-consistency-audit.ja.md` §13）。18件すべてを本文と照合し、17件を成立と判定して修正、X-07 の3項のうち1項を理由付きで退けた。**残る important 42件・minor 36件は未処理。**
  - **本対応に対する再々監査が段1（スキーマ凍結）の唯一の残作業である。** 回F は「blocking 18件のうち14件が回E の修正の帰結」を実証しており、今回の修正は前回より広い範囲（§2・§4・§5・§6・§7・§9・§10・§13）に触れている。`REVISIONS` には §13.1 の表をそのまま渡すこと。
  - 回F の未照合90件のうち、blocking 18件は照合済み。important・minor の78件は依然として未照合であり、§5 のとおり処方を当てる前に各件の検証が要る。
- **回D の30件は全件処理済み**（第1次修正11件、第2次修正で N-1〜N-4・F-06・F_max、第3次修正で F-09〜F-25・F-30）。第2次・第3次修正に対する整合性の観点での再監査は**回F が併せて実施した**。
- **回C の minor 23件は棚卸し不能として打ち切る。** 回F の実施時に確認したところ、指摘の全文はリポジトリにも git 履歴にも存在しない（0.4 / 0.5 は一度もコミットされておらず、`AOI-spec-0.4-consistency-audit.ja.md` に相当する記録ファイルも作られなかった）。§6 の上表に残る件数と要約が回C について現存する全てである。0.4 版由来の minor は 0.6 の監査で再検出される機会を3回（回D・E・F）経ているため、未検出のまま残っているものは 0.6 の文面には存在しないか、3回とも見落とされたかのいずれかである。
- **アーカイブ欠落**: 0.4 と 0.5 の中間版はアーカイブに失敗し失われた（`Move-Item` の成否を確認せず後続処理で削除）。ファイル移動は必ず実行後に一覧で確認すること。**より重要な帰結として、記録ファイルは対象版を改訂する前にコミットすること**——回C の指摘が失われたのは版のアーカイブ失敗ではなく、記録が最初からファイル化・コミットされていなかったためである（§6 の「記録の置き場所」はこの事故の後に定められた）。

---

## 8. 監査を仕様に取り込むかどうか

本監査は現時点で保守手続きであり、仕様の規範ではない。ただし仕様は §0.2-3 で「宣言は行動スコアを説明できた分だけ信用する」と述べ、その原理を I・D 判定器・P_L1 の3つの計器へ再帰適用している。**同じ原理を仕様文書自身へ適用したものが本監査である**——§0.4 の宣言は、監査が通った分だけ信用する。

版公表時に監査結果（件数・重大度・未処理項目）を併記するかは未決。併記すれば §2.4 の第三者再現性の思想と揃うが、仕様本体に保守手続きを持ち込むことになる。

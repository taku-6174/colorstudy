// 単元「PCCSのトーンとトーンでつくる配色」
// 文章・問題はすべてこのアプリ用に書き下ろしたもの（参考書・過去問の文章は使っていない）。
// review: '...' がついている箇所は、たくとさんに内容を確認してほしいところ。

import { chrom, label, TONE_IDS, TONES, type ToneId } from '../../color/pccs'
import { pick, shuffle } from '../../game/random'
import type { QuizItem, Unit } from '../types'

const row = (tone: ToneId, hues: number[]) => hues.map((h) => chrom(h, tone))

export const toneUnit: Unit = {
  id: 'tone',
  chapters: ['P01', 'P05'],
  grade: 3,
  title: 'トーンを手がかりにした配色',
  summary: 'PCCSのトーン（色の調子）と、トーンを使った配色のきまり。3級でよく出るところ。',
  access: 'free',
  lesson: [
    {
      title: '「明るさ」と「鮮やかさ」をまとめて見る',
      blocks: [
        {
          kind: 'p',
          text: '色には3つの性質がある。赤・黄・青といった色みの違いが**色相**、明るいか暗いかが**明度**、鮮やかかくすんでいるかが**彩度**。この3つを**色の三属性**と呼ぶ。',
        },
        {
          kind: 'p',
          text: '下の2列を見てほしい。上の列はどれも「うすくて軽い」、下の列はどれも「暗くて重い」感じがする。色相はばらばらなのに、受ける印象がそろっている。',
        },
        { kind: 'swatches', colors: row('p', [2, 6, 10, 14, 18, 22]), caption: 'うすい色の仲間' },
        { kind: 'swatches', colors: row('dk', [2, 6, 10, 14, 18, 22]), caption: '暗い色の仲間' },
        {
          kind: 'point',
          text: 'この「明度と彩度をひとまとめにした色の調子」が**トーン**。PCCS（日本色研配色体系）では、色を**色相**と**トーン**の2つで整理する。',
        },
      ],
    },
    {
      title: 'トーン図を読む',
      blocks: [
        {
          kind: 'p',
          text: 'PCCSでは有彩色を**12のトーン**に分ける。下の図は、縦が明度（上ほど明るい）、横が彩度（右ほど鮮やか）。色相を切りかえて、トーンごとの色を見てみよう。',
        },
        { kind: 'toneMap', caption: '色相をタップすると、その色相の12トーンに切りかわる' },
        { kind: 'lab', lab: 'tone', title: 'トーン図ラボでさわってみる', text: 'トーンを押すと、名前・グループ・イメージが出る' },
        {
          kind: 'p',
          text: 'いちばん右の**ビビッド（v）**が、その色相でいちばん鮮やかな色。左の列ほど灰みが強くなる。左側には無彩色の**白（W）・灰色（ltGy・mGy・dkGy）・黒（Bk）**が並ぶ。',
        },
        {
          kind: 'point',
          text: '色はトーン記号＋色相番号で書ける。たとえば「v2」はビビッドトーンの赤、「lt18」はライトトーンの青。',
          review: '記号の書き方（v2, lt18 の形）で教えてよいか。lt+ などの表記は今は扱っていない',
        },
      ],
    },
    {
      title: 'トーンの4つのグループ',
      blocks: [
        {
          kind: 'p',
          text: 'トーンは「いちばん鮮やかな色（純色）に何を混ぜたか」で4つのグループに分けて覚えると楽になる。',
        },
        {
          kind: 'table',
          head: ['グループ', '混ぜたもの', 'トーン'],
          rows: [
            ['純色', '何も混ぜない', 'v'],
            ['明清色', '白', 'b・lt・p'],
            ['暗清色', '黒', 'dp・dk・dkg'],
            ['中間色（濁色）', '灰色', 's・sf・d・ltg・g'],
          ],
          review: 'グループ分け（特に s と dkg の所属）が参考書と合っているか',
        },
        { kind: 'swatches', colors: row('lt', [4, 8, 12, 16, 20, 24]), caption: '明清色の例（lt）：澄んで明るい' },
        { kind: 'swatches', colors: row('dp', [4, 8, 12, 16, 20, 24]), caption: '暗清色の例（dp）：深く澄んだ暗さ' },
        { kind: 'swatches', colors: row('g', [4, 8, 12, 16, 20, 24]), caption: '中間色の例（g）：にごって渋い' },
        {
          kind: 'table',
          head: ['トーン', 'イメージの例'],
          rows: TONE_IDS.map((t) => [`${TONES[t].name}（${t}）`, TONES[t].image]),
          review: 'イメージ語はアプリ独自の言い回し。参考書の語と大きくずれていないか',
        },
      ],
    },
    {
      title: 'トーンでつくる配色',
      blocks: [
        {
          kind: 'p',
          text: '配色はトーンの関係でも分けられる。トーン図の上で「同じ場所」「となり」「遠く」のどれを組み合わせたかを考える。',
        },
        {
          kind: 'point',
          text: '**同一トーン配色**：同じトーンの色どうし。色相がばらばらでも、調子がそろうのでまとまって見える。',
        },
        { kind: 'swatches', colors: [chrom(2, 'b'), chrom(8, 'b'), chrom(12, 'b'), chrom(18, 'b')], caption: 'b どうし', showNotation: true },
        {
          kind: 'point',
          text: '**類似トーン配色**：トーン図でとなり合うトーンどうし。おだやかな変化がある。',
          review: 'どこまでを「となり（類似）」とするか。アプリ内では今のところゲームの判定に使っていない',
        },
        { kind: 'swatches', colors: [chrom(14, 'lt'), chrom(18, 'p'), chrom(22, 'lt')], caption: 'lt と p', showNotation: true },
        {
          kind: 'point',
          text: '**対照トーン配色**：トーン図で離れたトーンどうし（明るい⇔暗い、鮮やか⇔くすんだ）。メリハリが強く出る。',
        },
        { kind: 'swatches', colors: [chrom(6, 'p'), chrom(6, 'dk'), chrom(18, 'p'), chrom(18, 'dk')], caption: 'p と dk', showNotation: true },
      ],
    },
    {
      title: '名前のついた配色技法',
      blocks: [
        {
          kind: 'point',
          text: '**トーンオントーン配色**：色相は同じか近い色でそろえ、トーン（特に明るさ）の差を大きくとる。「同系色の濃い・うすい」。',
        },
        { kind: 'swatches', colors: [chrom(18, 'p'), chrom(18, 'lt'), chrom(18, 'dp'), chrom(18, 'dk')], caption: '青の濃淡', showNotation: true },
        {
          kind: 'point',
          text: '**トーンイントーン配色**：トーンは同じか近いものでそろえ、色相は自由に選ぶ。「調子そろえて色いろいろ」。',
        },
        { kind: 'swatches', colors: [chrom(2, 'sf'), chrom(8, 'sf'), chrom(14, 'sf'), chrom(20, 'sf')], caption: 'sf でそろえる', showNotation: true },
        {
          kind: 'point',
          text: '**トーナル配色**：トーンイントーンのうち、中間色のトーン（sf・d・ltg・g など）でまとめた、落ち着いた配色。',
          review: 'トーナル配色に含めるトーンの範囲',
        },
        { kind: 'swatches', colors: [chrom(4, 'd'), chrom(10, 'ltg'), chrom(16, 'g'), chrom(22, 'd')], caption: '中間色でまとめる', showNotation: true },
        {
          kind: 'point',
          text: '**カマイユ配色**：色相もトーンもほとんど同じで、遠目には1色に見えるくらい差が小さい配色。**フォカマイユ配色**は、カマイユより色相に少しだけ幅を持たせたもの。',
          review: 'カマイユとフォカマイユの違いの説明',
        },
        { kind: 'swatches', colors: [chrom(10, 'ltg'), chrom(11, 'ltg'), chrom(12, 'ltg')], caption: 'フォカマイユに近い例（となりの色相・同じトーン）', showNotation: true },
        {
          kind: 'point',
          text: '覚え方：**オン**（on）は同じ色の上に濃淡を「重ねる」、**イン**（in）は同じトーンの「中で」色相を変える。',
        },
      ],
    },
  ],
  quiz: [
    {
      q: 'PCCSで、明度と彩度をひとまとめにした「色の調子」を何という？',
      page: 0, lab: 'tone',
      choices: ['トーン', 'ヒュー', 'バリュー', 'クロマ'],
      answer: 0,
      explain: '明度と彩度をまとめたものがトーン。PCCSは色を「色相」と「トーン」で整理する。',
      notes: ['tone'],
    },
    {
      q: '純色に白だけを混ぜてできるトーン（明清色）の組み合わせは？',
      page: 2, lab: 'tone',
      choices: ['b・lt・p', 'dp・dk・dkg', 'sf・d・g', 'v・s・dp'],
      answer: 0,
      explain: '白を混ぜると明るく澄んだ色になる。b → lt → p の順に白が多くなる。',
      notes: ['group'],
    },
    {
      q: '次のうち、暗清色のトーンはどれ？',
      page: 2, lab: 'tone',
      choices: ['ダーク（dk）', 'ソフト（sf）', 'ライト（lt）', 'ライトグレイッシュ（ltg）'],
      answer: 0,
      explain: '暗清色は純色に黒を混ぜたトーン（dp・dk・dkg）。sf と ltg は灰色を混ぜた中間色、lt は明清色。',
      notes: ['group'],
      review: 'dkg を暗清色とする扱いでよいか',
    },
    {
      q: '同じ色相（または近い色相）で、トーンの差を大きくとった配色は？',
      page: 3,
      choices: ['トーンオントーン配色', 'トーンイントーン配色', 'カマイユ配色', 'トリコロール配色'],
      answer: 0,
      explain: '「同系色の濃い・うすい」がトーンオントーン。',
      notes: ['toneOnTone'],
    },
    {
      q: 'トーンをそろえて、色相は自由に選ぶ配色は？',
      page: 3,
      choices: ['トーンオントーン配色', 'トーンイントーン配色', 'セパレーション', 'グラデーション'],
      answer: 1,
      explain: '同じトーンの「中で（in）」色相を変えるのがトーンイントーン。',
      notes: ['toneInTone'],
    },
    {
      q: 'トーンイントーンのうち、sf・d・ltg・g などの中間色でまとめた落ち着いた配色は？',
      page: 4,
      choices: ['ビコロール配色', 'トーナル配色', 'トーンオントーン配色', '補色色相配色'],
      answer: 1,
      explain: '中間色のトーンでまとめた配色がトーナル配色。地味だが上品にまとまる。',
      notes: ['tonal'],
    },
    {
      q: '色相もトーンもほとんど同じで、1色に見えるほど差が小さい配色は？',
      page: 4,
      choices: ['カマイユ配色', 'トーンオントーン配色', 'コントラスト配色', 'アクセントカラー'],
      answer: 0,
      explain: 'ほぼ同じ色どうしで、かすかな差を楽しむのがカマイユ配色。',
      notes: ['camaieu'],
    },
    {
      q: 'ライト（lt）とダーク（dk）を組み合わせた配色は、トーンの関係でいうと？',
      page: 3, lab: 'tone',
      colors: [chrom(6, 'lt'), chrom(6, 'dk')],
      choices: ['同一トーン配色', '類似トーン配色', '対照トーン配色', '補色色相配色'],
      answer: 2,
      explain: 'lt はトーン図の上のほう、dk は下のほう。明るさが大きく違うので対照トーン配色。',
      notes: ['toneRelation'],
    },
  ],
  // 毎回変わる「色を見てトーンを答える」問題
  quizExtra: () => [makeToneIdQuestion(), makeToneIdQuestion()],
  games: [
    {
      id: 'tone-garland',
      title: '依頼① 商店街のガーランド',
      summary: '1枚だけ足りない旗の色を選ぶ',
      type: 'garland',
      client: 'shop',
      ask: '商店街の旗飾り、1枚だけ色が抜けちゃってね。ほかの旗と「同じ調子」になる色を選んでくれないかい？',
      hint: '色相（赤・青…）は気にしなくていい。明るさと鮮やかさの「感じ」が同じ旗をさがそう。',
      notes: ['tone', 'sameTone'],
    },
    {
      id: 'tone-odd',
      title: '依頼② 浮いているクッション',
      summary: '1つだけトーンが違うものを見つける',
      type: 'odd',
      client: 'cafe',
      ask: 'ソファのクッション、どれか1つが浮いてる気がするんです。どれだと思います？',
      hint: '色相ではなく「うすい・暗い・くすんだ」の感じで見比べよう。だんだん差が小さくなるよ。',
      notes: ['toneInTone', 'group'],
    },
    {
      id: 'tone-text',
      title: '依頼③ ショップカードの文字',
      summary: '背景に合う文字色を1つ選ぶ',
      type: 'text',
      client: 'school',
      ask: 'ショップカードを作りたいんです。背景の色と「同じ色の仲間」でまとめたいけど、文字はちゃんと読めるようにしたくて。',
      hint: '同じ色相のまま、明るさを大きく変えてみよう。それがトーンオントーン。',
      notes: ['toneOnTone'],
    },
    {
      id: 'tone-sign',
      title: '依頼④ 喫茶こもれびの看板',
      summary: '背景・文字・縁取りを全部決める',
      type: 'freeDesign',
      client: 'cafe',
      ask: '森の中みたいに、落ち着いたお店なんです。看板はごちゃごちゃさせずに。でも、文字はちゃんと読めるようにしたくて。',
      hint: '色をあれこれ増やすより、同じ色の「濃い・うすい」で勝負してみたら？ 鮮やかすぎる色はお店の雰囲気に合わないかも。',
      notes: ['toneOnTone', 'tonal'],
    },
  ],
  terms: {
    tone: { title: 'トーン', body: '明度と彩度をまとめた「色の調子」。PCCSでは有彩色を12のトーンに分ける。色相が違っても、同じトーンなら似たイメージになる。' },
    group: { title: '明清色・暗清色・中間色', body: '純色に白を混ぜたのが明清色（b・lt・p）、黒を混ぜたのが暗清色（dp・dk・dkg）、灰色を混ぜたのが中間色（s・sf・d・ltg・g）。', review: 'グループ分け' },
    sameTone: { title: '同一トーン配色', body: '同じトーンの色どうしの配色。色相が違っても調子がそろうので、まとまって見える。' },
    toneRelation: { title: '類似トーン・対照トーン', body: 'トーン図でとなり合うトーンどうしが類似トーン配色、離れたトーンどうしが対照トーン配色。' },
    toneOnTone: { title: 'トーンオントーン配色', body: '同じか近い色相で、トーン（主に明度）の差を大きくとった配色。まとまりとメリハリが両方出る。' },
    toneInTone: { title: 'トーンイントーン配色', body: 'トーンを同じか近いものでそろえ、色相は自由に選ぶ配色。' },
    tonal: { title: 'トーナル配色', body: 'トーンイントーン配色のうち、sf・d・ltg・g などの中間色でまとめた落ち着いた配色。', review: '含めるトーンの範囲' },
    camaieu: { title: 'カマイユ配色・フォカマイユ配色', body: '色相もトーンもほぼ同じで、1色に見えるほど差が小さい配色がカマイユ。色相に少し幅を持たせたものがフォカマイユ。' },
  },
}

function makeToneIdQuestion(): QuizItem {
  const answer = pick(TONE_IDS)
  const others = shuffle(TONE_IDS.filter((t) => t !== answer)).slice(0, 3)
  const choices = shuffle([answer, ...others])
  const c = chrom(pick([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24]), answer)
  return {
    q: 'この色のトーンはどれ？',
    colors: [c],
    choices: choices.map((t) => `${TONES[t].name}（${t}）`),
    answer: choices.indexOf(answer),
    explain: `この色は ${label(c)}。${TONES[answer].group}のトーンで、イメージは「${TONES[answer].image}」。`,
    notes: ['tone'],
    review: '色見本は画面用の近似色。見た目でトーンを当てさせる出題が妥当か',
  }
}

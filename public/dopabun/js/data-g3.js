/* ドパブン (DOPABUN) - 中学3年 文法データ (光村図書『Here We Go! 3』準拠) */
window.DopabunG3 = [
  {
    id: 'g3_u1',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 1',
    title: '受動態の発展・let/help＋人＋原形・tell＋人＋that',
    subtitle: '助動詞＋受動態 / 使役 let・help / tell 人 that 節',
    tagClass: 'emerald',
    lesson: {
      summary: '中3のスタートは、助動詞と受動態の組み合わせ、「人に〜させる/手伝う（let / help + 人 + 原形）」、そして「人に〜と伝える（tell 人 that）」をマスターしよう。',
      formulas: [
        { label: '助動詞＋受動態', blocks: [{ text: 'This', role: 's' }, { text: 'can be', role: 'aux' }, { text: 'seen', role: 'v' }, { text: 'here.', role: 'm' }] },
        { label: 'let / help + 人 + 原形', blocks: [{ text: 'Let', role: 'v' }, { text: 'me', role: 'o' }, { text: 'show (原形)', role: 'c' }, { text: 'you.', role: 'o' }] },
        { label: 'tell + 人 + that節', blocks: [{ text: 'He told', role: 's' }, { text: 'me', role: 'o' }, { text: '(that) he was busy.', role: 'o' }] }
      ],
      points: [
        '助動詞（can / will / must など）の後ろに受動態を続けると「助動詞 ＋ be ＋ 過去分詞」（〜され得る・〜されるべき）。',
        'let ＋ 人 ＋ 動詞の原形 で「人に〜させる」（Let me ~ = 私に〜させてください）。to を入れないのが重要！',
        'help ＋ 人 ＋ 動詞の原形（または to 原形）で「人が〜するのを手伝う」。',
        'tell / show / teach ＋ 人 ＋ that ＋ 主語 ＋ 動詞 で「人に〜ということを伝える・教える」。'
      ],
      examples: [
        { en: 'English is spoken as an official language there.', ja: 'そこでは英語が公用語として話されています。', highlight: 'is spoken as' },
        { en: 'This footprint will help us find the elephant.', ja: 'この足跡は私たちがゾウを見つけるのを助けてくれるでしょう。', highlight: 'help us find' },
        { en: 'My teacher told us that the test would be easy.', ja: '先生は私たちに、テストは簡単だろうと伝えました。', highlight: 'told us that' }
      ],
      pitfall: {
        bad: 'Let me to introduce myself. / This book can is read online.',
        good: 'Let me introduce myself. / This book can be read online.',
        note: 'let ＋ 人 の後ろは原形（to 不要）！助動詞の後ろの be動詞も原形の be を使います。'
      }
    },
    checks: [
      {
        q: '「私に自己紹介をさせてください」として正しい文はどれ？',
        choices: ['Let me introduce myself.', 'Let me to introduce myself.', 'Let I introduce myself.'],
        answer: 'Let me introduce myself.',
        explain: 'Let ＋ 目的格(me) ＋ 動詞の原形(introduce) です。to はつけません。'
      },
      {
        q: '「この仕事は今日終えられるでしょう」の助動詞＋受動態として正しいのは？',
        choices: ['will be finished', 'will is finished', 'will finished'],
        answer: 'will be finished',
        explain: '助動詞 will の後ろは be動詞の原形 be ＋ 過去分詞(finished) にします。'
      },
      {
        q: 'tell ＋ 人 ＋ that の後ろには何が続く？',
        choices: ['主語 ＋ 動詞の文', '動詞の原形だけ', '形容詞1語だけ'],
        answer: '主語 ＋ 動詞の文',
        explain: 'that は接続詞なので、後ろに「主語＋動詞」の文が続きます。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'This bridge can ___ seen from my house.',
        ja: 'この橋は私の家から見ることができます。',
        choices: ['be', 'is', 'was', 'being'],
        answer: 'be',
        explain: '助動詞 can の後ろの受動態は「can be ＋ 過去分詞」です。'
      },
      {
        type: 'choice',
        prompt: 'My sister helped me ___ my math homework.',
        ja: '姉は私が数学の宿題をするのを手伝ってくれました。',
        choices: ['finish', 'finished', 'finishing', 'finishes'],
        answer: 'finish',
        explain: 'help ＋ 人(me) ＋ 動詞の原形(finish) を使います。'
      },
      {
        type: 'order',
        ja: '私に何か面白いものをあなたに見せさせてください。',
        words: ['Let', 'me', 'show', 'you', 'something', 'interesting.'],
        answer: 'Let me show you something interesting.',
        explain: 'Let me ＋ 原形(show) ＋ 人(you) ＋ something interesting の語順です。'
      },
      {
        type: 'input',
        prompt: 'She ___ me that she liked Kyoto very much.',
        ja: '彼女は私に京都がとても好きだと伝えました。（tell の過去形で）',
        answer: 'told',
        altAnswers: ['told'],
        hint: 'tell の過去形（4文字）を入力しよう',
        explain: 'tell の過去形は told です（told me that ~）。'
      },
      {
        type: 'order',
        ja: 'この規則はみんなによって守られなければなりません。',
        words: ['This', 'rule', 'must', 'be', 'followed', 'by', 'everyone.'],
        answer: 'This rule must be followed by everyone.',
        explain: '助動詞 must ＋ be ＋ 過去分詞(followed) ＋ by everyone の語順です。'
      }
    ]
  },
  {
    id: 'g3_u2',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 2',
    title: '現在完了形（完了・結果／経験）',
    subtitle: 'have / has + 過去分詞 (just / already / yet / ever / never)',
    tagClass: 'emerald',
    lesson: {
      summary: '中学英語の最重要文法「現在完了形（have / has ＋ 過去分詞）」。まずは【完了・結果】と【経験】の2つの用法とサインとなる副詞を覚えよう！',
      formulas: [
        { label: '完了・結果', blocks: [{ text: 'I have', role: 's' }, { text: 'just / already', role: 'm' }, { text: 'finished', role: 'v' }, { text: 'it.', role: 'o' }] },
        { label: '経験（〜したことがある）', blocks: [{ text: 'Have you', role: 'aux' }, { text: 'ever', role: 'm' }, { text: 'been to', role: 'v' }, { text: 'Nara?', role: 'm' }] },
        { label: '否定・疑問', blocks: [{ text: "haven't / hasn't + 過去分詞", role: 'v' }, { text: 'yet (文末)', role: 'm' }] }
      ],
      points: [
        '基本の形は「have（三人称単数は has）＋ 過去分詞」。否定は haven\'t / hasn\'t、疑問文は Have / Has を主語の前へ。',
        '【完了・結果】「（ちょうど）〜したところだ / もう〜した」：just（ちょうど）、already（すでに）、yet（否定文で「まだ」、疑問文で「もう」）。',
        '【経験】「〜したことがある」：ever（これまでに）、never（一度も〜ない）、before（以前に）、once / twice / 〜 times。',
        '超頻出！「〜へ行ったことがある」は have been to ~（have gone to ~ は「行ってしまって今ここにいない」なので注意！）。'
      ],
      examples: [
        { en: 'I have already finished my homework.', ja: '私はもう宿題を終えました。', highlight: 'have already finished' },
        { en: 'Have you ever been to Okinawa? — Yes, I have.', ja: 'これまでに沖縄へ行ったことがありますか？ — はい、あります。', highlight: 'Have / ever been to' },
        { en: "He hasn't read that book yet.", ja: '彼はまだその本を読んでいません。', highlight: "hasn't read / yet" }
      ],
      pitfall: {
        bad: 'I have gone to Hokkaido twice. / I have seen him yesterday.',
        good: 'I have been to Hokkaido twice. / I saw him yesterday.',
        note: '「行ったことがある」は been to！yesterday など明確な過去を表す語は現在完了と一緒に使えません。'
      }
    },
    checks: [
      {
        q: '「私は京都に2回行ったことがあります」の正しい表現はどれ？',
        choices: ['I have been to Kyoto twice.', 'I have gone to Kyoto twice.', 'I have went to Kyoto twice.'],
        answer: 'I have been to Kyoto twice.',
        explain: '「〜へ行ったことがある（経験）」は have been to ~ を使います。'
      },
      {
        q: '現在完了の疑問文「もう昼食を食べましたか？」の文末に置く副詞は？',
        choices: ['yet', 'already', 'never'],
        answer: 'yet',
        explain: '疑問文で「もう」、否定文で「まだ」を表すのは文末の yet です。'
      },
      {
        q: '現在完了形と一緒に「使えない」語句はどれ？',
        choices: ['yesterday（昨日）', 'before（以前に）', 'just（ちょうど）'],
        answer: 'yesterday（昨日）',
        explain: 'yesterday / last week / 〜 ago など過去の1点を表す語とは現在完了を使えません（過去形にする）。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'Have you ___ eaten Thai food?',
        ja: 'これまでにタイ料理を食べたことがありますか？',
        choices: ['ever', 'yet', 'already', 'since'],
        answer: 'ever',
        explain: '疑問文で「これまでに（〜したことがあるか）」をたずねるときは ever を使います。'
      },
      {
        type: 'choice',
        prompt: 'She ___ just arrived at the station.',
        ja: '彼女はちょうど駅に到着したところです。',
        choices: ['has', 'have', 'is', 'did'],
        answer: 'has',
        explain: '主語が She（三人称単数）なので has ＋ 過去分詞 にします。'
      },
      {
        type: 'order',
        ja: '私は一度も富士山に登ったことがありません。',
        words: ['I', 'have', 'never', 'climbed', 'Mt.', 'Fuji.'],
        answer: 'I have never climbed Mt. Fuji.',
        explain: 'have ＋ never ＋ 過去分詞(climbed) で「一度も〜したことがない」です。'
      },
      {
        type: 'input',
        prompt: 'Have you ever ___ to Canada?',
        ja: 'カナダへ行ったことがありますか？',
        answer: 'been',
        altAnswers: ['been'],
        hint: '「行ったことがある」は have [？] to ~',
        explain: '経験の「行ったことがある」は have been to ~ です。'
      },
      {
        type: 'order',
        ja: 'あなたはもう部屋を掃除しましたか？',
        words: ['Have', 'you', 'cleaned', 'your', 'room', 'yet?'],
        answer: 'Have you cleaned your room yet?',
        explain: 'Have you ＋ 過去分詞(cleaned) ＋ 目的語 ＋ yet? の語順です。'
      }
    ]
  },
  {
    id: 'g3_u3',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 3',
    title: '現在完了（継続）・現在完了進行形・疑問詞 + to',
    subtitle: 'for / since / How long / have been ~ing / how to V・what to V',
    tagClass: 'emerald',
    lesson: {
      summary: '過去から今までずっと続いている【継続】と【現在完了進行形】、さらに「〜の仕方・何を〜すべきか（疑問詞＋to）」をまとめて攻略しよう！',
      formulas: [
        { label: '継続 (for / since)', blocks: [{ text: 'I have lived', role: 'v' }, { text: 'here', role: 'm' }, { text: 'for 5 years / since 2021.', role: 'm' }] },
        { label: '現在完了進行形', blocks: [{ text: 'It', role: 's' }, { text: 'has been raining', role: 'v' }, { text: 'since morning.', role: 'm' }] },
        { label: '疑問詞 + to V', blocks: [{ text: 'how / what / where', role: 'wh' }, { text: 'to + 動詞の原形', role: 'v' }] }
      ],
      points: [
        '【継続】「ずっと〜している」：for ＋ 期間（for three years）、since ＋ 起点（since 2020 / since I was ten）。期間をたずねるのは How long ~?。',
        '【現在完了進行形】「have / has been ＋ 動詞のing形」で、動作（rain, study, wait など）がずっと続いていることを強調します。',
        '【疑問詞 + to 不定詞】how to V（〜の仕方）、what to V（何を〜すべきか）、where to V（どこへ〜すべきか）、when to V（いつ〜すべきか）。'
      ],
      examples: [
        { en: 'How long have you known Ken? — For five years.', ja: 'どのくらいケンを知っていますか？ — 5年間です。', highlight: 'How long / For' },
        { en: 'I have been studying English for two hours.', ja: '私は2時間ずっと英語を勉強し続けています。', highlight: 'have been studying' },
        { en: 'Please tell me how to get to the station.', ja: '駅への行き方を教えてください。', highlight: 'how to get' }
      ],
      pitfall: {
        bad: 'I have lived here since five years. / how using this machine',
        good: 'I have lived here for five years. / how to use this machine',
        note: '「5年間（期間）」は for！疑問詞の後ろは ing ではなく「to ＋ 動詞の原形」を使います。'
      }
    },
    checks: [
      {
        q: '「2022年からずっと（起点）」を表すときに使う前置詞はどれ？',
        choices: ['since 2022', 'for 2022', 'from 2022'],
        answer: 'since 2022',
        explain: '現在完了の継続で起点（〜からずっと）を表すのは since です。'
      },
      {
        q: '現在完了進行形の正しい形はどれ？',
        choices: ['have / has been ＋ 動詞のing形', 'have / has ＋ 動詞のing形（beenなし）', 'have / has been ＋ 動詞の過去分詞'],
        answer: 'have / has been ＋ 動詞のing形',
        explain: '現在完了進行形は have / has been ＋ ~ing です。'
      },
      {
        q: '「この機械の使い方」を英語で表すとどれ？',
        choices: ['how to use this machine', 'what to use this machine', 'how using this machine'],
        answer: 'how to use this machine',
        explain: '「〜の仕方」は how to ＋ 動詞の原形 です。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'She has been a teacher ___ ten years.',
        ja: '彼女は10年間ずっと先生をしています。',
        choices: ['for', 'since', 'during', 'from'],
        answer: 'for',
        explain: 'ten years は期間の長さなので for を使います。'
      },
      {
        type: 'choice',
        prompt: 'She taught me ___ to make origami cranes.',
        ja: '彼女は私に折り鶴の作り方を教えてくれました。',
        choices: ['how', 'what', 'who', 'why'],
        answer: 'how',
        explain: '「作り方（〜の仕方）」なので how to make です。'
      },
      {
        type: 'order',
        ja: 'あなたはどのくらいここに住んでいますか？',
        words: ['How', 'long', 'have', 'you', 'lived', 'here?'],
        answer: 'How long have you lived here?',
        explain: 'How long ＋ have you ＋ 過去分詞(lived) ＋ here? の語順です。'
      },
      {
        type: 'input',
        prompt: 'He has ___ waiting for the bus for 20 minutes.',
        ja: '彼は20分間ずっとバスを待ち続けています。',
        answer: 'been',
        altAnswers: ['been'],
        hint: '現在完了進行形：has [？] waiting',
        explain: '現在完了進行形は have / has been ＋ ~ing です。'
      },
      {
        type: 'order',
        ja: '私は次に何をすべきかわかりませんでした。',
        words: ['I', "didn't", 'know', 'what', 'to', 'do', 'next.'],
        answer: "I didn't know what to do next.",
        explain: 'what to do（何をすべきか）＋ next の語順です。'
      }
    ]
  },
  {
    id: 'g3_u4',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 4',
    title: '関係代名詞（主格：who / which / that）',
    subtitle: '名詞を後ろから「〜する人 / 〜するモノ」と詳しく説明',
    tagClass: 'emerald',
    lesson: {
      summary: '高校入試の主役「関係代名詞（主格）」。前の名詞（先行詞）を後ろから文で説明するしくみを理解すれば、長い英文もスラスラ読めるようになります！',
      formulas: [
        { label: '先行詞が「人」', blocks: [{ text: 'a girl (先行詞)', role: 'o' }, { text: 'who / that', role: 'conj' }, { text: 'speaks French', role: 'v' }] },
        { label: '先行詞が「モノ・動物」', blocks: [{ text: 'a robot (先行詞)', role: 'o' }, { text: 'which / that', role: 'conj' }, { text: 'helps people', role: 'v' }] }
      ],
      points: [
        '関係代名詞は「前の名詞（先行詞）を後ろから詳しく説明する接着剤」です。',
        '先行詞が「人」なら who（または that）、先行詞が「モノ・動物」なら which（または that）を使います。',
        '主格の関係代名詞のすぐ後ろには「動詞」が来ます。この動詞の形（三単現の -s や is/are）は先行詞の単数・複数に合わせます！'
      ],
      examples: [
        { en: 'I have a friend who lives in Australia.', ja: '私にはオーストラリアに住んでいる友だちがいます。', highlight: 'who lives' },
        { en: 'This is a machine which makes clean water.', ja: 'これはきれいな水を作る機械です。', highlight: 'which makes' },
        { en: 'The boy who is running there is my brother.', ja: 'あそこで走っている少年は私の弟です。', highlight: 'who is running' }
      ],
      pitfall: {
        bad: 'I know a girl who live in Tokyo. / A dog who can swim.',
        good: 'I know a girl who lives in Tokyo. / A dog which can swim.',
        note: '先行詞が単数（a girl）なら後ろの動詞は lives！動物・モノには who ではなく which / that を使います。'
      }
    },
    checks: [
      {
        q: '先行詞が「a temple（お寺＝モノ）」のとき、使う関係代名詞として正しいのは？',
        choices: ['which または that', 'who または whose', 'what または where'],
        answer: 'which または that',
        explain: 'モノ・動物を説明する主格の関係代名詞は which または that です。'
      },
      {
        q: 'She has two brothers who ___ soccer. の空欄に入るのは？',
        choices: ['play', 'plays', 'playing'],
        answer: 'play',
        explain: '先行詞 two brothers が複数なので、後ろの動詞は複数形の play にします。'
      },
      {
        q: '主格の関係代名詞（who / which）のすぐ後ろに来る品詞は？',
        choices: ['動詞（または助動詞＋動詞）', '主語＋動詞（必ず主格代名詞）', '前置詞（in / on / at など）'],
        answer: '動詞（または助動詞＋動詞）',
        explain: '主格の関係代名詞はそれ自体が主語の働きをするので、すぐ後ろに動詞が続きます。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'I know a student ___ can speak three languages.',
        ja: '私は3つの言語を話せる生徒を知っています。',
        choices: ['who', 'which', 'what', 'where'],
        answer: 'who',
        explain: '先行詞が人（a student）なので who を使います。'
      },
      {
        type: 'choice',
        prompt: 'Look at the bus ___ goes to the airport.',
        ja: '空港へ行くバスを見てください。',
        choices: ['which', 'who', 'whose', 'whom'],
        answer: 'which',
        explain: '先行詞がモノ（the bus）なので which（または that）を使います。'
      },
      {
        type: 'order',
        ja: '私にはギターを上手に弾く姉がいます。',
        words: ['I', 'have', 'a', 'sister', 'who', 'plays', 'the', 'guitar', 'well.'],
        answer: 'I have a sister who plays the guitar well.',
        explain: 'a sister ＋ who plays the guitar well の語順です。'
      },
      {
        type: 'input',
        prompt: 'This is a story ___ makes everyone smile.',
        ja: 'これはみんなを笑顔にする物語です。（which を使って）',
        answer: 'which',
        altAnswers: ['that'],
        hint: '先行詞がモノ（a story）のときの関係代名詞',
        explain: '先行詞がモノなので which（または that）を入れます。'
      },
      {
        type: 'order',
        ja: 'ピアノを弾いている女の子はユミです。',
        words: ['The', 'girl', 'who', 'is', 'playing', 'the', 'piano', 'is', 'Yumi.'],
        answer: 'The girl who is playing the piano is Yumi.',
        explain: '主語全体が The girl who is playing the piano、述語動詞が is Yumi です。'
      }
    ]
  },
  {
    id: 'g3_u5',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 5',
    title: '関係代名詞（目的格）と接触節（省略）',
    subtitle: 'the book (which / that) I bought — 「SがVする名詞」',
    tagClass: 'emerald',
    lesson: {
      summary: '関係代名詞の後ろに「主語＋動詞」が続くのが目的格！さらに目的格の関係代名詞は省略できる（接触節）ため、長文読解で超重要です。',
      formulas: [
        { label: '目的格 (モノ)', blocks: [{ text: 'the picture', role: 'o' }, { text: '(which / that)', role: 'conj' }, { text: 'Ken took', role: 's' }] },
        { label: '接触節（省略形）', blocks: [{ text: 'the song', role: 'o' }, { text: 'I like', role: 's' }, { text: '（私が好きな歌）', role: 'c' }] }
      ],
      points: [
        '目的格の関係代名詞は「名詞 ＋ (which / that / who) ＋ 主語 ＋ 動詞」の形になり、「主語が〜する名詞」と訳します。',
        '目的格の関係代名詞は省略することが非常に多く、省略した形を「接触節」と呼びます（This is the cake my mom made.）。',
        '後ろの動詞の目的語（it や them）はすでに関係代名詞に変わっているので、文末に it を残してはいけません！'
      ],
      examples: [
        { en: 'This is the book (that) I read last week.', ja: 'これは私が先週読んだ本です。', highlight: 'the book (that) I read' },
        { en: 'The curry my father cooked was delicious.', ja: '父が作ったカレーはおいしかったです。', highlight: 'The curry my father cooked' },
        { en: 'She is the singer (who/that) everyone loves.', ja: '彼女はみんなが愛している歌手です。', highlight: 'the singer (who/that) everyone loves' }
      ],
      pitfall: {
        bad: 'This is the pen that I bought it yesterday.',
        good: 'This is the pen that I bought yesterday.',
        note: 'bought の後ろに it を残さない！the pen 自体が bought の目的語になっています。'
      }
    },
    checks: [
      {
        q: 'This is the photo I took in Kyoto. の photo と I の間に省略されている語は？',
        choices: ['which または that', 'who または whom', 'where または what'],
        answer: 'which または that',
        explain: '先行詞 the photo（モノ）の目的格なので which または that が省略されています。'
      },
      {
        q: '目的格の関係代名詞と主格の関係代名詞の見分け方は？',
        choices: ['後ろに「主語＋動詞」が来れば目的格、「動詞」だけなら主格', '後ろに「動詞」だけ来れば目的格、「主語＋動詞」なら主格', '先行詞が「人」のときは必ず主格、「モノ」のときは必ず目的格'],
        answer: '後ろに「主語＋動詞」が来れば目的格、「動詞」だけなら主格',
        explain: '関係代名詞の直後に主語(I / Ken など)があれば目的格で、省略も可能です。'
      },
      {
        q: 'This is the bike that he uses it. は正しい文ですか？',
        choices: ['×（最後の it を消す）', '○（正しい）'],
        answer: '×（最後の it を消す）',
        explain: '目的語 it が関係代名詞 that に変わっているので、文末の it は不要です。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'This is the movie ___ we watched last Sunday.',
        ja: 'これは私たちが先週の日曜日に見た映画です。',
        choices: ['that', 'who', 'what', 'when'],
        answer: 'that',
        explain: '先行詞 the movie（モノ）の目的格なので that（または which）を使います。'
      },
      {
        type: 'choice',
        prompt: 'The letter ___ she wrote made me happy.',
        ja: '彼女が書いた手紙は私をうれしくさせました。',
        choices: ['which', 'who', 'whose', 'where'],
        answer: 'which',
        explain: '先行詞 The letter（モノ）＋ 目的格 which ＋ 主語・動詞(she wrote) です。'
      },
      {
        type: 'order',
        ja: 'これは私が京都で買ったお土産です。（関係代名詞を省略して）',
        words: ['This', 'is', 'the', 'souvenir', 'I', 'bought', 'in', 'Kyoto.'],
        answer: 'This is the souvenir I bought in Kyoto.',
        explain: 'the souvenir ＋ I bought in Kyoto（接触節）の語順です。'
      },
      {
        type: 'input',
        prompt: 'The cake my mother ___ was very sweet.',
        ja: '母が作ったケーキはとても甘かったです。（make の過去形で）',
        answer: 'made',
        altAnswers: ['made'],
        hint: 'make の過去形を入力しよう',
        explain: 'The cake (that) my mother made で「母が作ったケーキ」になります。'
      },
      {
        type: 'order',
        ja: '彼が撮った写真はとても美しいです。',
        words: ['The', 'pictures', 'he', 'took', 'are', 'very', 'beautiful.'],
        answer: 'The pictures he took are very beautiful.',
        explain: '主語 The pictures he took（複数）に続けて are very beautiful となります。'
      }
    ]
  },
  {
    id: 'g3_u6',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 6',
    title: '分詞の後置修飾と間接疑問文',
    subtitle: '名詞 + ~ing（〜している） / 名詞 + 過去分詞（〜された） / 疑問詞 + S + V',
    tagClass: 'emerald',
    lesson: {
      summary: '名詞を後ろから飾る「現在分詞（~ing）・過去分詞」と、疑問文を別の文の中に組み込む「間接疑問文」の語順ルールを完璧にしよう。',
      formulas: [
        { label: '現在分詞（〜している）', blocks: [{ text: 'the boy', role: 'o' }, { text: 'playing soccer', role: 'm' }, { text: '（能動）', role: 'c' }] },
        { label: '過去分詞（〜された）', blocks: [{ text: 'a language', role: 'o' }, { text: 'spoken in Brazil', role: 'm' }, { text: '（受動）', role: 'c' }] },
        { label: '間接疑問文', blocks: [{ text: 'Do you know', role: 's' }, { text: 'where', role: 'wh' }, { text: 'he lives?', role: 'v' }] }
      ],
      points: [
        '名詞の後ろに「現在分詞（~ing）＋語句」を置くと「〜している名詞」（能動の関係：名詞が自分で動作をする）。',
        '名詞の後ろに「過去分詞＋語句」を置くと「〜される/された名詞」（受動の関係：名詞が動作をされる）。',
        '間接疑問文は「疑問詞 ＋ 主語 ＋ 動詞」の平叙文の語順にするのが鉄則！（do / does / did は消し、動詞に -s や過去形を戻す！）'
      ],
      examples: [
        { en: 'Look at the girl singing on the stage.', ja: 'ステージで歌っている女の子を見て。', highlight: 'girl singing' },
        { en: 'This is a picture painted by my grandfather.', ja: 'これは祖父によって描かれた絵です。', highlight: 'picture painted' },
        { en: 'Do you know what time the store opens?', ja: 'そのお店が何時に開くか知っていますか？', highlight: 'what time the store opens' }
      ],
      pitfall: {
        bad: 'Do you know where does he live? / A car making in Japan.',
        good: 'Do you know where he lives? / A car made in Japan.',
        note: '間接疑問文では does を消して lives に！車は「作られる（受動）」ので過去分詞 made！'
      }
    },
    checks: [
      {
        q: '「日本で作られた車」を表すとき、car の後ろに置く分詞はどれ？',
        choices: ['made（過去分詞：作られる）', 'making（現在分詞：作っている）', 'make（原形）'],
        answer: 'made（過去分詞：作られる）',
        explain: '車は「作られる側（受動）」なので過去分詞 made を使います（a car made in Japan）。'
      },
      {
        q: '「彼がどこに住んでいるか知っていますか？」の正しい語順は？',
        choices: ['Do you know where he lives?', 'Do you know where does he live?', 'Do you know where lives he?'],
        answer: 'Do you know where he lives?',
        explain: '間接疑問文は「疑問詞 ＋ 主語 ＋ 動詞」の語順にし、does は使いません。'
      },
      {
        q: '「あそこで走っている犬」を表すとき、dog の後ろに置く分詞はどれ？',
        choices: ['running', 'to run', 'ran'],
        answer: 'running',
        explain: '犬が自分で「走っている（能動）」ので現在分詞 running を使います。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'The boy ___ under the tree is Ken.',
        ja: '木の下で本を読んでいる少年はケンです。',
        choices: ['reading', 'read', 'reads', 'to read'],
        answer: 'reading',
        explain: '少年が自分で「読んでいる（能動）」ので現在分詞 reading にします。'
      },
      {
        type: 'choice',
        prompt: 'I don\'t know ___ she bought that bag.',
        ja: '彼女がそのかばんをどこで買ったのか知りません。',
        choices: ['where', 'what', 'who', 'which'],
        answer: 'where',
        explain: '場所を表す「どこで」なので where を使います。'
      },
      {
        type: 'order',
        ja: 'これは英語で書かれた本です。',
        words: ['This', 'is', 'a', 'book', 'written', 'in', 'English.'],
        answer: 'This is a book written in English.',
        explain: '本は「書かれた（受動）」なので a book ＋ written in English となります。'
      },
      {
        type: 'input',
        prompt: 'Tell me what he ___ yesterday.',
        ja: '彼が昨日何をしたのか私に教えてください。（do の過去形で）',
        answer: 'did',
        altAnswers: ['did'],
        hint: '間接疑問文なので「疑問詞＋S＋V（過去形）」にしよう',
        explain: 'what ＋ he ＋ did（動詞の過去形）で「彼が何をしたか」になります。'
      },
      {
        type: 'order',
        ja: '彼女が何歳か知っていますか？',
        words: ['Do', 'you', 'know', 'how', 'old', 'she', 'is?'],
        answer: 'Do you know how old she is?',
        explain: '間接疑問文は how old ＋ 主語(she) ＋ 動詞(is) の語順です。'
      }
    ]
  },
  {
    id: 'g3_u7',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 7',
    title: '仮定法過去（If I were / had ... と I wish ...）',
    subtitle: 'もし今〜なら…なのに / 〜だったらいいのになあ',
    tagClass: 'emerald',
    lesson: {
      summary: '新学習指導要領で中3に追加された超注目単元「仮定法過去」！「もし今〜なら…なのに（If ＋ 過去形）」と「〜だったらいいのになあ（I wish ＋ 過去形）」をまとめて攻略しよう！',
      formulas: [
        { label: '仮定法過去 (If)', blocks: [{ text: 'If I were / had ~,', role: 'conj' }, { text: 'I would / could', role: 'aux' }, { text: '動詞の原形.', role: 'v' }] },
        { label: '仮定法過去 (I wish)', blocks: [{ text: 'I wish', role: 's' }, { text: 'I could / were / had', role: 'v' }, { text: '...', role: 'o' }] }
      ],
      points: [
        '【If の仮定法過去】「（実際は違うけれど）もし今〜なら、…するのに」という現在の事実に反する仮定を表します。',
        'If 節の動詞は「過去形」（be動詞は主語が I / he でも原則 were！）、後ろの文は「would / could ＋ 動詞の原形」を使います。',
        '【I wish の仮定法過去】I wish ＋ 主語 ＋ 過去形（could / were / had / knew など）で「（今）〜だったらいいのになあ」と実現しにくい願いを表します。',
        '実現の可能性がある希望には I hope（＋現在形・未来形）、現実と違う願いには I wish（＋過去形）と使い分けます！'
      ],
      examples: [
        { en: 'If I were a bird, I could fly to you.', ja: 'もし私が鳥なら、あなたのところへ飛んでいけるのに。', highlight: 'If I were / could fly' },
        { en: 'If I had more time, I would travel around the world.', ja: 'もしもっと時間があれば、世界じゅうを旅するのに。', highlight: 'If I had / would travel' },
        { en: 'I wish I could speak English fluently.', ja: '英語を流暢に話せたらいいのになあ。', highlight: 'I wish I could' }
      ],
      pitfall: {
        bad: 'If I had more time, I will travel. / I wish I can fly.',
        good: 'If I had more time, I would travel. / I wish I could fly.',
        note: '仮定法過去では、現在の事実に反する仮定や願いを表すため、助動詞も過去形の would / could にそろえます！'
      }
    },
    checks: [
      {
        q: '仮定法過去で「もし私があなたなら」を表す定番の形は？',
        choices: ['If I were you,', 'If I am you,', 'If I will be you,'],
        answer: 'If I were you,',
        explain: '仮定法過去では、現在の事実に反する仮定を表すため過去形（be動詞は were）を使います。'
      },
      {
        q: '「今もっと時間があったらいいのになあ」を表す正しい文はどれ？',
        choices: ['I wish I had more time now.', 'I wish I have more time now.', 'I wish I will have more time now.'],
        answer: 'I wish I had more time now.',
        explain: 'I wish の後ろは仮定法過去なので過去形の had を使います。'
      },
      {
        q: '「明日晴れるといいな（実現しそうな希望）」に使う動詞は？',
        choices: ['I hope it will be sunny tomorrow.', 'I wish it is sunny tomorrow.', 'I wish it will be sunny tomorrow.'],
        answer: 'I hope it will be sunny tomorrow.',
        explain: '実現の可能性がある希望には hope（＋現在形・未来形）を使います。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'If I ___ rich, I would buy a big house.',
        ja: 'もし私がお金持ちなら、大きな家を買うのに。',
        choices: ['were', 'am', 'will be', 'have'],
        answer: 'were',
        explain: '仮定法過去なので If I were ~ を使います。'
      },
      {
        type: 'choice',
        prompt: 'I wish I ___ play the violin like her.',
        ja: '彼女のようにバイオリンを弾けたらいいのになあ。',
        choices: ['could', 'can', 'will', 'may'],
        answer: 'could',
        explain: 'I wish の後ろは仮定法過去なので can の過去形 could を使います。'
      },
      {
        type: 'order',
        ja: 'もし私があなたなら、もう一度挑戦するのに。',
        words: ['If', 'I', 'were', 'you,', 'I', 'would', 'try', 'again.'],
        answer: 'If I were you, I would try again.',
        explain: 'If I were you, ＋ I would ＋ 原形(try) ＋ again の語順です。'
      },
      {
        type: 'input',
        prompt: 'If I ___ a car, I could drive to the sea.',
        ja: 'もし私が車を持っていたら、海までドライブできるのに。（have を使って）',
        answer: 'had',
        altAnswers: ['had'],
        hint: '仮定法過去なので have を過去形にしよう',
        explain: '現在の事実に反する仮定なので過去形 had を使います。'
      },
      {
        type: 'order',
        ja: 'もし私が鳥だったらいいのになあ。',
        words: ['I', 'wish', 'I', 'were', 'a', 'bird.'],
        answer: 'I wish I were a bird.',
        explain: 'I wish ＋ 主語(I) ＋ 過去形(were) ＋ a bird の語順です。'
      }
    ]
  },
  {
    id: 'g3_u8',
    grade: 'g3',
    unitLabel: 'Here We Go! 3 — Unit 8',
    title: '中学3年間の総まとめ（既習事項の総合運用）',
    subtitle: '現在完了・関係代名詞・分詞・間接疑問・仮定法 ＆ 高校入試総合チェック',
    tagClass: 'emerald',
    lesson: {
      summary: '中学英語のラスト単元！Here We Go! 1〜3で学んだすべての重要文法を横断的に整理し、高校入試で差がつく定番ルールを総仕上げしよう！',
      formulas: [
        { label: '時制と完了形', blocks: [{ text: '過去形（点）', role: 'v' }, { text: 'vs', role: 'conj' }, { text: '現在完了（過去→今）', role: 'aux' }] },
        { label: '後置修飾の3パターン', blocks: [{ text: '名詞 + 関係代名詞', role: 'wh' }, { text: '名詞 + ~ing（能動）', role: 'v' }, { text: '名詞 + 過去分詞（受動）', role: 'c' }] },
        { label: '語順・節の鉄則', blocks: [{ text: '間接疑問：疑問詞 + S + V', role: 'wh' }, { text: 'if / when 節は現在形', role: 'conj' }] }
      ],
      points: [
        '【入試ミスTOP4】①助動詞の後ろは原形 ②前置詞の後ろは動名詞 ③when / if の中は未来でも現在形 ④間接疑問文は「疑問詞＋S＋V」。',
        '【後置修飾の見分け方】「〜している（能動）」なら現在分詞(~ing)、「〜される・された（受動）」なら過去分詞、「〜する人／モノ（文で説明）」なら関係代名詞。',
        '【最上級＋接触節＋現在完了】This is the most interesting book I have ever read.（これまで読んだ中で一番面白い本）は入試定番の複合表現！'
      ],
      examples: [
        { en: 'This is the most interesting book I have ever read.', ja: 'これは私が今まで読んだ中で一番面白い本です。', highlight: 'the most interesting book I have ever read' },
        { en: 'Do you know when the train leaves?', ja: '電車がいつ出発するか知っていますか？', highlight: 'when the train leaves' },
        { en: 'The language spoken in this country is Spanish.', ja: 'この国で話されている言語はスペイン語です。', highlight: 'spoken in this country' }
      ],
      pitfall: {
        bad: 'Do you know where does he live? / If it will rain, I will stay home.',
        good: 'Do you know where he lives? / If it rains, I will stay home.',
        note: '間接疑問文に do/does は入れない！未来のことでも if 節の中は現在形にします。'
      }
    },
    checks: [
      {
        q: '次のうち、文法的に「正しい」文はどれ？',
        choices: ['Do you know when the train leaves?', 'If it will snow tomorrow, I will stay home.', 'He is good at play the piano.'],
        answer: 'Do you know when the train leaves?',
        explain: '間接疑問文は「疑問詞＋S＋V」なので1番目が正解！他は if節にwill、at の後ろに原形というミスがあります。'
      },
      {
        q: '「日本で撮られた写真」のように「〜された」と名詞を後ろから修飾するときに使うのは？',
        choices: ['過去分詞（taken in Japan）', '現在分詞（taking in Japan）', '原形（take in Japan）'],
        answer: '過去分詞（taken in Japan）',
        explain: '写真は「撮られる（受動）」なので過去分詞 taken を使います。'
      },
      {
        q: '「昨日（yesterday）」と一緒に使えない時制はどれ？',
        choices: ['現在完了形（have + 過去分詞）', '一般動詞の過去形（動詞のed形など）', '過去進行形（was / were + ing形）'],
        answer: '現在完了形（have + 過去分詞）',
        explain: '現在完了形は「今とのつながり」を表すため、yesterday や last week のような明確な過去の一点とは一緒に使えません。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'The movie ___ we watched last night was very exciting.',
        ja: '私たちが昨夜見た映画はとてもワクワクしました。',
        choices: ['which', 'who', 'what', 'where'],
        answer: 'which',
        explain: '先行詞がモノ（The movie）の目的格の関係代名詞なので which を選びます。'
      },
      {
        type: 'choice',
        prompt: 'I have been ___ English since I was ten.',
        ja: '私は10歳のときからずっと英語を勉強し続けています。',
        choices: ['studying', 'studied', 'study', 'studies'],
        answer: 'studying',
        explain: 'have been ＋ 動詞のing形（現在完了進行形）で動作の継続を表します。'
      },
      {
        type: 'order',
        ja: 'これは私が今まで読んだ中で一番面白い本です。',
        words: ['This', 'is', 'the', 'most', 'interesting', 'book', 'I', 'have', 'ever', 'read.'],
        answer: 'This is the most interesting book I have ever read.',
        explain: '最上級 ＋ 接触節（目的格の関係代名詞省略）＋ 現在完了（経験）の高校入試総まとめ表現！'
      },
      {
        type: 'input',
        prompt: 'I wish I ___ live near the ocean.',
        ja: '海の近くに住めたらいいのになあ。（can の過去形で）',
        answer: 'could',
        altAnswers: ['could'],
        hint: 'can の過去形（5文字）',
        explain: '「〜できたらいいのになあ」は I wish I could ＋ 動詞の原形 です。'
      },
      {
        type: 'order',
        ja: '彼女がどこに住んでいるか知っていますか？',
        words: ['Do', 'you', 'know', 'where', 'she', 'lives?'],
        answer: 'Do you know where she lives?',
        explain: '間接疑問文は where ＋ 主語(she) ＋ 動詞(lives) の語順です。'
      }
    ]
  }
];

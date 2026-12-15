/* ドパブン (DOPABUN) - 中学2年 文法データ (光村図書『Here We Go! 2』準拠) */
window.DopabunG2 = [
  {
    id: 'g2_u1',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 1',
    title: '過去形の復習・接続詞 when・look + 形容詞',
    subtitle: '過去形・過去進行形の運用 / When S V, ... / 〜に見える',
    tagClass: 'indigo',
    lesson: {
      summary: '中2のスタートは、中1で学んだ過去形・過去進行形を活かしながら「〜のとき（接続詞 when）」と「〜のように見える（look + 形容詞）」をマスターしよう！',
      formulas: [
        { label: '接続詞 when（文頭）', blocks: [{ text: 'When', role: 'conj' }, { text: 'I got home,', role: 's' }, { text: 'my mom was cooking.', role: 'v' }] },
        { label: '接続詞 when（文中）', blocks: [{ text: 'We were walking', role: 'v' }, { text: 'when', role: 'conj' }, { text: 'it started to rain.', role: 's' }] },
        { label: 'look + 形容詞', blocks: [{ text: 'You', role: 's' }, { text: 'look', role: 'v' }, { text: 'happy!', role: 'c' }] }
      ],
      points: [
        '接続詞 when（〜のとき）は「When ＋ 主語 ＋ 動詞, 主語 ＋ 動詞」または「主語 ＋ 動詞 ＋ when ＋ 主語 ＋ 動詞」の2通りの語順で使えます。',
        '「〜していたとき、…した」のように過去進行形（was / were + ~ing）と過去形を組み合わせて使うのが中2の定番パターンです。',
        'look ＋ 形容詞 で「〜のように見える」（You look tired. / That cake looks delicious.）。sound ＋ 形容詞 は「〜に聞こえる」（That sounds great!）。'
      ],
      examples: [
        { en: 'When I was ten, I lived in Osaka.', ja: '私が10歳のとき、大阪に住んでいました。', highlight: 'When I was' },
        { en: 'Ken was sleeping when I called him.', ja: '私が電話したとき、ケンは寝ていました。', highlight: 'was sleeping when' },
        { en: 'Your new shoes look very cool!', ja: 'あなたの新しい靴はとてもかっこよく見えますね！', highlight: 'look very cool' }
      ],
      pitfall: {
        bad: 'That cake looks to delicious. / That cake is look delicious.',
        good: 'That cake looks delicious.',
        note: 'look の後ろには to を入れず、直接「形容詞（delicious / happy など）」を置きます！'
      }
    },
    checks: [
      {
        q: 'When を文頭に置いて2つの文をつなぐとき、前半の文の終わりに必要な記号は？',
        choices: ['コンマ ( , ) を打つ', 'ピリオド ( . ) を打つ', '記号は何も打たない'],
        answer: 'コンマ ( , ) を打つ',
        explain: 'When S V, S V. のように、接続詞が文頭にあるときは節の境目にコンマを打ちます。'
      },
      {
        q: '「そのケーキはおいしそうに見える」を表す正しい文は？',
        choices: ['That cake looks delicious.', 'That cake looks to delicious.', 'That cake is look delicious.'],
        answer: 'That cake looks delicious.',
        explain: 'look ＋ 形容詞 で「〜のように見える」。主語が単数なので looks にします。'
      },
      {
        q: '「私が帰宅したとき、父は夕食を作っていた」に合う組み合わせは？',
        choices: ['When I got home, my father was cooking dinner.', 'When I get home, my father was cooking dinner.', 'When I got home, my father cooking dinner.'],
        answer: 'When I got home, my father was cooking dinner.',
        explain: '過去の出来事（got home）と、そのとき進行中だった動作（was cooking）を組み合わせます。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'You ___ very happy today. Did something good happen?',
        ja: '今日とてもうれしそうに見えるね。何かいいことがあった？',
        choices: ['look', 'looks', 'looking', 'are look'],
        answer: 'look',
        explain: '主語 You に合わせて look ＋ 形容詞（happy）にします。'
      },
      {
        type: 'choice',
        prompt: 'Ken ___ sleeping when I called him.',
        ja: '私が電話したとき、ケンは寝ていました。',
        choices: ['was', 'were', 'is', 'did'],
        answer: 'was',
        explain: '主語 Ken（単数）の過去進行形なので was sleeping にします。'
      },
      {
        type: 'order',
        ja: '私が子どもだったとき、毎日泳いでいました。',
        words: ['When', 'I', 'was', 'a', 'child,', 'I', 'swam', 'every', 'day.'],
        answer: 'When I was a child, I swam every day.',
        explain: 'When I was a child, ＋ 主節 I swam every day. の語順です。'
      },
      {
        type: 'order',
        ja: 'その計画はすばらしく聞こえます。',
        words: ['That', 'plan', 'sounds', 'great.'],
        answer: 'That plan sounds great.',
        explain: 'sound ＋ 形容詞 で「〜に聞こえる」。主語が単数なので sounds にします。'
      },
      {
        type: 'order',
        ja: '雨が降り始めたとき、私たちは歩いていました。',
        words: ['We', 'were', 'walking', 'when', 'it', 'started', 'to', 'rain.'],
        answer: 'We were walking when it started to rain.',
        explain: 'when を文の途中に置く場合はコンマなしでつなげます。'
      }
    ]
  },
  {
    id: 'g2_u2',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 2',
    title: '動名詞・不定詞（名詞的用法）・接続詞 that',
    subtitle: 'V-ing / to + 原形（〜すること） / I think (that) ...',
    tagClass: 'indigo',
    lesson: {
      summary: '動詞を「〜すること」という名詞の働きに変える2つの方法（動名詞・不定詞）と、「〜だと思う」を伝える接続詞 that をマスターしよう。',
      formulas: [
        { label: '動名詞 (V-ing)', blocks: [{ text: 'Playing basketball', role: 's' }, { text: 'is', role: 'v' }, { text: 'fun.', role: 'c' }] },
        { label: '不定詞・名詞的用法', blocks: [{ text: 'Hajin', role: 's' }, { text: 'wants', role: 'v' }, { text: 'to shoot.', role: 'o' }] },
        { label: '接続詞 that', blocks: [{ text: 'I think', role: 's' }, { text: '(that)', role: 'conj' }, { text: 'you did a great job.', role: 'o' }] }
      ],
      points: [
        '動名詞（動詞のing形）も不定詞（to＋原形）も「〜すること」という意味で、主語(S)・目的語(O)・補語(C)になれます。',
        '超重要！enjoy / finish / stop や前置詞（at, for など）の後ろは「動名詞（~ing）のみ」、want / hope / decide の後ろは「不定詞（to+原形）のみ」！',
        '動名詞が主語（Passing the ball is ~）のとき、単数扱いなので動詞は is / makes など単数形を使います。',
        'I think / know / hope / am sure の後ろに接続詞 that（省略可）＋「主語＋動詞」を置いて内容を伝えられます。'
      ],
      examples: [
        { en: "I'm not good at passing the ball.", ja: '私はボールをパスするのが得意ではありません。', highlight: 'at passing' },
        { en: 'My dream is to become a vet.', ja: '私の夢は獣医になることです。', highlight: 'to become' },
        { en: 'I think that this game is very exciting.', ja: '私はこの試合はとてもワクワクすると思います。', highlight: 'think that' }
      ],
      pitfall: {
        bad: 'I enjoyed to play tennis. / I want playing tennis.',
        good: 'I enjoyed playing tennis. / I want to play tennis.',
        note: 'enjoy / finish → ~ing、want / hope / decide → to + 原形。ここは入試頻出！'
      }
    },
    checks: [
      {
        q: 'enjoy（楽しむ）や finish（終える）の後ろに「〜すること」を置くときの形は？',
        choices: ['動名詞（~ing）だけOK', '不定詞（to + 原形）だけOK', 'どちらでもOK'],
        answer: '動名詞（~ing）だけOK',
        explain: 'enjoy / finish / stop の目的語は動名詞（~ing）のみをとります。'
      },
      {
        q: '前置詞 at や in の後ろに動詞を置くときのルールは？',
        choices: ['動名詞（~ing）にする', '不定詞（to + 原形）にする', '動詞の原形をそのまま置く'],
        answer: '動名詞（~ing）にする',
        explain: '前置詞の後ろには必ず名詞か動名詞（~ing）を置きます（be good at swimming）。'
      },
      {
        q: 'I think (that) he is kind. の that は省略できる？',
        choices: ['○（省略できる）', '×（絶対に省略できない）'],
        answer: '○（省略できる）',
        explain: 'think / know / hope / be sure の後ろの接続詞 that はよく省略されます。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'I finished ___ my homework before dinner.',
        ja: '私は夕食前に宿題を終えました。',
        choices: ['doing', 'to do', 'do', 'did'],
        answer: 'doing',
        explain: 'finish の後ろは動名詞（doing）をとります。'
      },
      {
        type: 'choice',
        prompt: '___ English songs is a good way to learn.',
        ja: '英語の歌を歌うことは学ぶよい方法です。',
        choices: ['Singing', 'Sing', 'Sang', 'Sings'],
        answer: 'Singing',
        explain: '文の主語「〜すること」にするため動名詞 Singing を使います。'
      },
      {
        type: 'order',
        ja: '私は彼女が親切な人だと確信しています。',
        words: ["I'm", 'sure', 'that', 'she', 'is', 'a', 'kind', 'person.'],
        answer: "I'm sure that she is a kind person.",
        explain: "I'm sure that ＋ 主語(she) ＋ 動詞(is) ... で「〜だと確信している」です。"
      },
      {
        type: 'input',
        prompt: 'He wants ___ visit London someday.',
        ja: '彼はいつかロンドンを訪れたいと思っています。',
        answer: 'to',
        altAnswers: ['to'],
        hint: 'want ＋ [？] ＋ 動詞の原形',
        explain: 'want は後ろに不定詞 to ＋ 原形をとります。'
      },
      {
        type: 'order',
        ja: '私は放課後バスケットボールをするのを楽しみました。',
        words: ['I', 'enjoyed', 'playing', 'basketball', 'after', 'school.'],
        answer: 'I enjoyed playing basketball after school.',
        explain: 'enjoyed ＋ 動名詞(playing basketball) ＋ after school の語順です。'
      }
    ]
  },
  {
    id: 'g2_u3',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 3',
    title: '未来の表現 (be going to / will) と接続詞 if',
    subtitle: '〜するつもり・〜でしょう / もし〜なら',
    tagClass: 'indigo',
    lesson: {
      summary: '未来の予定や意志を表す be going to と助動詞 will、そして条件を表す接続詞 if の重要ルールを攻略しよう。',
      formulas: [
        { label: 'be going to（予定）', blocks: [{ text: 'I', role: 's' }, { text: 'am going to', role: 'aux' }, { text: 'visit', role: 'v' }, { text: 'my aunt.', role: 'o' }] },
        { label: 'will（意志・予測）', blocks: [{ text: 'It', role: 's' }, { text: 'will', role: 'aux' }, { text: 'be', role: 'v' }, { text: 'sunny tomorrow.', role: 'c' }] },
        { label: '接続詞 if（条件）', blocks: [{ text: 'If', role: 'conj' }, { text: 'it rains (現在形),', role: 's' }, { text: 'we will stay home.', role: 'v' }] }
      ],
      points: [
        'be going to ＋ 動詞の原形 は「前から決めていた予定（〜するつもりだ）」。',
        'will ＋ 動詞の原形 は「その場で決めた意志・未来の予測（〜するつもり・〜でしょう）」。否定は won\'t (will not)。',
        'Will you ~? は「〜してくれますか？」という丁寧な依頼にもよく使います。',
        '高校入試超重要：if（もし〜なら）や when の節の中では、未来のことでも will を使わず「現在形」にします！'
      ],
      examples: [
        { en: 'We are going to have a barbecue next Sunday.', ja: '私たちは次の日曜日にバーベキューをする予定です。', highlight: 'are going to have' },
        { en: 'Will you help me with my math homework?', ja: '数学の宿題を手伝ってくれますか？', highlight: 'Will you help' },
        { en: 'If it is sunny tomorrow, I will go hiking.', ja: 'もし明日晴れなら、ハイキングに行きます。', highlight: 'If it is' }
      ],
      pitfall: {
        bad: 'If it will rain tomorrow, we will cancel the game.',
        good: 'If it rains tomorrow, we will cancel the game.',
        note: 'If のかたまりの中には will を入れない！現在形（rains）を使うのが鉄則。'
      }
    },
    checks: [
      {
        q: 'will not の短縮形として正しいつづりはどれ？',
        choices: ["won't", "willn't", "wont"],
        answer: "won't",
        explain: 'will not の短縮形は won\'t（アポストロフィを忘れずに）です。'
      },
      {
        q: '「もし明日ひまなら、手伝います」の If の中に入る正しい形は？',
        choices: ['If you are free tomorrow,', 'If you will be free tomorrow,', 'If you were free tomorrow,'],
        answer: 'If you are free tomorrow,',
        explain: 'if 節の中では未来のことでも現在形（are）を使います。'
      },
      {
        q: 'be going to の後ろに置く動詞の形は？',
        choices: ['動詞の原形', '動詞の -ing 形', '動詞の過去形'],
        answer: '動詞の原形',
        explain: 'be going to の後ろは必ず動詞の原形です（going to play）。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'She ___ going to study abroad next year.',
        ja: '彼女は来年留学する予定です。',
        choices: ['is', 'will', 'are', 'does'],
        answer: 'is',
        explain: 'be going to なので、主語 She に合わせて is を入れます。'
      },
      {
        type: 'choice',
        prompt: 'If it ___ tomorrow, we will play inside.',
        ja: 'もし明日雨が降ったら、室内で遊びます。',
        choices: ['rains', 'will rain', 'rained', 'raining'],
        answer: 'rains',
        explain: 'if 節の中は未来でも現在形！主語が it なので三単現の rains にします。'
      },
      {
        type: 'order',
        ja: '窓を開けてくれますか？',
        words: ['Will', 'you', 'open', 'the', 'window?'],
        answer: 'Will you open the window?',
        explain: 'Will you ＋ 動詞の原形 ~? で「〜してくれますか？」と依頼します。'
      },
      {
        type: 'input',
        prompt: 'I ___ forget this wonderful day.',
        ja: '私はこのすばらしい日を忘れません。（will not の短縮形で）',
        answer: "won't",
        altAnswers: ['will not'],
        hint: 'will not の短縮形（1語）を入力しよう',
        explain: 'will not の短縮形は won\'t です。'
      },
      {
        type: 'order',
        ja: '私は明日、祖母を訪ねるつもりです。',
        words: ['I', 'am', 'going', 'to', 'visit', 'my', 'grandmother', 'tomorrow.'],
        answer: 'I am going to visit my grandmother tomorrow.',
        explain: 'I am going to ＋ 原形(visit) ＋ 目的語 ＋ tomorrow の語順です。'
      }
    ]
  },
  {
    id: 'g2_u4',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 4',
    title: 'There is/are・SVOO・不定詞（形容詞的用法）',
    subtitle: '〜がある / 人にモノをあげる / 〜するための名詞',
    tagClass: 'indigo',
    lesson: {
      summary: '場所にあるものを伝える There is/are、「人にモノを〜する」SVOO、名詞を後ろから飾る不定詞（形容詞的用法）の3つの重要構文を学ぼう。',
      formulas: [
        { label: 'There is / are', blocks: [{ text: 'There is / are', role: 'v' }, { text: '主語(単数/複数)', role: 's' }, { text: '場所.', role: 'm' }] },
        { label: 'SVOO（第4文型）', blocks: [{ text: 'I', role: 's' }, { text: 'gave', role: 'v' }, { text: 'him (人)', role: 'o' }, { text: 'a gift (モノ).', role: 'o' }] },
        { label: '不定詞・形容詞的用法', blocks: [{ text: 'something', role: 'o' }, { text: 'to drink', role: 'm' }, { text: '（飲むための何か）', role: 'c' }] }
      ],
      points: [
        'There is ＋ 単数名詞 / There are ＋ 複数名詞 で「（場所に）〜がある・いる」。後ろに来る名詞が単数か複数かで is / are を決めます。',
        'give / show / tell / teach / buy ＋ 人 ＋ モノ（SVOO）で「人にモノを〜する」。モノを先に置くときは to（buy/makeは for）＋ 人 に書き換えられます。',
        '名詞 ＋ to ＋ 動詞の原形（不定詞の形容詞的用法）は「〜するための名詞」「〜すべき名詞」と後ろから名詞を飾ります。'
      ],
      examples: [
        { en: 'There are many interesting museums in New York.', ja: 'ニューヨークには面白い博物館がたくさんあります。', highlight: 'There are' },
        { en: 'She showed me her family photos.', ja: '彼女は私に家族の写真を見せてくれました。', highlight: 'showed me her family photos' },
        { en: 'I have a lot of homework to do today.', ja: '私には今日すべき宿題がたくさんあります。', highlight: 'homework to do' }
      ],
      pitfall: {
        bad: 'There is three parks near here. / I bought to him a book.',
        good: 'There are three parks near here. / I bought him a book.',
        note: 'three parks は複数なので There are！SVOO「人＋モノ」の順のときは to/for は入れません。'
      }
    },
    checks: [
      {
        q: 'There ___ two cats under the table. の空欄に入るのは？',
        choices: ['are', 'is', 'have'],
        answer: 'are',
        explain: '後ろの名詞 two cats が複数なので There are を使います。'
      },
      {
        q: 'She gave me a present. を「モノ＋人」の順に書き換えると？',
        choices: ['She gave a present to me.', 'She gave a present for me.', 'She gave a present me.'],
        answer: 'She gave a present to me.',
        explain: 'give / show / tell / teach は「モノ ＋ to ＋ 人」に書き換えます（buy / make / cook は for）。'
      },
      {
        q: '「冷たい飲み物（何か冷たい飲むもの）」の正しい語順は？',
        choices: ['something cold to drink', 'cold something to drink', 'to drink something cold'],
        answer: 'something cold to drink',
        explain: 'something ＋ 形容詞(cold) ＋ 不定詞(to drink) の語順がテスト超頻出！'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: '___ a big library near our school.',
        ja: '私たちの学校の近くに大きな図書館があります。',
        choices: ['There is', 'There are', 'It has', 'They are'],
        answer: 'There is',
        explain: 'a big library は単数なので There is を使います。'
      },
      {
        type: 'choice',
        prompt: 'My uncle bought a nice watch ___ me.',
        ja: '叔父が私に素敵な腕時計を買ってくれました。',
        choices: ['for', 'to', 'of', 'at'],
        answer: 'for',
        explain: 'buy（買ってあげる）を「モノ＋人」の順にするときは前置詞 for を使います。'
      },
      {
        type: 'order',
        ja: '私はあなたに見せたい写真がたくさんあります。',
        words: ['I', 'have', 'many', 'pictures', 'to', 'show', 'you.'],
        answer: 'I have many pictures to show you.',
        explain: 'many pictures を後ろから to show you（あなたに見せるための）が修飾しています。'
      },
      {
        type: 'input',
        prompt: 'Please give me something ___ eat.',
        ja: '何か食べるものをください。',
        answer: 'to',
        altAnswers: ['to'],
        hint: '不定詞を作る2文字の語',
        explain: 'something to eat で「何か食べるもの」になります。'
      },
      {
        type: 'order',
        ja: '彼女はその少年たちに英語を教えました。',
        words: ['She', 'taught', 'the', 'boys', 'English.'],
        answer: 'She taught the boys English.',
        explain: 'teach ＋ 人(the boys) ＋ モノ(English) の SVOO の語順です。'
      }
    ]
  },
  {
    id: 'g2_u5',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 5',
    title: '助動詞 must / have to / should と It is ~ to',
    subtitle: '義務・禁止・不要・助言 / It is 形容詞 (for 人) to V',
    tagClass: 'indigo',
    lesson: {
      summary: '「〜しなければならない（must / have to）」「〜すべき（should）」の使い分けと、高校入試超頻出の「It is 形容詞 (for 人) to V（〜することは…だ）」構文をマスターしよう！',
      formulas: [
        { label: '義務・助言', blocks: [{ text: 'S', role: 's' }, { text: 'must / have to / should', role: 'aux' }, { text: '動詞の原形', role: 'v' }] },
        { label: '禁止 vs 不要', blocks: [{ text: 'must not = 禁止', role: 'wh' }, { text: "don't have to = 不要", role: 'conj' }] },
        { label: 'It is ~ (for 人) to V', blocks: [{ text: 'It is', role: 's' }, { text: 'important', role: 'c' }, { text: '(for us)', role: 'm' }, { text: 'to stay safe.', role: 'o' }] }
      ],
      points: [
        'must と have to は肯定文ではどちらも「〜しなければならない」（主語が三人称単数なら has to、過去形は had to）。',
        '超重要！must not（〜してはいけない＝禁止）と don\'t have to（〜しなくてもよい＝不要）は意味がまったく違います！',
        'should（〜すべきだ）/ shouldn\'t（〜すべきではない）はやさしいアドバイスに使います。',
        '【形式主語 It】「〜することは…だ」と言うとき、仮の主語 It を文頭に置き、後ろに to ＋ 動詞の原形 を続けます。動作主は「for ＋ 目的格（for me / for us）」。'
      ],
      table: {
        headers: ['表現', '意味', '例文'],
        rows: [
          ['must / have to', '〜しなければならない', 'You must wear a seatbelt.'],
          ['must not', '〜してはいけない（禁止）', 'You must not use your phone here.'],
          ["don't have to", '〜しなくてもよい（不要）', "You don't have to hurry."],
          ['It is 形容詞 (for 人) to V', '（人にとって）〜することは…だ', 'It is important for us to prepare.']
        ]
      },
      examples: [
        { en: 'She has to get up early tomorrow.', ja: '彼女は明日早く起きなければなりません。', highlight: 'has to' },
        { en: "You don't have to finish it today.", ja: '今日それを終えなくてもいいですよ。', highlight: "don't have to" },
        { en: 'It is important for us to know the safety rules.', ja: '私たちにとって安全ルールを知ることは大切です。', highlight: 'It is important for us to' }
      ],
      pitfall: {
        bad: 'You must not go to school on Sunday. / It is easy to me to swim.',
        good: "You don't have to go to school on Sunday. / It is easy for me to swim.",
        note: '「不要」は don\'t have to！形式主語 It の「〜にとって」は to me ではなく for me を使います。'
      }
    },
    checks: [
      {
        q: '「ここで泳いではいけません（禁止）」を表す正しい表現はどれ？',
        choices: ['You must not swim here.', "You don't have to swim here.", 'You have not to swim here.'],
        answer: 'You must not swim here.',
        explain: '禁止「〜してはいけない」は must not ＋ 原形 です。'
      },
      {
        q: '「急がなくてもいいですよ（不要）」を表す正しい表現はどれ？',
        choices: ["You don't have to hurry.", 'You must not hurry.', 'You should not hurry.'],
        answer: "You don't have to hurry.",
        explain: '不要「〜しなくてよい」は don\'t have to ＋ 原形 です。'
      },
      {
        q: '「彼にとって漢字を読むことは難しい」の空欄：It is difficult ___ him to read kanji.',
        choices: ['for', 'to', 'of'],
        answer: 'for',
        explain: 'It is ＋ 形容詞 ＋ for ＋ 人 ＋ to V が基本形です（kind/nice など人柄を表すときのみ of）。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'You ___ talk loudly in the library.',
        ja: '図書館で大声で話してはいけません。',
        choices: ['must not', "don't have to", 'have to', 'should'],
        answer: 'must not',
        explain: '禁止「〜してはいけない」なので must not を選びます。'
      },
      {
        type: 'choice',
        prompt: 'It is fun ___ soccer with my friends.',
        ja: '友だちとサッカーをすることは楽しいです。',
        choices: ['to play', 'play', 'played', 'plays'],
        answer: 'to play',
        explain: 'It is ＋ 形容詞 ＋ to ＋ 動詞の原形 の構文です。'
      },
      {
        type: 'order',
        ja: 'あなたはもっと野菜を食べるべきです。',
        words: ['You', 'should', 'eat', 'more', 'vegetables.'],
        answer: 'You should eat more vegetables.',
        explain: 'You should ＋ 原形(eat) ＋ more vegetables の語順です。'
      },
      {
        type: 'input',
        prompt: 'She ___ to practice the piano every day.',
        ja: '彼女は毎日ピアノを練習しなければなりません。',
        answer: 'has',
        altAnswers: ['has'],
        hint: '主語が She なので have を三単現に変えよう',
        explain: '三人称単数現在なので has to になります。'
      },
      {
        type: 'order',
        ja: '私にとって朝早く起きることは簡単ではありません。',
        words: ['It', 'is', 'not', 'easy', 'for', 'me', 'to', 'get', 'up', 'early.'],
        answer: 'It is not easy for me to get up early.',
        explain: 'It is not easy ＋ for me ＋ to get up early の語順です。'
      }
    ]
  },
  {
    id: 'g2_u6',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 6',
    title: '不定詞（副詞的用法）と接続詞 because',
    subtitle: '〜するために（目的）/ 〜して（感情の原因）/ 〜なので',
    tagClass: 'indigo',
    lesson: {
      summary: '不定詞の3つ目の用法「副詞的用法（目的・感情の原因）」と、理由をしっかり述べる接続詞 because を身につけよう。',
      formulas: [
        { label: '目的（〜するために）', blocks: [{ text: 'I went to the park', role: 's' }, { text: 'to play tennis.', role: 'm' }] },
        { label: '感情の原因（〜して）', blocks: [{ text: 'I am glad', role: 's' }, { text: 'to see you.', role: 'm' }] },
        { label: '接続詞 because', blocks: [{ text: 'I like summer', role: 's' }, { text: 'because', role: 'conj' }, { text: 'I can swim.', role: 'v' }] }
      ],
      points: [
        '不定詞の副詞的用法①【目的】：動詞の後ろに to＋原形 を置き「〜するために」を表します（Why ~? の答えにも使える！）。',
        '不定詞の副詞的用法②【感情の原因】：glad / happy / sad / surprised などの感情形容詞の後ろに to＋原形 を置き「〜して（うれしい・悲しい）」を表します。',
        '接続詞 because は「〜なので」と理由の文をつなぎます。Why ~? に対して Because ~. と答えるのも定番です。'
      ],
      examples: [
        { en: 'She went to Australia to study English.', ja: '彼女は英語を勉強するためにオーストラリアへ行きました。', highlight: 'to study' },
        { en: 'I was surprised to hear the news.', ja: '私はそのニュースを聞いて驚きました。', highlight: 'surprised to hear' },
        { en: 'He was late because he missed the bus.', ja: 'バスに乗り遅れたので、彼は遅刻しました。', highlight: 'because' }
      ],
      pitfall: {
        bad: 'I went to the library for study math.',
        good: 'I went to the library to study math.',
        note: '「〜するために」＋動詞のときは for ではなく不定詞の to ＋ 原形 を使います！'
      }
    },
    checks: [
      {
        q: 'I went to the station to meet my uncle. の to meet の意味はどれ？',
        choices: ['会うために（目的）', '会うこと（名詞的）', '会うための駅（形容詞的）'],
        answer: '会うために（目的）',
        explain: '「叔父に会うために駅へ行った」という動作の目的を表す副詞的用法です。'
      },
      {
        q: 'I am happy to see you again. の to see は何を表している？',
        choices: ['感情（happy）の原因・理由', '動詞の目的語（〜すること）', '直前の名詞を後ろから修飾'],
        answer: '感情（happy）の原因・理由',
        explain: '感情を表す形容詞 happy の後ろの不定詞は「〜して（うれしい）」という原因を表します。'
      },
      {
        q: 'because と so の使い方の違いとして正しいものは？',
        choices: ['because の後ろに理由、so の後ろに結果が来る', 'because と so は同じ文に両方並べて使う', 'because の後ろは動詞の原形だけ置く'],
        answer: 'because の後ろに理由、so の後ろに結果が来る',
        explain: '英語では because と so を同時に使いません。because の後ろが理由、so の後ろが結果です。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'I got up early ___ catch the first train.',
        ja: '始発電車に乗るために早く起きました。',
        choices: ['to', 'for', 'at', 'of'],
        answer: 'to',
        explain: '動詞 catch の前で「〜するために」を表すので不定詞 to を使います。'
      },
      {
        type: 'choice',
        prompt: 'I stayed home ___ I had a cold.',
        ja: '風邪をひいていたので家にいました。',
        choices: ['because', 'before', 'after', 'until'],
        answer: 'because',
        explain: '後ろに理由（I had a cold）が続いているので接続詞 because を選びます。'
      },
      {
        type: 'order',
        ja: '私はあなたにまた会えてうれしいです。',
        words: ['I', 'am', 'glad', 'to', 'see', 'you', 'again.'],
        answer: 'I am glad to see you again.',
        explain: 'I am glad（感情）＋ to see you again（原因）の語順です。'
      },
      {
        type: 'input',
        prompt: 'She was sad to ___ goodbye to her friends.',
        ja: '彼女は友だちにさよならを言って悲しかった。（say を使って）',
        answer: 'say',
        altAnswers: ['say'],
        hint: 'to の後ろは動詞の原形！',
        explain: 'sad to say で「言って悲しい」。to の後ろは原形 say です。'
      },
      {
        type: 'order',
        ja: '私は本を借りるために図書館へ行きました。',
        words: ['I', 'went', 'to', 'the', 'library', 'to', 'borrow', 'a', 'book.'],
        answer: 'I went to the library to borrow a book.',
        explain: 'I went to the library ＋ to borrow a book（借りるために）の語順です。'
      }
    ]
  },
  {
    id: 'g2_u7',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 7',
    title: '比較級・最上級・as ~ as',
    subtitle: '-er than / the -est / more・most / 同等比較',
    tagClass: 'indigo',
    lesson: {
      summary: '2つを比べる「比較級」、3つ以上で1番を表す「最上級」、同じくらいを表す「as ~ as」のルールと不規則変化を完全整理しよう。',
      formulas: [
        { label: '比較級（2つ）', blocks: [{ text: 'A is', role: 's' }, { text: 'taller / more popular', role: 'c' }, { text: 'than B.', role: 'm' }] },
        { label: '最上級（3つ以上）', blocks: [{ text: 'A is', role: 's' }, { text: 'the tallest / most popular', role: 'c' }, { text: 'in / of ...', role: 'm' }] },
        { label: '同等比較', blocks: [{ text: 'A is', role: 's' }, { text: 'as tall as', role: 'c' }, { text: 'B.', role: 'm' }] }
      ],
      points: [
        '短い語は -er / the -est（tall→taller→tallest, big→bigger→biggest, easy→easier→easiest）。',
        '長い語（popular, interesting, famous, beautiful など）は more ~ / the most ~ を使います。',
        '不規則変化は暗記必須：good/well → better → best、many/much → more → most、bad → worse → worst。',
        '最上級の後ろの範囲：場所・集団（単数）なら in（in Japan / in my class）、数や複数名詞なら of（of the three / of all）。',
        'as ＋ 原級 ＋ as で「〜と同じくらい…」。not as ~ as で「〜ほど…ではない」。'
      ],
      examples: [
        { en: 'Mt. Fuji is higher than any other mountain in Japan.', ja: '富士山は日本のどの他の山よりも高いです。', highlight: 'higher than' },
        { en: 'Soccer is the most popular sport in the world.', ja: 'サッカーは世界で最も人気のあるスポーツです。', highlight: 'the most popular' },
        { en: 'Ken can run as fast as his brother.', ja: 'ケンはお兄さんと同じくらい速く走れます。', highlight: 'as fast as' }
      ],
      pitfall: {
        bad: 'She is the tallest of her class. / He is as taller as me.',
        good: 'She is the tallest in her class. / He is as tall as me.',
        note: '場所・集団（class）の前は in！as ~ as の間は比較級ではなく必ず「原級（tall）」！'
      }
    },
    checks: [
      {
        q: 'as ___ as の間に入れる形容詞・副詞の形はどれ？',
        choices: ['原級（元の形：tall / fast など）', '比較級（taller / faster）', '最上級（tallest / fastest）'],
        answer: '原級（元の形：tall / fast など）',
        explain: 'as ＋ 原級 ＋ as がルールです。'
      },
      {
        q: '最上級の後ろに「3人の中で（the three）」を続けるときの前置詞は？',
        choices: ['of', 'in', 'at'],
        answer: 'of',
        explain: '数や複数名詞（of the three / of all）には of、場所・集団（in Japan / in our class）には in を使います。'
      },
      {
        q: 'good / well の比較級・最上級の組み合わせとして正しいのは？',
        choices: ['better — best', 'gooder — goodest', 'more good — most good'],
        answer: 'better — best',
        explain: 'good / well は不規則変化で better — best になります。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'This book is ___ than that one.',
        ja: 'この本はあの本よりも面白いです。',
        choices: ['more interesting', 'interestinger', 'most interesting', 'interesting'],
        answer: 'more interesting',
        explain: 'interesting は長い語なので比較級は more interesting にします。'
      },
      {
        type: 'choice',
        prompt: 'Ken is the ___ runner in our school.',
        ja: 'ケンは私たちの学校で一番速いランナーです。',
        choices: ['fastest', 'faster', 'fast', 'most fast'],
        answer: 'fastest',
        explain: 'the の後ろ＋in our school（範囲）なので最上級 fastest を使います。'
      },
      {
        type: 'order',
        ja: '私は3つの教科の中で英語が一番好きです。',
        words: ['I', 'like', 'English', 'the', 'best', 'of', 'the', 'three', 'subjects.'],
        answer: 'I like English the best of the three subjects.',
        explain: 'like ~ (the) best で「一番好き」。範囲が複数なので of を使います。'
      },
      {
        type: 'input',
        prompt: 'This river is as ___ as that one.',
        ja: 'この川はあの川と同じくらい長いです。（long を使って）',
        answer: 'long',
        altAnswers: ['long'],
        hint: 'as ~ as の間は元の形（原級）！',
        explain: 'as ＋ 原級(long) ＋ as で「〜と同じくらい長い」です。'
      },
      {
        type: 'order',
        ja: '犬と猫ではどちらがより好きですか？',
        words: ['Which', 'do', 'you', 'like', 'better,', 'dogs', 'or', 'cats?'],
        answer: 'Which do you like better, dogs or cats?',
        explain: '2つから選ぶときは Which do you like better, A or B? を使います。'
      }
    ]
  },
  {
    id: 'g2_u8',
    grade: 'g2',
    unitLabel: 'Here We Go! 2 — Unit 8',
    title: '受動態（受け身）と SVOC (make / call / want 人 to)',
    subtitle: 'be + 過去分詞 / make O C / call A B / want 人 to V',
    tagClass: 'indigo',
    lesson: {
      summary: '中2の総仕上げ！「〜される（受動態）」と、目的語を説明するSVOC（第5文型：make / call / want 人 to）をマスターしよう。',
      formulas: [
        { label: '受動態（受け身）', blocks: [{ text: 'S', role: 's' }, { text: 'be動詞', role: 'v' }, { text: '過去分詞', role: 'v' }, { text: '(by ~).', role: 'm' }] },
        { label: 'make / call (SVOC)', blocks: [{ text: 'Music', role: 's' }, { text: 'makes', role: 'v' }, { text: 'me (O)', role: 'o' }, { text: 'happy (C).', role: 'c' }] },
        { label: 'want + 人 + to V', blocks: [{ text: 'I', role: 's' }, { text: 'want', role: 'v' }, { text: 'you', role: 'o' }, { text: 'to join us.', role: 'c' }] }
      ],
      points: [
        '受動態は「be動詞（am/are/is/was/were）＋ 過去分詞」で「〜される」。行為者を示すときは by ~ をつけます。',
        '受動態の疑問文は be動詞を前に出し、否定文は be動詞の後ろに not を置きます。',
        'make ＋ O ＋ 形容詞（Oを〜にする）、call ＋ A ＋ B（AをBと呼ぶ）は O＝C の関係になる第5文型(SVOC)です。',
        'want ＋ 人 ＋ to ＋ 動詞の原形 で「人に〜してほしい」（tell / ask ＋ 人 ＋ to V も同じ型！）。'
      ],
      examples: [
        { en: 'This temple was built 400 years ago.', ja: 'このお寺は400年前に建てられました。', highlight: 'was built' },
        { en: 'Everyone calls him "Taka."', ja: 'みんな彼を「タカ」と呼びます。', highlight: 'calls him "Taka."' },
        { en: 'I want you to read this book.', ja: '私はあなたにこの本を読んでほしいです。', highlight: 'want you to read' }
      ],
      pitfall: {
        bad: 'English is speak in many countries. / This song makes me happily.',
        good: 'English is spoken in many countries. / This song makes me happy.',
        note: '受動態は「過去分詞（spoken）」！make O C の C には副詞ではなく「形容詞（happy）」を置きます。'
      }
    },
    checks: [
      {
        q: '受動態（〜される）の基本の形として正しいのはどれ？',
        choices: ['be動詞 ＋ 過去分詞', 'be動詞 ＋ 過去形', 'have ＋ 過去分詞'],
        answer: 'be動詞 ＋ 過去分詞',
        explain: '受動態は必ず「be動詞 ＋ 過去分詞」で作ります（have + 過去分詞は現在完了）。'
      },
      {
        q: '「その知らせは私をうれしくさせた」として正しい文は？',
        choices: ['The news made me happy.', 'The news made me happily.', 'The news made to me happy.'],
        answer: 'The news made me happy.',
        explain: 'make ＋ O ＋ 形容詞(C) なので happy を使います。'
      },
      {
        q: '「私はあなたに来てほしい」を英語で表すと？',
        choices: ['I want you to come.', 'I want you come.', 'I want to you come.'],
        answer: 'I want you to come.',
        explain: '「人に〜してほしい」は want ＋ 人 ＋ to ＋ 動詞の原形 です。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'This song is ___ by many young people.',
        ja: 'この歌は多くの若者に愛されています。',
        choices: ['loved', 'love', 'loving', 'loves'],
        answer: 'loved',
        explain: 'be動詞 is の後ろで「愛されている（受動態）」なので過去分詞 loved にします。'
      },
      {
        type: 'choice',
        prompt: 'My mother wanted me ___ my room.',
        ja: '母は私に部屋を掃除してほしいと思いました。',
        choices: ['to clean', 'clean', 'cleaning', 'cleaned'],
        answer: 'to clean',
        explain: 'want ＋ 人 ＋ to ＋ 原形 で「人に〜してほしい」です（ask / tell も同じ型）。'
      },
      {
        type: 'order',
        ja: 'この本は夏目漱石によって書かれました。',
        words: ['This', 'book', 'was', 'written', 'by', 'Natsume', 'Soseki.'],
        answer: 'This book was written by Natsume Soseki.',
        explain: '過去の受動態 was written ＋ by ~ の語順です。'
      },
      {
        type: 'input',
        prompt: 'Japanese is ___ in Japan.',
        ja: '日本語は日本で話されています。（speak を使って）',
        answer: 'spoken',
        altAnswers: ['spoken'],
        hint: 'speak - spoke - [？]（過去分詞を入力しよう）',
        explain: 'speak の過去分詞は spoken です。'
      },
      {
        type: 'order',
        ja: 'その映画は私たちを悲しくさせました。',
        words: ['The', 'movie', 'made', 'us', 'sad.'],
        answer: 'The movie made us sad.',
        explain: 'make ＋ O(us) ＋ C(sad) の SVOC の語順です。'
      }
    ]
  }
];

/* ドパブン (DOPABUN) - 中学1年 文法データ (光村図書『Here We Go! 1』準拠) */
window.DopabunG1 = [
  {
    id: 'g1_u1',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 1',
    title: 'be動詞・一般動詞・助動詞can',
    subtitle: 'I am ~ / I like ~ / I can ~ と否定文',
    tagClass: '',
    lesson: {
      summary: '英語の文は「主語＋動詞」でスタートします。「〜です（be動詞）」「〜する（一般動詞）」「〜できる（can）」の3つの基本型と、それぞれの否定文の作り方を整理しよう。',
      formulas: [
        { label: 'be動詞（＝イコール）', blocks: [{ text: 'I', role: 's' }, { text: 'am (not)', role: 'v' }, { text: 'a student.', role: 'c' }] },
        { label: '一般動詞（動き・好み）', blocks: [{ text: 'I', role: 's' }, { text: "(don't) like", role: 'v' }, { text: 'soccer.', role: 'o' }] },
        { label: '助動詞 can（できる）', blocks: [{ text: 'I', role: 's' }, { text: "can (can't)", role: 'aux' }, { text: 'swim', role: 'v' }, { text: 'well.', role: 'm' }] }
      ],
      points: [
        'be動詞（am / are / is）は「主語＝後ろの言葉」をつなぎます。否定文は be動詞のすぐ後ろに not を置きます。',
        '一般動詞（like / play / have など）の否定文は、動詞の前に don\'t (do not) を置きます。',
        '助動詞 can（〜できる）の後ろは必ず「動詞の原形」！否定文は can\'t (cannot) を使います。'
      ],
      table: {
        headers: ['文のタイプ', '肯定文（〜です/する）', '否定文（〜ではない/しない）'],
        rows: [
          ['be動詞', 'I am from Japan.', 'I am not from Tokyo.'],
          ['一般動詞', 'I play tennis.', "I don't play tennis."],
          ['助動詞 can', 'I can cook curry.', "I can't cook curry."]
        ]
      },
      examples: [
        { en: 'I am a junior high school student.', ja: '私は中学生です。', highlight: 'am' },
        { en: "I don't like spicy food.", ja: '私は辛い食べ物が好きではありません。', highlight: "don't like" },
        { en: 'I can play the guitar well.', ja: '私はギターを上手に弾けます。', highlight: 'can play' }
      ],
      pitfall: {
        bad: 'I am like music.',
        good: 'I like music.',
        note: '1つの文に be動詞（am）と一般動詞（like）をそのまま並べるのはNG！'
      }
    },
    checks: [
      {
        q: '「私はサッカーが好きです」を英語にするとき、am と like を両方使って I am like soccer. とする。',
        choices: ['○（正しい）', '×（まちがい）'],
        answer: '×（まちがい）',
        explain: '一般動詞 like を使うときは be動詞 am は不要です。正しくは I like soccer. です。'
      },
      {
        q: '一般動詞の文 I play baseball. を否定文にするとき、どこに何を置く？',
        choices: ['play の前に don\'t を置く', 'play の後ろに not を置く', 'I の後ろに am not を置く'],
        answer: 'play の前に don\'t を置く',
        explain: '一般動詞の否定文は「動詞の前に don\'t」がルールです（I don\'t play baseball.）。'
      },
      {
        q: '助動詞 can の後ろに置く動詞の形はどれ？',
        choices: ['動詞の原形', '動詞の -ing 形', 'be動詞を必ずつける'],
        answer: '動詞の原形',
        explain: '助動詞 can の後ろはいつでも動詞の原形（I can swim.）になります。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'I ___ from Saga.',
        ja: '私は佐賀の出身です。',
        choices: ['am', 'do', 'can', 'play'],
        answer: 'am',
        explain: '「〜の出身です」は be動詞を使って I am from ~ と表します。'
      },
      {
        type: 'choice',
        prompt: 'I ___ eat natto. I dislike it.',
        ja: '私は納豆を食べません。苦手なんです。',
        choices: ["don't", 'am not', 'not', "aren't"],
        answer: "don't",
        explain: '一般動詞 eat の否定文なので don\'t を使います。'
      },
      {
        type: 'order',
        ja: '私は英語を上手に話せます。',
        words: ['I', 'can', 'speak', 'English', 'well.'],
        answer: 'I can speak English well.',
        explain: '主語(I)＋助動詞(can)＋動詞の原形(speak)＋目的語(English)＋副詞(well)の語順です。'
      },
      {
        type: 'input',
        prompt: 'I ___ play the piano, but I can sing.',
        ja: '私はピアノを弾けませんが、歌うことはできます。',
        answer: "can't",
        altAnswers: ['cannot', 'can not'],
        hint: '「〜できない」を短縮形1語（またはcannot）で入力しよう',
        explain: '「〜できない」は can\'t（または cannot）を使います。'
      },
      {
        type: 'order',
        ja: '私は日曜日に学校へ行きません。',
        words: ['I', "don't", 'go', 'to', 'school', 'on', 'Sundays.'],
        answer: "I don't go to school on Sundays.",
        explain: '一般動詞 go の前に don\'t を置き、最後に「日曜日に（on Sundays）」を続けます。'
      }
    ]
  },
  {
    id: 'g1_u2',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 2',
    title: 'be動詞・一般動詞・canの疑問文',
    subtitle: 'Are you ~? / Do you ~? / Can you ~?',
    tagClass: '',
    lesson: {
      summary: '相手に「〜ですか？」「〜しますか？」「〜できますか？」と質問する疑問文と、Yes / No での答え方をセットでマスターしよう。',
      formulas: [
        { label: 'be動詞の疑問文', blocks: [{ text: 'Are', role: 'v' }, { text: 'you', role: 's' }, { text: 'in the soccer club?', role: 'm' }] },
        { label: '一般動詞の疑問文', blocks: [{ text: 'Do', role: 'aux' }, { text: 'you', role: 's' }, { text: 'play', role: 'v' }, { text: 'tennis?', role: 'o' }] },
        { label: 'canの疑問文', blocks: [{ text: 'Can', role: 'aux' }, { text: 'you', role: 's' }, { text: 'cook', role: 'v' }, { text: 'well?', role: 'm' }] }
      ],
      points: [
        'be動詞の疑問文は、be動詞（Are）を主語（you）の前に出します。答えも be動詞（Yes, I am. / No, I\'m not.）。',
        '一般動詞の疑問文は、文頭に Do をつけます。答えも do（Yes, I do. / No, I don\'t.）。',
        'can の疑問文は、Can を主語の前に出します。答えも can（Yes, I can. / No, I can\'t.）。',
        'ポイント：「聞かれた言葉（Are / Do / Can）と同じ仲間で答える！」'
      ],
      examples: [
        { en: 'Are you a member of the brass band?', ja: 'あなたは吹奏楽部員ですか？', highlight: 'Are you' },
        { en: 'Do you practice every day? — Yes, I do.', ja: '毎日練習しますか？ — はい、します。', highlight: 'Do you' },
        { en: 'Can you run fast? — No, I can\'t.', ja: '速く走れますか？ — いいえ、走れません。', highlight: 'Can you' }
      ],
      pitfall: {
        bad: 'Do you a student? / Are you like dogs?',
        good: 'Are you a student? / Do you like dogs?',
        note: '一般動詞があるなら Do、一般動詞がなければ Are を使おう！'
      }
    },
    checks: [
      {
        q: 'Can you swim? と聞かれたときの「はい、できます」の答え方はどれ？',
        choices: ['Yes, I can.', 'Yes, I do.', 'Yes, I am.'],
        answer: 'Yes, I can.',
        explain: 'Can で聞かれたら can を使って Yes, I can. と答えます。'
      },
      {
        q: '一般動詞の文 You like cats. を疑問文にするには？',
        choices: ['文頭に Do をつける', 'You と like を入れ替える', '文頭に Are をつける'],
        answer: '文頭に Do をつける',
        explain: '一般動詞の疑問文は文頭に Do を置いて Do you like cats? にします。'
      },
      {
        q: 'Are you busy today? の「いいえ、ちがいます」の答え方は？',
        choices: ["No, I'm not.", "No, I don't.", "No, I can't."],
        answer: "No, I'm not.",
        explain: 'be動詞 Are で聞かれているので be動詞で No, I\'m not. と答えます。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: '___ you play basketball after school?',
        ja: 'あなたは放課後にバスケットボールをしますか？',
        choices: ['Do', 'Are', 'Is', 'Am'],
        answer: 'Do',
        explain: '一般動詞 play があるので文頭に Do を置きます。'
      },
      {
        type: 'choice',
        prompt: '___ you a music fan? — Yes, I am.',
        ja: 'あなたは音楽ファンですか？ — はい、そうです。',
        choices: ['Are', 'Do', 'Can', 'Have'],
        answer: 'Are',
        explain: '答えが Yes, I am. なので be動詞の疑問文 Are you ~? です。'
      },
      {
        type: 'order',
        ja: 'あなたは日本の歌を歌えますか？',
        words: ['Can', 'you', 'sing', 'Japanese', 'songs?'],
        answer: 'Can you sing Japanese songs?',
        explain: 'Can ＋ 主語(you) ＋ 動詞の原形(sing) ＋ 目的語(Japanese songs)の語順です。'
      },
      {
        type: 'input',
        prompt: 'Do you study math every day? — No, I ___.',
        ja: '毎日数学を勉強しますか？ — いいえ、しません。',
        answer: "don't",
        altAnswers: ['do not'],
        hint: 'Do で聞かれた否定の答え（短縮形1語）',
        explain: 'Do で聞かれたので No, I don\'t. と答えます。'
      },
      {
        type: 'order',
        ja: 'あなたは動物が好きですか？',
        words: ['Do', 'you', 'like', 'animals?'],
        answer: 'Do you like animals?',
        explain: '一般動詞 like の疑問文なので Do を文頭に置きます。'
      }
    ]
  },
  {
    id: 'g1_u3',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 3',
    title: '疑問詞 What・How / like ~ing / want to',
    subtitle: 'What do you ~? / How many ~? / 〜したい・〜することが好き',
    tagClass: '',
    lesson: {
      summary: '「何・いくつ」と具体的にたずねる疑問詞と、「〜することが好き（like ~ing）」「〜したい（want to）」の表現を身につけよう。',
      formulas: [
        { label: 'What の疑問文', blocks: [{ text: 'What (sport)', role: 'wh' }, { text: 'do', role: 'aux' }, { text: 'you', role: 's' }, { text: 'like?', role: 'v' }] },
        { label: 'like + ~ing', blocks: [{ text: 'I', role: 's' }, { text: 'like', role: 'v' }, { text: 'swimming.', role: 'o' }] },
        { label: 'want to + 原形', blocks: [{ text: 'I', role: 's' }, { text: 'want to', role: 'v' }, { text: 'visit', role: 'v' }, { text: 'Kyoto.', role: 'o' }] }
      ],
      points: [
        'What（何）や What + 名詞（何の〜）、How many + 名詞の複数形（いくつの〜）は文頭に置きます。',
        '疑問詞の後ろは「do you ~?」など疑問文の語順になります。Yes / No では答えません。',
        'like + 動詞のing形 で「〜することが好き」、want to + 動詞の原形 で「〜したい」を表します。'
      ],
      examples: [
        { en: 'What food do you like? — I like ramen.', ja: '何の食べ物が好きですか？ — ラーメンが好きです。', highlight: 'What food' },
        { en: 'How many books do you have?', ja: 'あなたは本を何冊持っていますか？', highlight: 'How many books' },
        { en: 'I want to go to Okinawa this summer.', ja: '私は今年の夏、沖縄に行きたいです。', highlight: 'want to go' }
      ],
      pitfall: {
        bad: 'How many pen do you have?',
        good: 'How many pens do you have?',
        note: 'How many の後ろの名詞は必ず「複数形（-s）」にするのがテストの定番！'
      }
    },
    checks: [
      {
        q: 'How many のすぐ後ろに置く名詞の形として正しいものはどれ？',
        choices: ['複数形（pens / books など）', '単数形（pen / book など）', '冠詞 a をつけた単数形（a pen）'],
        answer: '複数形（pens / books など）',
        explain: 'How many は数をたずねるので、後ろの名詞は必ず複数形にします。'
      },
      {
        q: '「私は料理をしたいです」を表すとき、want to の後ろに置くのは？',
        choices: ['cook（動詞の原形）', 'cooking（ing形）', 'cooked（過去形）'],
        answer: 'cook（動詞の原形）',
        explain: 'want to の後ろは必ず動詞の原形（I want to cook.）になります。'
      },
      {
        q: 'What do you do on Sundays? に答えるとき、Yes, I do. で始めてよい。',
        choices: ['×（まちがい）', '○（正しい）'],
        answer: '×（まちがい）',
        explain: 'What などの疑問詞で始まる質問には Yes / No は使わず、具体的な内容で答えます。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: '___ subject do you like best?',
        ja: 'あなたはどの教科が一番好きですか？',
        choices: ['What', 'Who', 'Where', 'When'],
        answer: 'What',
        explain: '「何の教科」とたずねるので What subject を使います。'
      },
      {
        type: 'choice',
        prompt: 'I want ___ a new bike.',
        ja: '私は新しい自転車を買いたいです。',
        choices: ['to buy', 'buying', 'buy', 'buys'],
        answer: 'to buy',
        explain: '「〜したい」は want to ＋ 動詞の原形 です。'
      },
      {
        type: 'order',
        ja: 'あなたはCDを何枚持っていますか？',
        words: ['How', 'many', 'CDs', 'do', 'you', 'have?'],
        answer: 'How many CDs do you have?',
        explain: 'How many ＋ 複数名詞(CDs) ＋ do you have? の語順です。'
      },
      {
        type: 'input',
        prompt: 'I like ___ pictures in the park.',
        ja: '私は公園で写真を撮るのが好きです。（take を使って）',
        answer: 'taking',
        altAnswers: ['to take'],
        hint: 'e で終わる動詞を ing 形にするときは e をとって ing！',
        explain: 'like + ~ing で「〜することが好き」。take は e をとって taking にします。'
      },
      {
        type: 'order',
        ja: 'あなたは週末に何をしたいですか？',
        words: ['What', 'do', 'you', 'want', 'to', 'do', 'on', 'the', 'weekend?'],
        answer: 'What do you want to do on the weekend?',
        explain: 'What ＋ do you want to do（何をしたいか）＋ on the weekend の語順です。'
      }
    ]
  },
  {
    id: 'g1_u4',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 4',
    title: '3人称のbe動詞 (is) と Who',
    subtitle: 'He / She / This / That is ~ と疑問文・否定文',
    tagClass: '',
    lesson: {
      summary: 'I（私）と you（あなた）以外の「1人・1つ」を主語にするときは be動詞の is を使います。また「だれ？」とたずねる Who も覚えよう。',
      formulas: [
        { label: '肯定文', blocks: [{ text: 'He / She / This', role: 's' }, { text: 'is', role: 'v' }, { text: 'my friend.', role: 'c' }] },
        { label: '疑問文', blocks: [{ text: 'Is', role: 'v' }, { text: 'she', role: 's' }, { text: 'from Canada?', role: 'm' }] },
        { label: 'Who の疑問文', blocks: [{ text: 'Who', role: 'wh' }, { text: 'is', role: 'v' }, { text: 'that boy?', role: 's' }] }
      ],
      points: [
        '主語が He / She / It / This / That / 1人の名前（Ken など）のとき、be動詞は is を使います。',
        '否定文は is not（短縮形 isn\'t）、疑問文は Is を主語の前に出します。',
        'This is ~? / That is ~? の質問には、答えの主語を it に言い換えて Yes, it is. / No, it isn\'t. と答えます。',
        'Who is ~? は「〜はだれですか？」と人をたずねる表現です。'
      ],
      examples: [
        { en: 'This is Ms. Green. She is our English teacher.', ja: 'こちらはグリーン先生です。私たちの英語の先生です。', highlight: 'This is / She is' },
        { en: 'Is that your bag? — Yes, it is.', ja: 'あれはあなたのかばんですか？ — はい、そうです。', highlight: 'Is that / it is' },
        { en: 'Who is that man? — He is my uncle.', ja: 'あの男性はだれですか？ — 私の叔父です。', highlight: 'Who is' }
      ],
      pitfall: {
        bad: 'Is this your pen? — Yes, this is.',
        good: 'Is this your pen? — Yes, it is.',
        note: 'this / that で聞かれたら、答えでは代名詞 it に変えるのがルール！'
      }
    },
    checks: [
      {
        q: 'Is that your notebook? に「はい、そうです」と答える正しい文は？',
        choices: ['Yes, it is.', 'Yes, that is.', 'Yes, he is.'],
        answer: 'Yes, it is.',
        explain: 'this / that で聞かれたら答えの主語は it を使います。'
      },
      {
        q: '主語が Ken（1人の名前）のとき、使う be動詞はどれ？',
        choices: ['is', 'am', 'are'],
        answer: 'is',
        explain: 'I でも you でもない1人（3人称単数）の主語には is を使います。'
      },
      {
        q: '「あの女の子はだれですか？」と人をたずねる疑問詞はどれ？',
        choices: ['Who', 'What', 'Where'],
        answer: 'Who',
        explain: '人をたずねるときは Who を使います（Who is that girl?）。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: '___ is that woman? — She is my aunt.',
        ja: 'あの女性はだれですか？ — 私の叔母です。',
        choices: ['Who', 'What', 'Where', 'How'],
        answer: 'Who',
        explain: '人（my aunt）を答えているので疑問詞は Who です。'
      },
      {
        type: 'choice',
        prompt: 'Is Ken from Australia? — No, ___ isn\'t.',
        ja: 'ケンはオーストラリア出身ですか？ — いいえ、ちがいます。',
        choices: ['he', 'Ken', 'it', 'she'],
        answer: 'he',
        explain: '答えの文では Ken を代名詞の he に言い換えます。'
      },
      {
        type: 'order',
        ja: 'こちらは私の新しい友だちのハジンです。',
        words: ['This', 'is', 'my', 'new', 'friend,', 'Hajin.'],
        answer: 'This is my new friend, Hajin.',
        explain: '人を紹介するときも This is ~（こちらは〜です）を使います。'
      },
      {
        type: 'input',
        prompt: 'She ___ not a teacher. She is a student.',
        ja: '彼女は先生ではありません。生徒です。',
        answer: 'is',
        altAnswers: ['is'],
        hint: '主語 She に合う be動詞を1語入力しよう',
        explain: '主語が She なので be動詞は is（否定文 is not）になります。'
      },
      {
        type: 'order',
        ja: 'あなたの弟さんは背が高いですか？',
        words: ['Is', 'your', 'brother', 'tall?'],
        answer: 'Is your brother tall?',
        explain: 'be動詞の疑問文なので Is を主語 your brother の前に出します。'
      }
    ]
  },
  {
    id: 'g1_u5',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 5',
    title: 'Where・When・Whose と命令文・Let\'s',
    subtitle: '場所・時・所有者の質問と「〜しなさい / 〜しよう」',
    tagClass: '',
    lesson: {
      summary: '場所（Where）・時（When）・だれのもの（Whose）をたずねる疑問文と、動詞の原形から始める命令文・Let\'s の文をマスターしよう。',
      formulas: [
        { label: 'Where / When', blocks: [{ text: 'Where / When', role: 'wh' }, { text: 'is / do', role: 'aux' }, { text: 'S ...?', role: 's' }] },
        { label: '命令文 / 禁止', blocks: [{ text: "(Please / Don't)", role: 'aux' }, { text: '動詞の原形', role: 'v' }, { text: '...', role: 'o' }] },
        { label: 'さそい (Let\'s)', blocks: [{ text: "Let's", role: 'aux' }, { text: '動詞の原形', role: 'v' }, { text: '...', role: 'o' }] }
      ],
      points: [
        'Where は「どこ」、When は「いつ」、Whose + 名詞 は「だれの〜」をたずねます。',
        '命令文は主語(You)を省いて「動詞の原形」で始めます。ていねいにするなら Please を前か後ろにつけます。',
        '「〜するな」の禁止は Don\'t + 動詞の原形。「〜しよう」のさそいは Let\'s + 動詞の原形（答えは Sure. / OK. など）。',
        'be動詞の命令文は原形の Be で始めます（Be quiet! / Don\'t be late!）。'
      ],
      examples: [
        { en: 'Where is the library? — It is on the second floor.', ja: '図書館はどこですか？ — 2階にあります。', highlight: 'Where is' },
        { en: 'Whose racket is this? — It is mine.', ja: 'これはだれのラケットですか？ — 私のです。', highlight: 'Whose racket' },
        { en: "Don't run in the hallway. Be careful!", ja: '廊下を走らないで。気をつけて！', highlight: "Don't run / Be" }
      ],
      pitfall: {
        bad: 'Are quiet! / Not open the window.',
        good: 'Be quiet! / Don\'t open the window.',
        note: '命令文の be動詞は必ず原形の Be！否定命令文は Not ではなく Don\'t を使います。'
      }
    },
    checks: [
      {
        q: '「静かにしなさい」を正しい命令文で表したものはどれ？',
        choices: ['Be quiet.', 'Are quiet.', 'Is quiet.'],
        answer: 'Be quiet.',
        explain: '命令文は動詞の原形で始めるので、am/are/is の原形である Be を使います。'
      },
      {
        q: '「だれのペンですか？」を英語にするとき、Whose のすぐ後ろに置くのは？',
        choices: ['名詞をセットで置く', 'be動詞（is）をすぐ置く', '助動詞（do）をすぐ置く'],
        answer: '名詞をセットで置く',
        explain: 'Whose pen is this? のように、Whose ＋ 名詞をセットで文頭に置きます。'
      },
      {
        q: '「ここで写真を撮らないでください」の正しい始め方はどれ？',
        choices: ["Don't take", "Doesn't take", "Not to take"],
        answer: "Don't take",
        explain: '否定の命令文は Don\'t ＋ 動詞の原形 で作ります。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: '___ is your birthday? — It\'s May 5th.',
        ja: 'あなたの誕生日はいつですか？ — 5月5日です。',
        choices: ['When', 'Where', 'Who', 'Whose'],
        answer: 'When',
        explain: '日付（時）をたずねているので When を使います。'
      },
      {
        type: 'choice',
        prompt: "Let's ___ soccer after school.",
        ja: '放課後にサッカーをしましょう。',
        choices: ['play', 'playing', 'plays', 'to play'],
        answer: 'play',
        explain: 'Let\'s の後ろは必ず動詞の原形（play）です。'
      },
      {
        type: 'order',
        ja: 'これはだれのかばんですか？',
        words: ['Whose', 'bag', 'is', 'this?'],
        answer: 'Whose bag is this?',
        explain: 'Whose ＋ 名詞(bag) ＋ is this? の語順です。'
      },
      {
        type: 'input',
        prompt: '___ be late for school tomorrow.',
        ja: '明日は学校に遅れないでね。',
        answer: "Don't",
        altAnswers: ['Do not'],
        hint: '「〜するな」の否定命令文の最初の1語',
        explain: 'be動詞の否定命令文も Don\'t be ~ で作ります。'
      },
      {
        type: 'order',
        ja: '教科書を開いてください。',
        words: ['Please', 'open', 'your', 'textbook.'],
        answer: 'Please open your textbook.',
        explain: 'Please ＋ 動詞の原形(open) ＋ 目的語(your textbook)の語順です。'
      }
    ]
  },
  {
    id: 'g1_u6',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 6',
    title: '三人称単数現在の文（三単現の -s）',
    subtitle: 'He plays ~ / Does she ~? / She doesn\'t ~',
    tagClass: '',
    lesson: {
      summary: '中1文法でいちばん差がつく単元！主語が「I・you以外の1人/1つ」で現在形のとき、一般動詞に -s / -es をつけ、疑問文・否定文は does を使います。',
      formulas: [
        { label: '肯定文', blocks: [{ text: 'He / She / Ken', role: 's' }, { text: 'plays / studies', role: 'v' }, { text: 'hard.', role: 'm' }] },
        { label: '否定文', blocks: [{ text: 'She', role: 's' }, { text: "doesn't", role: 'aux' }, { text: 'play (原形)', role: 'v' }, { text: 'tennis.', role: 'o' }] },
        { label: '疑問文', blocks: [{ text: 'Does', role: 'aux' }, { text: 'he', role: 's' }, { text: 'like (原形)', role: 'v' }, { text: 'music?', role: 'o' }] }
      ],
      points: [
        '主語が三人称単数（he, she, it, my mother, this dog など）で現在の文のとき、動詞に -s（-es）をつけます。',
        '特殊な変化に注意：have → has、go → goes、watch → watches、study → studies（子音字+y → ies）。',
        '疑問文は文頭に Does、否定文は動詞の前に doesn\'t を置き、後ろの動詞は必ず「原形（-s をとる）」に戻します！',
        'Does で聞かれたら Yes, he does. / No, he doesn\'t. と答えます。'
      ],
      examples: [
        { en: 'Tina studies Japanese every morning.', ja: 'ティナは毎朝日本語を勉強します。', highlight: 'studies' },
        { en: 'Does your brother have a smartphone? — Yes, he does.', ja: 'あなたのお兄さんはスマホを持っていますか？ — はい、持っています。', highlight: 'Does / have' },
        { en: "He doesn't drink coffee at night.", ja: '彼は夜にコーヒーを飲みません。', highlight: "doesn't drink" }
      ],
      pitfall: {
        bad: 'Does she likes dogs? / He doesn\'t has a pen.',
        good: 'Does she like dogs? / He doesn\'t have a pen.',
        note: 'Does / doesn\'t を使ったら、動詞の -s は絶対に外して原形に戻す！'
      }
    },
    checks: [
      {
        q: '主語が She のとき、動詞 have の三単現の形はどれ？',
        choices: ['has', 'haves', 'haved'],
        answer: 'has',
        explain: 'have の三人称単数現在形は不規則に has になります。'
      },
      {
        q: 'Does he plays soccer? は正しい英文ですか？',
        choices: ['×（plays を原形の play にする）', '○（正しい）'],
        answer: '×（plays を原形の play にする）',
        explain: 'Does を使っているので、後ろの動詞は原形の play に戻します。'
      },
      {
        q: '次のうち、主語にしたときに三単現の -s が「必要ない」ものはどれ？',
        choices: ['Ken and Yumi', 'My older sister', 'This white cat'],
        answer: 'Ken and Yumi',
        explain: 'Ken and Yumi は複数（they）なので、三単現の -s はつけません。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'My sister ___ to school by bike every day.',
        ja: '私の姉は毎日自転車で学校に行きます。',
        choices: ['goes', 'go', 'going', 'is go'],
        answer: 'goes',
        explain: '主語 My sister は三人称単数なので、go に -es をつけて goes にします。'
      },
      {
        type: 'choice',
        prompt: '___ your father cook dinner on weekends?',
        ja: 'あなたのお父さんは週末に夕食を作りますか？',
        choices: ['Does', 'Do', 'Is', 'Are'],
        answer: 'Does',
        explain: '主語が三人称単数（your father）で一般動詞 cook があるので Does を使います。'
      },
      {
        type: 'order',
        ja: '彼は放課後にテレビを見ません。',
        words: ['He', "doesn't", 'watch', 'TV', 'after', 'school.'],
        answer: "He doesn't watch TV after school.",
        explain: 'doesn\'t の後ろの動詞は原形の watch にします。'
      },
      {
        type: 'input',
        prompt: 'Ken ___ English very hard.',
        ja: 'ケンはとても一生懸命英語を勉強します。（study を使って）',
        answer: 'studies',
        altAnswers: ['studies'],
        hint: '子音字＋y で終わる動詞の三単現は y を i に変えて es！',
        explain: 'study の三単現は studies になります。'
      },
      {
        type: 'order',
        ja: '彼女は何時に起きますか？',
        words: ['What', 'time', 'does', 'she', 'get', 'up?'],
        answer: 'What time does she get up?',
        explain: 'What time ＋ does ＋ 主語(she) ＋ 動詞の原形(get up)? の語順です。'
      }
    ]
  },
  {
    id: 'g1_u7',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 7',
    title: '動詞の過去形（一般動詞・be動詞）',
    subtitle: 'played / went / Did you ~? / was・were',
    tagClass: '',
    lesson: {
      summary: '「昨日〜した」「先週〜だった」など過去の出来事や状態を表す一般動詞の過去形（Did / didn\'t）と、be動詞の過去形（was / were）をマスターしよう。',
      formulas: [
        { label: '一般動詞（肯定）', blocks: [{ text: 'I / He', role: 's' }, { text: 'visited / went', role: 'v' }, { text: 'to Tokyo', role: 'm' }, { text: 'yesterday.', role: 'm' }] },
        { label: '一般動詞（疑問・否定）', blocks: [{ text: 'Did', role: 'aux' }, { text: 'you', role: 's' }, { text: 'enjoy (原形)', role: 'v' }, { text: '/ didn\'t go', role: 'aux' }] },
        { label: 'be動詞の過去形', blocks: [{ text: 'I / He', role: 's' }, { text: 'was', role: 'v' }, { text: '/ You・They', role: 's' }, { text: 'were', role: 'v' }, { text: 'busy.', role: 'c' }] }
      ],
      points: [
        '規則動詞は語尾に -ed（eで終われば -d、子音+y は -ied、短母音+子音は重ねて -ed：stopped）をつけます。',
        '不規則動詞は形が変わります（go→went, eat→ate, see→saw, have→had, buy→bought, make→made など）。',
        '一般動詞の過去形で Did / didn\'t を使ったら、後ろの動詞は必ず「原形」に戻します！',
        'be動詞の過去形：am / is → was、are → were。否定は wasn\'t / weren\'t、疑問文は Was / Were を主語の前に出します。'
      ],
      examples: [
        { en: 'We visited Kyoto last winter.', ja: '私たちは去年の冬、京都を訪れました。', highlight: 'visited' },
        { en: "Did you watch the game? — No, I didn't.", ja: '試合を見ましたか？ — いいえ、見ませんでした。', highlight: 'Did / watch' },
        { en: 'The roller coaster was really exciting!', ja: 'そのジェットコースターは本当にワクワクしました！', highlight: 'was' }
      ],
      pitfall: {
        bad: 'Did you went to the park? / You was busy.',
        good: 'Did you go to the park? / You were busy.',
        note: 'Did の後ろは原形（go）！you の過去be動詞は必ず were を使います。'
      }
    },
    checks: [
      {
        q: '「私は昨日彼に会いませんでした」として正しい文はどれ？',
        choices: ["I didn't see him yesterday.", "I didn't saw him yesterday.", "I wasn't see him yesterday."],
        answer: "I didn't see him yesterday.",
        explain: '一般動詞の過去否定は didn\'t ＋ 動詞の原形（see）です。'
      },
      {
        q: '動詞 buy（買う）の過去形として正しいものはどれ？',
        choices: ['bought', 'buyed', 'brought'],
        answer: 'bought',
        explain: 'buy の過去形は不規則変化の bought です（brought は bring の過去形）。'
      },
      {
        q: '主語が You や They のとき、過去の be動詞はどれを使う？',
        choices: ['were', 'was', 'did'],
        answer: 'were',
        explain: 'are の過去形は were なので、you / we / they / 複数名詞には were を使います。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'She ___ a great movie last night.',
        ja: '彼女は昨夜すばらしい映画を見ました。',
        choices: ['saw', 'see', 'sees', 'seeing'],
        answer: 'saw',
        explain: 'last night（昨夜）があるので過去形。see の過去形は saw です。'
      },
      {
        type: 'choice',
        prompt: 'We ___ very tired after the soccer game.',
        ja: '私たちはサッカーの試合の後とても疲れていました。',
        choices: ['were', 'was', 'are', 'did'],
        answer: 'were',
        explain: '主語 We で過去の状態なので be動詞の過去形 were を使います。'
      },
      {
        type: 'order',
        ja: '私は先週の日曜日に公園へ行きませんでした。',
        words: ['I', "didn't", 'go', 'to', 'the', 'park', 'last', 'Sunday.'],
        answer: "I didn't go to the park last Sunday.",
        explain: 'didn\'t ＋ 原形(go) ＋ 場所(to the park) ＋ 時(last Sunday)の語順です。'
      },
      {
        type: 'input',
        prompt: 'My father ___ curry for us yesterday.',
        ja: '父は昨日私たちにカレーを作ってくれました。（make を使って）',
        answer: 'made',
        altAnswers: ['made'],
        hint: 'make の不規則な過去形を入力しよう',
        explain: 'make の過去形は made です。'
      },
      {
        type: 'order',
        ja: 'あなたは昨日何をしましたか？',
        words: ['What', 'did', 'you', 'do', 'yesterday?'],
        answer: 'What did you do yesterday?',
        explain: '疑問詞 What ＋ did you ＋ 原形(do) ＋ yesterday? の語順です。'
      }
    ]
  },
  {
    id: 'g1_u8',
    grade: 'g1',
    unitLabel: 'Here We Go! 1 — Unit 8',
    title: '現在進行形・過去進行形',
    subtitle: 'am/are/is + ~ing（今〜している） / was/were + ~ing（そのとき〜していた）',
    tagClass: '',
    lesson: {
      summary: '「今まさに〜しているところです」を表す現在進行形（am / are / is + ~ing）と、「そのとき〜していたところだった」を表す過去進行形（was / were + ~ing）をまとめて整理しよう。',
      formulas: [
        { label: '現在進行形', blocks: [{ text: 'S', role: 's' }, { text: 'am / are / is', role: 'v' }, { text: '動詞のing形', role: 'v' }, { text: 'now.', role: 'm' }] },
        { label: '過去進行形', blocks: [{ text: 'S', role: 's' }, { text: 'was / were', role: 'v' }, { text: '動詞のing形', role: 'v' }, { text: 'then.', role: 'm' }] },
        { label: '進行形の疑問文', blocks: [{ text: 'Are / Is / Were / Was', role: 'v' }, { text: 'S', role: 's' }, { text: '動詞のing形', role: 'v' }, { text: '...?', role: 'o' }] }
      ],
      points: [
        '現在進行形は「am / are / is ＋ 動詞のing形」（今〜している）、過去進行形は「was / were ＋ 動詞のing形」（そのとき〜していた）。',
        'ing形の作り方：ふつうは +ing、eで終われば e をとって +ing（make→making）、短母音+子音は重ねて +ing（run→running, swim→swimming）。',
        '否定文は be動詞の後ろに not、疑問文は be動詞を主語の前に出します（Do / Does / Did は使わない！）。'
      ],
      examples: [
        { en: 'Ken is reading a book in the library now.', ja: 'ケンは今、図書館で本を読んでいます。', highlight: 'is reading' },
        { en: 'Are you cooking dinner now? — Yes, I am.', ja: '今、夕食を作っているところですか？ — はい、そうです。', highlight: 'Are / cooking' },
        { en: 'What were you doing at eight last night?', ja: '昨夜8時、あなたは何をしていましたか？', highlight: 'were / doing' }
      ],
      pitfall: {
        bad: 'He running now. / Did you studying then?',
        good: 'He is running now. / Were you studying then?',
        note: '進行形は必ず be動詞 ＋ ~ing！疑問文も Do / Did ではなく be動詞を前に出します。'
      }
    },
    checks: [
      {
        q: '動詞 swim（泳ぐ）の -ing 形として正しいつづりはどれ？',
        choices: ['swimming', 'swiming', 'swimmng'],
        answer: 'swimming',
        explain: '短母音＋子音で終わる swim / run / sit などは最後の子音を重ねて swimming にします。'
      },
      {
        q: '「今、雨が降っていますか？」を現在進行形の疑問文で表すと？',
        choices: ['Is it raining now?', 'Does it raining now?', 'It is raining now?'],
        answer: 'Is it raining now?',
        explain: '現在進行形の疑問文は be動詞（Is）を主語の前に出します。'
      },
      {
        q: '「私はそのとき音楽を聴いていました」を表す過去進行形の正しい文は？',
        choices: ['I was listening to music then.', 'I listening to music then.', 'I am listening to music then.'],
        answer: 'I was listening to music then.',
        explain: '過去のその瞬間の動作なので過去進行形 was listening を使います。'
      }
    ],
    drills: [
      {
        type: 'choice',
        prompt: 'Look! The boys ___ soccer over there.',
        ja: '見て！少年たちが向こうでサッカーをしています。',
        choices: ['are playing', 'were playing', 'is playing', 'plays'],
        answer: 'are playing',
        explain: 'Look!（今目の前のこと）で主語が複数（The boys）なので are playing にします。'
      },
      {
        type: 'choice',
        prompt: 'They ___ studying math at nine last night.',
        ja: '彼らは昨夜9時に数学を勉強していました。',
        choices: ['were', 'was', 'are', 'did'],
        answer: 'were',
        explain: '主語 They（複数）で過去のその瞬間の動作なので were studying にします。'
      },
      {
        type: 'order',
        ja: '彼女は今、台所で夕食を作っています。',
        words: ['She', 'is', 'making', 'dinner', 'in', 'the', 'kitchen', 'now.'],
        answer: 'She is making dinner in the kitchen now.',
        explain: 'She is making（現在進行形）＋ 目的語(dinner) ＋ 場所 ＋ 時(now)の語順です。'
      },
      {
        type: 'input',
        prompt: 'What are you ___ right now?',
        ja: 'あなたは今まさに何を書いているところですか？（write を使って）',
        answer: 'writing',
        altAnswers: ['writing'],
        hint: 'write の最後の e をとって ing をつけよう',
        explain: 'write の ing 形は writing（t は1つ）です。'
      },
      {
        type: 'input',
        prompt: '___ you watching TV at nine last night?',
        ja: '昨夜9時にテレビを見ていましたか？',
        answer: 'Were',
        altAnswers: ['were'],
        hint: '主語 you に合う過去進行形の be動詞（文頭は大文字）',
        explain: '過去進行形の疑問文なので Were を文頭に置きます。'
      }
    ]
  }
];

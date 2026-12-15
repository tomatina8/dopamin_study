/* ドパブン (DOPABUN) - 中学1年 全8単元 演習問題拡張データ（各単元+10問 → 1単元20問プール） */
window.DOPABUN_EXTRA_DRILLS_G1 = {
  g1_u1: [
    {
      type: 'choice',
      prompt: 'I ___ a junior high school student.',
      ja: '私は中学生です。',
      choices: ['am', 'are', 'do', 'can'],
      answer: 'am',
      explain: '主語が I で「〜です」を表すときは be動詞の am を使います。'
    },
    {
      type: 'choice',
      prompt: 'You ___ play tennis very well.',
      ja: 'あなたはテニスがとても上手にできます。',
      choices: ['can', 'are', 'am', 'do'],
      answer: 'can',
      explain: '「〜できる」は助動詞 can ＋ 動詞の原形（play）で表します。'
    },
    {
      type: 'choice',
      prompt: 'I ___ play video games on weekdays.',
      ja: '私は平日にテレビゲームをしません。',
      choices: ["don't", 'am not', "aren't", 'not'],
      answer: "don't",
      explain: '一般動詞 play の否定文なので、動詞の前に don\'t を置きます。'
    },
    {
      type: 'choice',
      prompt: 'You ___ from Osaka. You are from Kyoto.',
      ja: 'あなたは大阪出身ではありません。京都出身です。',
      choices: ["aren't", "don't", 'am not', "can't"],
      answer: "aren't",
      explain: '主語 you の be動詞の否定文は are not（短縮形 aren\'t）を使います。'
    },
    {
      type: 'order',
      ja: '私は犬と猫が好きです。',
      words: ['I', 'like', 'dogs', 'and', 'cats.'],
      answer: 'I like dogs and cats.',
      explain: '主語(I)＋一般動詞(like)＋目的語(dogs and cats)の語順です。'
    },
    {
      type: 'order',
      ja: '私は漢字を上手に書けます。',
      words: ['I', 'can', 'write', 'kanji', 'well.'],
      answer: 'I can write kanji well.',
      explain: '助動詞 can の後ろには必ず動詞の原形 write を置きます。'
    },
    {
      type: 'order',
      ja: '私はあまり速く走れません。',
      words: ['I', "can't", 'run', 'very', 'fast.'],
      answer: "I can't run very fast.",
      explain: 'can の否定文は can\'t ＋ 動詞の原形（run）を使います。'
    },
    {
      type: 'input',
      prompt: 'I ___ Japanese. (〜です)',
      ja: '私は日本人です。',
      answer: 'am',
      hint: '主語 I に対応する be動詞（2文字）',
      explain: '主語が I のときの be動詞は am です。'
    },
    {
      type: 'input',
      prompt: 'I ___ English every morning. (勉強する)',
      ja: '私は毎朝英語を勉強します。',
      answer: 'study',
      hint: '「勉強する」を表す5文字の一般動詞',
      explain: '主語が I の現在の文なので一般動詞の原形 study を使います。'
    },
    {
      type: 'input',
      prompt: 'You ___ a kind friend. (〜です)',
      ja: 'あなたは親切な友だちです。',
      answer: 'are',
      hint: '主語 you に対応する be動詞（3文字）',
      explain: '主語が you のときの be動詞は are です。'
    }
  ],
  g1_u2: [
    {
      type: 'choice',
      prompt: '___ you like strawberry ice cream?',
      ja: 'あなたはいちごアイスクリームが好きですか？',
      choices: ['Do', 'Are', 'Can', 'Am'],
      answer: 'Do',
      explain: '一般動詞 like の疑問文なので文頭に Do を置きます。'
    },
    {
      type: 'choice',
      prompt: 'Are you hungry now? — No, I ___.',
      ja: '今おなかが空いていますか？ — いいえ、空いていません。',
      choices: ['am not', "don't", "can't", "aren't"],
      answer: 'am not',
      explain: 'Are you ~? に対する否定の答えは No, I am not.（No, I\'m not.）です。'
    },
    {
      type: 'choice',
      prompt: 'Do you have a bike? — Yes, I ___.',
      ja: '自転車を持っていますか？ — はい、持っています。',
      choices: ['do', 'am', 'can', 'have'],
      answer: 'do',
      explain: 'Do you ~? で聞かれたら Yes, I do. / No, I don\'t. で答えます。'
    },
    {
      type: 'choice',
      prompt: '___ you speak French?',
      ja: 'あなたはフランス語を話せますか？',
      choices: ['Can', 'Are', 'Am', 'Is'],
      answer: 'Can',
      explain: '「〜できますか」は Can を主語 you の前に出します。'
    },
    {
      type: 'order',
      ja: 'あなたは野球部の部員ですか？',
      words: ['Are', 'you', 'a', 'baseball', 'club member?'],
      answer: 'Are you a baseball club member?',
      explain: 'be動詞の疑問文は Are you ~? の語順です。'
    },
    {
      type: 'order',
      ja: 'あなたは毎日朝食を食べますか？',
      words: ['Do', 'you', 'eat', 'breakfast', 'every day?'],
      answer: 'Do you eat breakfast every day?',
      explain: '一般動詞 eat の疑問文は Do you ＋ 原形 で作ります。'
    },
    {
      type: 'order',
      ja: 'あなたは速く泳げますか？',
      words: ['Can', 'you', 'swim', 'fast?'],
      answer: 'Can you swim fast?',
      explain: 'Can you ＋ 動詞の原形（swim）の語順です。'
    },
    {
      type: 'input',
      prompt: '___ you watch anime on TV?',
      ja: 'あなたはテレビでアニメを見ますか？',
      answer: 'Do',
      hint: '一般動詞の疑問文の文頭に置く2文字（先頭大文字）',
      explain: '一般動詞 watch の疑問文なので Do を文頭に置きます。'
    },
    {
      type: 'input',
      prompt: 'Can you make sushi? — No, I ___.',
      ja: 'すしを作れますか？ — いいえ、作れません。',
      answer: "can't",
      altAnswers: ['cannot', 'can not'],
      hint: 'can の否定の短縮形（5文字）',
      explain: 'Can you ~? への否定の答えは No, I can\'t. です。'
    },
    {
      type: 'input',
      prompt: '___ you a student of this school?',
      ja: 'あなたはこの学校の生徒ですか？',
      answer: 'Are',
      hint: '主語 you の be動詞（先頭大文字）',
      explain: '一般動詞がないので be動詞の疑問文 Are you ~? にします。'
    }
  ],
  g1_u3: [
    {
      type: 'choice',
      prompt: '___ subject do you like the best?',
      ja: 'あなたはどの教科が一番好きですか？',
      choices: ['What', 'Who', 'Where', 'When'],
      answer: 'What',
      explain: '「どんな教科・何の教科」は What subject を文頭に置きます。'
    },
    {
      type: 'choice',
      prompt: 'I like ___ to music in my room.',
      ja: '私は自分の部屋で音楽を聴くのが好きです。',
      choices: ['listening', 'listen', 'listens', 'listened'],
      answer: 'listening',
      explain: 'like ＋ 動詞の -ing 形 で「〜することが好き」を表します。'
    },
    {
      type: 'choice',
      prompt: 'How many ___ do you have in your bag?',
      ja: 'かばんの中にペンを何本持っていますか？',
      choices: ['pens', 'pen', 'a pen', 'the pen'],
      answer: 'pens',
      explain: 'How many の後ろは必ず複数形の名詞（pens）を置きます。'
    },
    {
      type: 'choice',
      prompt: 'What do you want ___ this Sunday?',
      ja: '今週の日曜日に何をしたいですか？',
      choices: ['to do', 'do', 'doing', 'did'],
      answer: 'to do',
      explain: 'want の後ろは必ず to ＋ 動詞の原形（to do）を使います。'
    },
    {
      type: 'order',
      ja: '私は映画を見るのが好きです。',
      words: ['I', 'like', 'watching', 'movies.'],
      answer: 'I like watching movies.',
      explain: 'like ＋ watching（動名詞）で「見ることが好き」を表します。'
    },
    {
      type: 'order',
      ja: 'あなたは何冊の本を持っていますか？',
      words: ['How', 'many', 'books', 'do', 'you', 'have?'],
      answer: 'How many books do you have?',
      explain: 'How many ＋ 複数名詞（books）＋ do you have? の語順です。'
    },
    {
      type: 'order',
      ja: '私はオーストラリアに行きたいです。',
      words: ['I', 'want', 'to', 'go', 'to Australia.'],
      answer: 'I want to go to Australia.',
      explain: 'want to ＋ 原形（go）＋ 行き先（to Australia）の語順です。'
    },
    {
      type: 'input',
      prompt: '___ color do you like?',
      ja: 'あなたはどんな色が好きですか？',
      answer: 'What',
      hint: '「何の〜」をたずねる4文字の疑問詞（先頭大文字）',
      explain: 'What ＋ 名詞（color）で「何の色」をたずねます。'
    },
    {
      type: 'input',
      prompt: 'I like ___ soccer with my friends. (play の -ing 形)',
      ja: '私は友だちとサッカーをするのが好きです。',
      answer: 'playing',
      hint: 'play に ing をつける',
      explain: 'like ＋ playing で「〜することが好き」を表します。'
    },
    {
      type: 'input',
      prompt: 'How ___ brothers do you have?',
      ja: 'あなたにはお兄さんや弟が何人いますか？',
      answer: 'many',
      hint: '数をたずねる How ___（4文字）',
      explain: '数えられるものの数をたずねるときは How many を使います。'
    }
  ],
  g1_u4: [
    {
      type: 'choice',
      prompt: 'That ___ my new bicycle.',
      ja: 'あれは私の新しい自転車です。',
      choices: ['is', 'am', 'are', 'do'],
      answer: 'is',
      explain: '主語が That（単数）なので be動詞は is を使います。'
    },
    {
      type: 'choice',
      prompt: 'Is Ken from Australia? — Yes, ___ is.',
      ja: 'ケンはオーストラリア出身ですか？ — はい、そうです。',
      choices: ['he', 'Ken', 'it', 'she'],
      answer: 'he',
      explain: '答えの文では人名 Ken を繰り返さず、代名詞 he に言い換えます。'
    },
    {
      type: 'choice',
      prompt: '___ is that woman next to Mr. Sato?',
      ja: '佐藤先生の隣にいるあの女性はだれですか？',
      choices: ['Who', 'What', 'How', 'Where'],
      answer: 'Who',
      explain: '人をたずねるときは疑問詞 Who を使います。'
    },
    {
      type: 'choice',
      prompt: 'Ms. Green ___ our math teacher. She is our English teacher.',
      ja: 'グリーン先生は私たちの数学の先生ではありません。英語の先生です。',
      choices: ["isn't", "aren't", "don't", 'am not'],
      answer: "isn't",
      explain: '3人称単数の be動詞の否定文は isn\'t（is not）を使います。'
    },
    {
      type: 'order',
      ja: 'あれはあなたのノートですか？',
      words: ['Is', 'that', 'your', 'notebook?'],
      answer: 'Is that your notebook?',
      explain: 'be動詞 is を主語 that の前に出して疑問文にします。'
    },
    {
      type: 'order',
      ja: '彼はとても上手な料理人です。',
      words: ['He', 'is', 'a', 'very', 'good cook.'],
      answer: 'He is a very good cook.',
      explain: '主語(He)＋be動詞(is)＋補語(a very good cook)の語順です。'
    },
    {
      type: 'order',
      ja: 'あの背の高い少年はだれですか？',
      words: ['Who', 'is', 'that', 'tall', 'boy?'],
      answer: 'Who is that tall boy?',
      explain: 'Who ＋ is ＋ 主語（that tall boy）の語順です。'
    },
    {
      type: 'input',
      prompt: 'She ___ my best friend.',
      ja: '彼女は私の親友です。',
      answer: 'is',
      hint: '主語 She に対応する be動詞（2文字）',
      explain: '主語が She（3人称単数）なので be動詞は is です。'
    },
    {
      type: 'input',
      prompt: 'Is this a pen? — No, ___ isn\'t.',
      ja: 'これはペンですか？ — いいえ、ちがいます。',
      answer: 'it',
      hint: 'this を言い換える2文字の代名詞',
      explain: 'this / that でたずねられたら代名詞 it で答えます。'
    },
    {
      type: 'input',
      prompt: '___ is your favorite singer?',
      ja: 'あなたのお気に入りの歌手はだれですか？',
      answer: 'Who',
      hint: '「だれ」をたずねる3文字の疑問詞（先頭大文字）',
      explain: '歌手（人）をたずねるので Who を使います。'
    }
  ],
  g1_u5: [
    {
      type: 'choice',
      prompt: '___ is the library? — It is near the station.',
      ja: '図書館はどこですか？ — 駅の近くです。',
      choices: ['Where', 'When', 'Who', 'Whose'],
      answer: 'Where',
      explain: '場所をたずねる疑問詞は Where です。'
    },
    {
      type: 'choice',
      prompt: '___ open the window. It is cold outside.',
      ja: '窓を開けないでください。外は寒いです。',
      choices: ["Don't", 'Not', 'No', "Isn't"],
      answer: "Don't",
      explain: '「〜するな」の否定命令文は Don\'t ＋ 動詞の原形 で作ります。'
    },
    {
      type: 'choice',
      prompt: 'Let\'s ___ lunch together in the classroom.',
      ja: '教室で一緒に昼食を食べましょう。',
      choices: ['eat', 'eating', 'eats', 'to eat'],
      answer: 'eat',
      explain: 'Let\'s の後ろは必ず動詞の原形（eat）を置きます。'
    },
    {
      type: 'choice',
      prompt: '___ umbrella is that? — It is mine.',
      ja: 'あれはだれの傘ですか？ — 私のです。',
      choices: ['Whose', 'Who', 'Where', 'When'],
      answer: 'Whose',
      explain: '「だれの〜」は Whose ＋ 名詞 を文頭に置きます。'
    },
    {
      type: 'order',
      ja: '学校に遅れないようにしなさい。',
      words: ["Don't", 'be', 'late', 'for', 'school.'],
      answer: "Don't be late for school.",
      explain: '形容詞 late を使う否定命令文は Don\'t be late ~ と be を入れます。'
    },
    {
      type: 'order',
      ja: 'あなたの教科書を開きなさい。',
      words: ['Open', 'your', 'textbook,', 'please.'],
      answer: 'Open your textbook, please.',
      explain: '命令文は主語を省き、動詞の原形（Open）から始めます。'
    },
    {
      type: 'order',
      ja: '体育祭はいつですか？',
      words: ['When', 'is', 'the', 'sports', 'day?'],
      answer: 'When is the sports day?',
      explain: '時をたずねる疑問詞 When を文頭に置きます。'
    },
    {
      type: 'input',
      prompt: '___ go to the park after school.',
      ja: '放課後に公園へ行きましょう。',
      answer: "Let's",
      altAnswers: ['Let us'],
      hint: '「〜しよう」と誘う短縮形（先頭大文字・5文字）',
      explain: 'Let\'s ＋ 動詞の原形 で「〜しましょう」と誘います。'
    },
    {
      type: 'input',
      prompt: '___ is my smartphone? I can\'t find it.',
      ja: '私のスマートフォンはどこですか？見つかりません。',
      answer: 'Where',
      hint: '場所をたずねる5文字の疑問詞（先頭大文字）',
      explain: '場所をたずねるときは Where を使います。'
    },
    {
      type: 'input',
      prompt: '___ careful on the ice.',
      ja: '氷の上では気をつけなさい。',
      answer: 'Be',
      hint: '形容詞 careful の前に置く be動詞の原形（先頭大文字）',
      explain: '形容詞の命令文は Be ＋ 形容詞（Be careful.）にします。'
    }
  ],
  g1_u6: [
    {
      type: 'choice',
      prompt: 'Ken ___ to school by bus every morning.',
      ja: 'ケンは毎朝バスで通学します。',
      choices: ['goes', 'go', 'going', 'gos'],
      answer: 'goes',
      explain: 'o で終わる動詞 go の三単現は es をつけて goes にします。'
    },
    {
      type: 'choice',
      prompt: 'My father ___ math at a high school.',
      ja: '父は高校で数学を教えています。',
      choices: ['teaches', 'teach', 'teachs', 'teaching'],
      answer: 'teaches',
      explain: 'ch で終わる動詞 teach の三単現は es をつけて teaches にします。'
    },
    {
      type: 'choice',
      prompt: 'She ___ drink coffee in the morning.',
      ja: '彼女は朝コーヒーを飲みません。',
      choices: ["doesn't", "don't", "isn't", 'not'],
      answer: "doesn't",
      explain: '主語が She（3人称単数）の一般動詞の否定文は doesn\'t ＋ 原形 です。'
    },
    {
      type: 'choice',
      prompt: 'Does Tom ___ the piano? — Yes, he does.',
      ja: 'トムはピアノを弾きますか？ — はい、弾きます。',
      choices: ['play', 'plays', 'playing', 'played'],
      answer: 'play',
      explain: 'Does を使ったら後ろの動詞は必ず原形（play）に戻します。'
    },
    {
      type: 'order',
      ja: '彼女は毎日日記を書きます。',
      words: ['She', 'writes', 'a', 'diary', 'every day.'],
      answer: 'She writes a diary every day.',
      explain: '主語が She なので write に -s をつけて writes にします。'
    },
    {
      type: 'order',
      ja: 'あなたの弟はサッカーをしますか？',
      words: ['Does', 'your', 'brother', 'play', 'soccer?'],
      answer: 'Does your brother play soccer?',
      explain: '主語 your brother は3人称単数なので Does を文頭に置き、play は原形にします。'
    },
    {
      type: 'order',
      ja: '私の母は日曜日には働きません。',
      words: ['My', 'mother', "doesn't", 'work', 'on Sundays.'],
      answer: "My mother doesn't work on Sundays.",
      explain: '3人称単数の否定文は doesn\'t ＋ 原形（work）です。'
    },
    {
      type: 'input',
      prompt: 'He ___ two sisters. (have の三単現)',
      ja: '彼には姉妹が2人います。',
      answer: 'has',
      hint: 'have の不規則な三単現（3文字）',
      explain: 'have の三単現は haves ではなく has です。'
    },
    {
      type: 'input',
      prompt: 'Does Ken like math? — No, he ___.',
      ja: 'ケンは数学が好きですか？ — いいえ、好きではありません。',
      answer: "doesn't",
      altAnswers: ['does not'],
      hint: 'does not の短縮形',
      explain: 'Does ~? への否定の答えは No, he doesn\'t. です。'
    },
    {
      type: 'input',
      prompt: 'Yuki ___ TV after dinner. (watch の三単現)',
      ja: 'ユキは夕食後にテレビを見ます。',
      answer: 'watches',
      hint: 'ch で終わるので es をつける',
      explain: 'ch で終わる watch は es をつけて watches になります。'
    }
  ],
  g1_u7: [
    {
      type: 'choice',
      prompt: 'I ___ my grandmother in Fukuoka last week.',
      ja: '私は先週、福岡の祖母を訪ねました。',
      choices: ['visited', 'visit', 'visits', 'visiting'],
      answer: 'visited',
      explain: 'last week（先週）があるので規則動詞の過去形 visited を使います。'
    },
    {
      type: 'choice',
      prompt: 'She ___ a new dictionary yesterday.',
      ja: '彼女は昨日新しい辞書を買いました。',
      choices: ['bought', 'buy', 'buyed', 'buys'],
      answer: 'bought',
      explain: 'buy の過去形は不規則動詞の bought です。'
    },
    {
      type: 'choice',
      prompt: 'Did you ___ your homework last night?',
      ja: '昨夜、宿題をしましたか？',
      choices: ['do', 'did', 'does', 'done'],
      answer: 'do',
      explain: 'Did を使った過去の疑問文では、後ろの動詞は原形（do）に戻します。'
    },
    {
      type: 'choice',
      prompt: 'They ___ in Kyoto last weekend.',
      ja: '彼らは先週末、京都にいました。',
      choices: ['were', 'was', 'are', 'did'],
      answer: 'were',
      explain: '主語が We（複数）の過去形 be動詞は were を使います。'
    },
    {
      type: 'order',
      ja: '私は昨日公園でケンに会いました。',
      words: ['I', 'saw', 'Ken', 'in the park', 'yesterday.'],
      answer: 'I saw Ken in the park yesterday.',
      explain: 'see の過去形は不規則動詞の saw です。'
    },
    {
      type: 'order',
      ja: '彼女は昨夜テレビを見ませんでした。',
      words: ['She', "didn't", 'watch', 'TV', 'last night.'],
      answer: "She didn't watch TV last night.",
      explain: '一般動詞の過去否定文は didn\'t ＋ 動詞の原形（watch）です。'
    },
    {
      type: 'order',
      ja: '昨日あなたは家にいましたか？',
      words: ['Were', 'you', 'at home', 'yesterday?'],
      answer: 'Were you at home yesterday?',
      explain: '主語 you の過去形 be動詞の疑問文は Were you ~? です。'
    },
    {
      type: 'input',
      prompt: 'He ___ to Okinawa last summer. (go の過去形)',
      ja: '彼は昨年の夏に沖縄へ行きました。',
      answer: 'went',
      hint: 'go の不規則な過去形（4文字）',
      explain: 'go の過去形は went です。'
    },
    {
      type: 'input',
      prompt: '___ you enjoy the school festival?',
      ja: '文化祭を楽しみましたか？',
      answer: 'Did',
      hint: '一般動詞の過去疑問文の文頭（先頭大文字・3文字）',
      explain: '一般動詞 enjoy の過去の疑問文なので文頭に Did を置きます。'
    },
    {
      type: 'input',
      prompt: 'I ___ a good time at the party. (have の過去形)',
      ja: '私はパーティーで楽しい時間を過ごしました。',
      answer: 'had',
      hint: 'have の不規則な過去形（3文字）',
      explain: 'have の過去形は had です。'
    }
  ],
  g1_u8: [
    {
      type: 'choice',
      prompt: 'Listen! Someone is ___ the piano.',
      ja: '聞いて！だれかがピアノを弾いています。',
      choices: ['playing', 'play', 'plays', 'played'],
      answer: 'playing',
      explain: 'Listen! と今起きている動作を表すので現在進行形（is ＋ playing）にします。'
    },
    {
      type: 'choice',
      prompt: 'The boys are ___ in the park now.',
      ja: '少年たちは今、公園で走っています。',
      choices: ['running', 'runing', 'runs', 'ran'],
      answer: 'running',
      explain: 'run は短母音＋子音字なので n を重ねて running にします。'
    },
    {
      type: 'choice',
      prompt: 'He ___ sleeping at ten last night.',
      ja: '彼は昨夜10時に寝ていました。',
      choices: ['was', 'is', 'were', 'did'],
      answer: 'was',
      explain: '昨夜10時という過去の一点での動作は過去進行形（was ＋ -ing）です。'
    },
    {
      type: 'choice',
      prompt: '___ they studying English then?',
      ja: '彼らはそのとき英語を勉強していましたか？',
      choices: ['Were', 'Was', 'Did', 'Are'],
      answer: 'Were',
      explain: '主語 they の過去進行形の疑問文は Were を文頭に出します。'
    },
    {
      type: 'order',
      ja: 'あなたは今何をしているのですか？',
      words: ['What', 'are', 'you', 'doing', 'now?'],
      answer: 'What are you doing now?',
      explain: '現在進行形の疑問文は What ＋ are ＋ you ＋ doing? の語順です。'
    },
    {
      type: 'order',
      ja: '私はそのとき音楽を聴いていませんでした。',
      words: ['I', "wasn't", 'listening', 'to music', 'then.'],
      answer: "I wasn't listening to music then.",
      explain: '過去進行形の否定文は wasn\'t / weren\'t ＋ -ing です。'
    },
    {
      type: 'order',
      ja: '私の犬はソファの上で眠っています。',
      words: ['My', 'dog', 'is', 'sleeping', 'on the sofa.'],
      answer: 'My dog is sleeping on the sofa.',
      explain: '主語 My dog（単数）＋ is ＋ sleeping の語順です。'
    },
    {
      type: 'input',
      prompt: 'She is ___ a comic book now. (read の -ing 形)',
      ja: '彼女は今、漫画を読んでいます。',
      answer: 'reading',
      hint: 'read に ing をつける',
      explain: '現在進行形なので is の後ろに reading を置きます。'
    },
    {
      type: 'input',
      prompt: 'We ___ watching a soccer game at that time.',
      ja: '私たちはそのときサッカーの試合を見ていました。',
      answer: 'were',
      hint: '主語 We の過去形 be動詞（4文字）',
      explain: '主語が We の過去進行形なので were を使います。'
    },
    {
      type: 'input',
      prompt: 'Tom is ___ a bike in the park. (ride の -ing 形)',
      ja: 'トムは公園で自転車に乗っています。',
      answer: 'riding',
      hint: 'e で終わる ride は e を取って ing',
      explain: 'e で終わる動詞 ride は e を取って riding にします。'
    }
  ]
};

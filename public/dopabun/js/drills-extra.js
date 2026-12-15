/* ドパブン (DOPABUN) - 全24単元 演習問題バリエーション増量データ（各単元+5問 → 全単元10問プール・毎回ランダム5問出題用） */
window.DOPABUN_EXTRA_DRILLS = {
  // ===== 中学1年 (Here We Go! 1) =====
  g1_u1: [
    {
      type: 'choice',
      prompt: 'You ___ a good soccer player.',
      ja: 'あなたは上手なサッカー選手です。',
      choices: ['are', 'am', 'do', 'can'],
      answer: 'are',
      explain: '主語が you のときの be動詞は are を使います。'
    },
    {
      type: 'choice',
      prompt: 'I ___ swim very fast.',
      ja: '私はとても速く泳ぐことができます。',
      choices: ['can', 'am', 'do', 'are'],
      answer: 'can',
      explain: '「〜できる」は助動詞 can を一般動詞の原形 swim の前に置きます。'
    },
    {
      type: 'order',
      ja: '私は毎日ピアノを弾きます。',
      words: ['I', 'play', 'the', 'piano', 'every day.'],
      answer: 'I play the piano every day.',
      explain: '主語(I)＋一般動詞(play)＋楽器(the piano)＋時(every day)の語順です。'
    },
    {
      type: 'order',
      ja: '私は納豆が好きではありません。',
      words: ['I', "don't", 'like', 'natto.'],
      answer: "I don't like natto.",
      explain: '一般動詞 like の否定文は動詞の前に don\'t を置きます。'
    },
    {
      type: 'input',
      prompt: 'I ___ skate well. (〜できない)',
      ja: '私は上手にスケートができません。',
      answer: "can't",
      altAnswers: ['cannot', 'can not'],
      hint: 'can の否定の短縮形（5文字）',
      explain: 'can の否定文は can\'t（または cannot）を動詞の原形の前に置きます。'
    }
  ],
  g1_u2: [
    {
      type: 'choice',
      prompt: '___ you play the guitar on weekends?',
      ja: 'あなたは週末にギターを弾きますか？',
      choices: ['Do', 'Are', 'Am', 'Is'],
      answer: 'Do',
      explain: '一般動詞 play を使った疑問文なので文頭に Do を置きます。'
    },
    {
      type: 'choice',
      prompt: 'Can you cook curry? — Yes, I ___.',
      ja: 'カレーを作れますか？ — はい、作れます。',
      choices: ['can', 'do', 'am', 'are'],
      answer: 'can',
      explain: 'Can you ~? で聞かれたら Yes, I can. / No, I can\'t. で答えます。'
    },
    {
      type: 'order',
      ja: 'あなたは音楽ファンですか？',
      words: ['Are', 'you', 'a', 'music', 'fan?'],
      answer: 'Are you a music fan?',
      explain: 'be動詞の疑問文は Are を主語 you の前に出します。'
    },
    {
      type: 'order',
      ja: 'あなたはギターを弾けますか？',
      words: ['Can', 'you', 'play', 'the', 'guitar?'],
      answer: 'Can you play the guitar?',
      explain: 'can の疑問文は Can を主語の前に出し、動詞は原形 play にします。'
    },
    {
      type: 'input',
      prompt: '___ you from Hokkaido?',
      ja: 'あなたは北海道の出身ですか？',
      answer: 'Are',
      hint: '主語 you に対応する be動詞（先頭大文字）',
      explain: '「〜の出身ですか」は be動詞の疑問文で Are you from ~? とします。'
    }
  ],
  g1_u3: [
    {
      type: 'choice',
      prompt: 'How ___ pets do you have?',
      ja: 'あなたはペットを何匹飼っていますか？',
      choices: ['many', 'much', 'old', 'long'],
      answer: 'many',
      explain: '数をたずねるときは How many ＋ 複数名詞 を使います。'
    },
    {
      type: 'choice',
      prompt: 'I like ___ pictures on weekends.',
      ja: '私は週末に写真を撮るのが好きです。',
      choices: ['taking', 'take', 'takes', 'took'],
      answer: 'taking',
      explain: '「〜することが好き」は like ＋ 動詞の -ing 形を使います（take → taking）。'
    },
    {
      type: 'order',
      ja: '私は京都を訪れたいです。',
      words: ['I', 'want', 'to', 'visit', 'Kyoto.'],
      answer: 'I want to visit Kyoto.',
      explain: '「〜したい」は want to ＋ 動詞の原形 を使います。'
    },
    {
      type: 'order',
      ja: 'あなたはどんな食べ物が好きですか？',
      words: ['What', 'food', 'do', 'you', 'like?'],
      answer: 'What food do you like?',
      explain: 'What ＋ 名詞 をかたまりにして文頭に置き、do you ~? を続けます。'
    },
    {
      type: 'input',
      prompt: 'I want ___ be a teacher.',
      ja: '私は先生になりたいです。',
      answer: 'to',
      hint: 'want の後ろにつく2文字の語',
      explain: 'want to ＋ 動詞の原形 で「〜したい」を表します。'
    }
  ],
  g1_u4: [
    {
      type: 'choice',
      prompt: '___ is that boy over there?',
      ja: '向こうにいるあの少年はだれですか？',
      choices: ['Who', 'What', 'Where', 'How'],
      answer: 'Who',
      explain: '「だれ」と人をたずねる疑問詞は Who です。'
    },
    {
      type: 'choice',
      prompt: 'Is this your eraser? — Yes, ___ is.',
      ja: 'これはあなたの消しゴムですか？ — はい、そうです。',
      choices: ['it', 'this', 'that', 'he'],
      answer: 'it',
      explain: 'this や that でたずねられたときは代名詞 it で受けます。'
    },
    {
      type: 'order',
      ja: 'こちらは私の英語の先生です。',
      words: ['This', 'is', 'my', 'English', 'teacher.'],
      answer: 'This is my English teacher.',
      explain: '人を紹介するときは This is ~. を使います。'
    },
    {
      type: 'order',
      ja: '彼女はカナダ出身ではありません。',
      words: ['She', "isn't", 'from', 'Canada.'],
      answer: "She isn't from Canada.",
      explain: '主語が She（3人称単数）の be動詞の否定文は isn\'t を使います。'
    },
    {
      type: 'input',
      prompt: '___ he a junior high school student?',
      ja: '彼は中学生ですか？',
      answer: 'Is',
      hint: '主語 he に対応する be動詞（先頭大文字）',
      explain: '主語が he の疑問文は Is を文頭に出します。'
    }
  ],
  g1_u5: [
    {
      type: 'choice',
      prompt: '___ bag is this? — It is Ken\'s.',
      ja: 'これはだれのかばんですか？ — ケンのです。',
      choices: ['Whose', 'Who', 'Where', 'When'],
      answer: 'Whose',
      explain: '「だれの〜」は Whose ＋ 名詞 を文頭に置きます。'
    },
    {
      type: 'choice',
      prompt: '___ run in the hallway.',
      ja: '廊下を走ってはいけません。',
      choices: ["Don't", 'Not', 'No', "Aren't"],
      answer: "Don't",
      explain: '禁止の命令文（〜するな）は Don\'t ＋ 動詞の原形 で作ります。'
    },
    {
      type: 'order',
      ja: '放課後に一緒にサッカーをしよう。',
      words: ["Let's", 'play', 'soccer', 'after', 'school.'],
      answer: "Let's play soccer after school.",
      explain: '誘う表現は Let\'s ＋ 動詞の原形 を使います。'
    },
    {
      type: 'order',
      ja: 'あなたの誕生日はいつですか？',
      words: ['When', 'is', 'your', 'birthday?'],
      answer: 'When is your birthday?',
      explain: '時をたずねる疑問詞 When を文頭に置きます。'
    },
    {
      type: 'input',
      prompt: '___ quiet in the library, please.',
      ja: '図書館では静かにしてください。',
      answer: 'Be',
      hint: 'be動詞の原形（先頭大文字）',
      explain: '形容詞 quiet を使った命令文は be動詞の原形 Be を文頭に置きます。'
    }
  ],
  g1_u6: [
    {
      type: 'choice',
      prompt: 'My sister ___ English every evening.',
      ja: '私の姉は毎晩英語を勉強します。',
      choices: ['studies', 'study', 'studys', 'studying'],
      answer: 'studies',
      explain: '子音字＋y で終わる動詞 study は y を i に変えて es をつけます。'
    },
    {
      type: 'choice',
      prompt: 'Does Ken ___ a bike to school?',
      ja: 'ケンは自転車に乗って通学しますか？',
      choices: ['ride', 'rides', 'riding', 'rode'],
      answer: 'ride',
      explain: 'Does を使った疑問文では、後ろの一般動詞は必ず原形 ride に戻します。'
    },
    {
      type: 'order',
      ja: '彼はテレビを見ません。',
      words: ['He', "doesn't", 'watch', 'TV.'],
      answer: "He doesn't watch TV.",
      explain: '3人称単数現在の否定文は doesn\'t ＋ 動詞の原形 を使います。'
    },
    {
      type: 'order',
      ja: 'ユミはかわいい犬を飼っています。',
      words: ['Yumi', 'has', 'a', 'cute', 'dog.'],
      answer: 'Yumi has a cute dog.',
      explain: 'have の三単現は不規則に has になります。'
    },
    {
      type: 'input',
      prompt: '___ she like tennis?',
      ja: '彼女はテニスが好きですか？',
      answer: 'Does',
      hint: '三単現の疑問文で文頭に置く語（先頭大文字）',
      explain: '主語が she で一般動詞の疑問文なので文頭に Does を置きます。'
    }
  ],
  g1_u7: [
    {
      type: 'choice',
      prompt: 'We ___ delicious ramen yesterday.',
      ja: '私たちは昨日おいしいラーメンを食べました。',
      choices: ['ate', 'eat', 'eated', 'eats'],
      answer: 'ate',
      explain: 'eat の過去形は不規則動詞の ate です。'
    },
    {
      type: 'choice',
      prompt: 'You ___ very busy last Sunday.',
      ja: 'あなたは先週の日曜日とても忙しかったですね。',
      choices: ['were', 'was', 'are', 'did'],
      answer: 'were',
      explain: '主語が you の過去形の be動詞は were を使います。'
    },
    {
      type: 'order',
      ja: '私は先週の冬に京都を訪れました。',
      words: ['I', 'visited', 'Kyoto', 'last', 'winter.'],
      answer: 'I visited Kyoto last winter.',
      explain: '規則動詞 visit に -ed をつけた過去形 visited を使います。'
    },
    {
      type: 'order',
      ja: '昨日公園へ行きましたか？',
      words: ['Did', 'you', 'go', 'to', 'the park', 'yesterday?'],
      answer: 'Did you go to the park yesterday?',
      explain: 'Did を使った過去の疑問文では、動詞は原形 go に戻します。'
    },
    {
      type: 'input',
      prompt: 'The movie ___ really exciting.',
      ja: 'その映画は本当にワクワクしました。',
      answer: 'was',
      hint: 'is の過去形（3文字）',
      explain: '主語 The movie は単数なので be動詞の過去形 was を使います。'
    }
  ],
  g1_u8: [
    {
      type: 'choice',
      prompt: 'Look! Tom is ___ in the pool now.',
      ja: '見て！トムは今プールで泳いでいます。',
      choices: ['swimming', 'swiming', 'swims', 'swam'],
      answer: 'swimming',
      explain: '短母音＋子音字で終わる swim は最後の m を重ねて swimming にします。'
    },
    {
      type: 'choice',
      prompt: 'What ___ you doing at eight last night?',
      ja: '昨夜8時に何をしていましたか？',
      choices: ['were', 'was', 'are', 'did'],
      answer: 'were',
      explain: '過去のある時点の動作は過去進行形（were ＋ -ing）で表します。'
    },
    {
      type: 'order',
      ja: 'ケンは今、本を読んでいます。',
      words: ['Ken', 'is', 'reading', 'a', 'book', 'now.'],
      answer: 'Ken is reading a book now.',
      explain: '現在進行形は be動詞(is)＋動詞の -ing 形(reading)です。'
    },
    {
      type: 'order',
      ja: '彼女はそのとき手紙を書いていました。',
      words: ['She', 'was', 'writing', 'a', 'letter', 'then.'],
      answer: 'She was writing a letter then.',
      explain: 'write は e を取って writing にし、was と組み合わせて過去進行形にします。'
    },
    {
      type: 'input',
      prompt: 'My mother is ___ dinner now. (make の -ing 形)',
      ja: '母は今、夕食を作っています。',
      answer: 'making',
      hint: 'e を取って ing をつける',
      explain: 'e で終わる make は e を取って making にします。'
    }
  ],

  // ===== 中学2年 (Here We Go! 2) =====
  g2_u1: [
    {
      type: 'choice',
      prompt: 'You look ___ today. Did something good happen?',
      ja: '今日うれしそうに見えるね。何かいいことあった？',
      choices: ['happy', 'happily', 'happiness', 'to happy'],
      answer: 'happy',
      explain: 'look ＋ 形容詞 で「〜に見える」を表します（副詞 happily は不可）。'
    },
    {
      type: 'choice',
      prompt: '___ I got home, my sister was cooking dinner.',
      ja: '私が帰宅したとき、姉は夕食を作っていました。',
      choices: ['When', 'What', 'Where', 'Which'],
      answer: 'When',
      explain: '「〜するとき」と2つの文をつなぐ接続詞は When です。'
    },
    {
      type: 'order',
      ja: 'その犬はとても疲れているように見えます。',
      words: ['The', 'dog', 'looks', 'very', 'tired.'],
      answer: 'The dog looks very tired.',
      explain: '主語が3人称単数なので looks にし、後ろに形容詞 tired を置きます。'
    },
    {
      type: 'order',
      ja: '彼女は若いころ京都に住んでいました。',
      words: ['When', 'she', 'was', 'young,', 'she', 'lived in Kyoto.'],
      answer: 'When she was young, she lived in Kyoto.',
      explain: 'When の節を文頭に置くときは後ろにコンマをつけ、時制を過去にそろえます。'
    },
    {
      type: 'input',
      prompt: 'This cake ___ delicious.',
      ja: 'このケーキはおいしそうに見えます。',
      answer: 'looks',
      hint: 'look に三単現の -s をつける',
      explain: '主語 This cake が3人称単数なので looks を使います。'
    }
  ],
  g2_u2: [
    {
      type: 'choice',
      prompt: 'I enjoy ___ comic books on weekends.',
      ja: '私は週末に漫画を読むのを楽しみます。',
      choices: ['reading', 'to read', 'read', 'reads'],
      answer: 'reading',
      explain: 'enjoy の後ろは必ず動名詞（-ing）を置きます（to不定詞は不可）。'
    },
    {
      type: 'choice',
      prompt: 'I think ___ this movie is very interesting.',
      ja: '私はこの映画はとても面白いと思います。',
      choices: ['that', 'what', 'who', 'to'],
      answer: 'that',
      explain: 'I think (that) ＋ 主語＋動詞 で「〜だと思う」と文をつなぎます。'
    },
    {
      type: 'order',
      ja: '英語を話すことは楽しいです。',
      words: ['Speaking', 'English', 'is', 'fun.'],
      answer: 'Speaking English is fun.',
      explain: '動名詞 Speaking English が文の主語になり、動詞は単数扱い is を使います。'
    },
    {
      type: 'order',
      ja: '彼は宿題を終えました。',
      words: ['He', 'finished', 'doing', 'his', 'homework.'],
      answer: 'He finished doing his homework.',
      explain: 'finish の後ろも必ず動名詞（doing）を取ります。'
    },
    {
      type: 'input',
      prompt: 'My dream is ___ become a doctor.',
      ja: '私の夢は医者になることです。',
      answer: 'to',
      hint: '不定詞の名詞的用法（2文字）',
      explain: 'to ＋ 動詞の原形 で「〜すること」を表します。'
    }
  ],
  g2_u3: [
    {
      type: 'choice',
      prompt: 'If it ___ sunny tomorrow, we will go hiking.',
      ja: 'もし明日晴れたら、私たちはハイキングに行きます。',
      choices: ['is', 'will be', 'was', 'be'],
      answer: 'is',
      explain: 'If の節の中では、未来のことでも現在形（is）を使うのが鉄則です。'
    },
    {
      type: 'choice',
      prompt: 'I am ___ to visit my grandparents next week.',
      ja: '私は来週祖父母を訪ねるつもりです。',
      choices: ['going', 'will', 'go', 'went'],
      answer: 'going',
      explain: '前から決めていた予定は be going to ＋ 動詞の原形 で表します。'
    },
    {
      type: 'order',
      ja: '明日は雨が降るでしょう。',
      words: ['It', 'will', 'rain', 'tomorrow.'],
      answer: 'It will rain tomorrow.',
      explain: '天気の予想は will ＋ 動詞の原形 を使います。'
    },
    {
      type: 'order',
      ja: '今夜、数学を勉強するつもりですか？',
      words: ['Are', 'you', 'going', 'to', 'study math', 'tonight?'],
      answer: 'Are you going to study math tonight?',
      explain: 'be going to の疑問文は be動詞(Are)を主語の前に出します。'
    },
    {
      type: 'input',
      prompt: '___ you help me with my homework?',
      ja: '宿題を手伝ってくれますか？',
      answer: 'Will',
      altAnswers: ['Can', 'Could', 'Would'],
      hint: '丁寧な依頼にも使える未来の助動詞（先頭大文字）',
      explain: 'Will you ~? で「〜してくれますか」と依頼できます。'
    }
  ],
  g2_u4: [
    {
      type: 'choice',
      prompt: 'There ___ many beautiful parks in this city.',
      ja: 'この街には美しい公園がたくさんあります。',
      choices: ['are', 'is', 'have', 'am'],
      answer: 'are',
      explain: '後ろの名詞 many beautiful parks が複数なので There are を使います。'
    },
    {
      type: 'choice',
      prompt: 'My father bought a new watch ___ me.',
      ja: '父は私に新しい腕時計を買ってくれました。',
      choices: ['for', 'to', 'at', 'of'],
      answer: 'for',
      explain: 'buy / make / cook などを「モノ＋前置詞＋人」に書き換えるときは for を使います。'
    },
    {
      type: 'order',
      ja: '何か冷たい飲み物が欲しいです。',
      words: ['I', 'want', 'something', 'cold', 'to drink.'],
      answer: 'I want something cold to drink.',
      explain: 'something ＋ 形容詞(cold) ＋ 不定詞(to drink) の語順です。'
    },
    {
      type: 'order',
      ja: 'ケンは私にその写真を見せてくれました。',
      words: ['Ken', 'showed', 'me', 'the', 'picture.'],
      answer: 'Ken showed me the picture.',
      explain: 'SVOO は「動詞＋人(me)＋モノ(the picture)」の語順です。'
    },
    {
      type: 'input',
      prompt: 'I have a lot of homework ___ do today.',
      ja: '今日はやるべき宿題がたくさんあります。',
      answer: 'to',
      hint: '不定詞の形容詞的用法（2文字）',
      explain: '名詞 homework の後ろに to do を置いて「すべき宿題」を表します。'
    }
  ],
  g2_u5: [
    {
      type: 'choice',
      prompt: 'You ___ use your smartphone during the exam.',
      ja: '試験中にスマートフォンを使ってはいけません。',
      choices: ['must not', "don't have to", 'should', 'have to'],
      answer: 'must not',
      explain: '「〜してはいけない（禁止）」は must not を使います。don\'t have to は「〜する必要はない」。'
    },
    {
      type: 'choice',
      prompt: 'It is easy for ___ to solve this problem.',
      ja: '彼がのこの問題を解くのは簡単です。',
      choices: ['him', 'he', 'his', 'himself'],
      answer: 'him',
      explain: '前置詞 for の後ろの代名詞は必ず目的格（him）にします。'
    },
    {
      type: 'order',
      ja: 'あなたは急ぐ必要はありません。',
      words: ['You', "don't", 'have', 'to', 'hurry.'],
      answer: "You don't have to hurry.",
      explain: 'don\'t have to ＋ 動詞の原形 で「〜する必要はない」を表します。'
    },
    {
      type: 'order',
      ja: '私たちがよく眠ることは大切です。',
      words: ['It', 'is', 'important', 'for us', 'to sleep', 'well.'],
      answer: 'It is important for us to sleep well.',
      explain: 'It is ＋ 形容詞 ＋ for 人 ＋ to 動詞の原形 の重要構文です。'
    },
    {
      type: 'input',
      prompt: 'Ken ___ to get up early tomorrow.',
      ja: 'ケンは明日早く起きなければなりません。',
      answer: 'has',
      hint: 'have to の三単現（3文字）',
      explain: '主語が3人称単数 Ken なので have to は has to になります。'
    }
  ],
  g2_u6: [
    {
      type: 'choice',
      prompt: 'I went to the library ___ English.',
      ja: '私は英語を勉強するために図書館へ行きました。',
      choices: ['to study', 'for study', 'studying', 'studied'],
      answer: 'to study',
      explain: '「〜するために（目的）」は不定詞の副詞的用法 to ＋ 動詞の原形 を使います。'
    },
    {
      type: 'choice',
      prompt: 'I stayed at home ___ I had a fever.',
      ja: '熱があったので私は家にいました。',
      choices: ['because', 'if', 'so', 'but'],
      answer: 'because',
      explain: '理由を表す節を導く接続詞は because です。'
    },
    {
      type: 'order',
      ja: 'あなたに会えてうれしいです。',
      words: ['I', 'am', 'glad', 'to', 'see', 'you.'],
      answer: 'I am glad to see you.',
      explain: '感情を表す形容詞 glad の後ろに to ＋ 原形 で「〜してうれしい」を表します。'
    },
    {
      type: 'order',
      ja: '彼女は切符を買うために駅へ走りました。',
      words: ['She', 'ran', 'to the station', 'to', 'buy', 'a ticket.'],
      answer: 'She ran to the station to buy a ticket.',
      explain: '文末に to buy a ticket を置いて目的を表します。'
    },
    {
      type: 'input',
      prompt: 'I was surprised ___ hear the news.',
      ja: 'そのニュースを聞いて私は驚きました。',
      answer: 'to',
      hint: '感情の原因を表す不定詞（2文字）',
      explain: 'be surprised to ＋ 動詞の原形 で「〜して驚いた」を表します。'
    }
  ],
  g2_u7: [
    {
      type: 'choice',
      prompt: 'Mt. Fuji is the ___ mountain in Japan.',
      ja: '富士山は日本で一番高い山です。',
      choices: ['highest', 'higher', 'high', 'most high'],
      answer: 'highest',
      explain: '3つ以上で一番を表す最上級は the ＋ -est（the highest）を使います。'
    },
    {
      type: 'choice',
      prompt: 'Soccer is ___ popular than tennis in my class.',
      ja: '私のクラスではサッカーはテニスより人気があります。',
      choices: ['more', 'most', 'very', 'as'],
      answer: 'more',
      explain: 'popular のような長い形容詞の比較級は more popular than にします。'
    },
    {
      type: 'order',
      ja: 'この本はあの本と同じくらい面白いです。',
      words: ['This', 'book', 'is', 'as', 'interesting', 'as that one.'],
      answer: 'This book is as interesting as that one.',
      explain: '同等比較は as ＋ 原級 ＋ as で挟みます。'
    },
    {
      type: 'order',
      ja: 'ケンはトムより速く走ります。',
      words: ['Ken', 'runs', 'faster', 'than', 'Tom.'],
      answer: 'Ken runs faster than Tom.',
      explain: '短い副詞 fast の比較級は faster than です。'
    },
    {
      type: 'input',
      prompt: 'Which season do you like ___, spring or fall?',
      ja: '春と秋ではどちらの季節が一番好きですか？（2つ比較：better）',
      answer: 'better',
      hint: 'well の比較級（6文字）',
      explain: '2つを比べるときは well の比較級 better を使います（最上級は best）。'
    }
  ],
  g2_u8: [
    {
      type: 'choice',
      prompt: 'English is ___ in many countries.',
      ja: '英語は多くの国で話されています。',
      choices: ['spoken', 'speak', 'spoke', 'speaking'],
      answer: 'spoken',
      explain: '受動態は be動詞 ＋ 過去分詞 です（speak - spoke - spoken）。'
    },
    {
      type: 'choice',
      prompt: 'This song always makes me ___.',
      ja: 'この歌はいつも私を幸せな気分にしてくれます。',
      choices: ['happy', 'happily', 'to happy', 'happiness'],
      answer: 'happy',
      explain: 'make ＋ O ＋ C（形容詞）で「OをCの状態にする」を表します。'
    },
    {
      type: 'order',
      ja: 'この寺院は500年前に建てられました。',
      words: ['This', 'temple', 'was', 'built', '500 years ago.'],
      answer: 'This temple was built 500 years ago.',
      explain: '過去の受動態は was/were ＋ 過去分詞（built）を使います。'
    },
    {
      type: 'order',
      ja: '母は私にもっと一生懸命勉強してほしいと思っています。',
      words: ['My', 'mother', 'wants', 'me', 'to', 'study harder.'],
      answer: 'My mother wants me to study harder.',
      explain: 'want ＋ 人 ＋ to 動詞の原形 で「人に〜してほしい」を表します。'
    },
    {
      type: 'input',
      prompt: 'We ___ our dog Pochi.',
      ja: '私たちは自分たちの犬をポチと呼んでいます。',
      answer: 'call',
      altAnswers: ['name'],
      hint: '「AをBと呼ぶ」を表す動詞（4文字）',
      explain: 'call A B で「AをBと呼ぶ」を表す SVOC 文型です。'
    }
  ],

  // ===== 中学3年 (Here We Go! 3) =====
  g3_u1: [
    {
      type: 'choice',
      prompt: 'This room can ___ used by all students.',
      ja: 'この部屋はすべての生徒によって使われることができます。',
      choices: ['be', 'is', 'are', 'been'],
      answer: 'be',
      explain: '助動詞（can / will / must）＋ 受動態では be動詞は必ず原形の be を使います。'
    },
    {
      type: 'choice',
      prompt: 'Let me ___ you carry those heavy bags.',
      ja: 'その重い荷物を運ぶのを手伝わせてください。',
      choices: ['help', 'to help', 'helping', 'helped'],
      answer: 'help',
      explain: '使役動詞 let ＋ 人 ＋ 動詞の原形（to はつけません）。'
    },
    {
      type: 'order',
      ja: '彼女は私にその試験は簡単だったと伝えました。',
      words: ['She', 'told', 'me', 'that', 'the exam', 'was easy.'],
      answer: 'She told me that the exam was easy.',
      explain: 'tell ＋ 人 ＋ that 節 で「人に〜だと伝える」を表します。'
    },
    {
      type: 'order',
      ja: 'この本は多くの人に読まれるでしょう。',
      words: ['This', 'book', 'will', 'be', 'read', 'by many people.'],
      answer: 'This book will be read by many people.',
      explain: '未来の受動態は will ＋ be ＋ 過去分詞（read）です。'
    },
    {
      type: 'input',
      prompt: 'My brother helped me ___ my bike.',
      ja: '兄は私が自転車を修理するのを手伝ってくれました。（原形：fix）',
      answer: 'fix',
      altAnswers: ['to fix'],
      hint: '「修理する」3文字の動詞原形',
      explain: 'help ＋ 人 ＋ 動詞の原形（または to 原形）で「人が〜するのを手伝う」です。'
    }
  ],
  g3_u2: [
    {
      type: 'choice',
      prompt: 'Have you ever ___ to Okinawa?',
      ja: 'あなたは今までに沖縄へ行ったことがありますか？',
      choices: ['been', 'gone', 'went', 'go'],
      answer: 'been',
      explain: '「〜へ行ったことがある（経験）」は have been to ~ を使います（gone は不可）。'
    },
    {
      type: 'choice',
      prompt: 'I have ___ finished my science report.',
      ja: '私はちょうど理科のレポートを終えたところです。',
      choices: ['just', 'yet', 'ever', 'since'],
      answer: 'just',
      explain: '「ちょうど〜したところだ」は have just ＋ 過去分詞 を使います。'
    },
    {
      type: 'order',
      ja: '私は一度も納豆を食べたことがありません。',
      words: ['I', 'have', 'never', 'eaten', 'natto.'],
      answer: 'I have never eaten natto.',
      explain: '「一度も〜ない（経験の否定）」は have never ＋ 過去分詞（eaten）です。'
    },
    {
      type: 'order',
      ja: 'あなたはもう昼食を食べましたか？',
      words: ['Have', 'you', 'eaten', 'lunch', 'yet?'],
      answer: 'Have you eaten lunch yet?',
      explain: '完了の疑問文の文末には yet（もう）を置きます。'
    },
    {
      type: 'input',
      prompt: 'She has ___ read that novel twice.',
      ja: '彼女はすでにその小説を2回読みました。',
      answer: 'already',
      hint: '「すでに」を表す7文字の副詞',
      explain: '肯定文で「すでに」を表すときは have/has の後ろに already を置きます。'
    }
  ],
  g3_u3: [
    {
      type: 'choice',
      prompt: 'I have lived in Saga ___ five years.',
      ja: '私は5年間ずっと佐賀に住んでいます。',
      choices: ['for', 'since', 'from', 'during'],
      answer: 'for',
      explain: 'five years のような「期間」の前には for を使います（起点には since）。'
    },
    {
      type: 'choice',
      prompt: 'It has been ___ since this morning.',
      ja: '今朝からずっと雨が降り続けています。',
      choices: ['raining', 'rained', 'rain', 'rains'],
      answer: 'raining',
      explain: '動作の継続を表す現在完了進行形は have/has been ＋ 動詞の -ing 形です。'
    },
    {
      type: 'order',
      ja: 'すしの作り方を知っていますか？',
      words: ['Do', 'you', 'know', 'how', 'to', 'make sushi?'],
      answer: 'Do you know how to make sushi?',
      explain: 'how to ＋ 動詞の原形 で「〜する方法・〜のしかた」を表します。'
    },
    {
      type: 'order',
      ja: 'あなたはどのくらいピアノを弾いていますか？',
      words: ['How', 'long', 'have', 'you', 'played', 'the piano?'],
      answer: 'How long have you played the piano?',
      explain: '継続期間をたずねるときは How long have you ＋ 過去分詞? を使います。'
    },
    {
      type: 'input',
      prompt: 'He has known Ken ___ 2022.',
      ja: '彼は2022年からずっとケンを知っています。',
      answer: 'since',
      hint: '「〜以来」を表す5文字の語',
      explain: '2022 のような過去の「起点」の前には since を使います。'
    }
  ],
  g3_u4: [
    {
      type: 'choice',
      prompt: 'I have a friend ___ speaks three languages.',
      ja: '私には3か国語を話す友だちがいます。',
      choices: ['who', 'which', 'what', 'where'],
      answer: 'who',
      explain: '先行詞 a friend が「人」で後ろに動詞 speaks が続くため主格の who を使います。'
    },
    {
      type: 'choice',
      prompt: 'This is a robot ___ helps elderly people.',
      ja: 'これはお年寄りを助けるロボットです。',
      choices: ['which', 'who', 'whose', 'whom'],
      answer: 'which',
      explain: '先行詞 a robot が「モノ」なので主格の関係代名詞 which（または that）を使います。'
    },
    {
      type: 'order',
      ja: '奈良で撮られた写真を見てください。',
      words: ['Look at', 'the', 'picture', 'which', 'was taken', 'in Nara.'],
      answer: 'Look at the picture which was taken in Nara.',
      explain: '先行詞 the picture を which was taken in Nara で後ろから修飾します。'
    },
    {
      type: 'order',
      ja: 'ギターを弾いているあの少年は私の弟です。',
      words: ['The boy', 'who', 'plays', 'the guitar', 'is', 'my brother.'],
      answer: 'The boy who plays the guitar is my brother.',
      explain: '先行詞 The boy が単数なので、who の後ろの動詞には三単現の -s（plays）をつけます。'
    },
    {
      type: 'input',
      prompt: 'I like dogs ___ are very friendly.',
      ja: '私はとても人なつっこい犬が好きです。（モノ・動物に使える関係代名詞）',
      answer: 'which',
      altAnswers: ['that'],
      hint: '動物・モノに使う5文字（that も可）',
      explain: '先行詞 dogs（動物）には which（または that）を使います。'
    }
  ],
  g3_u5: [
    {
      type: 'choice',
      prompt: 'The cake ___ my sister made was delicious.',
      ja: '私の姉が作ったケーキはおいしかったです。',
      choices: ['that', 'who', 'what', 'where'],
      answer: 'that',
      explain: '先行詞 The cake（モノ）に主語＋動詞が続く目的格の関係代名詞 which / that（省略可）です。'
    },
    {
      type: 'choice',
      prompt: 'This is the book I bought ___ yesterday.',
      ja: 'これは私が昨日買った本です。（※不要な語を入れない）',
      choices: ['（何も入れない）', 'it', 'them', 'one'],
      answer: '（何も入れない）',
      explain: '関係代名詞（省略）が目的語 it の役割を果たしているため、後ろに it を残してはいけません。'
    },
    {
      type: 'order',
      ja: 'これは私が一番好きな歌です。',
      words: ['This', 'is', 'the song', 'I', 'like', 'the best.'],
      answer: 'This is the song I like the best.',
      explain: '目的格の関係代名詞を省略し、名詞 the song の後ろに I like を直接つなぐ接触節です。'
    },
    {
      type: 'order',
      ja: '私たちが昨日会った少女はとても親切でした。',
      words: ['The girl', 'we', 'met', 'yesterday', 'was', 'very kind.'],
      answer: 'The girl we met yesterday was very kind.',
      explain: 'The girl (who/that) we met yesterday で「昨日私たちが会った少女」となります。'
    },
    {
      type: 'input',
      prompt: 'The movie ___ we watched last night was great.',
      ja: '私たちが昨夜見た映画はすばらしかったです。（モノの目的格）',
      answer: 'which',
      altAnswers: ['that'],
      hint: '先行詞がモノのときの関係代名詞（5文字）',
      explain: '先行詞 The movie はモノなので which（または that）を入れます。'
    }
  ],
  g3_u6: [
    {
      type: 'choice',
      prompt: 'Look at the boy ___ over there.',
      ja: '向こうで走っている少年を見て。',
      choices: ['running', 'ran', 'runs', 'to run'],
      answer: 'running',
      explain: '「〜している名詞」は現在分詞（running）で後ろから修飾します。'
    },
    {
      type: 'choice',
      prompt: 'Do you know where ___?',
      ja: '彼がどこに住んでいるか知っていますか？',
      choices: ['he lives', 'does he live', 'lives he', 'is he live'],
      answer: 'he lives',
      explain: '間接疑問文では疑問詞の後ろを「主語＋動詞（he lives）」の平叙文の語順にします。'
    },
    {
      type: 'order',
      ja: 'これは英語で書かれた手紙です。',
      words: ['This', 'is', 'a letter', 'written', 'in', 'English.'],
      answer: 'This is a letter written in English.',
      explain: '「〜された名詞」は過去分詞（written in English）で後ろから修飾します。'
    },
    {
      type: 'order',
      ja: '電車が何時に出発するか教えてください。',
      words: ['Please', 'tell me', 'what time', 'the train', 'leaves.'],
      answer: 'Please tell me what time the train leaves.',
      explain: '間接疑問文は what time ＋ 主語(the train) ＋ 動詞(leaves) の語順です。'
    },
    {
      type: 'input',
      prompt: 'I bought a bag ___ in Japan.',
      ja: '私は日本で作られたかばんを買いました。',
      answer: 'made',
      hint: 'make の過去分詞（4文字）',
      explain: '「〜された」という受け身の後置修飾は過去分詞 made を使います。'
    }
  ],
  g3_u7: [
    {
      type: 'choice',
      prompt: 'If I ___ a bird, I could fly to you.',
      ja: 'もし私が鳥なら、あなたのところへ飛んでいけるのに。',
      choices: ['were', 'am', 'will be', 'be'],
      answer: 'were',
      explain: '仮定法過去の be動詞は、主語が I でも原則として were を使います。'
    },
    {
      type: 'choice',
      prompt: 'I wish I ___ play the guitar well.',
      ja: 'ギターを上手に弾けたらいいのになあ。',
      choices: ['could', 'can', 'will', 'may'],
      answer: 'could',
      explain: 'I wish ＋ 主語 ＋ 過去形（can の過去形 could）で現在の実現しない願望を表します。'
    },
    {
      type: 'order',
      ja: 'もし十分な時間があれば、北海道を訪れるのに。',
      words: ['If', 'I had', 'enough time,', 'I', 'would', 'visit Hokkaido.'],
      answer: 'If I had enough time, I would visit Hokkaido.',
      explain: 'If ＋ 過去形(had), 主語 ＋ would ＋ 原形 で現在の事実に反する仮定を表します。'
    },
    {
      type: 'order',
      ja: 'もっと背が高ければいいのになあ。',
      words: ['I', 'wish', 'I', 'were', 'taller.'],
      answer: 'I wish I were taller.',
      explain: 'I wish の後ろでも仮定法過去の be動詞は were を使います。'
    },
    {
      type: 'input',
      prompt: 'If I ___ his phone number, I would call him.',
      ja: 'もし彼の電話番号を知っていたら、電話するのに。',
      answer: 'knew',
      hint: 'know の過去形（4文字）',
      explain: '現在の事実に反する仮定なので know の過去形 knew を使います。'
    }
  ],
  g3_u8: [
    {
      type: 'choice',
      prompt: 'The book ___ by him has been read all over the world.',
      ja: '彼によって書かれたその本は世界中で読まれ続けています。',
      choices: ['written', 'writing', 'wrote', 'writes'],
      answer: 'written',
      explain: '「彼によって書かれた本」という受け身の後置修飾なので過去分詞 written を使います。'
    },
    {
      type: 'choice',
      prompt: 'I don\'t know ___ she will come to the party.',
      ja: '彼女がパーティーに来るかどうか私は知りません。',
      choices: ['if', 'that', 'what', 'who'],
      answer: 'if',
      explain: '接続詞 if には「〜かどうか」という意味もあり、間接疑問文のように使えます。'
    },
    {
      type: 'order',
      ja: '私たちが昨日訪れた博物館はすばらしかったです。',
      words: ['The museum', 'we', 'visited', 'yesterday', 'was', 'wonderful.'],
      answer: 'The museum we visited yesterday was wonderful.',
      explain: '目的格の関係代名詞を省略した接触節が主語になる高校入試頻出パターンです。'
    },
    {
      type: 'order',
      ja: 'もし明日晴れたら、公園で写真を撮るつもりです。',
      words: ['If', 'it is', 'sunny tomorrow,', 'I will', 'take', 'pictures in the park.'],
      answer: 'If it is sunny tomorrow, I will take pictures in the park.',
      explain: '条件の if 節は現在形、主節は未来形（will）にする時制の一致ルールです。'
    },
    {
      type: 'input',
      prompt: 'It is important for us ___ protect nature.',
      ja: '私たちが自然を守ることは大切です。',
      answer: 'to',
      hint: 'It is 形容詞 for 人 ___ 動詞の原形',
      explain: '高校入試定番の It is 形容詞 for 人 to 動詞の原形 構文です。'
    }
  ]
};

/* ドパブン (DOPABUN) - 中学3年 全8単元 演習問題拡張データ（各単元+10問 → 1単元20問プール） */
window.DOPABUN_EXTRA_DRILLS_G3 = {
  g3_u1: [
    {
      type: 'choice',
      prompt: 'This rule must ___ followed by everyone.',
      ja: 'このルールはみんなによって守られなければなりません。',
      choices: ['be', 'is', 'are', 'was'],
      answer: 'be',
      explain: '助動詞 must ＋ 受動態なので、be動詞は原形の be を使います。'
    },
    {
      type: 'choice',
      prompt: 'Please let me ___ your new camera.',
      ja: 'あなたの新しいカメラを使わせてください。',
      choices: ['use', 'to use', 'using', 'used'],
      answer: 'use',
      explain: '使役動詞 let ＋ 人 ＋ 動詞の原形（to は不要）です。'
    },
    {
      type: 'choice',
      prompt: 'My father helped me ___ my math homework.',
      ja: '父は私が数学の宿題をするのを手伝ってくれました。',
      choices: ['do', 'doing', 'did', 'done'],
      answer: 'do',
      explain: 'help ＋ 人 ＋ 動詞の原形（do）で「人が〜するのを手伝う」を表します。'
    },
    {
      type: 'choice',
      prompt: 'Ken told us ___ he was going to move to Tokyo.',
      ja: 'ケンは私たちに東京へ引っ越すつもりだと話しました。',
      choices: ['that', 'what', 'which', 'who'],
      answer: 'that',
      explain: 'tell ＋ 人 ＋ that 節 で「人に〜だと伝える」を表します。'
    },
    {
      type: 'order',
      ja: 'その手紙は明日送られるでしょう。',
      words: ['The', 'letter', 'will', 'be', 'sent', 'tomorrow.'],
      answer: 'The letter will be sent tomorrow.',
      explain: 'will ＋ be ＋ 過去分詞（sent）で未来の受動態を作ります。'
    },
    {
      type: 'order',
      ja: '私に自己紹介をさせてください。',
      words: ['Let', 'me', 'introduce', 'myself.'],
      answer: 'Let me introduce myself.',
      explain: 'Let me ＋ 動詞の原形（introduce）の定番表現です。'
    },
    {
      type: 'order',
      ja: '先生は私たちに試験は来週だと言いました。',
      words: ['The teacher', 'told', 'us', 'that', 'the test', 'is next week.'],
      answer: 'The teacher told us that the test is next week.',
      explain: 'tell ＋ 人(us) ＋ that 節 の語順です。'
    },
    {
      type: 'input',
      prompt: 'The stars can ___ seen clearly tonight.',
      ja: '今夜は星がはっきり見られるでしょう。',
      answer: 'be',
      hint: '助動詞 can の後ろに置く be動詞の原形（2文字）',
      explain: 'can be ＋ 過去分詞（seen）で「〜されうる」を表します。'
    },
    {
      type: 'input',
      prompt: '___ me know if you need help.',
      ja: '助けが必要なら私に知らせてください。',
      answer: 'Let',
      hint: '「〜させて」を表す3文字の使役動詞（先頭大文字）',
      explain: 'Let me know ~ で「私に〜を知らせてください」の重要表現です。'
    },
    {
      type: 'input',
      prompt: 'She ___ me that she liked jazz music. (tell の過去形)',
      ja: '彼女は私にジャズ音楽が好きだと言いました。',
      answer: 'told',
      hint: 'tell の過去形（4文字）',
      explain: 'tell の過去形は told です。'
    }
  ],
  g3_u2: [
    {
      type: 'choice',
      prompt: 'I have ___ seen such a beautiful sunset before.',
      ja: '私は以前にこれほど美しい夕日を見たことが一度もありません。',
      choices: ['never', 'ever', 'yet', 'already'],
      answer: 'never',
      explain: '「一度も〜ない」は have never ＋ 過去分詞 で表します。'
    },
    {
      type: 'choice',
      prompt: 'Has Ken finished his lunch ___?',
      ja: 'ケンはもう昼食を食べ終えましたか？',
      choices: ['yet', 'just', 'already', 'ever'],
      answer: 'yet',
      explain: '完了の疑問文の文末には yet（もう）を使います。'
    },
    {
      type: 'choice',
      prompt: 'My sister has ___ to London twice.',
      ja: '私の姉はロンドンへ2回行ったことがあります。',
      choices: ['been', 'gone', 'went', 'go'],
      answer: 'been',
      explain: '「〜へ行ったことがある（経験）」は have/has been to ~ です。'
    },
    {
      type: 'choice',
      prompt: 'I haven\'t read that book ___.',
      ja: '私はまだその本を読んでいません。',
      choices: ['yet', 'already', 'just', 'ever'],
      answer: 'yet',
      explain: '完了の否定文の文末には yet（まだ）を置きます。'
    },
    {
      type: 'order',
      ja: '私はちょうど部屋の掃除を終えたところです。',
      words: ['I', 'have', 'just', 'cleaned', 'my room.'],
      answer: 'I have just cleaned my room.',
      explain: 'have just ＋ 過去分詞 で「ちょうど〜したところだ」を表します。'
    },
    {
      type: 'order',
      ja: 'あなたは今までに富士山に登ったことがありますか？',
      words: ['Have', 'you', 'ever', 'climbed', 'Mt. Fuji?'],
      answer: 'Have you ever climbed Mt. Fuji?',
      explain: 'Have you ever ＋ 過去分詞? で「今までに〜したことがありますか」です。'
    },
    {
      type: 'order',
      ja: '彼女はすでに夕食を作ってしまいました。',
      words: ['She', 'has', 'already', 'cooked', 'dinner.'],
      answer: 'She has already cooked dinner.',
      explain: '主語が She なので has already ＋ 過去分詞 を使います。'
    },
    {
      type: 'input',
      prompt: 'I have ___ Kyoto three times. (visit の過去分詞)',
      ja: '私は京都を3回訪れたことがあります。',
      answer: 'visited',
      hint: '規則動詞 visit に -ed をつける',
      explain: '現在完了（経験）なので have ＋ 過去分詞（visited）にします。'
    },
    {
      type: 'input',
      prompt: 'Have you ___ eaten Thai food?',
      ja: '今までにタイ料理を食べたことがありますか？',
      answer: 'ever',
      hint: '「今までに」を表す4文字の副詞',
      explain: '経験の疑問文では主語の後ろに ever を置きます。'
    },
    {
      type: 'input',
      prompt: 'He ___ lost his key. He can\'t open the door.',
      ja: '彼は鍵をなくしてしまいました。ドアを開けられません。',
      answer: 'has',
      hint: '主語 He の現在完了に使う3文字',
      explain: '主語が3人称単数 He なので has ＋ 過去分詞（lost）を使います。'
    }
  ],
  g3_u3: [
    {
      type: 'choice',
      prompt: 'She has studied English ___ she was ten.',
      ja: '彼女は10歳のときからずっと英語を勉強しています。',
      choices: ['since', 'for', 'from', 'in'],
      answer: 'since',
      explain: 'she was ten のような「過去の起点」には since を使います。'
    },
    {
      type: 'choice',
      prompt: 'They have been ___ soccer for two hours.',
      ja: '彼らは2時間ずっとサッカーをし続けています。',
      choices: ['playing', 'played', 'play', 'plays'],
      answer: 'playing',
      explain: '現在完了進行形は have/has been ＋ 動詞の -ing 形 です。'
    },
    {
      type: 'choice',
      prompt: 'I don\'t know ___ to do next.',
      ja: '次に何をすべきかわかりません。',
      choices: ['what', 'how', 'when', 'where'],
      answer: 'what',
      explain: 'what to ＋ 動詞の原形 で「何を〜すべきか」を表します。'
    },
    {
      type: 'choice',
      prompt: '___ long have you been in this club?',
      ja: 'あなたはどのくらいこの部活に入っていますか？',
      choices: ['How', 'What', 'When', 'Where'],
      answer: 'How',
      explain: '継続の期間をたずねるときは How long を使います。'
    },
    {
      type: 'order',
      ja: '私は3年間この自転車を使っています。',
      words: ['I', 'have', 'used', 'this bike', 'for', 'three years.'],
      answer: 'I have used this bike for three years.',
      explain: '期間（three years）には for を使い、have ＋ 過去分詞 で継続を表します。'
    },
    {
      type: 'order',
      ja: 'どこへ行けばよいか教えてください。',
      words: ['Please', 'tell me', 'where', 'to', 'go.'],
      answer: 'Please tell me where to go.',
      explain: 'where to ＋ 動詞の原形 で「どこへ〜すべきか」を表します。'
    },
    {
      type: 'order',
      ja: '彼は朝からずっと本を読み続けています。',
      words: ['He', 'has', 'been', 'reading', 'since', 'this morning.'],
      answer: 'He has been reading since this morning.',
      explain: '動作の継続を強調する現在完了進行形（has been reading）です。'
    },
    {
      type: 'input',
      prompt: 'We have been friends ___ ten years.',
      ja: '私たちは10年間ずっと友だちです。',
      answer: 'for',
      hint: '期間の前に置く3文字の前置詞',
      explain: 'ten years（期間）の前には for を使います。'
    },
    {
      type: 'input',
      prompt: 'Please show me ___ to use this machine.',
      ja: 'この機械の使い方を私に見せてください。',
      answer: 'how',
      hint: '「〜する方法」を表す疑問詞（3文字）',
      explain: 'how to ＋ 原形 で「〜のしかた・方法」を表します。'
    },
    {
      type: 'input',
      prompt: 'I have ___ waiting for the bus for twenty minutes.',
      ja: '私は20分間ずっとバスを待ち続けています。',
      answer: 'been',
      hint: '現在完了進行形 have ___ -ing（4文字）',
      explain: '現在完了進行形は have been ＋ 動詞の -ing 形 です。'
    }
  ],
  g3_u4: [
    {
      type: 'choice',
      prompt: 'I know a girl ___ can play the violin very well.',
      ja: '私はバイオリンをとても上手に弾ける女の子を知っています。',
      choices: ['who', 'which', 'what', 'where'],
      answer: 'who',
      explain: '先行詞 a girl が「人」なので主格の関係代名詞 who（または that）を使います。'
    },
    {
      type: 'choice',
      prompt: 'He has a dog ___ runs very fast.',
      ja: '彼はとても速く走る犬を飼っています。',
      choices: ['which', 'who', 'whose', 'where'],
      answer: 'which',
      explain: '先行詞 a dog が「動物・モノ」なので which（または that）を使います。'
    },
    {
      type: 'choice',
      prompt: 'Look at the boy who ___ standing by the door.',
      ja: 'ドアのそばに立っている少年を見て。',
      choices: ['is', 'are', 'am', 'be'],
      answer: 'is',
      explain: '先行詞 the boy が単数なので、関係代名詞の後ろの動詞も単数形 is に合わせます。'
    },
    {
      type: 'choice',
      prompt: 'I like books ___ make me laugh.',
      ja: '私は私を笑わせてくれる本が好きです。',
      choices: ['that', 'who', 'what', 'when'],
      answer: 'that',
      explain: '先行詞 books（モノ）には that または which を使います。'
    },
    {
      type: 'order',
      ja: 'あそこに座っている女性は私の叔母です。',
      words: ['The woman', 'who', 'is sitting', 'over there', 'is', 'my aunt.'],
      answer: 'The woman who is sitting over there is my aunt.',
      explain: '主語 The woman を who is sitting over there が後ろから説明します。'
    },
    {
      type: 'order',
      ja: 'これは京都へ行くバスです。',
      words: ['This', 'is', 'the bus', 'which', 'goes', 'to Kyoto.'],
      answer: 'This is the bus which goes to Kyoto.',
      explain: '先行詞 the bus が単数なので、後ろの動詞は三単現の goes にします。'
    },
    {
      type: 'order',
      ja: '英語を教える先生は親切です。',
      words: ['The teacher', 'who', 'teaches', 'English', 'is', 'kind.'],
      answer: 'The teacher who teaches English is kind.',
      explain: '先行詞 The teacher（人・単数）に who teaches English を続けます。'
    },
    {
      type: 'input',
      prompt: 'She is a singer ___ is popular all over Japan.',
      ja: '彼女は日本中で人気のある歌手です。（人に使う主格）',
      answer: 'who',
      altAnswers: ['that'],
      hint: '先行詞が人のときの3文字の関係代名詞',
      explain: '先行詞 a singer が人なので who（または that）を使います。'
    },
    {
      type: 'input',
      prompt: 'I want a computer ___ works fast.',
      ja: '私は速く動くパソコンが欲しいです。（モノに使う主格）',
      answer: 'which',
      altAnswers: ['that'],
      hint: '先行詞がモノのときの5文字の関係代名詞',
      explain: '先行詞 a computer がモノなので which（または that）を使います。'
    },
    {
      type: 'input',
      prompt: 'I have friends who ___ in Australia. (live の適切な形)',
      ja: '私にはオーストラリアに住んでいる友だちがいます。',
      answer: 'live',
      hint: '先行詞 friends が複数なので原形',
      explain: '先行詞 friends が複数なので、後ろの動詞には -s をつけず live にします。'
    }
  ],
  g3_u5: [
    {
      type: 'choice',
      prompt: 'The picture ___ Ken took won first prize.',
      ja: 'ケンが撮った写真は一等賞を取りました。',
      choices: ['which', 'who', 'what', 'where'],
      answer: 'which',
      explain: '先行詞 The picture（モノ）＋ 目的格の関係代名詞 which（that / 省略可）です。'
    },
    {
      type: 'choice',
      prompt: 'The man ___ we met at the station is my uncle.',
      ja: '私たちが駅で会った男性は私の叔父です。',
      choices: ['that', 'which', 'what', 'where'],
      answer: 'that',
      explain: '先行詞 The man（人）の目的格なので that（または who / 省略可）を使います。'
    },
    {
      type: 'choice',
      prompt: 'The curry my father cooked ___ was very spicy.',
      ja: '父が作ったカレーはとても辛かったです。（※不要な語を入れない）',
      choices: ['（何も入れない）', 'it', 'them', 'that'],
      answer: '（何も入れない）',
      explain: '接触節では目的語 it が関係代名詞に吸収されているため、後ろに it は置きません。'
    },
    {
      type: 'choice',
      prompt: 'This is the watch ___ my grandfather gave me.',
      ja: 'これは祖父が私にくれた腕時計です。',
      choices: ['which', 'who', 'when', 'how'],
      answer: 'which',
      explain: '先行詞 the watch がモノなので which（または that）を使います。'
    },
    {
      type: 'order',
      ja: 'あなたが私に貸してくれた本はとても面白かったです。',
      words: ['The book', 'you', 'lent', 'me', 'was', 'very interesting.'],
      answer: 'The book you lent me was very interesting.',
      explain: 'The book (which/that) you lent me の接触節が主語になります。'
    },
    {
      type: 'order',
      ja: 'これは私が昨日撮った写真です。',
      words: ['This', 'is', 'the photo', 'I', 'took', 'yesterday.'],
      answer: 'This is the photo I took yesterday.',
      explain: '目的格の関係代名詞を省略して名詞＋S＋V の形にします。'
    },
    {
      type: 'order',
      ja: '彼女が作ったクッキーはとてもおいしかったです。',
      words: ['The cookies', 'she', 'made', 'were', 'very delicious.'],
      answer: 'The cookies she made were very delicious.',
      explain: '先行詞 The cookies が複数なので主節の動詞は were にします。'
    },
    {
      type: 'input',
      prompt: 'The song ___ she sang was very famous.',
      ja: '彼女が歌った歌はとても有名でした。（モノの目的格）',
      answer: 'that',
      altAnswers: ['which'],
      hint: '人にもモノにも使える4文字の関係代名詞（which も可）',
      explain: '目的格の関係代名詞 that（または which）を入れます。'
    },
    {
      type: 'input',
      prompt: 'This is the guitar I ___ last week. (buy の過去形)',
      ja: 'これは私が先週買ったギターです。',
      answer: 'bought',
      hint: 'buy の過去形（6文字）',
      explain: '接触節の中で先週の動作を表すので過去形 bought にします。'
    },
    {
      type: 'input',
      prompt: 'The museum we ___ yesterday was huge. (visit の過去形)',
      ja: '私たちが昨日訪れた博物館は巨大でした。',
      answer: 'visited',
      hint: 'visit の過去形（7文字）',
      explain: 'yesterday があるので過去形 visited を使います。'
    }
  ],
  g3_u6: [
    {
      type: 'choice',
      prompt: 'The girl ___ on the bench is my cousin.',
      ja: 'ベンチに座っている少女は私のいとこです。',
      choices: ['sitting', 'sat', 'sits', 'to sit'],
      answer: 'sitting',
      explain: '「座っている少女（能動）」なので現在分詞 sitting で後ろから修飾します。'
    },
    {
      type: 'choice',
      prompt: 'The language ___ in Brazil is Portuguese.',
      ja: 'ブラジルで話されている言語はポルトガル語です。',
      choices: ['spoken', 'speaking', 'spoke', 'speaks'],
      answer: 'spoken',
      explain: '「話されている言語（受け身）」なので過去分詞 spoken を使います。'
    },
    {
      type: 'choice',
      prompt: 'I don\'t know what ___ wants for his birthday.',
      ja: '彼が誕生日に何を欲しがっているか私は知りません。',
      choices: ['he', 'does he', 'is he', 'did he'],
      answer: 'he',
      explain: '間接疑問文では疑問詞の後ろは平叙文の語順（what he wants）にします。'
    },
    {
      type: 'choice',
      prompt: 'Can you tell me how old ___?',
      ja: '彼女が何歳か教えてくれますか？',
      choices: ['she is', 'is she', 'does she', 'she does'],
      answer: 'she is',
      explain: '間接疑問文なので how old ＋ 主語(she) ＋ 動詞(is) の語順にします。'
    },
    {
      type: 'order',
      ja: '公園で遊んでいる子どもたちを見て。',
      words: ['Look at', 'the children', 'playing', 'in the park.'],
      answer: 'Look at the children playing in the park.',
      explain: '2語以上の分詞のカタマリ（playing in the park）は名詞の後ろに置きます。'
    },
    {
      type: 'order',
      ja: '私はなぜ彼が怒っているのか知りません。',
      words: ['I', "don't know", 'why', 'he', 'is', 'angry.'],
      answer: "I don't know why he is angry.",
      explain: '間接疑問文は why ＋ 主語(he) ＋ 動詞(is) の語順です。'
    },
    {
      type: 'order',
      ja: 'これは100年前に建てられた橋です。',
      words: ['This', 'is', 'a bridge', 'built', '100 years ago.'],
      answer: 'This is a bridge built 100 years ago.',
      explain: '過去分詞のカタマリ built 100 years ago で名詞 a bridge を後ろから飾ります。'
    },
    {
      type: 'input',
      prompt: 'The boy ___ soccer over there is Ken. (play の現在分詞)',
      ja: '向こうでサッカーをしている少年はケンです。',
      answer: 'playing',
      hint: '「〜している」は現在分詞 -ing',
      explain: '「サッカーをしている少年」なので現在分詞 playing を使います。'
    },
    {
      type: 'input',
      prompt: 'Do you know ___ the store opens?',
      ja: 'その店がいつ開くか知っていますか？',
      answer: 'when',
      altAnswers: ['what time'],
      hint: '「いつ」を表す4文字の疑問詞',
      explain: '間接疑問文で「いつ〜するか」は when ＋ S ＋ V です。'
    },
    {
      type: 'input',
      prompt: 'Look at the window ___ by the ball. (break の過去分詞)',
      ja: 'ボールによって割られた窓を見て。',
      answer: 'broken',
      hint: 'break - broke - ___（6文字）',
      explain: '「割られた窓」という受け身の後置修飾なので過去分詞 broken を使います。'
    }
  ],
  g3_u7: [
    {
      type: 'choice',
      prompt: 'If I ___ rich, I would travel around the world.',
      ja: 'もし私がお金持ちなら、世界中を旅するのに。',
      choices: ['were', 'am', 'will be', 'be'],
      answer: 'were',
      explain: '仮定法過去の be動詞は主語が I でも原則として were を使います。'
    },
    {
      type: 'choice',
      prompt: 'If she had a car, she ___ drive to the beach.',
      ja: 'もし彼女が車を持っていたら、海へドライブに行くのに。',
      choices: ['would', 'will', 'can', 'may'],
      answer: 'would',
      explain: '仮定法過去の主節は would / could ＋ 動詞の原形 を使います。'
    },
    {
      type: 'choice',
      prompt: 'I wish I ___ speak French fluently.',
      ja: 'フランス語を流暢に話せたらいいのになあ。',
      choices: ['could', 'can', 'will', 'am'],
      answer: 'could',
      explain: 'I wish ＋ 主語 ＋ 過去形（could）で現在のかなわない願望を表します。'
    },
    {
      type: 'choice',
      prompt: 'I wish I ___ a dog at home.',
      ja: '家に犬を飼っていたらいいのになあ。',
      choices: ['had', 'have', 'has', 'will have'],
      answer: 'had',
      explain: '現在の事実に反する願望なので I wish の後ろは過去形（had）にします。'
    },
    {
      type: 'order',
      ja: 'もし今ひまなら、あなたを手伝えるのに。',
      words: ['If', 'I were', 'free now,', 'I could', 'help', 'you.'],
      answer: 'If I were free now, I could help you.',
      explain: 'If ＋ 過去形(were), 主語 ＋ could ＋ 原形(help) の仮定法過去です。'
    },
    {
      type: 'order',
      ja: '明日が日曜日だったらいいのになあ。',
      words: ['I', 'wish', 'tomorrow', 'were', 'Sunday.'],
      answer: 'I wish tomorrow were Sunday.',
      explain: 'I wish の後ろでも仮定法過去の be動詞は were を使います。'
    },
    {
      type: 'order',
      ja: 'もし私があなたなら、その本を買うのに。',
      words: ['If', 'I were', 'you,', 'I would', 'buy', 'that book.'],
      answer: 'If I were you, I would buy that book.',
      explain: 'If I were you, I would ~. は「もし私があなたなら〜するのに」の定番表現です。'
    },
    {
      type: 'input',
      prompt: 'If I ___ wings, I could fly in the sky. (have の過去形)',
      ja: 'もし翼があれば、空を飛べるのに。',
      answer: 'had',
      hint: 'have の過去形（3文字）',
      explain: '仮定法過去なので If 節の動詞は過去形 had にします。'
    },
    {
      type: 'input',
      prompt: 'I ___ I lived near the sea.',
      ja: '海の近くに住んでいたらいいのになあ。',
      answer: 'wish',
      hint: '「〜ならいいのに」を表す4文字の動詞',
      explain: 'I wish ＋ S ＋ 過去形 で現在の願望を表します。'
    },
    {
      type: 'input',
      prompt: 'If he studied harder, he ___ pass the exam. (can の過去形)',
      ja: 'もし彼がもっと一生懸命勉強すれば、試験に合格できるのに。',
      answer: 'could',
      hint: 'can の過去形（5文字）',
      explain: '「〜できるのに」は主節に could ＋ 原形 を使います。'
    }
  ],
  g3_u8: [
    {
      type: 'choice',
      prompt: 'Have you ever visited the town ___ your mother grew up in?',
      ja: 'あなたは母が育った町を訪れたことがありますか？',
      choices: ['which', 'who', 'what', 'when'],
      answer: 'which',
      explain: '先行詞 the town（モノ・場所）＋ 目的格の関係代名詞 which（または that）です。'
    },
    {
      type: 'choice',
      prompt: 'She has been practicing the piano ___ two hours.',
      ja: '彼女は2時間ずっとピアノを練習し続けています。',
      choices: ['for', 'since', 'in', 'during'],
      answer: 'for',
      explain: '現在完了進行形で期間（two hours）を表す前置詞は for です。'
    },
    {
      type: 'choice',
      prompt: 'If I ___ more time, I would read all these books.',
      ja: 'もしもっと時間があれば、これらの本を全部読むのに。',
      choices: ['had', 'have', 'will have', 'having'],
      answer: 'had',
      explain: '現在の事実に反する仮定（仮定法過去）なので If 節は過去形 had にします。'
    },
    {
      type: 'choice',
      prompt: 'Could you tell me where ___?',
      ja: '駅がどこにあるか教えていただけますか？',
      choices: ['the station is', 'is the station', 'does the station', 'the station does'],
      answer: 'the station is',
      explain: '間接疑問文なので疑問詞の後ろは「主語＋動詞（the station is）」の語順です。'
    },
    {
      type: 'order',
      ja: '日本語で書かれたその本は多くの国で読まれています。',
      words: ['The book', 'written', 'in Japanese', 'is read', 'in many countries.'],
      answer: 'The book written in Japanese is read in many countries.',
      explain: '過去分詞の後置修飾と受動態（is read）を組み合わせた入試総合問題です。'
    },
    {
      type: 'order',
      ja: '彼は私にその問題をどう解くか教えてくれました。',
      words: ['He', 'told me', 'how', 'to', 'solve', 'the problem.'],
      answer: 'He told me how to solve the problem.',
      explain: 'tell ＋ 人 ＋ 疑問詞 to 不定詞 の総合表現です。'
    },
    {
      type: 'order',
      ja: '私たちが昨日会った先生はとても親切でした。',
      words: ['The teacher', 'we', 'met', 'yesterday', 'was', 'very kind.'],
      answer: 'The teacher we met yesterday was very kind.',
      explain: '目的格の関係代名詞を省略した接触節が主語になる重要パターンです。'
    },
    {
      type: 'input',
      prompt: 'This song is loved ___ people all over the world.',
      ja: 'この歌は世界中の人々に愛されています。',
      answer: 'by',
      hint: '受動態で「〜によって」を表す2文字',
      explain: '受動態の行為者を表す前置詞は by です。'
    },
    {
      type: 'input',
      prompt: 'I have ___ in this city since I was born. (live の過去分詞)',
      ja: '私は生まれてからずっとこの街に住んでいます。',
      answer: 'lived',
      hint: 'live に -d をつけた過去分詞（5文字）',
      explain: '現在完了（継続）なので have ＋ 過去分詞（lived）にします。'
    },
    {
      type: 'input',
      prompt: 'I enjoy ___ to English podcasts every day. (listen の動名詞)',
      ja: '私は毎日英語のポッドキャストを聴くのを楽しんでいます。',
      answer: 'listening',
      hint: 'enjoy の後ろは動名詞 -ing',
      explain: 'enjoy の後ろは必ず動名詞（listening）を置きます。'
    }
  ]
};

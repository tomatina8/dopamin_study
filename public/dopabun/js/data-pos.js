/* ドパブン (DOPABUN) - 品詞の文法上の役割データ・品詞クイズ・代名詞変化表・不規則動詞表 */
window.DopabunPosData = {
  partsOfSpeech: [
    {
      key: 'noun',
      name: '名詞 (Noun)',
      badgeClass: 'pos-noun',
      grammaticalRoles: ['主語 (S)', '目的語 (O)', '補語 (C)', '前置詞の目的語'],
      shortRole: 'モノ・人・場所・コトの「名前」を表し、文の主語や目的語になる',
      detail: '文の骨格（S・O・C）になれる英語の主役です。数えられる名詞（可算名詞）は単数なら a/an/the をつけ、複数なら -s をつけます。動名詞（~ing）や不定詞（to + 動詞の原形）も名詞と同じ働きをすることがあります。',
      formula: '位置：文の主語(S) ／ 動詞の後ろ(O・C) ／ 前置詞の後ろ',
      exampleEn: 'My sister plays the piano in her room.',
      exampleJa: '私の姉は自分の部屋でピアノを弾きます。（sister, piano, room が名詞）',
      examTip: '冠詞（a / an / the）や所有格（my / his）の後ろには必ず名詞が来る！並び替え問題の最強のヒントになります。'
    },
    {
      key: 'pron',
      name: '代名詞 (Pronoun)',
      badgeClass: 'pos-pron',
      grammaticalRoles: ['主語 (S)', '目的語 (O)', '名詞の前（所有格）'],
      shortRole: '一度出た名詞の「代わり」になり、文中の役割によって形が変わる',
      detail: '同じ名詞を何度も繰り返さずにスッキリ表す言葉です。主語の位置なら主格（he）、名詞の前なら所有格（his）、動詞や前置詞の後ろなら目的格（him）というように、文法上の役割と形が1対1で対応します。',
      formula: '格変化：主格(S) → 所有格(+名詞) → 目的格(O) → 所有代名詞 → 再帰代名詞',
      exampleEn: 'She gave him her notebook yesterday.',
      exampleJa: '彼女は昨日、彼に自分のノートをあげました。（She=主格, him=目的格, her=所有格）',
      examTip: '動詞・前置詞の直後に人称代名詞を置くときは必ず「目的格（me, him, her, us, them）」！'
    },
    {
      key: 'verb',
      name: '動詞 (Verb)',
      badgeClass: 'pos-verb',
      grammaticalRoles: ['述語動詞 (V)'],
      shortRole: '主語の「動き」や「状態」を表し、文の時制（現在・過去）を決めるエンジン',
      detail: '英語の文には必ず1つの述語動詞(V)が必要です。「〜である・いる（be動詞）」と「〜する（一般動詞）」の2大グループに分かれ、疑問文・否定文の作り方や三単現の -s、過去形・過去分詞の変化を担います。',
      formula: '位置：主語(S)のすぐ後ろ（助動詞があるときは助動詞の後ろで原形）',
      exampleEn: 'Ken studied English hard last night.',
      exampleJa: 'ケンは昨夜一生懸命英語を勉強しました。（studied が過去形の一般動詞）',
      examTip: '1つの単文に be動詞と一般動詞の原形をそのまま並べてはいけません（× I am like soccer）。'
    },
    {
      key: 'adj',
      name: '形容詞 (Adjective)',
      badgeClass: 'pos-adj',
      grammaticalRoles: ['名詞を修飾', '補語 (C)'],
      shortRole: '名詞が「どんな様子・性質か」を説明し、名詞の前や be動詞の後ろに置く',
      detail: '①名詞を直接飾る働き（a kind teacher：親切な先生）と、②be動詞や look / become の後ろで補語(C)になり主語の状態を説明する働き（She is kind. / You look happy.）の2つがあります。',
      formula: '位置：形容詞 ＋ 名詞 ／ be動詞・look ＋ 形容詞',
      exampleEn: 'That tall boy looks very happy today.',
      exampleJa: 'あの背の高い少年は今日とてもうれしそうに見えます。（tall, happy が形容詞）',
      examTip: 'something / anything など -thing で終わる語を飾るときだけ、形容詞を後ろに置きます（something cold）。'
    },
    {
      key: 'adv',
      name: '副詞 (Adverb)',
      badgeClass: 'pos-adv',
      grammaticalRoles: ['修飾語 (M) — 動詞・形容詞・他の副詞・文全体'],
      shortRole: '名詞以外の語を「いつ・どこで・どのように・どのくらい」と詳しく修飾する',
      detail: '動詞の動きを飾る（run fast）、形容詞を強める（very interesting）、頻度を表す（always, often）など、文に具体的な情報をプラスします。副詞は主語(S)や目的語(O)にはなれません。',
      formula: '位置：動詞の後ろ・文末 ／ 形容詞の前 ／ 頻度副詞は「beの後ろ・一般動詞の前」',
      exampleEn: 'He always runs very fast in the morning.',
      exampleJa: '彼はいつも朝とても速く走ります。（always, very, fast が副詞）',
      examTip: '頻度を表す副詞（always, usually, often, sometimes, never）の位置は「be動詞・助動詞の後ろ、一般動詞の前」！'
    },
    {
      key: 'prep',
      name: '前置詞 (Preposition)',
      badgeClass: 'pos-prep',
      grammaticalRoles: ['前置詞＋名詞で修飾語 (M) を作る'],
      shortRole: '名詞の「前」に置き、場所・時間・方向・手段のかたまりを作る',
      detail: '前置詞は単独では使わず、必ず後ろに名詞（または代名詞の目的格・動名詞）を伴って「前置詞句」を作ります。このかたまり全体で、形容詞や副詞のように文を飾ります。',
      formula: '位置：前置詞 ＋ 名詞 / 目的格 / 動名詞（~ing）',
      exampleEn: 'I am good at playing tennis after school.',
      exampleJa: '私は放課後にテニスをするのが得意です。（at + playing, after + school）',
      examTip: '前置詞の後ろに動詞を置きたいときは、必ず動名詞（~ing）にします（× at play → ○ at playing）。'
    },
    {
      key: 'conj',
      name: '接続詞 (Conjunction)',
      badgeClass: 'pos-conj',
      grammaticalRoles: ['語と語、文(S+V)と文(S+V)をつなぐ'],
      shortRole: '2つの語や文を「そして・しかし・〜のとき・もし〜なら・〜なので」とつなぐ',
      detail: '対等につなぐ等位接続詞（and, but, or）と、理由・時・条件・内容の節を導く従位接続詞（when, if, because, that）があります。従位接続詞の後ろには必ず「主語(S)＋動詞(V)」が続きます。',
      formula: '位置：文A ＋ 接続詞 ＋ 文B ／ 接続詞 ＋ 文A, 文B',
      exampleEn: 'If it rains tomorrow, we will stay at home.',
      exampleJa: 'もし明日雨が降ったら、私たちは家にいます。（If が条件の文をつなぐ）',
      examTip: 'when や if の節の中では、未来のことでも「現在形」を使う（× If it will rain → ○ If it rains）のが高校入試超頻出！'
    },
    {
      key: 'aux',
      name: '助動詞 (Auxiliary Verb)',
      badgeClass: 'pos-aux',
      grammaticalRoles: ['動詞の前に置き、可能・未来・義務などの意味を添える'],
      shortRole: '動詞をサポートして「できる・するつもり・〜すべき」などの気持ちを加える',
      detail: '主語が何であっても助動詞の形は変わらず、疑問文は助動詞を主語の前へ、否定文は助動詞の直後に not を置きます。後ろの動詞は必ず原形になります。',
      formula: '位置：主語 ＋ 助動詞（can / will / must / should / may）＋ 動詞の原形',
      exampleEn: 'You should listen to your teacher carefully.',
      exampleJa: 'あなたは先生の話を注意深く聞くべきです。（should + listen原形）',
      examTip: '主語が he / she でも助動詞の後ろの動詞に三単現の -s や過去形はつけません（× He can plays → ○ He can play）。'
    },
    {
      key: 'interrog',
      name: '疑問詞 (Interrogative)',
      badgeClass: 'pos-interrog',
      grammaticalRoles: ['文頭に置き、具体的な情報をたずねる（名詞/形容詞/副詞の役割）'],
      shortRole: 'What / Who / Where / When / Why / How などで具体的な答えを引き出す',
      detail: 'Yes/No で答えられない質問を作ります。疑問詞そのものが主語になるとき（Who broke the window?）は do/did を入れずにそのまま動詞を続けます。中3では「疑問詞＋to 不定詞」や「間接疑問文」にも発展します。',
      formula: '位置：疑問詞 ＋ 疑問文の語順（間接疑問文では 疑問詞 ＋ S ＋ V）',
      exampleEn: 'Where did you buy that cool backpack?',
      exampleJa: 'そのかっこいいリュックはどこで買ったのですか？',
      examTip: '間接疑問文（Do you know where he lives?）では、疑問詞の後ろが「主語＋動詞」の平叙文の語順に戻る点に注意！'
    }
  ],

  posQuiz: [
    {
      id: 'pq1',
      sentence: 'Ken plays **soccer** every afternoon.',
      target: 'soccer',
      question: '太字の単語の品詞と文法上の役割として正しいものはどれ？',
      choices: ['名詞（動詞の目的語 O）', '形容詞（名詞を修飾）', '副詞（動詞を修飾）', '動詞（述語 V）'],
      answer: '名詞（動詞の目的語 O）',
      explain: 'soccer はスポーツの名前を表す「名詞」で、動詞 plays の後ろに置かれて「何を」にあたる目的語(O)になっています。'
    },
    {
      id: 'pq2',
      sentence: 'She runs very **fast** in the park.',
      target: 'fast',
      question: '太字の fast の文法上の役割はどれ？',
      choices: ['副詞（動詞 runs を修飾）', '形容詞（主語 She を修飾）', '名詞（目的語 O）', '前置詞（名詞の前につく）'],
      answer: '副詞（動詞 runs を修飾）',
      explain: '「速く走る」のように動詞 runs の様子を説明しているため「副詞」です。fast は形容詞と副詞で同じ形を使います。'
    },
    {
      id: 'pq3',
      sentence: 'This book is very **interesting**.',
      target: 'interesting',
      question: '太字の interesting の品詞と役割はどれ？',
      choices: ['形容詞（be動詞の後ろの補語 C）', '副詞（動詞を修飾）', '名詞（目的語 O）', '助動詞（動詞を助ける）'],
      answer: '形容詞（be動詞の後ろの補語 C）',
      explain: 'be動詞 is の後ろに置かれて、主語 This book がどんな状態かを説明する「形容詞（補語 C）」です。'
    },
    {
      id: 'pq4',
      sentence: 'Please give **him** this message.',
      target: 'him',
      question: '太字の him はどの品詞で、なぜこの形を使っている？',
      choices: ['代名詞（動詞の後ろなので目的格）', '代名詞（主語なので主格）', '代名詞（名詞の前なので所有格）', '前置詞（方向を表す）'],
      answer: '代名詞（動詞の後ろなので目的格）',
      explain: '動詞 give の後ろで「彼に」にあたる目的語(O)になるため、代名詞の「目的格 him」を使います。'
    },
    {
      id: 'pq5',
      sentence: 'We must **protect** our environment.',
      target: 'protect',
      question: '太字の protect の品詞と形のルールとして正しいものは？',
      choices: ['動詞（助動詞 must の後ろなので原形）', '名詞（主語になる）', '形容詞（名詞を飾る）', '接続詞（文をつなぐ）'],
      answer: '動詞（助動詞 must の後ろなので原形）',
      explain: '助動詞 must の後ろには必ず「動詞の原形」を置きます。'
    },
    {
      id: 'pq6',
      sentence: 'I stayed at home **because** it was rainy.',
      target: 'because',
      question: '太字の because の品詞と役割はどれ？',
      choices: ['接続詞（理由を表す文をつなぐ）', '前置詞（名詞1語とセットになる）', '副詞（動詞だけを飾る）', '助動詞（義務を表す）'],
      answer: '接続詞（理由を表す文をつなぐ）',
      explain: '後ろに「it（S）＋ was（V）」という文が続いているため、文と文をつなぐ「接続詞」です。'
    },
    {
      id: 'pq7',
      sentence: 'She is good **at** speaking English.',
      target: 'at',
      question: '太字の at の品詞と、後ろが speaking になる理由は？',
      choices: ['前置詞（後ろには名詞・動名詞を置く）', '接続詞（後ろに主語＋動詞を置く）', '助動詞（後ろに原形を置く）', '副詞（文を飾る）'],
      answer: '前置詞（後ろには名詞・動名詞を置く）',
      explain: 'at は「前置詞」なので、後ろに動詞を置くときは名詞の働きをする動名詞（speaking）にします。'
    },
    {
      id: 'pq8',
      sentence: 'My father **usually** gets up at six.',
      target: 'usually',
      question: '太字の usually の品詞と位置のルールはどれ？',
      choices: ['副詞（一般動詞の前・be動詞の後ろ）', '形容詞（名詞の直前）', '助動詞（主語の直後で後ろは原形）', '前置詞（時間の前）'],
      answer: '副詞（一般動詞の前・be動詞の後ろ）',
      explain: 'usually は頻度を表す「副詞」です。一般動詞 gets の直前に置きます（助動詞ではないので gets に -s がつきます）。'
    },
    {
      id: 'pq9',
      sentence: 'You **should** study harder for the test.',
      target: 'should',
      question: '太字の should の品詞と役割はどれ？',
      choices: ['助動詞（動詞に「〜すべき」の意味を足す）', '動詞（文の述語になる）', '副詞（程度を表す）', '接続詞（条件を表す）'],
      answer: '助動詞（動詞に「〜すべき」の意味を足す）',
      explain: '動詞 study の前に置いて「〜すべき」という助言の意味を足す「助動詞」です。'
    },
    {
      id: 'pq10',
      sentence: '**Where** does your uncle live?',
      target: 'Where',
      question: '太字の Where の品詞と役割はどれ？',
      choices: ['疑問詞（場所をたずねる・文頭に置く）', '接続詞（2つの文をつなぐ）', '前置詞（場所の前に置く）', '代名詞（人の代わり）'],
      answer: '疑問詞（場所をたずねる・文頭に置く）',
      explain: '場所をたずねる「疑問詞」で、疑問文の先頭に置きます。'
    },
    {
      id: 'pq11',
      sentence: 'I want something **cold** to drink.',
      target: 'cold',
      question: '太字の cold の品詞と、後ろに置かれている理由は？',
      choices: ['形容詞（something は後ろから修飾する）', '副詞（動詞 want を修飾する）', '名詞（目的語になる）', '動詞（不定詞の一部）'],
      answer: '形容詞（something は後ろから修飾する）',
      explain: 'cold は「冷たい」を表す「形容詞」です。something / anything を飾るときは後ろから修飾します。'
    },
    {
      id: 'pq12',
      sentence: 'That **beautiful** song made us happy.',
      target: 'beautiful',
      question: '太字の beautiful の品詞と役割はどれ？',
      choices: ['形容詞（後ろの名詞 song を修飾）', '副詞（動詞 made を修飾）', '名詞（主語そのもの）', '前置詞（名詞の前につく）'],
      answer: '形容詞（後ろの名詞 song を修飾）',
      explain: '名詞 song の前に置いて「美しい歌」と飾っている「形容詞」です。'
    },
    {
      id: 'pq13',
      sentence: 'The cat jumped **onto** the table.',
      target: 'onto',
      question: '太字の onto の品詞と役割はどれ？',
      choices: ['前置詞（名詞 the table とセットで方向を示す）', '副詞（単独で使う）', '接続詞（文と文をつなぐ）', '動詞（動きを表す）'],
      answer: '前置詞（名詞 the table とセットで方向を示す）',
      explain: '後ろの名詞 the table とセットで「テーブルの上へ」という方向を表す「前置詞」です。'
    },
    {
      id: 'pq14',
      sentence: '**Swimming** in the sea is fun.',
      target: 'Swimming',
      question: '太字の Swimming は文中でどの品詞と同じ役割をしている？',
      choices: ['名詞の役割（文の主語 S になっている）', '形容詞の役割（名詞を飾っている）', '副詞の役割（動詞を飾っている）', '助動詞の役割'],
      answer: '名詞の役割（文の主語 S になっている）',
      explain: '動名詞（~ing）は「〜すること」という意味で「名詞」と同じ働きをし、ここでは文の主語(S)になっています。'
    },
    {
      id: 'pq15',
      sentence: 'We finished the project by **ourselves**.',
      target: 'ourselves',
      question: '太字の ourselves はどの品詞？',
      choices: ['代名詞（再帰代名詞・私たち自身）', '形容詞（名詞を修飾）', '副詞（時間を表す）', '接続詞（文をつなぐ）'],
      answer: '代名詞（再帰代名詞・私たち自身）',
      explain: 'by ourselves で「私たち自身で・自力で」を表す「代名詞（再帰代名詞）」です。'
    },
    {
      id: 'pq16',
      sentence: 'Tell me **if** you can come to the party.',
      target: 'if',
      question: '太字の if の品詞とこの文での役割は？',
      choices: ['接続詞（「〜かどうか」の文をつなぐ）', '前置詞（名詞の前につく）', '助動詞（可能性を表す）', '疑問詞（理由をたずねる）'],
      answer: '接続詞（「〜かどうか」の文をつなぐ）',
      explain: '後ろに「you can come ...」という文が続く「接続詞」です（ここでは「〜かどうか」の意味）。'
    },
    {
      id: 'pq17',
      sentence: 'The movie **became** popular all over the world.',
      target: 'became',
      question: '太字の became の品詞と役割は？',
      choices: ['動詞（主語と補語 popular をつなぐ述語 V）', '形容詞（名詞を飾る）', '助動詞（後ろに原形を置く）', '副詞（程度を表す）'],
      answer: '動詞（主語と補語 popular をつなぐ述語 V）',
      explain: 'become の過去形 became は「〜になった」を表す一般動詞で、後ろに補語(C)の形容詞 popular をとります。'
    },
    {
      id: 'pq18',
      sentence: 'He spoke **clearly** so everyone could understand.',
      target: 'clearly',
      question: '太字の clearly の品詞と役割は？',
      choices: ['副詞（動詞 spoke を「はっきりと」と修飾）', '形容詞（名詞を修飾）', '名詞（目的語 O）', '前置詞（手段を表す）'],
      answer: '副詞（動詞 spoke を「はっきりと」と修飾）',
      explain: '形容詞 clear に -ly がついた「副詞」で、動詞 spoke（話した）を詳しく修飾しています。'
    },
    {
      id: 'pq19',
      sentence: 'I have a lot of **homework** to do tonight.',
      target: 'homework',
      question: '太字の homework の品詞と役割は？',
      choices: ['名詞（動詞 have の目的語 O）', '動詞（述語 V）', '副詞（時を表す）', '形容詞（補語 C）'],
      answer: '名詞（動詞 have の目的語 O）',
      explain: 'homework は「宿題」を表す数えられない「名詞」で、動詞 have の目的語(O)になっています。'
    },
    {
      id: 'pq20',
      sentence: '**Whose** umbrella is this?',
      target: 'Whose',
      question: '太字の Whose の品詞と役割は？',
      choices: ['疑問詞（「だれの」と後ろの名詞とセットでたずねる）', '代名詞（所有代名詞）', '接続詞（文をつなぐ）', '前置詞（所有を表す）'],
      answer: '疑問詞（「だれの」と後ろの名詞とセットでたずねる）',
      explain: 'Whose は「だれの」を表す「疑問詞」で、後ろの名詞（umbrella）とセットで文頭に置きます。'
    }
  ],

  pronounRows: [
    {
      label: '私 (1人称単数)',
      forms: [
        { role: '主格（〜は）', word: 'I', ex: 'I like music.', ja: '私は音楽が好きです。', tip: '主語になるときはいつでも大文字の I。' },
        { role: '所有格（〜の）', word: 'my', ex: 'This is my pen.', ja: 'これは私のペンです。', tip: '後ろに必ず名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'me', ex: 'Call me Ken.', ja: '私をケンと呼んで。', tip: '動詞や前置詞の後ろで使います。' },
        { role: '所有代名詞（〜のもの）', word: 'mine', ex: 'That bag is mine.', ja: 'あのかばんは私のものです。', tip: 'my + 名詞 を1語にした形。' },
        { role: '再帰代名詞（〜自身）', word: 'myself', ex: 'I did it by myself.', ja: 'ひとりでそれをしました。', tip: 'by myself で「ひとりで」。' }
      ]
    },
    {
      label: 'あなた (2人称)',
      forms: [
        { role: '主格（〜は）', word: 'you', ex: 'You are kind.', ja: 'あなたは親切です。', tip: '単数も複数も同じ you。' },
        { role: '所有格（〜の）', word: 'your', ex: 'What is your name?', ja: 'あなたの名前は何ですか？', tip: '後ろに名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'you', ex: 'Nice to meet you.', ja: 'はじめまして。', tip: '主格と目的格が同じ形。' },
        { role: '所有代名詞（〜のもの）', word: 'yours', ex: 'This seat is yours.', ja: 'この席はあなたのものです。', tip: 'アポストロフィは不要！' },
        { role: '再帰代名詞（〜自身）', word: 'yourself', ex: 'Enjoy yourself!', ja: '楽しんでね！', tip: '複数形は yourselves。' }
      ]
    },
    {
      label: '彼 (3人称単数・男)',
      forms: [
        { role: '主格（〜は）', word: 'he', ex: 'He plays soccer.', ja: '彼はサッカーをします。', tip: '現在形では動詞に三単現の -s。' },
        { role: '所有格（〜の）', word: 'his', ex: 'His sister is tall.', ja: '彼の姉は背が高いです。', tip: '後ろに名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'him', ex: 'I know him well.', ja: '私は彼をよく知っています。', tip: '動詞・前置詞の後ろは him。' },
        { role: '所有代名詞（〜のもの）', word: 'his', ex: 'This bike is his.', ja: 'この自転車は彼のものです。', tip: '所有格と同じ his。' },
        { role: '再帰代名詞（〜自身）', word: 'himself', ex: 'He taught himself.', ja: '彼は独学で学びました。', tip: 'him + self で himself。' }
      ]
    },
    {
      label: '彼女 (3人称単数・女)',
      forms: [
        { role: '主格（〜は）', word: 'she', ex: 'She likes reading.', ja: '彼女は読書が好きです。', tip: '3人称単数の主語。' },
        { role: '所有格（〜の）', word: 'her', ex: 'Her dog is cute.', ja: '彼女の犬はかわいいです。', tip: '後ろに名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'her', ex: 'I met her yesterday.', ja: '昨日彼女に会いました。', tip: '所有格と同じ her。' },
        { role: '所有代名詞（〜のもの）', word: 'hers', ex: 'That book is hers.', ja: 'あの本は彼女のものです。', tip: 'her に s をつけて hers。' },
        { role: '再帰代名詞（〜自身）', word: 'herself', ex: 'She made it herself.', ja: '彼女は自分でそれを作りました。', tip: 'her + self で herself。' }
      ]
    },
    {
      label: 'それ (3人称単数・物)',
      forms: [
        { role: '主格（〜は）', word: 'it', ex: 'It is sunny today.', ja: '今日は晴れです。', tip: '天気・時間・距離の主語にも使う。' },
        { role: '所有格（〜の）', word: 'its', ex: 'The dog wagged its tail.', ja: '犬はしっぽを振った。', tip: 'it\'s (it is) と混同注意！' },
        { role: '目的格（〜を/に）', word: 'it', ex: 'I like it very much.', ja: '私はそれがとても好きです。', tip: '主格と同じ it。' },
        { role: '所有代名詞（〜のもの）', word: '—', ex: '（通常は使いません）', ja: 'it に所有代名詞は基本ありません。', tip: 'テストで空欄にはなりません。' },
        { role: '再帰代名詞（〜自身）', word: 'itself', ex: 'The door closed by itself.', ja: 'ドアがひとりでに閉まった。', tip: 'by itself で「ひとりでに」。' }
      ]
    },
    {
      label: '私たち (1人称複数)',
      forms: [
        { role: '主格（〜は）', word: 'we', ex: 'We are students.', ja: '私たちは生徒です。', tip: '複数の主語なので be動詞は are。' },
        { role: '所有格（〜の）', word: 'our', ex: 'This is our school.', ja: 'これは私たちの学校です。', tip: '後ろに名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'us', ex: 'Join us!', ja: '私たちに加わって！', tip: '動詞・前置詞の後ろは us。' },
        { role: '所有代名詞（〜のもの）', word: 'ours', ex: 'The victory is ours.', ja: '勝利は私たちのものだ。', tip: 'our に s をつけて ours。' },
        { role: '再帰代名詞（〜自身）', word: 'ourselves', ex: 'We enjoyed ourselves.', ja: '私たちは楽しみました。', tip: '複数形なので -selves！' }
      ]
    },
    {
      label: '彼ら・それら (3人称複数)',
      forms: [
        { role: '主格（〜は）', word: 'they', ex: 'They live in Kyoto.', ja: '彼らは京都に住んでいます。', tip: '人にもモノの複数にも使う。' },
        { role: '所有格（〜の）', word: 'their', ex: 'Their house is big.', ja: '彼らの家は大きいです。', tip: 'there（そこに）とつづり注意！' },
        { role: '目的格（〜を/に）', word: 'them', ex: 'I like them.', ja: '私は彼らが好きです。', tip: '動詞・前置詞の後ろは them。' },
        { role: '所有代名詞（〜のもの）', word: 'theirs', ex: 'Those seats are theirs.', ja: 'あの席は彼らのものです。', tip: 'their に s をつけて theirs。' },
        { role: '再帰代名詞（〜自身）', word: 'themselves', ex: 'They built it themselves.', ja: '彼らは自分たちでそれを建てた。', tip: 'them + selves で themselves。' }
      ]
    }
  ],

  irregularVerbs: [
    ['be (am/is/are)', 'was / were', 'been', '〜である・いる', 'ABC'],
    ['go', 'went', 'gone', '行く', 'ABC'],
    ['come', 'came', 'come', '来る', 'ABA'],
    ['see', 'saw', 'seen', '見る・会う', 'ABC'],
    ['eat', 'ate', 'eaten', '食べる', 'ABC'],
    ['take', 'took', 'taken', '取る・連れて行く', 'ABC'],
    ['give', 'gave', 'given', '与える', 'ABC'],
    ['write', 'wrote', 'written', '書く', 'ABC'],
    ['speak', 'spoke', 'spoken', '話す', 'ABC'],
    ['break', 'broke', 'broken', '壊す', 'ABC'],
    ['know', 'knew', 'known', '知っている', 'ABC'],
    ['grow', 'grew', 'grown', '育つ・育てる', 'ABC'],
    ['show', 'showed', 'shown', '見せる', 'ABC'],
    ['begin', 'began', 'begun', '始める', 'ABC'],
    ['sing', 'sang', 'sung', '歌う', 'ABC'],
    ['swim', 'swam', 'swum', '泳ぐ', 'ABC'],
    ['drink', 'drank', 'drunk', '飲む', 'ABC'],
    ['do', 'did', 'done', 'する', 'ABC'],
    ['have', 'had', 'had', '持っている・食べる', 'ABB'],
    ['make', 'made', 'made', '作る', 'ABB'],
    ['buy', 'bought', 'bought', '買う', 'ABB'],
    ['bring', 'brought', 'brought', '持ってくる', 'ABB'],
    ['think', 'thought', 'thought', '思う・考える', 'ABB'],
    ['teach', 'taught', 'taught', '教える', 'ABB'],
    ['catch', 'caught', 'caught', '捕まえる', 'ABB'],
    ['find', 'found', 'found', '見つける', 'ABB'],
    ['get', 'got', 'got (gotten)', '得る・着く', 'ABB'],
    ['tell', 'told', 'told', '伝える・話す', 'ABB'],
    ['say', 'said', 'said', '言う', 'ABB'],
    ['meet', 'met', 'met', '会う', 'ABB'],
    ['build', 'built', 'built', '建てる', 'ABB'],
    ['send', 'sent', 'sent', '送る', 'ABB'],
    ['spend', 'spent', 'spent', '過ごす・使う', 'ABB'],
    ['read', 'read [red]', 'read [red]', '読む', 'AAA'],
    ['put', 'put', 'put', '置く', 'AAA']
  ]
};

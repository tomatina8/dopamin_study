/* ドパタン (DOPATAN) - 品詞の役割図鑑 & 代名詞変化マスター表データ */
window.DopatanGrammar = {
  partsOfSpeech: [
    {
      key: 'noun',
      name: '名詞 (Noun)',
      badgeClass: 'pos-noun',
      shortRole: 'モノ・人・場所・コトの「名前」を表す',
      detail: '文の中で主語（〜は）や目的語（〜を）になれる英語の主役です。数えられる名詞には a / an や複数形の -s をつけます。',
      formula: '位置の目安：文の先頭（主語）や、動詞・前置詞の後ろ',
      examples: 'season（季節）, library（図書館）, homework（宿題）, culture（文化）'
    },
    {
      key: 'pron',
      name: '代名詞 (Pronoun)',
      badgeClass: 'pos-pron',
      shortRole: '名詞の「代わり」に使う言葉（同じ名前を繰り返さない）',
      detail: '「私・彼・それ」のように、一度出た名詞を言い換えます。文の中の役割（主語・所有・目的語）によって形が変わる（格変化）のが最大の特徴です。',
      formula: '変化のルール：主格(I) → 所有格(my) → 目的格(me) → 所有代名詞(mine)',
      examples: 'I / my / me / mine, he / his / him, both（両方）, themselves（彼ら自身）'
    },
    {
      key: 'verb',
      name: '動詞 (Verb)',
      badgeClass: 'pos-verb',
      shortRole: '「動き」や「状態」を表す文のエンジン',
      detail: '英語の文には必ず1つの動詞が必要です。「〜である（be動詞）」と「〜する（一般動詞）」の2種類があり、現在・過去などの時間も表します。',
      formula: '位置の目安：主語のすぐ後ろ（S ＋ V）',
      examples: 'visit（訪ねる）, climb（登る）, carry（運ぶ）, agree（賛成する）, protect（守る）'
    },
    {
      key: 'adj',
      name: '形容詞 (Adjective)',
      badgeClass: 'pos-adj',
      shortRole: '名詞が「どんな様子か」をくわしく説明する',
      detail: '「美しい花」「怖い映画」のように名詞の前に置いて飾るか、be動詞の後ろ（It is important.）に置いて主語の状態を説明します。',
      formula: '位置の目安：形容詞 ＋ 名詞 ／ be動詞 ＋ 形容詞',
      examples: 'beautiful（美しい）, boring（退屈な）, scary（怖い）, important（重要な）'
    },
    {
      key: 'adv',
      name: '副詞 (Adverb)',
      badgeClass: 'pos-adv',
      shortRole: '動詞や形容詞を「いつ・どこで・どのくらい」と飾る',
      detail: '名詞以外（動詞・形容詞・文全体）をくわしくする言葉です。「遅く起きる」「とても美しい」のように情報をプラスします。',
      formula: '位置の目安：動詞の後ろ、形容詞の前、文の終わりなど自由度が高い',
      examples: 'late（遅く）, very（とても）, often（よく）, straight（まっすぐに）'
    },
    {
      key: 'prep',
      name: '前置詞 (Preposition)',
      badgeClass: 'pos-prep',
      shortRole: '名詞の「前」に置いて、場所・時間・方向を示す',
      detail: '単独では使わず、必ず後ろに名詞や代名詞（目的格）をセットにします。英語のニュアンスを決める小さな名脇役です。',
      formula: '位置の目安：前置詞 ＋ 名詞（例：during the vacation, about Japan）',
      examples: 'in（〜の中に）, at（〜で）, during（〜の間）, about（〜について）, for（〜のために）'
    },
    {
      key: 'conj',
      name: '接続詞 (Conjunction)',
      badgeClass: 'pos-conj',
      shortRole: '語と語、文と文をつなぐ「接着剤」',
      detail: 'and / but のように対等につなぐものと、if（もし〜なら）/ because（〜なので）/ when（〜のとき）のように理由や条件の文をつなぐものがあります。',
      formula: '位置の目安：文A ＋ 接続詞 ＋ 文B（または 接続詞 ＋ 文A, 文B）',
      examples: 'and（そして）, but（しかし）, if（もし〜なら）, because（〜なので）'
    },
    {
      key: 'aux',
      name: '助動詞 (Auxiliary Verb)',
      badgeClass: 'pos-aux',
      shortRole: '動詞の前に置いて「できる・〜すべき・未来」などの意味を足す',
      detail: '動詞を助けるサポーターです。テストでの絶対ルールは「助動詞の後ろは必ず動詞の原形！」これだけで点数がぐっと上がります。',
      formula: '位置の目安：主語 ＋ 助動詞 ＋ 動詞の原形（例：I must protect ...）',
      examples: 'can（〜できる）, will（〜するつもり）, must（〜しなければならない）, should（〜すべき）'
    },
    {
      key: 'phrase',
      name: '連語・熟語 (Phrase)',
      badgeClass: 'pos-phrase',
      shortRole: '2語以上がセットになって1つの特別な意味を作る',
      detail: '単語1つずつ訳すのではなく、まとまり（チャンク）で覚える表現です。長文読解や定期テストの穴埋めで最も差がつくポイントです。',
      formula: '覚え方のコツ：前置詞とセットで音読する（例：be interested in 〜）',
      examples: 'be interested in, look forward to, take care of, agree with, the same as'
    }
  ],

  pronounRows: [
    {
      label: '私 (1人称単数)',
      forms: [
        { role: '主格（〜は）', word: 'I', ex: 'I like music.', ja: '私は音楽が好きです。', tip: '文の主語になるときは常に大文字の I。' },
        { role: '所有格（〜の）', word: 'my', ex: 'This is my pen.', ja: 'これは私のペンです。', tip: '後ろに必ず名詞（pen など）を置きます。' },
        { role: '目的格（〜を/に）', word: 'me', ex: 'Call me Ken.', ja: '私をケンと呼んで。', tip: '動詞や前置詞の後ろで使います。' },
        { role: '所有代名詞（〜のもの）', word: 'mine', ex: 'That bag is mine.', ja: 'あのかばんは私のものです。', tip: 'my ＋ 名詞 を1語にした形です。' },
        { role: '再帰代名詞（〜自身）', word: 'myself', ex: 'I did it by myself.', ja: 'ひとりでそれをしました。', tip: 'by myself で「ひとりで・自力で」。' }
      ]
    },
    {
      label: 'あなた (2人称)',
      forms: [
        { role: '主格（〜は）', word: 'you', ex: 'You are kind.', ja: 'あなたは親切です。', tip: '単数「あなた」も複数「あなたたち」も同じ you。' },
        { role: '所有格（〜の）', word: 'your', ex: 'What is your name?', ja: 'あなたの名前は何ですか？', tip: '後ろに名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'you', ex: 'Nice to meet you.', ja: 'はじめまして。', tip: '主格と目的格が同じ形です。' },
        { role: '所有代名詞（〜のもの）', word: 'yours', ex: 'This seat is yours.', ja: 'この席はあなたのものです。', tip: 'アポストロフィ(\')は不要！' },
        { role: '再帰代名詞（〜自身）', word: 'yourself', ex: 'Enjoy yourself!', ja: '楽しんでね！', tip: '複数の「あなたたち自身」は yourselves。' }
      ]
    },
    {
      label: '彼 (3人称単数・男)',
      forms: [
        { role: '主格（〜は）', word: 'he', ex: 'He plays soccer.', ja: '彼はサッカーをします。', tip: '現在形では動詞に三単現の -s がつきます。' },
        { role: '所有格（〜の）', word: 'his', ex: 'His sister is tall.', ja: '彼の姉は背が高いです。', tip: '後ろに名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'him', ex: 'I know him well.', ja: '私は彼をよく知っています。', tip: '動詞の後ろは him。' },
        { role: '所有代名詞（〜のもの）', word: 'his', ex: 'This bike is his.', ja: 'この自転車は彼のものです。', tip: '所有格と同じ his を使います。' },
        { role: '再帰代名詞（〜自身）', word: 'himself', ex: 'He taught himself.', ja: '彼は独学で学びました。', tip: 'him ＋ self で himself。' }
      ]
    },
    {
      label: '彼女 (3人称単数・女)',
      forms: [
        { role: '主格（〜は）', word: 'she', ex: 'She likes reading.', ja: '彼女は読書が好きです。', tip: '3人称単数の主語です。' },
        { role: '所有格（〜の）', word: 'her', ex: 'Her dog is cute.', ja: '彼女の犬はかわいいです。', tip: '後ろに名詞を置きます。' },
        { role: '目的格（〜を/に）', word: 'her', ex: 'I met her yesterday.', ja: '昨日彼女に会いました。', tip: '所有格と同じ her を使います。' },
        { role: '所有代名詞（〜のもの）', word: 'hers', ex: 'That book is hers.', ja: 'あの本は彼女のものです。', tip: 'her に s をつけて hers。' },
        { role: '再帰代名詞（〜自身）', word: 'herself', ex: 'She cooked it herself.', ja: '彼女は自分でそれを作りました。', tip: 'her ＋ self で herself。' }
      ]
    },
    {
      label: 'それ (3人称単数・物)',
      forms: [
        { role: '主格（〜は）', word: 'it', ex: 'It is sunny today.', ja: '今日は晴れです。', tip: '天気・時間・距離の主語にも使います。' },
        { role: '所有格（〜の）', word: 'its', ex: 'The cat licked its paw.', ja: '猫は前足をなめた。', tip: 'it\'s（it is）と混同しないように！' },
        { role: '目的格（〜を/に）', word: 'it', ex: 'I like it very much.', ja: '私はそれがとても好きです。', tip: '主格と同じ it。' },
        { role: '所有代名詞（〜のもの）', word: '—', ex: '（通常は使いません）', ja: 'it に所有代名詞は基本ありません。', tip: 'テストで空欄になることはないので安心！' },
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
        { role: '主格（〜は）', word: 'they', ex: 'They live in Kyoto.', ja: '彼らは京都に住んでいます。', tip: '人にもモノの複数にも使えます。' },
        { role: '所有格（〜の）', word: 'their', ex: 'Their house is big.', ja: '彼らの家は大きいです。', tip: 'there（そこに）とつづり注意！' },
        { role: '目的格（〜を/に）', word: 'them', ex: 'I like them.', ja: '私は彼らが好きです。', tip: '動詞・前置詞の後ろは them。' },
        { role: '所有代名詞（〜のもの）', word: 'theirs', ex: 'Those seats are theirs.', ja: 'あの席は彼らのものです。', tip: 'their に s をつけて theirs。' },
        { role: '再帰代名詞（〜自身）', word: 'themselves', ex: 'They bathed themselves.', ja: '彼らは水浴びをした。', tip: 'Here We Go! 中3 Unit1 重要語！' }
      ]
    }
  ],

  prepComparisons: [
    {
      title: 'in / on / at の使い分け（立体・面・点）',
      desc: 'in＝「枠の中（立体）」、on＝「面にピタッと接触」、at＝「地図上の1点・ピンポイント時刻」。場所も時間も同じイメージで整理できます！',
      items: ['in Tokyo / in May（広い枠の中）', 'on the desk / on Sunday（面・1日に接触）', 'at the station / at 7:00（一点に照準）']
    },
    {
      title: 'on / over / above（上の3タイプ）',
      desc: 'on＝「くっついて上」、over＝「覆う・アーチを描いて真上を越える」、above＝「離れて位置が高い」。',
      items: ['on the table（接触）', 'jump over the fence（弧を描いて越える）', 'above the clouds（雲より高い位置）']
    },
    {
      title: 'between / among（間の2タイプ）',
      desc: 'between＝「2つのものの間（AとBの間）」、among＝「3つ以上のグループの中」。',
      items: ['between A and B（2つの間）', 'among the students（みんなの中で）']
    },
    {
      title: 'for / during / until / by（時間の4タイプ）',
      desc: 'for＝「長さ（〜の間）」、during＝「特定の期間の中」、until＝「ずっと継続して〜まで」、by＝「締切・〜までに」。',
      items: ['for two hours（2時間という長さ）', 'during the vacation（休暇という枠の中）', 'until 5:00（5時までずっと） / by 5:00（5時までに完了）']
    }
  ],

  prepositionGuides: [
    // 位置・空間
    { word: 'in', cat: 'space', core: '枠の中・立体に包まれる', meaning: '〜の中に、〜に', spread: '【場所】in the box / in Japan　【時間】in May / in 2026（月・年など大きな枠の中）', ex: 'My cat is in the box.', ja: '私の猫はその箱の中にいます。' },
    { word: 'on', cat: 'space', core: '面にピタッと接触する', meaning: '〜の上に、（曜日・日付）に', spread: '【場所】on the wall（壁に接触もon!）　【時間】on Sunday（カレンダーの1日に接触）', ex: 'The book is on the desk.', ja: 'その本は机の上にあります。' },
    { word: 'at', cat: 'space', core: '一点にピタッと照準を合わせる', meaning: '〜（地点・時刻）に', spread: '【場所】at the station（地図の1点）　【時間】at seven（時計の針が指す1点）', ex: 'Let\'s meet at the station at seven.', ja: '7時に駅で会いましょう。' },
    { word: 'under', cat: 'space', core: '真下・覆われて下にある', meaning: '〜の下に', spread: '【場所】under the tree（木陰の下）　【比喩】under 18（18歳未満）', ex: 'The dog is sleeping under the tree.', ja: 'その犬は木の下で眠っています。' },
    { word: 'below', cat: 'space', core: 'ある基準ラインより下', meaning: '〜より下に', spread: '【基準】below zero（氷点下）、below the line（線より下）', ex: 'The temperature dropped below zero.', ja: '気温は氷点下に下がりました。' },
    { word: 'over', cat: 'space', core: '真上を覆う・弧を描いて越える', meaning: '〜の上を越えて、〜以上', spread: '【動き】jump over（飛び越える）　【数】over 100（100を超えて＝以上）', ex: 'The bird flew over the river.', ja: 'その鳥は川の上を飛び越えました。' },
    { word: 'above', cat: 'space', core: '触れずに高い位置にある', meaning: '〜より上に', spread: '【位置】above the clouds（雲の上）　【基準】above average（平均以上）', ex: 'The plane flies above the clouds.', ja: '飛行機は雲の上を飛びます。' },
    { word: 'between', cat: 'space', core: '2つのもののちょうど間', meaning: '〜（2つ）の間に', spread: '【定番】between A and B（AとBの間に）', ex: 'The bank is between the park and the school.', ja: '銀行は公園と学校の間にあります。' },
    { word: 'among', cat: 'space', core: '3つ以上の輪の中に混ざる', meaning: '〜（3つ以上）の中で', spread: '【集団】popular among students（生徒たちの間で人気）', ex: 'Soccer is popular among students.', ja: 'サッカーは生徒たちの間で人気です。' },
    { word: 'behind', cat: 'space', core: '何かの背中側・後ろに隠れる', meaning: '〜の後ろに', spread: '【場所】behind the building　【時間】behind schedule（予定より遅れて）', ex: 'There is a garden behind the house.', ja: 'その家の後ろに庭があります。' },
    { word: 'beside', cat: 'space', core: 'すぐ真横に並ぶ', meaning: '〜のそばに、〜の横に', spread: '【場所】sit beside me（私のすぐ隣に座る）', ex: 'Come and sit beside me.', ja: '来て私のそばに座って。' },
    { word: 'near', cat: 'space', core: '距離が近いエリアにある', meaning: '〜の近くに', spread: '【場所】near my house（家の近く）　※besideほど真横でなくてもOK', ex: 'I live near the library.', ja: '私は図書館の近くに住んでいます。' },
    { word: 'by', cat: 'space', core: 'すぐそば・よりそい（手段・期限も）', meaning: '〜のそばに、〜（手段）で、〜までに', spread: '【場所】by the window　【手段】by bus　【期限】by Friday（金曜までに）', ex: 'I go to school by bike.', ja: '私は自転車で学校へ行きます。' },

    // 方向・動き
    { word: 'to', cat: 'move', core: 'ゴールに向かって矢印が到達', meaning: '〜へ、〜まで', spread: '【到達】go to Tokyo（東京へ着く）　【相手】give it to him（彼に渡す）', ex: 'She went to Kyoto last week.', ja: '彼女は先週京都へ行きました。' },
    { word: 'from', cat: 'move', core: 'スタート地点から離れる', meaning: '〜から、〜出身で', spread: '【出発】from Japan（日本出身）　【範囲】from 9 to 5（9時から5時まで）', ex: 'I am from Japan.', ja: '私は日本出身です。' },
    { word: 'into', cat: 'move', core: '外から中へ飛び込む動き', meaning: '〜の中へ', spread: '【動き】go into the room　【変化】change into ice（氷に変わる）', ex: 'He walked into the classroom.', ja: '彼は教室の中へ歩いて入りました。' },
    { word: 'out of', cat: 'move', core: '中から外へ出る動き', meaning: '〜の外へ、〜から出て', spread: '【動き】look out of the window（窓の外を見る）', ex: 'She took a pen out of her bag.', ja: '彼女はかばんからペンを取り出しました。' },
    { word: 'off', cat: 'move', core: 'くっついていた面から離れる', meaning: '〜から離れて', spread: '【分離】get off the bus（バスを降りる）、turn off（スイッチを切る＝onの反対！）', ex: 'Please get off at the next stop.', ja: '次の停留所で降りてください。' },
    { word: 'through', cat: 'move', core: '立体・トンネルの中を通り抜ける', meaning: '〜を通って、〜を通して', spread: '【空間】walk through the forest　【手段】learn through experience（経験を通して）', ex: 'The train went through the tunnel.', ja: '電車はトンネルを通り抜けました。' },
    { word: 'across', cat: 'move', core: '平面を端から向こう側へ横切る', meaning: '〜を横切って、〜の向こうに', spread: '【平面】walk across the street（通りを渡る）　※throughは立体、acrossは平面！', ex: 'Be careful when you walk across the street.', ja: '通りを渡るときは気をつけて。' },
    { word: 'along', cat: 'move', core: '細長い線にそって進む', meaning: '〜に沿って', spread: '【線】walk along the river / along the street（川・道に沿って）', ex: 'We walked along the river.', ja: '私たちは川に沿って歩きました。' },
    { word: 'around', cat: 'move', core: 'ぐるっと周りを囲む・めぐる', meaning: '〜の周りに、およそ', spread: '【場所】around the world（世界中）　【数】around ten（およそ10）', ex: 'They sat around the table.', ja: '彼らはテーブルの周りに座りました。' },
    { word: 'toward', cat: 'move', core: '方向だけそちらを向いて進む', meaning: '〜の方へ', spread: '【方向】walk toward the station（駅の方角へ＝到着するとは限らない）', ex: 'He ran toward the gate.', ja: '彼は門の方へ走りました。' },
    { word: 'up', cat: 'move', core: '下から上へぐっと上がる', meaning: '〜を上へ', spread: '【動き】go up the stairs（階段を上る）　【完了】clean up（すっかり片づける）', ex: 'We walked up the hill.', ja: '私たちは丘を登りました。' },
    { word: 'down', cat: 'move', core: '上から下へ下がる', meaning: '〜を下へ', spread: '【動き】go down the street（通りを進む・下る）、sit down（座る）', ex: 'She ran down the stairs.', ja: '彼女は階段を駆け下りました。' },

    // 時間・関係
    { word: 'before', cat: 'time', core: '基準点より時間的に前', meaning: '〜の前に', spread: '【時間】before dinner（夕食の前）　※afterの反対', ex: 'Wash your hands before dinner.', ja: '夕食の前に手を洗いなさい。' },
    { word: 'after', cat: 'time', core: '基準点より時間的にあと・追いかける', meaning: '〜のあとに', spread: '【時間】after school（放課後）　【連語】look after（後ろから見守る→世話をする）', ex: 'I play tennis after school.', ja: '私は放課後にテニスをします。' },
    { word: 'during', cat: 'time', core: '特定のイベント期間の枠の中ずっと', meaning: '〜の間ずっと', spread: '【定番】during the summer vacation（後ろには「行事・期間の名詞」が来る！）', ex: 'I visited my uncle during the vacation.', ja: '休暇中に叔父を訪ねました。' },
    { word: 'until', cat: 'time', core: 'ゴールの時点までずっと継続', meaning: '〜までずっと', spread: '【継続】stay here until five（5時までずっとここにいる）', ex: 'I studied until ten last night.', ja: '昨夜は10時までずっと勉強しました。' },
    { word: 'since', cat: 'time', core: '過去の起点から今までずっと', meaning: '〜以来ずっと', spread: '【現在完了】since 2022 / since last week（過去の一点から現在まで続く）', ex: 'I have lived here since 2020.', ja: '私は2020年からずっとここに住んでいます。' },
    { word: 'for', cat: 'time', core: '向かう先・目的・時間の長さ', meaning: '〜のために、〜の間', spread: '【目的】a gift for you　【長さ】for three days（数字＋期間が後ろに来る！）', ex: 'This present is for you.', ja: 'このプレゼントはあなたのためです。' },
    { word: 'with', cat: 'time', core: '2つが一緒にくっついている', meaning: '〜と一緒に、〜を持って', spread: '【同伴】with my friend　【道具】write with a pen（ペンを持って書く）', ex: 'I went to the park with Ken.', ja: '私はケンと一緒に公園へ行きました。' },
    { word: 'without', cat: 'time', core: '本来あるべきものが欠けている', meaning: '〜なしで', spread: '【否定】without water（水なしで）　※withのちょうど反対', ex: 'We cannot live without water.', ja: '私たちは水なしでは生きられません。' },
    { word: 'of', cat: 'time', core: '全体から切り離せない一部・所属', meaning: '〜の', spread: '【所属】a member of the club　【部分】a cup of tea（カップ1杯のお茶）', ex: 'She is a member of the tennis club.', ja: '彼女はテニス部の一員です。' },
    { word: 'about', cat: 'time', core: 'テーマの周辺をぐるりと囲む', meaning: '〜について、およそ', spread: '【話題】talk about music（音楽の周りの話）　【概数】about 20 minutes', ex: 'Tell me about your town.', ja: 'あなたの町について教えてください。' }
  ]

};

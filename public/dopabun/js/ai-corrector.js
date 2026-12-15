/* ドパブン (DOPABUN) - AI英文添削クライアント＆強化版ローカル中学英文法診断エンジン */
window.DopabunAICorrector = (function () {
  'use strict';

  const HISTORY_KEY = 'dopabun_correct_history_v1';

  const WRITING_PROMPTS = [
    { grade: 'g1', label: '中1', ja: '私は放課後に友だちとサッカーをするのが好きです。', hint: 'like ~ing を使ってみよう' },
    { grade: 'g1', label: '中1', ja: '私の姉は日曜日にテニスをしません。', hint: "三人称単数の否定（doesn't + 原形）" },
    { grade: 'g1', label: '中1', ja: '昨日、私は図書館で英語を勉強しました。', hint: '一般動詞の過去形（studied）' },
    { grade: 'g2', label: '中2', ja: 'もし明日晴れなら、私は公園へ行くつもりです。', hint: 'If 節の中は現在形！' },
    { grade: 'g2', label: '中2', ja: '私たちにとって英語を勉強することは大切です。', hint: 'It is ~ for 人 to V' },
    { grade: 'g2', label: '中2', ja: 'このお寺は500年前に建てられました。', hint: '受動態（was + 過去分詞）' },
    { grade: 'g3', label: '中3', ja: '私は京都に2回行ったことがあります。', hint: '現在完了の経験（have been to）' },
    { grade: 'g3', label: '中3', ja: '彼がどこに住んでいるか知っていますか？', hint: '間接疑問文（疑問詞 + 主語 + 動詞）' },
    { grade: 'g3', label: '中3', ja: 'もし私があなたなら、その本を買うのに。', hint: '仮定法過去（If I were you, ...）' }
  ];

  const SAMPLE_MISTAKES = [
    { label: '例1：三単現・過去ミス', en: "She don't plays tennis. He go to school yesterday.", ja: '彼女はテニスをしません。彼は昨日学校へ行きました。', grade: 'g1' },
    { label: '例2：動名詞・if節ミス', en: 'I enjoy to play soccer. If it will rain tomorrow, I stay home.', ja: 'サッカーを楽しみます。明日雨なら家にいます。', grade: 'g2' },
    { label: '例3：間接疑問文・現在完了ミス', en: 'Do you know where does he live? I have visited Kyoto yesterday.', ja: '彼がどこに住んでいるか知っていますか？昨日京都を訪れました。', grade: 'g3' }
  ];

  const THIRD_S_MAP = {
    have: 'has', go: 'goes', do: 'does', watch: 'watches', wash: 'washes', teach: 'teaches',
    study: 'studies', try: 'tries', fly: 'flies', play: 'plays', like: 'likes', love: 'loves',
    eat: 'eats', drink: 'drinks', live: 'lives', speak: 'speaks', work: 'works', want: 'wants',
    know: 'knows', make: 'makes', read: 'reads', write: 'writes', run: 'runs', swim: 'swims',
    come: 'comes', get: 'gets', use: 'uses', need: 'needs', walk: 'walks', visit: 'visits',
    cook: 'cooks', help: 'helps', look: 'looks', think: 'thinks', hope: 'hopes', enjoy: 'enjoys'
  };

  const BASE_FROM_S_MAP = {};
  Object.keys(THIRD_S_MAP).forEach((k) => { BASE_FROM_S_MAP[THIRD_S_MAP[k]] = k; });

  const PAST_MAP = {
    go: 'went', goes: 'went', eat: 'ate', eats: 'ate', see: 'saw', sees: 'saw',
    come: 'came', comes: 'came', buy: 'bought', buys: 'bought', have: 'had', has: 'had',
    make: 'made', makes: 'made', take: 'took', takes: 'took', get: 'got', gets: 'got',
    meet: 'met', meets: 'met', read: 'read', write: 'wrote', writes: 'wrote',
    speak: 'spoke', speaks: 'spoke', swim: 'swam', swims: 'swam', run: 'ran', runs: 'ran',
    play: 'played', plays: 'played', watch: 'watched', watches: 'watched',
    study: 'studied', studies: 'studied', visit: 'visited', visits: 'visited',
    like: 'liked', likes: 'liked', walk: 'walked', walks: 'walked', cook: 'cooked', cooks: 'cooked',
    is: 'was', am: 'was', are: 'were'
  };

  const BASE_FROM_PAST_MAP = {
    went: 'go', saw: 'see', ate: 'eat', made: 'make', had: 'have', bought: 'buy',
    came: 'come', took: 'take', got: 'get', met: 'met', wrote: 'write', spoke: 'speak',
    swam: 'swim', ran: 'run', played: 'play', watched: 'watch', studied: 'study',
    visited: 'visit', liked: 'like', walked: 'walk', cooked: 'cook'
  };

  const PP_MAP = {
    went: 'been', saw: 'seen', ate: 'eaten', wrote: 'written', spoke: 'spoken',
    took: 'taken', came: 'come', did: 'done', gave: 'given', broke: 'broken',
    speak: 'spoken', build: 'built', make: 'made', write: 'written', use: 'used',
    love: 'loved', take: 'taken', eat: 'eaten', break: 'broken', teach: 'taught',
    know: 'known', see: 'seen', give: 'given', clean: 'cleaned'
  };

  const ING_MAP = {
    play: 'playing', swim: 'swimming', run: 'running', sit: 'sitting',
    cook: 'cooking', sing: 'singing', draw: 'drawing', speak: 'speaking',
    write: 'writing', make: 'making', dance: 'dancing', read: 'reading',
    study: 'studying', watch: 'watching', listen: 'listening', eat: 'eating',
    come: 'coming', ride: 'riding', take: 'taking', use: 'using'
  };

  function toIng(v) {
    const low = v.toLowerCase();
    if (ING_MAP[low]) return ING_MAP[low];
    if (low.endsWith('e') && !low.endsWith('ee')) return `${low.slice(0, -1)}ing`;
    return `${low}ing`;
  }

  const RULES = [
    // 1. 疑問文での be動詞 vs 一般動詞混同 (Are you like / Is he play)
    {
      id: 'be_q_general_verb',
      regex: /\b(Are|Is|Am)\s+(you|he|she|it|they|we|I)\s+(like|play|go|eat|watch|study|have|want|know|speak|live|swim|run|visit|enjoy|love)\b/gi,
      fix: (m, be, subj, v) => {
        const sLow = subj.toLowerCase();
        const aux = ['he', 'she', 'it'].includes(sLow) ? 'Does' : 'Do';
        return `${aux} ${subj} ${v}`;
      },
      reason: '一般動詞の疑問文は Are / Is ではなく Do / Does で始めます。',
      unitId: 'g1_u2'
    },
    // 2. Do/Does の主語一致ミス
    {
      id: 'do_third_person',
      regex: /\b(Do)\s+(he|she|it)\s+([a-z]+)\b/gi,
      fix: (m, aux, subj, v) => `Does ${subj} ${BASE_FROM_S_MAP[v.toLowerCase()] || v}`,
      reason: '主語が he / she / it（三人称単数）の疑問文は Do ではなく Does を使います。',
      unitId: 'g1_u6'
    },
    {
      id: 'does_non_third',
      regex: /\b(Does)\s+(you|we|they|I)\s+([a-z]+)\b/gi,
      fix: (m, aux, subj, v) => `Do ${subj} ${v}`,
      reason: '主語が you / we / they / I の疑問文は Does ではなく Do を使います。',
      unitId: 'g1_u2'
    },
    // 3. be動詞の主語一致ミス
    {
      id: 'be_agree_i',
      regex: /\b(I)\s+(is|are)\b/g,
      fix: () => 'I am',
      reason: '主語が I のときの現在の be動詞は am を使います。',
      unitId: 'g1_u1'
    },
    {
      id: 'be_agree_plural_is',
      regex: /\b(You|We|They|you|we|they)\s+(is|am)\b/g,
      fix: (m, subj) => `${subj} are`,
      reason: '主語が you / we / they のときの現在の be動詞は are を使います。',
      unitId: 'g1_u1'
    },
    {
      id: 'be_agree_plural_was',
      regex: /\b(You|We|They|you|we|they)\s+was\b/g,
      fix: (m, subj) => `${subj} were`,
      reason: '主語が you / we / they のときの過去の be動詞は were を使います。',
      unitId: 'g1_u7'
    },
    {
      id: 'be_agree_third_are',
      regex: /\b(He|She|It|he|she|it)\s+(am|are)\b/g,
      fix: (m, subj) => `${subj} is`,
      reason: '主語が he / she / it（三人称単数）のときの現在の be動詞は is を使います。',
      unitId: 'g1_u4'
    },
    {
      id: 'be_agree_third_were',
      regex: /\b(He|She|It|he|she|it)\s+were\b/g,
      fix: (m, subj) => `${subj} was`,
      reason: '主語が he / she / it のときの過去の be動詞は was を使います（仮定法を除く）。',
      unitId: 'g1_u7'
    },
    // 4. be動詞＋一般動詞（現在進行形 now の場合 vs 一般動詞単独）
    {
      id: 'be_plus_verb_now',
      regex: /\b(I|you|we|they|he|she|it)\s+(am|is|are|was|were)\s+(play|study|watch|read|write|eat|cook|swim|run|listen|make)\b([^.?!]*?\b(?:now|then|at that time)\b)/gi,
      fix: (m, subj, be, v, rest) => `${subj} ${be} ${toIng(v)}${rest}`,
      reason: '「今〜している／そのとき〜していた」という進行形は「be動詞 ＋ 動詞の -ing 形」にします。',
      unitId: 'g1_u8'
    },
    {
      id: 'be_plus_verb',
      regex: /\b(I|you|we|they|he|she|it)\s+(am|is|are|was|were)\s+(like|play|go|eat|watch|study|have|want|know|speak|live|swim|run|visit|enjoy|love)\b/gi,
      fix: (m, subj, be, v) => {
        const sLow = subj.toLowerCase();
        const isPast = ['was', 'were'].includes(be.toLowerCase());
        if (isPast) return `${subj} ${PAST_MAP[v.toLowerCase()] || v}`;
        if (['he', 'she', 'it'].includes(sLow)) return `${subj} ${THIRD_S_MAP[v.toLowerCase()] || v}`;
        return `${subj} ${v}`;
      },
      reason: '一般動詞の文に be動詞（am / is / are / was / were）は一緒に使いません。一般動詞だけを使います。',
      unitId: 'g1_u1'
    },
    // 5. 助動詞＋to / 助動詞＋三単現
    {
      id: 'can_to_v',
      regex: /\b(can|can't|cannot|will|won't|must|should|could|would)\s+to\s+([a-z]+)\b/gi,
      fix: (m, aux, v) => `${aux} ${v}`,
      reason: '助動詞（can / will / must / should など）の後ろには to をつけず、動詞の原形を直接置きます。',
      unitId: 'g1_u1'
    },
    {
      id: 'can_third_s',
      regex: /\b(can|can't|cannot|will|won't|must|should|could|would)\s+(plays|likes|goes|eats|speaks|studies|swims|runs|has|does|went|saw|ate)\b/gi,
      fix: (m, aux, v) => `${aux} ${BASE_FROM_S_MAP[v.toLowerCase()] || BASE_FROM_PAST_MAP[v.toLowerCase()] || v}`,
      reason: '助動詞の後ろの動詞は、主語や時制に関係なくいつでも「動詞の原形」にします。',
      unitId: 'g1_u1'
    },
    // 6. 三人称単数の don't / doesn't + -s / Does + S + -s
    {
      id: 'third_person_dont',
      regex: /\b(he|she|it|ken|yuki|tom|my father|my mother|my sister|my brother)\s+don't\b/gi,
      fix: (m, subj) => `${subj} doesn't`,
      reason: '主語が三人称単数（he / she / it など）のときの否定文は don\'t ではなく doesn\'t を使います。',
      unitId: 'g1_u6'
    },
    {
      id: 'doesnt_with_s',
      regex: /\b(doesn't|does not|don't|do not)\s+(plays|likes|goes|eats|watches|studies|has|speaks|lives|works|reads|writes|wants|knows|loves)\b/gi,
      fix: (m, aux, v) => `${aux} ${BASE_FROM_S_MAP[v.toLowerCase()] || v.replace(/s$/, '')}`,
      reason: 'doesn\'t / don\'t の後ろの動詞は、三単現の -s を取って「動詞の原形」に戻します。',
      unitId: 'g1_u6'
    },
    {
      id: 'does_subj_s',
      regex: /\b(Does)\s+(he|she|it|[A-Z][a-z]+)\s+(plays|likes|goes|eats|watches|studies|has|speaks|lives|wants|knows)\b/g,
      fix: (m, aux, subj, v) => `${aux} ${subj} ${BASE_FROM_S_MAP[v.toLowerCase()] || v.replace(/s$/, '')}`,
      reason: 'Does を使った疑問文では、後ろの動詞は原形に戻します。',
      unitId: 'g1_u6'
    },
    {
      id: 'present_perfect_yesterday',
      regex: /\b(have|has)\s+(visited|seen|been|eaten|bought|gone|met|played|watched|studied)\b([^.?!]*?)\b(yesterday|last\s+(?:night|week|month|year|Sunday)|ago)\b/gi,
      fix: (m, aux, pp, mid, pastWord) => {
        const pastMap = { visited: 'visited', seen: 'saw', been: 'went', eaten: 'ate', bought: 'bought', gone: 'went', met: 'met', played: 'played', watched: 'watched', studied: 'studied' };
        return `${pastMap[pp.toLowerCase()] || pp}${mid}${pastWord}`;
      },
      reason: 'yesterday / last 〜 / 〜 ago など過去の1点を表す語句とは現在完了形を使えません。過去形にします。',
      unitId: 'g3_u2'
    },
    // 7. 過去を表す語句があるのに現在形になっているミス（三単現ルールより先にチェック！）
    {
      id: 'present_with_yesterday',
      regex: /\b(I|you|we|they|he|she|it|Ken|Yuki|Tom)\s+(go|goes|eat|eats|see|sees|come|comes|buy|buys|have|has|make|makes|take|takes|play|plays|watch|watches|study|studies|visit|visits|is|am|are)\b([^.?!]*?\b(?:yesterday|last\s+(?:night|week|month|year|Sunday|Saturday)|ago)\b)/gi,
      fix: (m, subj, v, rest) => `${subj} ${PAST_MAP[v.toLowerCase()] || v}${rest}`,
      reason: 'yesterday / last 〜 / 〜 ago など過去を表す語句があるので、動詞は「過去形」にします。',
      unitId: 'g1_u7'
    },
    // 8. 三単現の -s 抜け (He like / She play / He have 等)
    {
      id: 'missing_third_s',
      regex: /\b(He|She|It|Ken|Yuki|Tom|My father|My mother|My sister|My brother)\s+(have|go|do|watch|wash|teach|study|play|like|love|eat|drink|live|speak|work|want|know|make|read|write|run|swim|come|get|use|need|walk|visit|cook|help|look|think|hope|enjoy)\b/g,
      fix: (m, subj, v) => `${subj} ${THIRD_S_MAP[v.toLowerCase()] || `${v}s`}`,
      reason: '主語が三人称単数（He / She / It など）で現在の文なので、動詞に三単現の -s（have→has）をつけます。',
      unitId: 'g1_u6'
    },
    // 9. I / You / We / They に不要な三単現 -s
    {
      id: 'extra_third_s_non_third',
      regex: /\b(I|You|We|They|you|we|they)\s+(has|goes|does|watches|studies|plays|likes|loves|eats|lives|speaks|works|wants|knows|makes|reads|writes)\b/g,
      fix: (m, subj, v) => `${subj} ${BASE_FROM_S_MAP[v.toLowerCase()] || v}`,
      reason: '主語が I / you / we / they のときは、動詞に三単現の -s はつけません。',
      unitId: 'g1_u1'
    },
    // 10. didn't / Did + 過去形
    {
      id: 'didnt_past',
      regex: /\b(didn't|did not)\s+(went|saw|ate|made|had|bought|came|took|got|played|watched|studied|visited|wrote|spoke)\b/gi,
      fix: (m, aux, v) => `${aux} ${BASE_FROM_PAST_MAP[v.toLowerCase()] || v}`,
      reason: 'didn\'t の後ろは過去形ではなく「動詞の原形」に戻します。',
      unitId: 'g1_u7'
    },
    {
      id: 'did_subj_past',
      regex: /\b(Did)\s+(you|he|she|they|we|I)\s+(went|saw|ate|made|had|bought|came|took|played|watched|studied|visited|wrote|spoke)\b/g,
      fix: (m, aux, subj, v) => `${aux} ${subj} ${BASE_FROM_PAST_MAP[v.toLowerCase()] || v}`,
      reason: 'Did を使った過去の疑問文では、後ろの動詞を原形に戻します。',
      unitId: 'g1_u7'
    },
    // 11. 冠詞 a / an ミス＆単数可算名詞の無冠詞
    {
      id: 'missing_article_be',
      regex: /\b(am|is|was)\s+(student|teacher|doctor|singer|player|boy|girl|dog|cat|pen|book|apple|orange)\b/gi,
      fix: (m, be, noun) => `${be} ${/^[aeiou]/i.test(noun) ? 'an' : 'a'} ${noun}`,
      reason: '数えられる名詞の単数形（student / teacher など）の前には冠詞 a / an をつけます。',
      unitId: 'g1_u1'
    },
    {
      id: 'a_before_vowel',
      regex: /\b(a)\s+(apple|orange|egg|umbrella|hour|animal|elephant|island|uncle|aunt|English)\b/gi,
      fix: (m, art, word) => `${art === 'A' ? 'An' : 'an'} ${word}`,
      reason: '母音（ア・イ・ウ・エ・オの音）で始まる語の前は a ではなく an を使います。',
      unitId: 'g1_u1'
    },
    {
      id: 'an_before_consonant',
      regex: /\b(an)\s+(book|pen|dog|cat|student|teacher|car|park|school|movie|song|bike)\b/gi,
      fix: (m, art, word) => `${art === 'An' ? 'A' : 'a'} ${word}`,
      reason: '子音で始まる語の前は an ではなく a を使います。',
      unitId: 'g1_u1'
    },
    // 12. want / 不定詞 to のミス
    {
      id: 'want_missing_to',
      regex: /\b(want|wants|wanted)\s+(go|play|be|visit|eat|buy|see|meet|study|watch|read|make|become|swim)\b/gi,
      fix: (m, w, v) => `${w} to ${v}`,
      reason: '「〜したい」は want の後ろに to ＋ 動詞の原形（不定詞）を置きます。',
      unitId: 'g1_u3'
    },
    {
      id: 'to_infinitive_form',
      regex: /\b(want|wants|wanted|decided|hope|going)\s+to\s+(went|saw|ate|plays|likes|goes|playing|going|swimming|studying)\b/gi,
      fix: (m, lead, v) => {
        const low = v.toLowerCase();
        const ingToBase = { playing: 'play', going: 'go', swimming: 'swim', studying: 'study' };
        const base = BASE_FROM_PAST_MAP[low] || BASE_FROM_S_MAP[low] || ingToBase[low] || v;
        return `${lead} to ${base}`;
      },
      reason: 'to 不定詞（to の後ろ）には必ず「動詞の原形」を置きます。',
      unitId: 'g2_u2'
    },
    // 13. 動名詞・前置詞の後ろ
    {
      id: 'enjoy_finish_to',
      regex: /\b(enjoy|enjoys|enjoyed|finish|finishes|finished|stop|stopped)\s+to\s+([a-z]+)\b/gi,
      fix: (m, v1, v2) => `${v1} ${toIng(v2)}`,
      reason: 'enjoy / finish / stop の目的語には to 不定詞ではなく動名詞（~ing）を使います。',
      unitId: 'g2_u2'
    },
    {
      id: 'good_at_base',
      regex: /\bgood\s+at\s+(play|swim|cook|sing|draw|speak|run|write|dance|read|study)\b/gi,
      fix: (m, v) => `good at ${toIng(v)}`,
      reason: '前置詞 at の後ろに動詞を置くときは、必ず動名詞（~ing）にします。',
      unitId: 'g2_u2'
    },
    // 14. 未来・if節
    {
      id: 'if_will',
      regex: /\b(If|if)\s+(it|you|he|she|we|they|I)\s+will\s+([a-z]+)\b/g,
      fix: (m, iff, subj, v) => {
        const sLower = subj.toLowerCase();
        if (v.toLowerCase() === 'be') {
          const be = sLower === 'i' ? 'am' : (['he', 'she', 'it'].includes(sLower) ? 'is' : 'are');
          return `${iff} ${subj} ${be}`;
        }
        const verb = ['he', 'she', 'it'].includes(sLower) ? (THIRD_S_MAP[v.toLowerCase()] || `${v}s`) : v;
        return `${iff} ${subj} ${verb}`;
      },
      reason: '接続詞 if の中では、未来のことであっても will は使わず「現在形」で表します。',
      unitId: 'g2_u3'
    },
    // 15. There is/are
    {
      id: 'there_is_plural',
      regex: /\b(There)\s+is\s+(two|three|four|five|many|some|a lot of)\b/gi,
      fix: (m, th, q) => `${th} are ${q}`,
      reason: '後ろに複数の名詞が続くときは There is ではなく There are を使います。',
      unitId: 'g2_u4'
    },
    {
      id: 'there_are_singular',
      regex: /\b(There)\s+are\s+(a|an|one)\b/gi,
      fix: (m, th, q) => `${th} is ${q}`,
      reason: '後ろに単数の名詞（a / an / one）が続くときは There are ではなく There is を使います。',
      unitId: 'g2_u4'
    },
    // 16. because ... so ...
    {
      id: 'because_so',
      regex: /\bBecause\b([^.?!]+),\s*so\s+/gi,
      fix: (m, clause) => `Because${clause}, `,
      reason: '英語では because と so を同じ文の中で同時に使いません。どちらか一方だけにします。',
      unitId: 'g2_u6'
    },
    // 17. 比較級・最上級・as ~ as
    {
      id: 'double_comparative',
      regex: /\bmore\s+(taller|bigger|faster|older|younger|easier|happier|shorter|longer|better|higher)\b/gi,
      fix: (m, adj) => adj,
      reason: '-er がついた比較級に more は重ねません（二重比較）。',
      unitId: 'g2_u7'
    },
    {
      id: 'more_short_adj',
      regex: /\bmore\s+(tall|big|fast|old|young|easy|happy|short|long|high|small|large)\b/gi,
      fix: (m, adj) => {
        const comp = { tall: 'taller', big: 'bigger', fast: 'faster', old: 'older', young: 'younger', easy: 'easier', happy: 'happier', short: 'shorter', long: 'longer', high: 'higher', small: 'smaller', large: 'larger' };
        return comp[adj.toLowerCase()] || `${adj}er`;
      },
      reason: '短い形容詞の比較級は more ではなく語尾に -er をつけます。',
      unitId: 'g2_u7'
    },
    {
      id: 'as_er_as',
      regex: /\bas\s+(taller|bigger|faster|older|younger|easier|shorter|longer|higher)\s+as\b/gi,
      fix: (m, adj) => {
        const map = { taller: 'tall', bigger: 'big', faster: 'fast', older: 'old', younger: 'young', easier: 'easy', shorter: 'short', longer: 'long', higher: 'high' };
        return `as ${map[adj.toLowerCase()] || adj} as`;
      },
      reason: 'as 〜 as の間には比較級ではなく「原級（もとの形）」を入れます。',
      unitId: 'g2_u7'
    },
    // 18. 受動態
    {
      id: 'passive_base',
      regex: /\b(is|are|was|were)\s+(speak|build|make|write|use|love|take|eat|break|teach|clean)\b/gi,
      fix: (m, be, v) => `${be} ${PP_MAP[v.toLowerCase()] || v}`,
      reason: '受動態「〜される」は「be動詞 ＋ 過去分詞」の形にします。',
      unitId: 'g2_u8'
    },
    // 19. 使役・現在完了・関係代名詞・間接疑問文・仮定法
    {
      id: 'let_to_v',
      regex: /\b(Let|let)\s+(me|him|her|us|them)\s+to\s+([a-z]+)\b/g,
      fix: (m, l, obj, v) => `${l} ${obj} ${v}`,
      reason: 'let ＋ 人 ＋ 動詞の原形 で「人に〜させる」。後ろに to はつけません。',
      unitId: 'g3_u1'
    },
    {
      id: 'have_past_instead_of_pp',
      regex: /\b(have|has|haven't|hasn't)\s+(went|saw|ate|wrote|spoke|took|did|gave|broke)\b/gi,
      fix: (m, aux, v) => `${aux} ${PP_MAP[v.toLowerCase()] || v}`,
      reason: '現在完了形は「have / has ＋ 過去分詞」です（過去形ではなく過去分詞を使います）。',
      unitId: 'g3_u2'
    },
    {
      id: 'have_gone_experience',
      regex: /\b(have|has)\s+gone\s+to\b([^.?!]*?\b(?:once|twice|three times|before|ever|never)\b)/gi,
      fix: (m, aux, rest) => `${aux} been to${rest}`,
      reason: '「〜へ行ったことがある（経験）」は have gone to ではなく have been to を使います。',
      unitId: 'g3_u2'
    },
    {
      id: 'for_year_since_duration',
      regex: /\bfor\s+(20\d{2}|19\d{2}|yesterday|last\s+[a-z]+)\b/gi,
      fix: (m, pt) => `since ${pt}`,
      reason: '年号や「昨日から」など「起点（〜からずっと）」を表すときは for ではなく since を使います。',
      unitId: 'g3_u3'
    },
    {
      id: 'rel_person_which',
      regex: /\b(boy|girl|man|woman|teacher|student|singer|friend|person)\s+which\b/gi,
      fix: (m, n) => `${n} who`,
      reason: '先行詞が「人」のときの関係代名詞は which ではなく who（または that）を使います。',
      unitId: 'g3_u4'
    },
    {
      id: 'rel_thing_who',
      regex: /\b(book|car|dog|cat|house|picture|photo|song|movie|bus|bike|computer)\s+who\b/gi,
      fix: (m, n) => `${n} which`,
      reason: '先行詞が「モノ・動物」のときの関係代名詞は who ではなく which（または that）を使います。',
      unitId: 'g3_u4'
    },
    {
      id: 'indirect_question_order',
      regex: /\b(know|tell me)\s+(where|what|when|why|who|how)\s+(do|does|did)\s+(he|she|you|they|we|it|I|[A-Z][a-z]+)\s+([a-z]+)\b/gi,
      fix: (m, lead, wh, aux, subj, v) => {
        const a = aux.toLowerCase();
        let verb = v;
        if (a === 'does') verb = THIRD_S_MAP[v.toLowerCase()] || (v.endsWith('s') ? v : `${v}s`);
        else if (a === 'did') verb = PAST_MAP[v.toLowerCase()] || `${v}ed`;
        return `${lead} ${wh} ${subj} ${verb}`;
      },
      reason: '間接疑問文は「疑問詞 ＋ 主語 ＋ 動詞」の語順にし、do / does / did は使いません。',
      unitId: 'g3_u6'
    },
    {
      id: 'subjunctive_if_i_am_you',
      regex: /\bIf\s+I\s+am\s+you\b/gi,
      fix: () => 'If I were you',
      reason: '「もし私があなたなら」は現実と反対の仮定なので、仮定法過去（If I were you）を使います。',
      unitId: 'g3_u7'
    },
    {
      id: 'wish_present',
      regex: /\bI\s+wish\s+I\s+(am|can|have)\b/gi,
      fix: (m, v) => {
        const map = { am: 'were', can: 'could', have: 'had' };
        return `I wish I ${map[v.toLowerCase()] || v}`;
      },
      reason: 'I wish の後ろで現在の事実と反対の願望を表すときは、仮定法過去（were / could / had）を使います。',
      unitId: 'g3_u7'
    }
  ];

  function analyzeLocally(rawText, jaIntent) {
    let working = String(rawText || '').trim().replace(/\s+/g, ' ');
    const issues = [];
    const recUnits = new Set();

    // 小文字の単独 i を大文字 I にチェック
    if (/(?:^|\s)i(?=\s|['’]|[.?!,]|$)/.test(working)) {
      const fixedI = working.replace(/(^|\s)i(?=\s|['’]|[.?!,]|$)/g, '$1I');
      if (fixedI !== working) {
        issues.push({
          before: 'i',
          after: 'I',
          reason: '「私」を表す I は、文の途中でも必ず大文字で書きます。',
          unitId: 'g1_u1'
        });
        working = fixedI;
        recUnits.add('g1_u1');
      }
    }

    for (const rule of RULES) {
      const re = rule.regex.global ? rule.regex : new RegExp(rule.regex.source, rule.regex.flags + 'g');
      re.lastIndex = 0;
      const matches = Array.from(working.matchAll(re));
      if (matches.length > 0) {
        const first = matches[0];
        const before = first[0];
        const after = rule.fix(...first);
        if (before.toLowerCase() !== after.toLowerCase()) {
          working = working.replace(re, (...args) => rule.fix(...args));
          issues.push({
            before,
            after,
            reason: rule.reason,
            unitId: rule.unitId
          });
          recUnits.add(rule.unitId);
        }
      }
    }

    // 文頭の大文字チェック
    if (/^[a-z]/.test(working)) {
      const fixedCap = working[0].toUpperCase() + working.slice(1);
      issues.push({
        before: working.slice(0, Math.min(14, working.length)),
        after: fixedCap.slice(0, Math.min(14, fixedCap.length)),
        reason: '英文の最初の文字は大文字で始めましょう。',
        unitId: 'g1_u1'
      });
      working = fixedCap;
      recUnits.add('g1_u1');
    }

    // 文末のピリオド / クエスチョンマークチェック
    if (working && !/[.?!]$/.test(working)) {
      const isQ = /^(Are|Is|Am|Do|Does|Did|Can|Could|Will|Would|Have|Has|Were|Was|What|Where|When|Who|Whose|Why|How)\b/.test(working);
      const punct = isQ ? '?' : '.';
      issues.push({
        before: working.slice(-Math.min(12, working.length)),
        after: working.slice(-Math.min(12, working.length)) + punct,
        reason: isQ ? '疑問文の最後にはクエスチョンマーク（?）をつけましょう。' : '文の最後にはピリオド（.）をつけましょう。',
        unitId: isQ ? 'g1_u2' : 'g1_u1'
      });
      working += punct;
      recUnits.add(isQ ? 'g1_u2' : 'g1_u1');
    }

    const isCorrect = issues.length === 0;
    // 厳格採点：ミスがある場合は高得点にしない。0ミス時は簡易チェックの限界を正直に伝える（score: null）
    const score = isCorrect ? null : Math.max(25, 86 - issues.length * 16);
    const praise = isCorrect
      ? '内蔵の中学英文法ルールでは明らかなミスは見つかりませんでした。（※より細かな語彙・語順・自然な表現のAI添削を行うには、Cloudflare Pages に GEMINI_API_KEY を設定してください）'
      : `文法ミスを ${issues.length}か所 見つけました！下の指摘と該当単元を確認して復習しよう。`;

    return {
      isCorrect,
      score,
      corrected: working,
      naturalAlt: '',
      japaneseTranslation: jaIntent || '',
      praise,
      issues,
      recommendedUnits: Array.from(recUnits).slice(0, 4)
    };
  }

  let serverAiEnabled = false;
  let serverChecked = false;
  let lastFallbackReason = '';

  async function checkServerStatus() {
    if (window.DOPABUN_SINGLE_FILE || location.protocol === 'file:') {
      serverAiEnabled = false;
      serverChecked = true;
      return { aiEnabled: false };
    }
    try {
      const res = await fetch('/api/dopabun/correct', { method: 'GET', cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        serverAiEnabled = !!(data && data.aiEnabled);
        serverChecked = true;
        return { aiEnabled: serverAiEnabled, model: data.model || '' };
      }
    } catch (e) {}
    serverAiEnabled = false;
    serverChecked = true;
    return { aiEnabled: false };
  }


  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//i.test(file.type || '')) {
        reject(new Error('画像ファイルを選択してください'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('画像のデコードに失敗しました'));
        img.onload = () => {
          const maxSide = 1280;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxSide || h > maxSide) {
            const ratio = maxSide / Math.max(w, h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          const base64 = dataUrl.split(',')[1] || '';
          resolve({ dataUrl, base64, mimeType: 'image/jpeg', width: w, height: h });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function correctSentence(text, jaIntent, grade, imagePayload) {
    const cleanText = String(text || '').trim();
    const hasImg = !!(imagePayload && imagePayload.base64);
    if (!cleanText && !hasImg) return null;
    lastFallbackReason = '';

    if (!window.DOPABUN_SINGLE_FILE && location.protocol !== 'file:') {
      try {
        const res = await fetch('/api/dopabun/correct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            jaIntent: String(jaIntent || '').trim(),
            grade: String(grade || 'all'),
            imageBase64: hasImg ? imagePayload.base64 : '',
            imageMimeType: hasImg ? (imagePayload.mimeType || 'image/jpeg') : ''
          })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.result) {
            serverAiEnabled = true;
            saveHistoryItem((data.result.transcribedText || cleanText || '📷 写真から添削'), jaIntent, data.result, 'gemini');
            return { engine: 'gemini', result: data.result, reason: '' };
          }
          if (data && data.reason) lastFallbackReason = String(data.reason);
        } else {
          lastFallbackReason = `http_${res.status}`;
        }
      } catch (e) {
        lastFallbackReason = 'network_error';
      }
    } else {
      lastFallbackReason = 'single_file_preview';
    }

    if (!cleanText && hasImg) {
      return {
        engine: 'local',
        reason: lastFallbackReason || 'photo_requires_server_ai',
        result: {
          isCorrect: false,
          score: 0,
          transcribedText: '',
          corrected: '',
          naturalAlt: '',
          japaneseTranslation: '',
          praise: '写真からの手書き英文読み取り・AI添削には、Cloudflare Pages の環境変数 GEMINI_API_KEY の設定が必要です。設定後に再度お試しください（テキスト入力ならオフラインでも診断できます）。',
          issues: [],
          recommendedUnits: []
        }
      };
    }
    const localResult = analyzeLocally(cleanText, jaIntent);
    saveHistoryItem(cleanText, jaIntent, localResult, 'local');
    return { engine: 'local', result: localResult, reason: lastFallbackReason };
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistoryItem(original, jaIntent, result, engine) {
    try {
      const list = loadHistory();
      list.unshift({
        ts: Date.now(),
        original,
        jaIntent: jaIntent || '',
        corrected: result.corrected,
        score: result.score,
        issueCount: (result.issues || []).length,
        recommendedUnits: result.recommendedUnits || [],
        engine
      });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 10)));
    } catch (e) {}
  }

  function clearHistory() {
    try { localStorage.removeItem(HISTORY_KEY); } catch (e) {}
  }

  return {
    WRITING_PROMPTS,
    SAMPLE_MISTAKES,
    checkServerStatus,
    correctSentence,
    compressImageFile,
    analyzeLocally,
    loadHistory,
    clearHistory,
    isServerAiEnabled: () => serverAiEnabled,
    isServerChecked: () => serverChecked,
    getLastFallbackReason: () => lastFallbackReason
  };
})();

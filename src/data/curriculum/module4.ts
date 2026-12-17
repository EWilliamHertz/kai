import { defineLesson, type Module } from './core';

export const MODULE_4: Module = {
  id: 'module-4',
  number: 4,
  title: 'Getting Around',
  hanziTitle: '出行',
  pinyinTitle: 'chū xíng',
  tagline: 'Ask where places are and how to get there.',
  description: 'Use 在 zài and 去 qù, name transport, and follow simple directions.',
  accent: '#FB7185',
  lessons: [
    defineLesson({
      id: 'module-4-lesson-1',
      moduleId: 'module-4',
      title: 'Where Is It?',
      hanziTitle: '在哪里？',
      description: 'Ask where places are with 在 zài and 在哪里 zài nǎ lǐ.',
      vocab: [
        { hanzi: '在', pinyin: 'zài', english: 'at; in; to be located', example: { hanzi: '我在家。', pinyin: 'wǒ zài jiā.', english: 'I am at home.' } },
        { hanzi: '哪里', pinyin: 'nǎ lǐ', english: 'where', example: { hanzi: '你在哪里？', pinyin: 'nǐ zài nǎ lǐ?', english: 'Where are you?' } },
        { hanzi: '在哪里', pinyin: 'zài nǎ lǐ', english: 'where is…?; at where', literal: 'at · where', example: { hanzi: '洗手间在哪里？', pinyin: 'xǐ shǒu jiān zài nǎ lǐ?', english: 'Where is the restroom?' } },
        { hanzi: '洗手间', pinyin: 'xǐ shǒu jiān', english: 'restroom', literal: 'wash · hand · room', example: { hanzi: '洗手间在这里。', pinyin: 'xǐ shǒu jiān zài zhè lǐ.', english: 'The restroom is here.' } },
        { hanzi: '这里', pinyin: 'zhè lǐ', english: 'here', example: { hanzi: '我在这里。', pinyin: 'wǒ zài zhè lǐ.', english: 'I am here.' } },
        { hanzi: '那里', pinyin: 'nà lǐ', english: 'there', example: { hanzi: '洗手间在那里。', pinyin: 'xǐ shǒu jiān zài nà lǐ.', english: 'The restroom is there.' } },
      ],
      concepts: [
        {
          hanzi: '洗手间在这里。',
          pinyin: 'xǐ shǒu jiān zài zhè lǐ',
          literal: 'wash-hand room · at · here',
          english: 'The restroom is here.',
          note: '在 zài means “at / in / to be located”. Put it before the place: 我在这里 (I am here), 洗手间在那里 (The restroom is there), 我在家 (I am at home). 这里 zhè lǐ = here; 那里 nà lǐ = there.',
          example: { hanzi: '我在这里。', pinyin: 'wǒ zài zhè lǐ.', english: 'I am here.' },
        },
        {
          hanzi: '洗手间在哪里？',
          pinyin: 'xǐ shǒu jiān zài nǎ lǐ',
          literal: 'wash-hand room · at · where',
          english: 'Where is the restroom?',
          note: '在哪里 zài nǎ lǐ = “at where” = “where is…?”. Pattern: [person or thing] + 在 + 哪里？ 洗手间在哪里？ (Where is the restroom?) 你在哪里？ (Where are you?) Answer with 在 + place: 在这里 (here), 在那里 (there).',
          example: { hanzi: '你在哪里？', pinyin: 'nǐ zài nǎ lǐ?', english: 'Where are you?' },
        },
      ],
      listening: [
        { kind: 'meaning', vocabIndex: 3 },
        { kind: 'tone', vocabIndex: 0 },
      ],
      builders: [
        {
          promptEnglish: 'Where is the restroom?',
          parts: [
            { hanzi: '洗手间', pinyin: 'xǐ shǒu jiān' },
            { hanzi: '在', pinyin: 'zài' },
            { hanzi: '哪里', pinyin: 'nǎ lǐ' },
          ],
          punctuation: '？',
          note: 'Pattern: [place] + 在 + 哪里？ = “Where is [place]?”',
        },
      ],
      matchIndices: [0, 1, 3, 4],
      dialogue: {
        line: { hanzi: '你在哪里？', pinyin: 'nǐ zài nǎ lǐ?', english: 'Where are you?' },
        options: [
          { hanzi: '我在咖啡馆。', pinyin: 'wǒ zài kā fēi guǎn.', english: 'I am at the café.' },
          { hanzi: '现在三点。', pinyin: 'xiàn zài sān diǎn.', english: 'It is three o’clock.' },
          { hanzi: '我是美国人。', pinyin: 'wǒ shì měi guó rén.', english: 'I am American.' },
          { hanzi: '明天见。', pinyin: 'míng tiān jiàn.', english: 'See you tomorrow.' },
        ],
        correctIndex: 0,
        explanation: '咖啡馆 (kā fēi guǎn) = café, literally “coffee shop”. Answer with [person] + 在 + [place]: 我在咖啡馆 (I am at the café).',
      },
    }),

    defineLesson({
      id: 'module-4-lesson-2',
      moduleId: 'module-4',
      title: 'Go to… with 去 qù',
      hanziTitle: '怎么去？',
      description: 'Say where you are going and name common ways to travel.',
      vocab: [
        { hanzi: '去', pinyin: 'qù', english: 'to go', example: { hanzi: '我去咖啡馆。', pinyin: 'wǒ qù kā fēi guǎn.', english: 'I am going to the café.' } },
        { hanzi: '坐', pinyin: 'zuò', english: 'to sit; to take (transport)', example: { hanzi: '坐地铁', pinyin: 'zuò dì tiě', english: 'take the subway' } },
        { hanzi: '地铁', pinyin: 'dì tiě', english: 'subway; metro', literal: 'ground · iron', example: { hanzi: '坐地铁去', pinyin: 'zuò dì tiě qù', english: 'go by subway' } },
        { hanzi: '公共汽车', pinyin: 'gōng gòng qì chē', english: 'bus', literal: 'public · motor vehicle', example: { hanzi: '坐公共汽车', pinyin: 'zuò gōng gòng qì chē', english: 'take the bus' }, note: 'In mainland cities, a city bus is often called 公交车 (gōng jiāo chē) for short.' },
        { hanzi: '出租车', pinyin: 'chū zū chē', english: 'taxi', example: { hanzi: '坐出租车', pinyin: 'zuò chū zū chē', english: 'take a taxi' } },
        { hanzi: '走路', pinyin: 'zǒu lù', english: 'to walk; on foot', literal: 'walk · road', example: { hanzi: '我走路去。', pinyin: 'wǒ zǒu lù qù.', english: 'I go on foot.' } },
      ],
      concepts: [
        {
          hanzi: '我去咖啡馆。',
          pinyin: 'wǒ qù kā fēi guǎn',
          literal: 'I · go · coffee · shop',
          english: 'I am going to the café.',
          note: '去 qù means “to go”. Put the place after it: 我去学校 (I go to school), 我去咖啡馆 (I am going to the café). 咖啡馆 kā fēi guǎn = café, literally “coffee shop”.',
          example: { hanzi: '我去咖啡馆。', pinyin: 'wǒ qù kā fēi guǎn.', english: 'I am going to the café.' },
        },
        {
          hanzi: '坐地铁 · 坐公共汽车 · 坐出租车',
          pinyin: 'zuò dì tiě · zuò gōng gòng qì chē · zuò chū zū chē',
          literal: 'sit subway · sit public bus · sit taxi',
          english: 'Take the subway · take the bus · take a taxi.',
          note: '坐 zuò literally means “to sit”. With transport it means “to take / to ride”. Put the transport before 去: 我坐地铁去 = “I go by subway.” To walk, use 走路 (zǒu lù): 我走路去 = “I go on foot.” 公共汽车 is often shortened to 公交车 (gōng jiāo chē) in mainland cities.',
          example: { hanzi: '我坐地铁去。', pinyin: 'wǒ zuò dì tiě qù.', english: 'I go by subway.' },
        },
      ],
      listening: [{ kind: 'tone', vocabIndex: 0 }, { kind: 'meaning', vocabIndex: 2 }],
      builders: [
        {
          promptEnglish: 'I take the subway.',
          parts: [
            { hanzi: '我', pinyin: 'wǒ' },
            { hanzi: '坐', pinyin: 'zuò' },
            { hanzi: '地铁', pinyin: 'dì tiě' },
          ],
          punctuation: '。',
          note: '坐 zuò + transport = take / ride the transport. 地铁 dì tiě = subway.',
        },
      ],
      matchIndices: [1, 2, 3, 4],
      dialogue: {
        line: { hanzi: '你怎么去？', pinyin: 'nǐ zěn me qù?', english: 'How are you going (there)?' },
        options: [
          { hanzi: '我坐地铁去。', pinyin: 'wǒ zuò dì tiě qù.', english: 'I am going by subway.' },
          { hanzi: '我在咖啡馆。', pinyin: 'wǒ zài kā fēi guǎn.', english: 'I am at the café.' },
          { hanzi: '现在几点？', pinyin: 'xiàn zài jǐ diǎn?', english: 'What time is it now?' },
          { hanzi: '我是英国人。', pinyin: 'wǒ shì yīng guó rén.', english: 'I am British.' },
        ],
        correctIndex: 0,
        explanation: '怎么 zěn me = “how”. Answer with 坐 + transport + 去: 我坐地铁去 (I go by subway).',
      },
    }),

    defineLesson({
      id: 'module-4-lesson-3',
      moduleId: 'module-4',
      title: 'Directions: Left, Right, Straight',
      hanziTitle: '怎么走？',
      description: 'Ask how to get somewhere and follow simple directions.',
      vocab: [
        { hanzi: '怎么走', pinyin: 'zěn me zǒu', english: 'how do I get there?; how to go', literal: 'how · walk/go', example: { hanzi: '请问，怎么走？', pinyin: 'qǐng wèn, zěn me zǒu?', english: 'Excuse me, how do I get there?' } },
        { hanzi: '往前走', pinyin: 'wǎng qián zǒu', english: 'go straight ahead', literal: 'toward · front · walk', example: { hanzi: '往前走，然后左转。', pinyin: 'wǎng qián zǒu, rán hòu zuǒ zhuǎn.', english: 'Go straight, then turn left.' } },
        { hanzi: '左边', pinyin: 'zuǒ biān', english: 'left side', example: { hanzi: '在左边。', pinyin: 'zài zuǒ biān.', english: 'It is on the left.' } },
        { hanzi: '右边', pinyin: 'yòu biān', english: 'right side', example: { hanzi: '在右边。', pinyin: 'zài yòu biān.', english: 'It is on the right.' } },
        { hanzi: '然后', pinyin: 'rán hòu', english: 'then; after that', example: { hanzi: '然后左转。', pinyin: 'rán hòu zuǒ zhuǎn.', english: 'Then turn left.' } },
        { hanzi: '左转', pinyin: 'zuǒ zhuǎn', english: 'turn left', literal: 'left · turn', note: 'Written zuǒ zhuǎn. In speech the first 3rd tone becomes 2nd: zuó zhuǎn.', example: { hanzi: '请左转。', pinyin: 'qǐng zuǒ zhuǎn.', english: 'Please turn left.' } },
      ],
      concepts: [
        {
          hanzi: '请问，怎么走？',
          pinyin: 'qǐng wèn, zěn me zǒu',
          literal: 'please · ask, how · go',
          english: 'Excuse me, how do I get there?',
          note: '怎么 zěn me = “how”; 走 zǒu = “to walk / to go”. 怎么走？ (zěn me zǒu?) asks for directions. Start politely with 请问 (qǐng wèn, “excuse me / may I ask”).',
          example: { hanzi: '洗手间怎么走？', pinyin: 'xǐ shǒu jiān zěn me zǒu?', english: 'How do I get to the restroom?' },
        },
        {
          hanzi: '往前走 · 左边 · 右边 · 左转',
          pinyin: 'wǎng qián zǒu · zuǒ biān · yòu biān · zuǒ zhuǎn',
          literal: 'toward front walk · left side · right side · left turn',
          english: 'Go straight · left side · right side · turn left.',
          note: '往前走 (wǎng qián zǒu) = go straight ahead. 左边 (zuǒ biān) = left side; 右边 (yòu biān) = right side. 左转 (zuǒ zhuǎn) = turn left; 右转 (yòu zhuǎn) = turn right. 然后 (rán hòu) = then. Example: 往前走，然后左转 = “Go straight, then turn left.”',
          example: { hanzi: '往前走，然后左转。', pinyin: 'wǎng qián zǒu, rán hòu zuǒ zhuǎn.', english: 'Go straight, then turn left.' },
        },
      ],
      listening: [
        { kind: 'meaning', vocabIndex: 2 },
        {
          kind: 'custom',
          audio: { hanzi: '往前走', pinyin: 'wǎng qián zǒu', english: 'go straight ahead' },
          options: [{ pinyin: 'wǎng qián zǒu' }, { pinyin: 'wáng qián zǒu' }, { pinyin: 'wǎng qiǎn zǒu' }, { pinyin: 'wàng qián zǒu' }],
          correctIndex: 0,
          prompt: 'Listen. Which Pinyin matches what you hear?',
          explanation: '往 wǎng is 3rd tone, 前 qián is 2nd tone, and 走 zǒu is 3rd tone.',
        },
      ],
      builders: [
        {
          promptEnglish: 'Go straight, then turn left.',
          parts: [
            { hanzi: '往前走', pinyin: 'wǎng qián zǒu' },
            { hanzi: '然后', pinyin: 'rán hòu' },
            { hanzi: '左转', pinyin: 'zuǒ zhuǎn' },
          ],
          commaAfter: [0],
          punctuation: '。',
          note: '然后 rán hòu = “then”. In writing, a comma usually comes after the first instruction: 往前走，然后左转。',
        },
      ],
      matchIndices: [1, 2, 3, 4],
      dialogue: {
        line: { hanzi: '请问，洗手间怎么走？', pinyin: 'qǐng wèn, xǐ shǒu jiān zěn me zǒu?', english: 'Excuse me, how do I get to the restroom?' },
        options: [
          { hanzi: '往前走，然后右转。', pinyin: 'wǎng qián zǒu, rán hòu yòu zhuǎn.', english: 'Go straight, then turn right.' },
          { hanzi: '我在洗手间。', pinyin: 'wǒ zài xǐ shǒu jiān.', english: 'I am in the restroom.' },
          { hanzi: '谢谢你。', pinyin: 'xiè xie nǐ.', english: 'Thank you.' },
          { hanzi: '现在三点半。', pinyin: 'xiàn zài sān diǎn bàn.', english: 'It is 3:30.' },
        ],
        correctIndex: 0,
        explanation: '右转 (yòu zhuǎn) = turn right. A direction answer can be: 往前走，然后右转 = “Go straight, then turn right.”',
      },
    }),
  ],
};

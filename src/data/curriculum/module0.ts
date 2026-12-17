import { defineLesson, type Module } from './core';

export const MODULE_0: Module = {
  id: 'module-0',
  number: 0,
  title: 'Open the Door',
  hanziTitle: '开',
  pinyinTitle: 'kāi',
  tagline: 'Sounds, tones, and your first words.',
  description: 'Start from zero. Train your ear on the four tones, read Pinyin with confidence, and greet someone in Mandarin.',
  accent: '#D4AF37',
  lessons: [
    defineLesson({
      id: 'module-0-lesson-1',
      moduleId: 'module-0',
      title: 'The Four Tones',
      hanziTitle: '四声',
      description: 'One syllable, four meanings: meet mā, má, mǎ, and mà, plus the light neutral tone.',
      vocab: [
        { hanzi: '妈', pinyin: 'mā', english: 'mother', example: { hanzi: '妈妈', pinyin: 'mā ma', english: 'mother' } },
        { hanzi: '麻', pinyin: 'má', english: 'numb; hemp', example: { hanzi: '麻木', pinyin: 'má mù', english: 'numb' } },
        { hanzi: '马', pinyin: 'mǎ', english: 'horse', example: { hanzi: '马车', pinyin: 'mǎ chē', english: 'horse-drawn carriage' } },
        { hanzi: '骂', pinyin: 'mà', english: 'to scold', example: { hanzi: '骂人', pinyin: 'mà rén', english: 'to scold someone' } },
      ],
      concepts: [
        {
          hanzi: '妈 · 麻 · 马 · 骂',
          pinyin: 'mā · má · mǎ · mà',
          literal: 'mother · numb · horse · scold',
          english: 'One syllable, four meanings: the tone changes the word.',
          note: 'Tone is part of the word, not emotion. The five pitch levels are drawn from 1 (low) to 5 (high): the 1st tone is 55 (high and flat), the 2nd is 35 (rising), the 3rd is 214 (drop low, then rise), and the 4th is 51 (falling). The neutral tone is short and light, with no mark.',
        },
        {
          hanzi: '吗',
          pinyin: 'ma',
          literal: 'question particle',
          english: 'A light, quick question word with no tone mark.',
          note: 'Neutral syllables are short and soft. Their pitch follows the syllable before them. You will see neutral tone with no accent mark, like ma in 你好吗？ (nǐ hǎo ma, “How are you?”).',
          example: { hanzi: '你好吗？', pinyin: 'nǐ hǎo ma', english: 'How are you?' },
        },
      ],
      listening: [{ kind: 'tone', vocabIndex: 0 }, { kind: 'tone', vocabIndex: 2 }],
      builders: [
        {
          promptEnglish: 'Mom scolds the horse.',
          parts: [
            { hanzi: '妈妈', pinyin: 'mā ma' },
            { hanzi: '骂', pinyin: 'mà' },
            { hanzi: '马', pinyin: 'mǎ' },
          ],
          punctuation: '。',
          note: '妈妈 (mā ma) means “mother”. This playful sentence uses all four tones of ma.',
        },
      ],
      matchIndices: [0, 1, 2, 3],
      dialogue: {
        line: { hanzi: '你好！', pinyin: 'nǐ hǎo', english: 'Hello!' },
        options: [
          { hanzi: '你好！', pinyin: 'nǐ hǎo', english: 'Hello!' },
          { hanzi: '谢谢！', pinyin: 'xiè xie', english: 'Thank you!' },
          { hanzi: '对不起。', pinyin: 'duì bu qǐ', english: 'Sorry.' },
          { hanzi: '再见！', pinyin: 'zài jiàn', english: 'Goodbye!' },
        ],
        correctIndex: 0,
        explanation: '你好 (nǐ hǎo) is the standard greeting. Reply with the same word: 你好！',
      },
    }),

    defineLesson({
      id: 'module-0-lesson-2',
      moduleId: 'module-0',
      title: 'Pinyin Essentials',
      hanziTitle: '拼音基础',
      description: 'Read initials, finals, and ü, then say your first real greeting: nǐ hǎo.',
      vocab: [
        { hanzi: '你', pinyin: 'nǐ', english: 'you', example: { hanzi: '你好', pinyin: 'nǐ hǎo', english: 'hello' } },
        { hanzi: '好', pinyin: 'hǎo', english: 'good; well', example: { hanzi: '很好', pinyin: 'hěn hǎo', english: 'very good' } },
        { hanzi: '很', pinyin: 'hěn', english: 'very', example: { hanzi: '很好', pinyin: 'hěn hǎo', english: 'very good' } },
        { hanzi: '是', pinyin: 'shì', english: 'to be (am, is, are)', example: { hanzi: '我是老师。', pinyin: 'wǒ shì lǎo shī', english: 'I am a teacher.' } },
        { hanzi: '我', pinyin: 'wǒ', english: 'I; me', example: { hanzi: '我们', pinyin: 'wǒ men', english: 'we; us' } },
      ],
      concepts: [
        {
          hanzi: '拼音',
          pinyin: 'pīn yīn',
          literal: 'spell · sound',
          english: 'Pinyin is the Roman-letter system for writing Mandarin sounds.',
          note: 'An initial starts the syllable, a final carries the main vowel sound, and the tone mark sits on the main vowel: n + ǐ = nǐ. Keep the two dots on ü after n and l (nǚ, lǜ), but drop them after j, q, x, and y (ju, qu, xu, yu).',
          example: { hanzi: '女', pinyin: 'nǚ', english: 'woman' },
        },
        {
          hanzi: '你好',
          pinyin: 'nǐ hǎo',
          literal: 'you · good',
          english: 'Hello.',
          note: 'Both syllables are 3rd tone underneath, but in speech the first 3rd tone changes to 2nd: ní hǎo. We still write the original tones, nǐ hǎo. This sound change is called tone sandhi.',
          example: { hanzi: '你好吗？', pinyin: 'nǐ hǎo ma', english: 'How are you?' },
        },
      ],
      listening: [{ kind: 'tone', vocabIndex: 0 }, { kind: 'tone', vocabIndex: 1 }],
      builders: [
        {
          promptEnglish: 'I am very good.',
          parts: [
            { hanzi: '我', pinyin: 'wǒ' },
            { hanzi: '很', pinyin: 'hěn' },
            { hanzi: '好', pinyin: 'hǎo' },
          ],
          punctuation: '。',
          note: '很好 (hěn hǎo) means “very good”. Use 我很好 to answer 你好吗？',
        },
        {
          promptEnglish: 'Hello!',
          parts: [
            { hanzi: '你', pinyin: 'nǐ' },
            { hanzi: '好', pinyin: 'hǎo' },
          ],
          punctuation: '！',
          note: 'Write nǐ hǎo, and say ní hǎo. The greeting works at any time of day.',
        },
      ],
      matchIndices: [0, 1, 2, 3],
      dialogue: {
        line: { hanzi: '你好吗？', pinyin: 'nǐ hǎo ma', english: 'How are you?' },
        options: [
          { hanzi: '我很好。', pinyin: 'wǒ hěn hǎo', english: 'I am very good. / I am fine.' },
          { hanzi: '你好。', pinyin: 'nǐ hǎo', english: 'Hello.' },
          { hanzi: '谢谢。', pinyin: 'xiè xie', english: 'Thank you.' },
          { hanzi: '再见。', pinyin: 'zài jiàn', english: 'Goodbye.' },
        ],
        correctIndex: 0,
        explanation: '你好吗？ asks how you are. 我很好 (wǒ hěn hǎo) answers: “I am fine.”',
      },
    }),

    defineLesson({
      id: 'module-0-lesson-3',
      moduleId: 'module-0',
      title: 'The 3rd-Tone Rule & 不 bù',
      hanziTitle: '变调',
      description: 'Learn how two 3rd tones meet, and why 不 bù changes to bú before a 4th tone.',
      vocab: [
        { hanzi: '不', pinyin: 'bù', english: 'not', example: { hanzi: '不喝', pinyin: 'bù hē', english: 'do not drink' }, note: '不 bù stays 4th tone before 1st, 2nd, and 3rd tones: bù hē, bù lái, bù hǎo.' },
        { hanzi: '不是', pinyin: 'bú shì', english: 'is not; no', literal: 'not · is', note: 'Written bù shì. 不 becomes bú (2nd tone) before the 4th tone shì.', example: { hanzi: '他不是老师。', pinyin: 'tā bú shì lǎo shī', english: 'He is not a teacher.' } },
        { hanzi: '不错', pinyin: 'bú cuò', english: 'not bad; pretty good', literal: 'not · wrong', note: 'Written bù cuò. 不 becomes bú (2nd tone) before the 4th tone cuò.', example: { hanzi: '很不错。', pinyin: 'hěn bú cuò', english: 'Very good. / Pretty good.' } },
        { hanzi: '可以', pinyin: 'kě yǐ', english: 'can; may', note: 'Written kě yǐ. In speech the first 3rd tone becomes 2nd: ké yǐ.', example: { hanzi: '可以吗？', pinyin: 'kě yǐ ma', english: 'Is that okay? / May I?' } },
        { hanzi: '忙', pinyin: 'máng', english: 'busy', example: { hanzi: '很忙', pinyin: 'hěn máng', english: 'very busy' } },
      ],
      concepts: [
        {
          hanzi: '你好 · 可以',
          pinyin: 'nǐ hǎo · kě yǐ',
          literal: 'you good · can may',
          english: 'When two 3rd tones meet, the first one becomes 2nd in speech.',
          note: 'Write the original tones (nǐ hǎo, kě yǐ), but say ní hǎo, ké yǐ. This is tone sandhi: a sound change that happens in connected speech. A lone 3rd tone keeps its dipping shape.',
          example: { hanzi: '可以吗？', pinyin: 'kě yǐ ma', english: 'Is that okay? / May I?' },
        },
        {
          hanzi: '不是 · 不错',
          pinyin: 'bú shì · bú cuò',
          literal: 'not is · not wrong',
          english: 'Before a 4th tone, 不 bù changes to bú (2nd tone).',
          note: '不 bù is 4th tone, but before another 4th tone it is pronounced bú: bú shì, bú cuò, bú qù. Before tones 1, 2, and 3 it stays bù: bù hē, bù lái, bù hǎo.',
          example: { hanzi: '不是，谢谢。', pinyin: 'bú shì, xiè xie', english: 'No, thank you.' },
        },
      ],
      listening: [
        { kind: 'meaning', vocabIndex: 1 },
        {
          kind: 'custom',
          audio: { hanzi: '不是', pinyin: 'bú shì', english: 'is not; no' },
          options: [{ pinyin: 'bú shì' }, { pinyin: 'bù shì' }, { pinyin: 'bú shí' }, { pinyin: 'bù shí' }],
          correctIndex: 0,
          prompt: 'Listen. Which Pinyin matches what you hear?',
          explanation: '不是 is written bù shì, but 不 changes to bú before the 4th tone shì, so it sounds bú shì.',
        },
      ],
      builders: [
        {
          promptEnglish: 'I am not busy.',
          parts: [
            { hanzi: '我', pinyin: 'wǒ' },
            { hanzi: '不', pinyin: 'bù' },
            { hanzi: '忙', pinyin: 'máng' },
          ],
          punctuation: '。',
          note: '不 bù stays 4th tone before 忙 máng (2nd tone): wǒ bù máng.',
        },
      ],
      matchIndices: [0, 1, 2, 3],
      dialogue: {
        line: { hanzi: '你好吗？', pinyin: 'nǐ hǎo ma', english: 'How are you?' },
        options: [
          { hanzi: '不错，谢谢。', pinyin: 'bú cuò, xiè xie', english: 'Not bad, thank you.' },
          { hanzi: '不是。', pinyin: 'bú shì', english: 'No. / It is not.' },
          { hanzi: '可以。', pinyin: 'kě yǐ', english: 'Can. / May.' },
          { hanzi: '不忙。', pinyin: 'bù máng', english: 'Not busy.' },
        ],
        correctIndex: 0,
        explanation: '不错，谢谢 (bú cuò, xiè xie) answers “How are you?” naturally: “Not bad, thanks.”',
      },
    }),

    defineLesson({
      id: 'module-0-lesson-4',
      moduleId: 'module-0',
      title: '一 yī, Thanks & Goodbye',
      hanziTitle: '一的变化',
      description: 'Use 一 yī and its tone changes, count one thing with 个 gè, and say thanks and goodbye.',
      vocab: [
        { hanzi: '一', pinyin: 'yī', english: 'one', note: '一 is 1st tone when counting or at the end (yī, èr, sān; shí yī). Before a 4th tone it becomes yí (2nd): yí gè. Before tones 1–3 it becomes yì (4th): yì tiān, yì nián, yì qǐ.', example: { hanzi: '一个', pinyin: 'yí gè', english: 'one (thing)' } },
        { hanzi: '个', pinyin: 'gè', english: 'general measure word', note: '个 sits between a number and a noun: 一个人 (yí gè rén, one person). It is also usually neutral in 这个 (zhè ge, this) and 那个 (nà ge, that).', example: { hanzi: '一个', pinyin: 'yí gè', english: 'one (thing)' } },
        { hanzi: '谢谢', pinyin: 'xiè xie', english: 'thank you', example: { hanzi: '谢谢你。', pinyin: 'xiè xie nǐ', english: 'Thank you (to you).' } },
        { hanzi: '再见', pinyin: 'zài jiàn', english: 'goodbye', literal: 'again · see', example: { hanzi: '明天再见。', pinyin: 'míng tiān zài jiàn', english: 'See you tomorrow.' } },
        { hanzi: '对不起', pinyin: 'duì bu qǐ', english: 'sorry' },
      ],
      concepts: [
        {
          hanzi: '一',
          pinyin: 'yī · yí · yì',
          literal: 'one',
          english: 'One word, three spoken tones.',
          note: '一 yī is 1st tone when counting or at the end of a number (yī, èr, sān; shí yī). Before a 4th tone it becomes yí (2nd): yí gè, yí yàng. Before tones 1, 2, or 3 it becomes yì (4th): yì tiān, yì nián, yì qǐ.',
          example: { hanzi: '一个', pinyin: 'yí gè', english: 'one (thing)' },
        },
        {
          hanzi: '谢谢 · 再见',
          pinyin: 'xiè xie · zài jiàn',
          literal: 'thank thank · again see',
          english: 'Thank you. · Goodbye. (literally “see you again”)',
          note: '谢谢 is often said twice in a row: xiè xie. Add 你 to point it at someone: 谢谢你 (xiè xie nǐ). 再见 literally means “again see”: see you again. 明天再见 (míng tiān zài jiàn) = “See you tomorrow.”',
          example: { hanzi: '谢谢你！', pinyin: 'xiè xie nǐ', english: 'Thank you!' },
        },
      ],
      listening: [
        { kind: 'tone', vocabIndex: 0 },
        { kind: 'meaning', vocabIndex: 3 },
      ],
      builders: [
        {
          promptEnglish: 'Thank you!',
          parts: [
            { hanzi: '谢谢', pinyin: 'xiè xie' },
            { hanzi: '你', pinyin: 'nǐ' },
          ],
          punctuation: '！',
          note: '谢谢 is often doubled. Add 你 to say “thank you” to a specific person.',
        },
      ],
      matchIndices: [0, 1, 2, 3],
      dialogue: {
        line: { hanzi: '谢谢你！', pinyin: 'xiè xie nǐ', english: 'Thank you!' },
        options: [
          { hanzi: '不客气。', pinyin: 'bú kè qi', english: 'You are welcome.' },
          { hanzi: '你好。', pinyin: 'nǐ hǎo', english: 'Hello.' },
          { hanzi: '对不起。', pinyin: 'duì bu qǐ', english: 'Sorry.' },
          { hanzi: '再见。', pinyin: 'zài jiàn', english: 'Goodbye.' },
        ],
        correctIndex: 0,
        explanation: '不客气 (bú kè qi) means “you are welcome”. 不 is pronounced bú here because 客 kè is a 4th tone.',
      },
    }),
  ],
};

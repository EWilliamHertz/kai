import { getToneSequence, type ToneNumber } from '@/lib/tones';

export interface PinyinExample {
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface PinyinChartEntry {
  id: string;
  symbol: string;
  pronunciation: string;
  note?: string;
  example: PinyinExample;
}

export const PINYIN_INITIALS: PinyinChartEntry[] = [
  { id: 'init-b', symbol: 'b', pronunciation: 'like “b” in shop — no puff of air', note: 'Unaspirated. Hold a piece of paper in front of your mouth; it should not move.', example: { hanzi: '爸', pinyin: 'bà', english: 'dad' } },
  { id: 'init-p', symbol: 'p', pronunciation: 'like “p” in pot — with a puff of air', example: { hanzi: '皮', pinyin: 'pí', english: 'skin' } },
  { id: 'init-m', symbol: 'm', pronunciation: 'like “m” in map', example: { hanzi: '妈', pinyin: 'mā', english: 'mother' } },
  { id: 'init-f', symbol: 'f', pronunciation: 'like “f” in fan', example: { hanzi: '饭', pinyin: 'fàn', english: 'rice; meal' } },
  { id: 'init-d', symbol: 'd', pronunciation: 'like “d” in stop — no puff of air', note: 'Unaspirated, like b. The puff of air is the difference between d and t.', example: { hanzi: '大', pinyin: 'dà', english: 'big' } },
  { id: 'init-t', symbol: 't', pronunciation: 'like “t” in top — with a puff of air', example: { hanzi: '他', pinyin: 'tā', english: 'he; him' } },
  { id: 'init-n', symbol: 'n', pronunciation: 'like “n” in no', example: { hanzi: '你', pinyin: 'nǐ', english: 'you' } },
  { id: 'init-l', symbol: 'l', pronunciation: 'like “l” in low', example: { hanzi: '老', pinyin: 'lǎo', english: 'old' } },
  { id: 'init-g', symbol: 'g', pronunciation: 'like “g” in skip — no puff of air', example: { hanzi: '哥', pinyin: 'gē', english: 'older brother' } },
  { id: 'init-k', symbol: 'k', pronunciation: 'like “k” in key — with a puff of air', example: { hanzi: '看', pinyin: 'kàn', english: 'to look; to watch' } },
  { id: 'init-h', symbol: 'h', pronunciation: 'like “h” in hat, with more breath', example: { hanzi: '好', pinyin: 'hǎo', english: 'good; well' } },
  { id: 'init-j', symbol: 'j', pronunciation: 'like “j” in jeep, tongue forward', note: 'Spread your lips and push the middle of the tongue toward the hard palate. Not the English “j” made with rounded lips.', example: { hanzi: '家', pinyin: 'jiā', english: 'home; family' } },
  { id: 'init-q', symbol: 'q', pronunciation: 'like “ch” in cheat — with a puff', note: 'Same tongue position as j, but with a strong puff of air. Compare j (no puff) and q (puff).', example: { hanzi: '去', pinyin: 'qù', english: 'to go' } },
  { id: 'init-x', symbol: 'x', pronunciation: 'like “sh” in she, but softer and forward', note: 'Same tongue position as j and q, with a flow of air and spread lips. Compare x (soft “sy”) and sh (curled tongue).', example: { hanzi: '谢', pinyin: 'xiè', english: 'to thank' } },
  { id: 'init-zh', symbol: 'zh', pronunciation: 'like “j” in judge, tongue curled back', note: 'Retroflex and unaspirated. Curl the tongue tip up toward the roof of the mouth.', example: { hanzi: '中', pinyin: 'zhōng', english: 'middle; China (中)' } },
  { id: 'init-ch', symbol: 'ch', pronunciation: 'like “ch” in church, tongue curled back', note: 'Retroflex with a puff of air. Compare zh (no puff) and ch (puff).', example: { hanzi: '茶', pinyin: 'chá', english: 'tea' } },
  { id: 'init-sh', symbol: 'sh', pronunciation: 'like “sh” in shoe, tongue curled back', note: 'Retroflex. Compare x (tongue forward, lips spread) and sh (tongue curled back, lips rounded).', example: { hanzi: '是', pinyin: 'shì', english: 'to be' } },
  { id: 'init-r', symbol: 'r', pronunciation: 'like “r” in ray, with a buzzing tongue', note: 'The tongue is curled back like sh, with voice. It is not the smooth English “r”.', example: { hanzi: '人', pinyin: 'rén', english: 'person; people' } },
  { id: 'init-z', symbol: 'z', pronunciation: 'like “ds” in beds — no puff', note: 'Tongue behind the top teeth. Unaspirated; compare z (no puff) and c (puff).', example: { hanzi: '在', pinyin: 'zài', english: 'at; in; to be located' } },
  { id: 'init-c', symbol: 'c', pronunciation: 'like “ts” in cats — with a puff', example: { hanzi: '菜', pinyin: 'cài', english: 'dish; vegetable' } },
  { id: 'init-s', symbol: 's', pronunciation: 'like “s” in sun', example: { hanzi: '三', pinyin: 'sān', english: 'three' } },
  { id: 'init-y', symbol: 'y', pronunciation: 'like “y” in yes', note: 'y and w are spelling letters for syllables that begin with i, u, or ü sounds.', example: { hanzi: '一', pinyin: 'yī', english: 'one' } },
  { id: 'init-w', symbol: 'w', pronunciation: 'like “w” in we', example: { hanzi: '我', pinyin: 'wǒ', english: 'I; me' } },
];

export const PINYIN_FINALS: PinyinChartEntry[] = [
  { id: 'final-a', symbol: 'a', pronunciation: 'like “a” in father', example: { hanzi: '妈', pinyin: 'mā', english: 'mother' } },
  { id: 'final-o', symbol: 'o', pronunciation: 'like “or” without the r', example: { hanzi: '波', pinyin: 'bō', english: 'wave' } },
  { id: 'final-e', symbol: 'e', pronunciation: 'like “u” in her, without the r', example: { hanzi: '哥', pinyin: 'gē', english: 'older brother' } },
  { id: 'final-i', symbol: 'i', pronunciation: 'like “ee” in see', example: { hanzi: '米', pinyin: 'mǐ', english: 'uncooked rice' } },
  { id: 'final-u', symbol: 'u', pronunciation: 'like “oo” in food', example: { hanzi: '不', pinyin: 'bù', english: 'not' } },
  { id: 'final-v', symbol: 'ü', pronunciation: 'say “ee” with rounded lips', note: 'Keep the two dots after n and l (nǚ, lǜ). Drop them after j, q, x, and y (ju, qu, xu, yu).', example: { hanzi: '女', pinyin: 'nǚ', english: 'woman' } },
  { id: 'final-ai', symbol: 'ai', pronunciation: 'like “y” in my', example: { hanzi: '爱', pinyin: 'ài', english: 'love' } },
  { id: 'final-ei', symbol: 'ei', pronunciation: 'like “ay” in say', example: { hanzi: '北', pinyin: 'běi', english: 'north' } },
  { id: 'final-ao', symbol: 'ao', pronunciation: 'like “ow” in how', example: { hanzi: '好', pinyin: 'hǎo', english: 'good; well' } },
  { id: 'final-ou', symbol: 'ou', pronunciation: 'like “o” in go, with a glide', example: { hanzi: '都', pinyin: 'dōu', english: 'both; all' } },
  { id: 'final-an', symbol: 'an', pronunciation: 'like “on” in want, without rounding', example: { hanzi: '三', pinyin: 'sān', english: 'three' } },
  { id: 'final-en', symbol: 'en', pronunciation: 'like “un” in under', example: { hanzi: '人', pinyin: 'rén', english: 'person; people' } },
  { id: 'final-ang', symbol: 'ang', pronunciation: 'like “ahng” — nasal, no hard g', example: { hanzi: '忙', pinyin: 'máng', english: 'busy' } },
  { id: 'final-eng', symbol: 'eng', pronunciation: 'like “ung” in sung', example: { hanzi: '等', pinyin: 'děng', english: 'to wait' } },
  { id: 'final-ong', symbol: 'ong', pronunciation: 'like “ong” in song', example: { hanzi: '中', pinyin: 'zhōng', english: 'middle; China (中)' } },
  { id: 'final-er', symbol: 'er', pronunciation: 'like “ar” in art (American English)', note: 'A standalone syllable. Curl the tongue back slightly as you say it.', example: { hanzi: '二', pinyin: 'èr', english: 'two' } },
  { id: 'final-ia', symbol: 'ia', pronunciation: 'like “yah”', example: { hanzi: '家', pinyin: 'jiā', english: 'home; family' } },
  { id: 'final-ie', symbol: 'ie', pronunciation: 'like “yeh” in yet', example: { hanzi: '谢', pinyin: 'xiè', english: 'to thank' } },
  { id: 'final-iao', symbol: 'iao', pronunciation: 'like “yow” in meow', example: { hanzi: '小', pinyin: 'xiǎo', english: 'small' } },
  { id: 'final-iu', symbol: 'iu', pronunciation: 'like “yo” in yo-yo, short', note: 'A quick i + ou. The tone mark goes on the u: liù, jiǔ.', example: { hanzi: '六', pinyin: 'liù', english: 'six' } },
  { id: 'final-ian', symbol: 'ian', pronunciation: 'like “yen” in yen', example: { hanzi: '天', pinyin: 'tiān', english: 'sky; day' } },
  { id: 'final-in', symbol: 'in', pronunciation: 'like “een” in seen', example: { hanzi: '今', pinyin: 'jīn', english: 'now; today (今)' } },
  { id: 'final-iang', symbol: 'iang', pronunciation: 'like “yahng”', example: { hanzi: '想', pinyin: 'xiǎng', english: 'to want; to think' } },
  { id: 'final-ing', symbol: 'ing', pronunciation: 'like “eeng” — sing, with “ee”', example: { hanzi: '明', pinyin: 'míng', english: 'bright; tomorrow (明)' } },
  { id: 'final-iong', symbol: 'iong', pronunciation: 'like “yong”, with rounded lips', example: { hanzi: '熊', pinyin: 'xióng', english: 'bear' } },
  { id: 'final-ua', symbol: 'ua', pronunciation: 'like “wah”', example: { hanzi: '花', pinyin: 'huā', english: 'flower' } },
  { id: 'final-uo', symbol: 'uo', pronunciation: 'like “waw” — war without the r', example: { hanzi: '说', pinyin: 'shuō', english: 'to speak; to say' } },
  { id: 'final-uai', symbol: 'uai', pronunciation: 'like “why”', example: { hanzi: '快', pinyin: 'kuài', english: 'fast; quick' } },
  { id: 'final-ui', symbol: 'ui', pronunciation: 'like “way”, short', note: 'A quick u + ei. The tone mark goes on the i: shuǐ, duì.', example: { hanzi: '水', pinyin: 'shuǐ', english: 'water' } },
  { id: 'final-uan', symbol: 'uan', pronunciation: 'like “wahn”', example: { hanzi: '关', pinyin: 'guān', english: 'to close' } },
  { id: 'final-un', symbol: 'un', pronunciation: 'like “wun” in won', note: 'A quick u + en. The tone mark goes on the u: chūn, lùn.', example: { hanzi: '春', pinyin: 'chūn', english: 'spring' } },
  { id: 'final-uang', symbol: 'uang', pronunciation: 'like “wahng”', example: { hanzi: '黄', pinyin: 'huáng', english: 'yellow' } },
  { id: 'final-ueng', symbol: 'ueng', pronunciation: 'like “wung”', note: 'Almost always written weng with no initial, as in wēng (翁).', example: { hanzi: '翁', pinyin: 'wēng', english: 'elderly man' } },
  { id: 'final-ve', symbol: 'üe', pronunciation: 'like “yweh” (ü + eh)', note: 'Spelled ue after j, q, x, and y: xue, que, yue.', example: { hanzi: '学', pinyin: 'xué', english: 'to study; to learn' } },
  { id: 'final-van', symbol: 'üan', pronunciation: 'like “ywen” (ü + en)', note: 'Spelled uan after j, q, x, and y: juan, quan, yuan.', example: { hanzi: '全', pinyin: 'quán', english: 'whole; all' } },
  { id: 'final-vn', symbol: 'ün', pronunciation: 'like “ywin” (ü + n)', note: 'Spelled un after j, q, x, and y: jun, qun, yun.', example: { hanzi: '军', pinyin: 'jūn', english: 'army' } },
  { id: 'final-i-zi', symbol: '-i (zi · ci · si)', pronunciation: 'a buzzing “zz”, not “ee”', note: 'After z, c, and s, the letter i is a buzzing vowel. Say “zz” with your voice.', example: { hanzi: '字', pinyin: 'zì', english: 'character; word' } },
  { id: 'final-i-zhi', symbol: '-i (zhi · chi · shi · ri)', pronunciation: 'a buzzy “rr”, not “ee”', note: 'After zh, ch, sh, and r, the letter i is a buzzing vowel with the tongue curled back.', example: { hanzi: '吃', pinyin: 'chī', english: 'to eat' } },
];

export interface ToneDrillItem {
  id: string;
  hanzi: string;
  pinyin: string;
  english: string;
  tones: ToneNumber[];
}

function singleItem(hanzi: string, pinyin: string, english: string): ToneDrillItem {
  return { id: `single-${pinyin}`, hanzi, pinyin, english, tones: getToneSequence(pinyin) };
}

/** Real one-syllable words with clear, stable tones for the ear-training drill. */
export const TONE_DRILL_SINGLES: ToneDrillItem[] = [
  singleItem('妈', 'mā', 'mother'),
  singleItem('八', 'bā', 'eight'),
  singleItem('三', 'sān', 'three'),
  singleItem('喝', 'hē', 'to drink'),
  singleItem('麻', 'má', 'numb; hemp'),
  singleItem('十', 'shí', 'ten'),
  singleItem('茶', 'chá', 'tea'),
  singleItem('人', 'rén', 'person; people'),
  singleItem('马', 'mǎ', 'horse'),
  singleItem('好', 'hǎo', 'good; well'),
  singleItem('水', 'shuǐ', 'water'),
  singleItem('我', 'wǒ', 'I; me'),
  singleItem('骂', 'mà', 'to scold'),
  singleItem('是', 'shì', 'to be'),
  singleItem('菜', 'cài', 'dish; vegetable'),
  singleItem('大', 'dà', 'big'),
];

const PAIR_ROWS: readonly [string, string, string][] = [
  ['咖啡', 'kā fēi', 'coffee'],
  ['今天', 'jīn tiān', 'today'],
  ['中文', 'zhōng wén', 'Chinese language'],
  ['当然', 'dāng rán', 'of course'],
  ['喝水', 'hē shuǐ', 'drink water'],
  ['机场', 'jī chǎng', 'airport'],
  ['吃饭', 'chī fàn', 'eat a meal'],
  ['工作', 'gōng zuò', 'work; job'],
  ['明天', 'míng tiān', 'tomorrow'],
  ['时间', 'shí jiān', 'time'],
  ['银行', 'yín háng', 'bank'],
  ['同学', 'tóng xué', 'classmate'],
  ['牛奶', 'niú nǎi', 'milk'],
  ['苹果', 'píng guǒ', 'apple'],
  ['城市', 'chéng shì', 'city'],
  ['然后', 'rán hòu', 'then; after that'],
  ['老师', 'lǎo shī', 'teacher'],
  ['手机', 'shǒu jī', 'mobile phone'],
  ['女儿', 'nǚ ér', 'daughter'],
  ['旅行', 'lǚ xíng', 'to travel'],
  ['好看', 'hǎo kàn', 'good-looking'],
  ['可爱', 'kě ài', 'cute'],
  ['大家', 'dà jiā', 'everyone'],
  ['蛋糕', 'dàn gāo', 'cake'],
  ['地图', 'dì tú', 'map'],
  ['面条', 'miàn tiáo', 'noodles'],
  ['汉语', 'hàn yǔ', 'Chinese language'],
  ['菜单', 'cài dān', 'menu'],
  ['再见', 'zài jiàn', 'goodbye'],
  ['快乐', 'kuài lè', 'happy'],
  ['妈妈', 'mā ma', 'mother'],
  ['朋友', 'péng you', 'friend'],
  ['喜欢', 'xǐ huan', 'to like'],
  ['谢谢', 'xiè xie', 'thank you'],
  ['东西', 'dōng xi', 'thing; stuff'],
];

/** Two-syllable words covering every tone pair, including neutral-tone endings. */
export const TONE_DRILL_PAIRS: ToneDrillItem[] = PAIR_ROWS.map(([hanzi, pinyin, english], index) => ({
  id: `pair-${index + 1}`,
  hanzi,
  pinyin,
  english,
  tones: getToneSequence(pinyin),
}));

export const PINYIN_CHART_TOTAL = PINYIN_INITIALS.length + PINYIN_FINALS.length;

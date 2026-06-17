// src/data/characters.js
export const HSK1 = [
  { char: "一", pinyin: "yī", tone: 1, meaning: "one", hsk: 1 },
  { char: "二", pinyin: "èr", tone: 4, meaning: "two", hsk: 1 },
  { char: "三", pinyin: "sān", tone: 1, meaning: "three", hsk: 1 },
  { char: "四", pinyin: "sì", tone: 4, meaning: "four", hsk: 1 },
  { char: "五", pinyin: "wǔ", tone: 3, meaning: "five", hsk: 1 },
  { char: "六", pinyin: "liù", tone: 4, meaning: "six", hsk: 1 },
  { char: "七", pinyin: "qī", tone: 1, meaning: "seven", hsk: 1 },
  { char: "八", pinyin: "bā", tone: 1, meaning: "eight", hsk: 1 },
  { char: "九", pinyin: "jiǔ", tone: 3, meaning: "nine", hsk: 1 },
  { char: "十", pinyin: "shí", tone: 2, meaning: "ten", hsk: 1 },
  { char: "人", pinyin: "rén", tone: 2, meaning: "person", hsk: 1 },
  { char: "大", pinyin: "dà", tone: 4, meaning: "big", hsk: 1 },
  { char: "小", pinyin: "xiǎo", tone: 3, meaning: "small", hsk: 1 },
  { char: "中", pinyin: "zhōng", tone: 1, meaning: "middle", hsk: 1 },
  { char: "国", pinyin: "guó", tone: 2, meaning: "country", hsk: 1 },
  { char: "我", pinyin: "wǒ", tone: 3, meaning: "I, me", hsk: 1 },
  { char: "你", pinyin: "nǐ", tone: 3, meaning: "you", hsk: 1 },
  { char: "他", pinyin: "tā", tone: 1, meaning: "he, him", hsk: 1 },
  { char: "她", pinyin: "tā", tone: 1, meaning: "she, her", hsk: 1 },
  { char: "好", pinyin: "hǎo", tone: 3, meaning: "good", hsk: 1 },
  { char: "是", pinyin: "shì", tone: 4, meaning: "to be", hsk: 1 },
  { char: "不", pinyin: "bù", tone: 4, meaning: "not, no", hsk: 1 },
  { char: "的", pinyin: "de", tone: 5, meaning: "possessive particle", hsk: 1 },
  { char: "有", pinyin: "yǒu", tone: 3, meaning: "to have", hsk: 1 },
  { char: "在", pinyin: "zài", tone: 4, meaning: "at, in, on", hsk: 1 },
  { char: "月", pinyin: "yuè", tone: 4, meaning: "month, moon", hsk: 1 },
  { char: "日", pinyin: "rì", tone: 4, meaning: "sun, day", hsk: 1 },
  { char: "明", pinyin: "míng", tone: 2, meaning: "bright", hsk: 1 },
  { char: "天", pinyin: "tiān", tone: 1, meaning: "sky, day", hsk: 1 },
  { char: "水", pinyin: "shuǐ", tone: 3, meaning: "water", hsk: 1 },
  // Truncated to 30 for MVP. Can easily extend to 150 later.
];

export const ALL = [...HSK1];

export function searchChars(query) {
  const q = query.trim().toLowerCase();
  if (!q) return ALL;
  return ALL.filter(c => 
    c.char.includes(q) || 
    c.pinyin.toLowerCase().includes(q) || 
    c.meaning.toLowerCase().includes(q)
  );
}

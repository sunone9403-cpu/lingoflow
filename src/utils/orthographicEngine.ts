import type { BoxSpellCheck, LexiconEntry, SoundBox, SoundBoxKind } from '../types'
import { parseArpa, splitWordIntoSyllables } from './phonicsEngine'

// ============================================================
// Orthographic Mapping Engine (Speech-to-Print Elkonin Boxes)
// Aligns ANY English word's spelling to its exact phonemes!
// ============================================================

const ARPA_TO_IPA: Record<string, string> = {
  AA: 'ɑː', AE: 'æ', AH: 'ʌ', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ',
  EH: 'e', ER: 'ɜːr', EY: 'eɪ', IH: 'ɪ', IY: 'iː', OW: 'oʊ',
  OY: 'ɔɪ', UH: 'ʊ', UW: 'uː',
  B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h',
  JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p',
  R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w',
  Y: 'j', Z: 'z', ZH: 'ʒ',
}

// TTS-friendly phonetic carrier so iOS Safari speaks the SOUND instead of the letter name!
const ARPA_SPEAK_CUE: Record<string, string> = {
  AA: 'ah', AE: 'at', AH: 'uh', AO: 'aw', AW: 'ow', AY: 'eye',
  EH: 'eh', ER: 'er', EY: 'ay', IH: 'ih', IY: 'ee', OW: 'oh',
  OY: 'oy', UH: 'oo', UW: 'ooh',
  B: 'buh', CH: 'chuh', D: 'duh', DH: 'the', F: 'fff', G: 'guh',
  HH: 'huh', JH: 'juh', K: 'kuh', L: 'lll', M: 'mmm', N: 'nnn',
  NG: 'ng', P: 'puh', R: 'rrr', S: 'sss', SH: 'shh', T: 'tuh',
  TH: 'thh', V: 'vvv', W: 'wuh', Y: 'yuh', Z: 'zzz', ZH: 'zh',
}

interface GpcRule {
  g: string
  phones: string[] // base ARPAbet without stress digits
  kind: SoundBoxKind
  hint: string
  cost: number // lower = preferred alignment
}

// Comprehensive English Grapheme-to-Phoneme Correspondence table
const GPC_RULES: GpcRule[] = [
  // Multi-phoneme high-frequency suffix/morpheme chunks
  { g: 'tion', phones: ['SH', 'AH', 'N'], kind: 'chunk', hint: '高频词尾 -tion 固定读 /ʃən/', cost: 0.4 },
  { g: 'sion', phones: ['ZH', 'AH', 'N'], kind: 'chunk', hint: '词尾 -sion 浊读 /ʒən/', cost: 0.4 },
  { g: 'sion', phones: ['SH', 'AH', 'N'], kind: 'chunk', hint: '词尾 -sion 清读 /ʃən/', cost: 0.5 },
  { g: 'ture', phones: ['CH', 'ER'], kind: 'chunk', hint: '固定词尾 -ture 读 /tʃər/', cost: 0.4 },
  { g: 'sure', phones: ['ZH', 'ER'], kind: 'chunk', hint: '词尾 -sure 读 /ʒər/', cost: 0.5 },
  { g: 'sure', phones: ['SH', 'ER'], kind: 'chunk', hint: '词尾 -sure 读 /ʃər/', cost: 0.5 },
  { g: 'cious', phones: ['SH', 'AH', 'S'], kind: 'chunk', hint: '词尾 -cious 读 /ʃəs/', cost: 0.5 },
  { g: 'tious', phones: ['SH', 'AH', 'S'], kind: 'chunk', hint: '词尾 -tious 读 /ʃəs/', cost: 0.5 },
  { g: 'able', phones: ['AH', 'B', 'AH', 'L'], kind: 'chunk', hint: '词尾 -able 读 /əbəl/', cost: 0.6 },
  { g: 'ible', phones: ['AH', 'B', 'AH', 'L'], kind: 'chunk', hint: '词尾 -ible 读 /əbəl/', cost: 0.6 },
  { g: 'eigh', phones: ['EY'], kind: 'digraph', hint: 'eigh 合成 1 个长音 /eɪ/（gh 静音）', cost: 0.3 },
  { g: 'ough', phones: ['AO'], kind: 'digraph', hint: 'ough 整体发 /ɔː/（如 thought）', cost: 0.4 },
  { g: 'ough', phones: ['OW'], kind: 'digraph', hint: 'ough 整体发 /oʊ/（如 though）', cost: 0.4 },
  { g: 'ough', phones: ['UW'], kind: 'digraph', hint: 'ough 整体发 /uː/（如 through）', cost: 0.4 },
  { g: 'ough', phones: ['AW'], kind: 'digraph', hint: 'ough 整体发 /aʊ/（如 bough）', cost: 0.5 },
  { g: 'ough', phones: ['AH', 'F'], kind: 'digraph', hint: 'ough 发 /ʌf/（如 enough）', cost: 0.5 },
  { g: 'augh', phones: ['AO'], kind: 'digraph', hint: 'augh 整体发 /ɔː/（如 caught）', cost: 0.4 },
  { g: 'augh', phones: ['AE', 'F'], kind: 'digraph', hint: 'augh 发 /æf/（如 laugh）', cost: 0.5 },
  { g: 'igh', phones: ['AY'], kind: 'digraph', hint: 'gh 静音，igh 合成 1 个长音 /aɪ/', cost: 0.2 },
  { g: 'tch', phones: ['CH'], kind: 'digraph', hint: '短元音后的 /tʃ/ 常写作 tch', cost: 0.3 },
  { g: 'dge', phones: ['JH'], kind: 'digraph', hint: '短元音后的 /dʒ/ 常写作 dge', cost: 0.3 },
  { g: 'eau', phones: ['Y', 'UW'], kind: 'vowel', hint: '法语源 eau 发 /juː/（如 beauty）', cost: 0.5 },
  { g: 'eau', phones: ['OW'], kind: 'vowel', hint: 'eau 发 /oʊ/', cost: 0.6 },
  { g: 'air', phones: ['EH', 'R'], kind: 'r-vowel', hint: 'R 控组合 air 读 /er/', cost: 0.4 },
  { g: 'ear', phones: ['IY', 'R'], kind: 'r-vowel', hint: 'R 控组合 ear 读 /ɪr/', cost: 0.4 },
  { g: 'ear', phones: ['IH', 'R'], kind: 'r-vowel', hint: 'R 控组合 ear 读 /ɪr/', cost: 0.4 },
  { g: 'ear', phones: ['ER'], kind: 'r-vowel', hint: 'R 控组合 ear 读 /ɜːr/（如 earth/learn）', cost: 0.5 },
  { g: 'eer', phones: ['IH', 'R'], kind: 'r-vowel', hint: 'R 控组合 eer 读 /ɪr/', cost: 0.4 },
  { g: 'oar', phones: ['AO', 'R'], kind: 'r-vowel', hint: 'R 控组合 oar 读 /ɔːr/', cost: 0.4 },
  { g: 'oor', phones: ['AO', 'R'], kind: 'r-vowel', hint: 'R 控组合 oor 读 /ɔːr/', cost: 0.4 },
  { g: 'our', phones: ['AW', 'ER'], kind: 'r-vowel', hint: 'our 读 /aʊər/', cost: 0.5 },
  { g: 'our', phones: ['AO', 'R'], kind: 'r-vowel', hint: 'our 读 /ɔːr/', cost: 0.5 },
  { g: 'our', phones: ['ER'], kind: 'r-vowel', hint: 'our 读 /ɜːr/（如 journey）', cost: 0.5 },
  { g: 'are', phones: ['EH', 'R'], kind: 'r-vowel', hint: 'are 读 /er/（如 care/share）', cost: 0.5 },
  { g: 'ore', phones: ['AO', 'R'], kind: 'r-vowel', hint: 'ore 读 /ɔːr/（如 more/before）', cost: 0.5 },
  { g: 'ire', phones: ['AY', 'ER'], kind: 'r-vowel', hint: 'ire 读 /aɪər/（如 fire）', cost: 0.5 },

  // 2-letter consonant digraphs & silent pairs
  { g: 'sh', phones: ['SH'], kind: 'digraph', hint: '双字母搭档 sh 占 1 个音盒 /ʃ/', cost: 0.3 },
  { g: 'ch', phones: ['CH'], kind: 'digraph', hint: '双字母搭档 ch 占 1 个音盒 /tʃ/', cost: 0.3 },
  { g: 'ch', phones: ['K'], kind: 'digraph', hint: '希腊词源 ch 读 /k/（如 school）', cost: 0.5 },
  { g: 'ch', phones: ['SH'], kind: 'digraph', hint: '法语词源 ch 读 /ʃ/（如 machine）', cost: 0.6 },
  { g: 'th', phones: ['TH'], kind: 'digraph', hint: '清咬舌音 th（轻吹气，不震动声带）', cost: 0.3 },
  { g: 'th', phones: ['DH'], kind: 'digraph', hint: '浊咬舌音 th（舌尖轻咬，声带震动）', cost: 0.3 },
  { g: 'ph', phones: ['F'], kind: 'digraph', hint: '希腊搭档 ph 永远发 /f/', cost: 0.3 },
  { g: 'wh', phones: ['W'], kind: 'digraph', hint: 'wh 通常读 /w/（h 静音）', cost: 0.4 },
  { g: 'wh', phones: ['HH'], kind: 'digraph', hint: 'wh 遇 o 读 /h/（如 who/whole）', cost: 0.5 },
  { g: 'ng', phones: ['NG'], kind: 'digraph', hint: '后鼻音搭档 ng 合发 /ŋ/', cost: 0.3 },
  { g: 'ck', phones: ['K'], kind: 'digraph', hint: '短元音后常用 ck 共同发 1 个 /k/', cost: 0.3 },
  { g: 'qu', phones: ['K', 'W'], kind: 'digraph', hint: 'qu 连体组合固定读 /kw/', cost: 0.4 },
  { g: 'kn', phones: ['N'], kind: 'digraph', hint: '词首 kn 中的 k 静音，直接读 /n/', cost: 0.4 },
  { g: 'wr', phones: ['R'], kind: 'digraph', hint: '词首 wr 中的 w 静音，直接读 /r/', cost: 0.4 },
  { g: 'gn', phones: ['N'], kind: 'digraph', hint: 'gn 中的 g 静音，读 /n/', cost: 0.5 },
  { g: 'mb', phones: ['M'], kind: 'digraph', hint: '词尾 mb 中的 b 静音，读 /m/', cost: 0.4 },
  { g: 'gh', phones: ['F'], kind: 'digraph', hint: 'gh 在部分词尾发 /f/', cost: 0.6 },
  { g: 'gh', phones: ['G'], kind: 'digraph', hint: '词首 gh 发 /ɡ/（h 静音）', cost: 0.5 },
  { g: 'gh', phones: [], kind: 'silent', hint: '静音 gh 不发音', cost: 0.8 },
  { g: 'ps', phones: ['S'], kind: 'digraph', hint: '词首 ps 中的 p 静音，读 /s/', cost: 0.5 },
  { g: 'rh', phones: ['R'], kind: 'digraph', hint: 'rh 中的 h 静音，读 /r/', cost: 0.5 },
  { g: 'gu', phones: ['G'], kind: 'digraph', hint: 'gu 中 u 护音不读，发 /ɡ/（如 guide）', cost: 0.5 },
  { g: 'sc', phones: ['S'], kind: 'digraph', hint: 'sc 遇 e/i 合成 /s/（如 scene）', cost: 0.5 },
  { g: 'bt', phones: ['T'], kind: 'digraph', hint: 'bt 中 b 静音，读 /t/（如 doubt）', cost: 0.6 },
  { g: 'mn', phones: ['M'], kind: 'digraph', hint: '词尾 mn 中 n 静音（如 autumn）', cost: 0.6 },
  { g: 'lk', phones: ['K'], kind: 'digraph', hint: 'l 静音（如 walk/talk）', cost: 0.6 },
  { g: 'lm', phones: ['M'], kind: 'digraph', hint: 'l 静音（如 calm/palm）', cost: 0.5 },
  { g: 'st', phones: ['S'], kind: 'digraph', hint: 't 静音（如 listen/castle）', cost: 0.7 },

  // Doubled consonants (1 sound, 2 identical letters)
  { g: 'bb', phones: ['B'], kind: 'consonant', hint: '双写 bb 只发 1 个 /b/', cost: 0.45 },
  { g: 'cc', phones: ['K'], kind: 'consonant', hint: '双写 cc 发 /k/', cost: 0.5 },
  { g: 'dd', phones: ['D'], kind: 'consonant', hint: '双写 dd 只发 1 个 /d/', cost: 0.45 },
  { g: 'ff', phones: ['F'], kind: 'consonant', hint: '双写 ff 只发 1 个 /f/', cost: 0.45 },
  { g: 'gg', phones: ['G'], kind: 'consonant', hint: '双写 gg 只发 1 个 /ɡ/', cost: 0.45 },
  { g: 'll', phones: ['L'], kind: 'consonant', hint: '双写 ll 只发 1 个 /l/', cost: 0.45 },
  { g: 'mm', phones: ['M'], kind: 'consonant', hint: '双写 mm 只发 1 个 /m/', cost: 0.45 },
  { g: 'nn', phones: ['N'], kind: 'consonant', hint: '双写 nn 只发 1 个 /n/', cost: 0.45 },
  { g: 'pp', phones: ['P'], kind: 'consonant', hint: '双写 pp 只发 1 个 /p/', cost: 0.45 },
  { g: 'rr', phones: ['R'], kind: 'consonant', hint: '双写 rr 只发 1 个 /r/', cost: 0.45 },
  { g: 'ss', phones: ['S'], kind: 'consonant', hint: '双写 ss 只发 1 个 /s/', cost: 0.45 },
  { g: 'tt', phones: ['T'], kind: 'consonant', hint: '双写 tt 只发 1 个 /t/', cost: 0.45 },
  { g: 'zz', phones: ['Z'], kind: 'consonant', hint: '双写 zz 只发 1 个 /z/', cost: 0.45 },

  // 2-letter Vowel Teams
  { g: 'ee', phones: ['IY'], kind: 'vowel', hint: '双元音搭档 ee 稳读长音 /iː/', cost: 0.35 },
  { g: 'ea', phones: ['IY'], kind: 'vowel', hint: '元音搭档 ea 常读长音 /iː/', cost: 0.4 },
  { g: 'ea', phones: ['EH'], kind: 'vowel', hint: 'ea 在少数词读短音 /e/（如 breath/head）', cost: 0.45 },
  { g: 'ea', phones: ['EY'], kind: 'vowel', hint: 'ea 少数读 /eɪ/（如 break/great）', cost: 0.55 },
  { g: 'ai', phones: ['EY'], kind: 'vowel', hint: '元音搭档 ai 读长音 /eɪ/（词中常用）', cost: 0.35 },
  { g: 'ay', phones: ['EY'], kind: 'vowel', hint: '元音搭档 ay 读长音 /eɪ/（词尾常用）', cost: 0.35 },
  { g: 'oa', phones: ['OW'], kind: 'vowel', hint: '元音搭档 oa 读长音 /oʊ/', cost: 0.35 },
  { g: 'oe', phones: ['OW'], kind: 'vowel', hint: 'oe 读 /oʊ/', cost: 0.45 },
  { g: 'ow', phones: ['OW'], kind: 'vowel', hint: 'ow 读长音 /oʊ/（如 flow/glow/snow）', cost: 0.4 },
  { g: 'ow', phones: ['AW'], kind: 'vowel', hint: 'ow 读双元音 /aʊ/（如 now/down）', cost: 0.4 },
  { g: 'ou', phones: ['AW'], kind: 'vowel', hint: 'ou 读双元音 /aʊ/（如 sound/cloud）', cost: 0.4 },
  { g: 'ou', phones: ['AH'], kind: 'vowel', hint: 'ou 弱读或短读 /ʌ/（如 touch/famous）', cost: 0.5 },
  { g: 'ou', phones: ['UW'], kind: 'vowel', hint: 'ou 读 /uː/（如 you/group）', cost: 0.55 },
  { g: 'ou', phones: ['OW'], kind: 'vowel', hint: 'ou 读 /oʊ/（如 soul/shoulder）', cost: 0.55 },
  { g: 'ou', phones: ['UH'], kind: 'vowel', hint: 'ou 读短 /ʊ/（如 could/would）', cost: 0.55 },
  { g: 'oo', phones: ['UW'], kind: 'vowel', hint: '双 o 读长音 /uː/（如 moon/bloom）', cost: 0.35 },
  { g: 'oo', phones: ['UH'], kind: 'vowel', hint: '双 o 读短音 /ʊ/（如 book/look）', cost: 0.4 },
  { g: 'oo', phones: ['AH'], kind: 'vowel', hint: '双 o 少数读 /ʌ/（如 blood/flood）', cost: 0.6 },
  { g: 'oi', phones: ['OY'], kind: 'vowel', hint: '双元音 oi 读 /ɔɪ/（词中常用，如 voice）', cost: 0.35 },
  { g: 'oy', phones: ['OY'], kind: 'vowel', hint: '双元音 oy 读 /ɔɪ/（词尾常用，如 joy）', cost: 0.35 },
  { g: 'au', phones: ['AO'], kind: 'vowel', hint: 'au 读长音 /ɔː/（如 pause/autumn）', cost: 0.4 },
  { g: 'aw', phones: ['AO'], kind: 'vowel', hint: 'aw 读长音 /ɔː/（如 dawn/draw）', cost: 0.4 },
  { g: 'ie', phones: ['IY'], kind: 'vowel', hint: 'ie 读长音 /iː/（如 piece/field）', cost: 0.45 },
  { g: 'ie', phones: ['AY'], kind: 'vowel', hint: 'ie 读长音 /aɪ/（如 quiet/tie）', cost: 0.45 },
  { g: 'ei', phones: ['EY'], kind: 'vowel', hint: 'ei 读 /eɪ/（如 veil）', cost: 0.5 },
  { g: 'ei', phones: ['IY'], kind: 'vowel', hint: 'ei 读 /iː/（如 receive）', cost: 0.5 },
  { g: 'ey', phones: ['IY'], kind: 'vowel', hint: 'ey 读 /iː/（如 key/valley）', cost: 0.45 },
  { g: 'ey', phones: ['EY'], kind: 'vowel', hint: 'ey 读 /eɪ/（如 grey/they）', cost: 0.45 },
  { g: 'ew', phones: ['UW'], kind: 'vowel', hint: 'ew 读 /uː/（如 grew/new）', cost: 0.4 },
  { g: 'ew', phones: ['Y', 'UW'], kind: 'vowel', hint: 'ew 读 /juː/（如 few/view）', cost: 0.45 },
  { g: 'ue', phones: ['UW'], kind: 'vowel', hint: 'ue 读 /uː/（如 blue/true）', cost: 0.45 },
  { g: 'ue', phones: ['Y', 'UW'], kind: 'vowel', hint: 'ue 读 /juː/（如 cue/value）', cost: 0.5 },
  { g: 'ui', phones: ['UW'], kind: 'vowel', hint: 'ui 读 /uː/（如 fruit/suit）', cost: 0.5 },
  { g: 'ui', phones: ['IH'], kind: 'vowel', hint: 'ui 读 /ɪ/（如 build/guitar）', cost: 0.55 },

  // R-controlled vowels
  { g: 'ar', phones: ['AA', 'R'], kind: 'r-vowel', hint: 'R 控元音 ar 合读 /ɑːr/', cost: 0.35 },
  { g: 'ar', phones: ['ER'], kind: 'r-vowel', hint: '非重读 ar 弱化为 /ər/', cost: 0.5 },
  { g: 'ar', phones: ['AO', 'R'], kind: 'r-vowel', hint: 'w 后的 ar 读 /ɔːr/（如 warm）', cost: 0.45 },
  { g: 'or', phones: ['AO', 'R'], kind: 'r-vowel', hint: 'R 控元音 or 合读 /ɔːr/', cost: 0.35 },
  { g: 'or', phones: ['ER'], kind: 'r-vowel', hint: 'w 后或弱读 or 读 /ɜːr/（如 word/work）', cost: 0.45 },
  { g: 'er', phones: ['ER'], kind: 'r-vowel', hint: 'R 控元音 er 读 /ɜːr/ 或轻读 /ər/', cost: 0.35 },
  { g: 'ir', phones: ['ER'], kind: 'r-vowel', hint: 'R 控元音 ir 读 /ɜːr/（如 bird/first）', cost: 0.35 },
  { g: 'ur', phones: ['ER'], kind: 'r-vowel', hint: 'R 控元音 ur 读 /ɜːr/（如 turn/burn）', cost: 0.35 },

  // Consonant + le ending
  { g: 'le', phones: ['AH', 'L'], kind: 'chunk', hint: '词尾 -le 自带轻读 /əl/（如 sim-ple）', cost: 0.45 },
  { g: 'le', phones: ['L'], kind: 'consonant', hint: '词尾 -le 发 /l/（e 不发音）', cost: 0.55 },

  // Single-letter consonants
  { g: 'b', phones: ['B'], kind: 'consonant', hint: '双唇爆破 /b/', cost: 0.6 },
  { g: 'c', phones: ['K'], kind: 'consonant', hint: '硬音 c 读 /k/', cost: 0.6 },
  { g: 'c', phones: ['S'], kind: 'consonant', hint: '软音 c（遇 e/i/y）读 /s/', cost: 0.6 },
  { g: 'c', phones: ['SH'], kind: 'consonant', hint: 'c 在 -cial/-cian 中读 /ʃ/', cost: 0.7 },
  { g: 'd', phones: ['D'], kind: 'consonant', hint: '舌尖轻弹 /d/', cost: 0.6 },
  { g: 'd', phones: ['T'], kind: 'consonant', hint: '清辅音后 -ed 发 /t/', cost: 0.75 },
  { g: 'f', phones: ['F'], kind: 'consonant', hint: '上齿轻咬下唇 /f/', cost: 0.6 },
  { g: 'f', phones: ['V'], kind: 'consonant', hint: 'of 中的 f 浊读 /v/', cost: 0.8 },
  { g: 'g', phones: ['G'], kind: 'consonant', hint: '硬音 g 读 /ɡ/', cost: 0.6 },
  { g: 'g', phones: ['JH'], kind: 'consonant', hint: '软音 g（遇 e/i/y）读 /dʒ/', cost: 0.65 },
  { g: 'h', phones: ['HH'], kind: 'consonant', hint: '轻呼气 /h/', cost: 0.6 },
  { g: 'h', phones: [], kind: 'silent', hint: '静音 h（如 hour/honest/rhythm）', cost: 0.9 },
  { g: 'j', phones: ['JH'], kind: 'consonant', hint: 'j 永远读 /dʒ/', cost: 0.6 },
  { g: 'k', phones: ['K'], kind: 'consonant', hint: '清爆破 /k/', cost: 0.6 },
  { g: 'l', phones: ['L'], kind: 'consonant', hint: '舌尖顶上齿龈 /l/', cost: 0.6 },
  { g: 'm', phones: ['M'], kind: 'consonant', hint: '双唇闭紧鼻音 /m/', cost: 0.6 },
  { g: 'n', phones: ['N'], kind: 'consonant', hint: '前鼻音 /n/', cost: 0.6 },
  { g: 'n', phones: ['NG'], kind: 'consonant', hint: 'n 在 k/c 前变后鼻音 /ŋ/（如 think）', cost: 0.65 },
  { g: 'p', phones: ['P'], kind: 'consonant', hint: '双唇清爆破 /p/', cost: 0.6 },
  { g: 'q', phones: ['K'], kind: 'consonant', hint: 'q 读 /k/', cost: 0.7 },
  { g: 'r', phones: ['R'], kind: 'consonant', hint: '舌尖微卷不碰上颚 /r/', cost: 0.6 },
  { g: 's', phones: ['S'], kind: 'consonant', hint: '清擦音 /s/', cost: 0.6 },
  { g: 's', phones: ['Z'], kind: 'consonant', hint: '元音间或词尾浊读 /z/', cost: 0.65 },
  { g: 's', phones: ['SH'], kind: 'consonant', hint: 's 读 /ʃ/（如 sugar/sure）', cost: 0.75 },
  { g: 's', phones: ['ZH'], kind: 'consonant', hint: 's 读 /ʒ/（如 measure/vision）', cost: 0.75 },
  { g: 't', phones: ['T'], kind: 'consonant', hint: '舌尖清爆破 /t/', cost: 0.6 },
  { g: 't', phones: ['CH'], kind: 'consonant', hint: 't 遇 u 腭化为 /tʃ/', cost: 0.75 },
  { g: 't', phones: ['SH'], kind: 'consonant', hint: 't 在 -ti- 中读 /ʃ/', cost: 0.75 },
  { g: 'v', phones: ['V'], kind: 'consonant', hint: '上齿轻咬下唇震动声带 /v/', cost: 0.6 },
  { g: 'w', phones: ['W'], kind: 'consonant', hint: '圆唇滑音 /w/', cost: 0.6 },
  { g: 'x', phones: ['K', 'S'], kind: 'consonant', hint: 'x 合发 /ks/（如 box/next）', cost: 0.55 },
  { g: 'x', phones: ['G', 'Z'], kind: 'consonant', hint: 'x 在重读元音前浊发 /ɡz/（如 exam）', cost: 0.6 },
  { g: 'x', phones: ['Z'], kind: 'consonant', hint: '词首 x 读 /z/', cost: 0.7 },
  { g: 'y', phones: ['Y'], kind: 'consonant', hint: '词首辅音 y 读 /j/', cost: 0.6 },
  { g: 'y', phones: ['AY'], kind: 'vowel', hint: '单音节词尾 y 读长音 /aɪ/（如 sky/my）', cost: 0.6 },
  { g: 'y', phones: ['IY'], kind: 'vowel', hint: '多音节词尾 y 读 /i/（如 happy/story）', cost: 0.6 },
  { g: 'y', phones: ['IH'], kind: 'vowel', hint: '词中 y 读短音 /ɪ/（如 rhythm/system）', cost: 0.65 },
  { g: 'z', phones: ['Z'], kind: 'consonant', hint: '浊擦音 /z/', cost: 0.6 },

  // Single-letter vowels
  { g: 'a', phones: ['AE'], kind: 'vowel', hint: '短元音 a 读 /æ/（张大嘴）', cost: 0.6 },
  { g: 'a', phones: ['EY'], kind: 'vowel', hint: '长元音 a 读字母本名 /eɪ/', cost: 0.6 },
  { g: 'a', phones: ['AH'], kind: 'vowel', hint: '非重读弱化音 /ə/（轻快带过）', cost: 0.65 },
  { g: 'a', phones: ['AA'], kind: 'vowel', hint: '长音 /ɑː/（如 calm/father）', cost: 0.65 },
  { g: 'a', phones: ['AO'], kind: 'vowel', hint: 'a 在 l/w 旁读 /ɔː/（如 fall/water）', cost: 0.65 },
  { g: 'a', phones: ['EH'], kind: 'vowel', hint: 'a 读 /e/（如 many/any）', cost: 0.75 },
  { g: 'e', phones: ['EH'], kind: 'vowel', hint: '短元音 e 读 /e/', cost: 0.6 },
  { g: 'e', phones: ['IY'], kind: 'vowel', hint: '长元音 e 读字母本名 /iː/', cost: 0.6 },
  { g: 'e', phones: ['AH'], kind: 'vowel', hint: '非重读弱化音 /ə/', cost: 0.65 },
  { g: 'e', phones: ['IH'], kind: 'vowel', hint: '轻读 e 发 /ɪ/（如 English/pretty）', cost: 0.7 },
  { g: 'e', phones: [], kind: 'silent', hint: '词尾哑音 e 不发音', cost: 0.72 },
  { g: 'i', phones: ['IH'], kind: 'vowel', hint: '短元音 i 读 /ɪ/（短促收紧）', cost: 0.6 },
  { g: 'i', phones: ['AY'], kind: 'vowel', hint: '长元音 i 读字母本名 /aɪ/', cost: 0.6 },
  { g: 'i', phones: ['IY'], kind: 'vowel', hint: 'i 读 /iː/（如 machine）', cost: 0.7 },
  { g: 'i', phones: ['AH'], kind: 'vowel', hint: '非重读弱化音 /ə/', cost: 0.7 },
  { g: 'o', phones: ['AA'], kind: 'vowel', hint: '短元音 o 读 /ɑː/（美音）', cost: 0.6 },
  { g: 'o', phones: ['OW'], kind: 'vowel', hint: '长元音 o 读字母本名 /oʊ/', cost: 0.6 },
  { g: 'o', phones: ['AH'], kind: 'vowel', hint: 'o 读短 /ʌ/ 或弱化 /ə/（如 love/come）', cost: 0.65 },
  { g: 'o', phones: ['AO'], kind: 'vowel', hint: 'o 读 /ɔː/（如 soft/song）', cost: 0.65 },
  { g: 'o', phones: ['UW'], kind: 'vowel', hint: 'o 读 /uː/（如 do/move）', cost: 0.7 },
  { g: 'o', phones: ['UH'], kind: 'vowel', hint: 'o 读 /ʊ/（如 woman）', cost: 0.75 },
  { g: 'u', phones: ['AH'], kind: 'vowel', hint: '短元音 u 读 /ʌ/（如 sun/cup）', cost: 0.6 },
  { g: 'u', phones: ['UW'], kind: 'vowel', hint: '长元音 u 读 /uː/（如 rule/lucid）', cost: 0.6 },
  { g: 'u', phones: ['Y', 'UW'], kind: 'vowel', hint: '长元音 u 读字母本名 /juː/（如 music/use）', cost: 0.6 },
  { g: 'u', phones: ['UH'], kind: 'vowel', hint: 'u 读短 /ʊ/（如 put/full）', cost: 0.65 },
  { g: 'u', phones: ['IH'], kind: 'vowel', hint: 'u 少数读 /ɪ/（如 busy）', cost: 0.8 },
  { g: 'u', phones: [], kind: 'silent', hint: '护音静音 u', cost: 0.95 },
]

// Index rules by first character for ultra-fast DP lookup
const RULES_BY_FIRST = new Map<string, GpcRule[]>()
for (const r of GPC_RULES) {
  const k = r.g[0]
  const list = RULES_BY_FIRST.get(k) ?? []
  list.push(r)
  RULES_BY_FIRST.set(k, list)
}

function phonesToIpaAndCue(tokens: string[]): { ipa: string; cue: string } {
  if (tokens.length === 0) return { ipa: '静音', cue: '' }
  const ipaParts: string[] = []
  const cueParts: string[] = []
  for (const tok of tokens) {
    const m = tok.match(/^([A-Z]+)([012])?$/)
    const base = m ? m[1] : tok
    const stress = m && m[2] ? Number(m[2]) : -1
    if (base === 'AH' && stress === 0) {
      ipaParts.push('ə')
      cueParts.push('uh')
    } else if (base === 'ER' && stress === 0) {
      ipaParts.push('ər')
      cueParts.push('er')
    } else {
      ipaParts.push(ARPA_TO_IPA[base] ?? base.toLowerCase())
      cueParts.push(ARPA_SPEAK_CUE[base] ?? base.toLowerCase())
    }
  }
  return { ipa: `/${ipaParts.join('')}/`, cue: cueParts.join('') }
}

function fallbackBoxesFromSpelling(word: string): SoundBox[] {
  const chunks: { g: string; ipa: string; cue: string; kind: SoundBoxKind; hint: string }[] = []
  let i = 0
  const patterns: [RegExp, string, string, SoundBoxKind, string][] = [
    [/^tion/, '/ʃən/', 'shun', 'chunk', '高频词尾 -tion 固定读 /ʃən/'],
    [/^sion/, '/ʒən/', 'zhun', 'chunk', '词尾 -sion 读 /ʒən/'],
    [/^ture/, '/tʃər/', 'chur', 'chunk', '固定词尾 -ture 读 /tʃər/'],
    [/^igh/, '/aɪ/', 'eye', 'digraph', 'gh 静音，igh 读长音 /aɪ/'],
    [/^tch/, '/tʃ/', 'chuh', 'digraph', 'tch 合成 /tʃ/'],
    [/^dge/, '/dʒ/', 'juh', 'digraph', 'dge 合成 /dʒ/'],
    [/^sh/, '/ʃ/', 'shh', 'digraph', '双字母 sh 合发 /ʃ/'],
    [/^ch/, '/tʃ/', 'chuh', 'digraph', '双字母 ch 合发 /tʃ/'],
    [/^th/, '/θ/', 'thh', 'digraph', '咬舌音 th'],
    [/^ph/, '/f/', 'fff', 'digraph', '希腊组合 ph 发 /f/'],
    [/^ng/, '/ŋ/', 'ng', 'digraph', '后鼻音 ng'],
    [/^ck/, '/k/', 'kuh', 'digraph', 'ck 共同发 /k/'],
    [/^qu/, '/kw/', 'kwuh', 'digraph', 'qu 连体发 /kw/'],
    [/^kn/, '/n/', 'nnn', 'digraph', 'k 静音，直接读 /n/'],
    [/^wr/, '/r/', 'rrr', 'digraph', 'w 静音，直接读 /r/'],
    [/^ee|^ea/, '/iː/', 'ee', 'vowel', '元音组合常读长音 /iː/'],
    [/^ai|^ay/, '/eɪ/', 'ay', 'vowel', '元音组合常读 /eɪ/'],
    [/^oa/, '/oʊ/', 'oh', 'vowel', '元音组合 oa 读 /oʊ/'],
    [/^oo/, '/uː/', 'ooh', 'vowel', '双 o 读 /uː/ 或 /ʊ/'],
    [/^ou|^ow/, '/aʊ/', 'ow', 'vowel', '双元音 /aʊ/ 或 /oʊ/'],
    [/^oi|^oy/, '/ɔɪ/', 'oy', 'vowel', '双元音 /ɔɪ/'],
    [/^ar/, '/ɑːr/', 'ar', 'r-vowel', 'R 控元音 ar 读 /ɑːr/'],
    [/^or/, '/ɔːr/', 'or', 'r-vowel', 'R 控元音 or 读 /ɔːr/'],
    [/^er|^ir|^ur/, '/ɜːr/', 'er', 'r-vowel', 'R 控元音读 /ɜːr/'],
  ]
  while (i < word.length) {
    const rest = word.slice(i)
    let matched = false
    for (const [re, ipa, cue, kind, hint] of patterns) {
      const m = rest.match(re)
      if (m) {
        chunks.push({ g: m[0], ipa, cue, kind, hint })
        i += m[0].length
        matched = true
        break
      }
    }
    if (!matched) {
      const ch = word[i]
      const isVowel = 'aeiou'.includes(ch)
      chunks.push({
        g: ch,
        ipa: `/${ch}/`,
        cue: isVowel ? ch : `${ch}uh`,
        kind: isVowel ? 'vowel' : 'consonant',
        hint: isVowel ? `元音字母 ${ch}` : `辅音字母 ${ch}`,
      })
      i++
    }
  }
  return chunks.map((c) => ({
    grapheme: c.g,
    ipa: c.ipa,
    speakCue: c.cue,
    kind: c.kind,
    hint: c.hint,
    syllableIndex: 0,
    stressed: true,
  }))
}

function attachSyllablesAndMagicE(word: string, boxes: SoundBox[], arpa?: string): SoundBox[] {
  const parsed = arpa ? parseArpa(arpa) : null
  const syllables = splitWordIntoSyllables(word, parsed?.syllableCount)
  const primaryStressIdx = parsed ? Math.min(parsed.primaryStressIndex, Math.max(0, syllables.length - 1)) : 0

  // Map each character index in `word` to its syllable index
  const charToSyl: number[] = []
  syllables.forEach((syl, sIdx) => {
    for (let k = 0; k < syl.length; k++) charToSyl.push(sIdx)
  })

  let cursor = 0
  const enriched = boxes.map((b) => {
    const sIdx = charToSyl[cursor] ?? Math.max(0, syllables.length - 1)
    cursor += b.grapheme.length
    return {
      ...b,
      syllableIndex: sIdx,
      stressed: sIdx === primaryStressIdx,
    }
  })

  // Detect trailing Magic-E (e.g. make, time, hope, shine, phone, write)
  if (enriched.length >= 3) {
    const last = enriched[enriched.length - 1]
    const prevCons = enriched[enriched.length - 2]
    const prevVowel = enriched[enriched.length - 3]
    const isLongVowelIpa = /eɪ|iː|aɪ|oʊ|uː|juː/.test(prevVowel.ipa)
    if (
      last.grapheme === 'e' &&
      last.kind === 'silent' &&
      (prevCons.kind === 'consonant' || prevCons.kind === 'digraph') &&
      prevVowel.kind === 'vowel' &&
      prevVowel.grapheme.length === 1 &&
      isLongVowelIpa
    ) {
      last.magicLinkTo = enriched.length - 3
      last.hint = `魔法哑音 e 不发音，把前面的 ${prevVowel.grapheme} 拉长读字母本名 ${prevVowel.ipa}`
    }
  }

  return enriched
}

export function alignOrthographicBoxes(rawWord: string, arpa?: string): SoundBox[] {
  const word = rawWord.toLowerCase().replace(/[^a-z]/g, '')
  if (!word) return []
  if (!arpa) {
    return attachSyllablesAndMagicE(word, fallbackBoxesFromSpelling(word))
  }

  const rawTokens = arpa.trim().split(/\s+/).filter(Boolean)
  const baseTokens = rawTokens.map((t) => t.replace(/[012]$/, ''))
  const W = word.length
  const P = baseTokens.length

  interface State {
    cost: number
    prevW: number
    prevP: number
    box: Omit<SoundBox, 'syllableIndex' | 'stressed'> | null
  }

  const dp: (State | null)[][] = Array.from({ length: W + 1 }, () => Array(P + 1).fill(null))
  dp[0][0] = { cost: 0, prevW: -1, prevP: -1, box: null }

  const relax = (
    nw: number,
    np: number,
    cost: number,
    pw: number,
    pp: number,
    box: Omit<SoundBox, 'syllableIndex' | 'stressed'>
  ) => {
    const cur = dp[nw][np]
    if (!cur || cost < cur.cost) {
      dp[nw][np] = { cost, prevW: pw, prevP: pp, box }
    }
  }

  for (let i = 0; i < W; i++) {
    for (let j = 0; j <= P; j++) {
      const cur = dp[i][j]
      if (!cur) continue

      const candidates = RULES_BY_FIRST.get(word[i]) ?? []
      for (const rule of candidates) {
        const glen = rule.g.length
        const plen = rule.phones.length
        if (i + glen > W || j + plen > P) continue
        if (word.slice(i, i + glen) !== rule.g) continue

        let match = true
        for (let k = 0; k < plen; k++) {
          if (baseTokens[j + k] !== rule.phones[k]) {
            match = false
            break
          }
        }
        if (!match) continue

        // Prefer trailing silent e only near word end or before s/d
        let extraCost = 0
        if (rule.g === 'e' && plen === 0 && i < W - 1 && !['s', 'd', 'r', 'l', 'n'].includes(word[i + 1])) {
          extraCost += 0.6
        }

        const matchedRaw = rawTokens.slice(j, j + plen)
        const { ipa, cue } = phonesToIpaAndCue(matchedRaw)
        relax(i + glen, j + plen, cur.cost + rule.cost + extraCost, i, j, {
          grapheme: rule.g,
          ipa: plen === 0 ? '哑音' : ipa,
          speakCue: cue,
          kind: rule.kind,
          hint: rule.hint,
        })
      }

      // Safety fallback transitions so alignment NEVER fails on unusual loanwords
      // 1) Consume 1 letter as silent (high penalty)
      relax(i + 1, j, cur.cost + 2.2, i, j, {
        grapheme: word[i],
        ipa: '哑音',
        speakCue: '',
        kind: 'silent',
        hint: `字母 ${word[i]} 在此不发音`,
      })
      // 2) Consume 1 letter + 1 phoneme (fallback mismatch)
      if (j < P) {
        const { ipa, cue } = phonesToIpaAndCue([rawTokens[j]])
        const isV = 'aeiouy'.includes(word[i])
        relax(i + 1, j + 1, cur.cost + 1.9, i, j, {
          grapheme: word[i],
          ipa,
          speakCue: cue,
          kind: isV ? 'vowel' : 'consonant',
          hint: `${word[i]} 在此读 ${ipa}`,
        })
      }
    }
  }

  // Reconstruct best path; if exact (W, P) is unreachable, pick closest to P at W
  let endP = P
  if (!dp[W][P]) {
    let bestCost = Infinity
    for (let j = P; j >= 0; j--) {
      if (dp[W][j] && dp[W][j]!.cost < bestCost) {
        bestCost = dp[W][j]!.cost
        endP = j
      }
    }
  }

  if (!dp[W][endP]) {
    return attachSyllablesAndMagicE(word, fallbackBoxesFromSpelling(word), arpa)
  }

  const rawBoxes: SoundBox[] = []
  let cw = W
  let cp = endP
  while (cw > 0 || cp > 0) {
    const st = dp[cw][cp]
    if (!st || !st.box) break
    rawBoxes.push({ ...st.box, syllableIndex: 0 })
    cw = st.prevW
    cp = st.prevP
  }
  rawBoxes.reverse()

  return attachSyllablesAndMagicE(word, rawBoxes, arpa)
}

// ============================================================
// Orthographic Word-Family Finder (1 Pattern -> 6 Words!)
// ============================================================

export interface WordFamilyMatch {
  word: string
  ipa: string
  zh?: string
  sharedEnding: string
}

const COMMON_LEARNER_WORDS = new Set([
  'bright', 'flight', 'fight', 'might', 'right', 'sight', 'tight', 'night', 'light', 'slight',
  'make', 'lake', 'wake', 'take', 'cake', 'bake', 'shake', 'snake', 'brake', 'stake',
  'time', 'lime', 'dime', 'chime', 'climb', 'rhyme', 'crime', 'prime',
  'home', 'dome', 'hope', 'rope', 'slope', 'scope',
  'cat', 'hat', 'mat', 'bat', 'rat', 'sat', 'flat', 'chat', 'that',
  'map', 'tap', 'cap', 'gap', 'lap', 'nap', 'clap', 'snap', 'wrap',
  'sit', 'bit', 'fit', 'hit', 'kit', 'lit', 'pit', 'split',
  'sun', 'fun', 'run', 'bun', 'gun', 'spun',
  'flow', 'glow', 'grow', 'slow', 'snow', 'show', 'know', 'throw', 'shadow', 'window',
  'rain', 'train', 'brain', 'chain', 'plain', 'pain', 'main', 'gain', 'grain',
  'day', 'way', 'say', 'play', 'stay', 'gray', 'grey', 'may', 'pay', 'pray',
  'nature', 'future', 'picture', 'culture', 'capture', 'feature', 'creature',
  'nation', 'station', 'motion', 'emotion', 'notion', 'action', 'creation', 'relation',
  'shine', 'line', 'fine', 'mine', 'nine', 'pine', 'wine', 'spine',
  'think', 'drink', 'blink', 'pink', 'sink', 'link', 'wink',
  'catch', 'match', 'watch', 'patch', 'scratch', 'sketch',
  'bridge', 'ridge', 'fridge', 'edge', 'hedge', 'pledge', 'knowledge',
  'hold', 'cold', 'bold', 'fold', 'gold', 'old', 'sold', 'told', 'world',
  'fall', 'call', 'hall', 'tall', 'wall', 'small', 'ball', 'all',
  'calm', 'palm', 'balm', 'psalm',
  'clear', 'near', 'dear', 'fear', 'hear', 'year', 'tear', 'appear',
  'sound', 'found', 'round', 'ground', 'bound', 'cloud', 'loud', 'proud',
  'voice', 'choice', 'noise', 'joy', 'boy', 'toy', 'enjoy',
  'moon', 'soon', 'noon', 'bloom', 'room', 'gloom', 'broom',
  'pause', 'cause', 'dawn', 'drawn', 'lawn', 'warm', 'storm', 'form',
  'drift', 'shift', 'lift', 'gift', 'swift', 'craft', 'draft', 'soft',
  'steady', 'ready', 'heavy', 'breath', 'death', 'health', 'wealth',
  'respect', 'inspect', 'expect', 'prospect', 'aspect', 'reflect', 'connect',
  'transport', 'import', 'export', 'support', 'report', 'port', 'short', 'sport',
])

export function findOrthographicFamily(
  rawWord: string,
  cmuMap: Map<string, string> | null,
  coreByWord: Map<string, LexiconEntry>,
  limit = 10
): { samePattern: WordFamilyMatch[]; sameSoundContrast: WordFamilyMatch[]; endingPattern: string } {
  const word = rawWord.trim().toLowerCase().replace(/[^a-z]/g, '')
  if (!word || !cmuMap || cmuMap.size === 0) {
    return { samePattern: [], sameSoundContrast: [], endingPattern: '' }
  }
  const targetArpa = cmuMap.get(word)
  if (!targetArpa) return { samePattern: [], sameSoundContrast: [], endingPattern: '' }

  const target = parseArpa(targetArpa)
  const targetKey = target.rhymeKey

  // Compute the spelling rime (from the last vowel group onward, incl. silent e / igh)
  const rimeMatch = word.match(/[aeiouy][^aeiouy]*e?$/)
  const endingPattern = rimeMatch && rimeMatch[0].length >= 2 ? rimeMatch[0] : word.slice(-3)

  const samePatternScored: { score: number; item: WordFamilyMatch }[] = []
  const contrastScored: { score: number; item: WordFamilyMatch }[] = []

  for (const [cand, arpa] of cmuMap.entries()) {
    if (cand === word || cand.length < 2 || cand.length > 11) continue
    // Fast rhyme key check
    const toks = arpa.split(' ')
    let rStart = -1
    for (let i = toks.length - 1; i >= 0; i--) {
      if (toks[i].endsWith('1')) {
        rStart = i
        break
      }
    }
    if (rStart < 0) {
      for (let i = toks.length - 1; i >= 0; i--) {
        if (/[012]$/.test(toks[i])) {
          rStart = i
          break
        }
      }
    }
    if (rStart < 0) continue

    const key = toks.slice(rStart).map((t) => t.replace(/[012]$/, '')).join(' ')
    if (key !== targetKey) continue

    const core = coreByWord.get(cand)
    let score = core ? 120 : 0
    if (COMMON_LEARNER_WORDS.has(cand)) score += 90
    if (cand.length >= 3 && cand.length <= 8) score += 25
    if (cand === word + 's' || word === cand + 's') score -= 60

    const parsed = parseArpa(arpa)
    const isSameSpelling = endingPattern.length >= 2 && cand.endsWith(endingPattern)
    if (isSameSpelling) {
      samePatternScored.push({
        score,
        item: { word: cand, ipa: parsed.ipa, zh: core?.zh, sharedEnding: endingPattern },
      })
    } else if (core || cand.length <= 7) {
      contrastScored.push({
        score,
        item: { word: cand, ipa: parsed.ipa, zh: core?.zh, sharedEnding: '' },
      })
    }
  }

  samePatternScored.sort((a, b) => b.score - a.score || a.item.word.length - b.item.word.length)
  contrastScored.sort((a, b) => b.score - a.score || a.item.word.length - b.item.word.length)

  return {
    samePattern: samePatternScored.slice(0, limit).map((x) => x.item),
    sameSoundContrast: contrastScored.slice(0, 6).map((x) => x.item),
    endingPattern,
  }
}

// ============================================================
// Grapheme-Level Spelling Diff & Distractor Tile Generator
// ============================================================

export function evaluateBoxSpelling(attemptRaw: string, boxes: SoundBox[]): {
  allCorrect: boolean
  checks: BoxSpellCheck[]
} {
  const attempt = attemptRaw.toLowerCase().replace(/[^a-z]/g, '')
  const target = boxes.map((b) => b.grapheme).join('')
  if (attempt === target) {
    return {
      allCorrect: true,
      checks: boxes.map((b, i) => ({
        index: i,
        expected: b.grapheme,
        actual: b.grapheme,
        ok: true,
        ipa: b.ipa,
        hint: b.hint,
      })),
    }
  }

  // Greedily align user's attempt against expected sound boxes so errors pinpoint exact graphemes
  let pos = 0
  const checks: BoxSpellCheck[] = boxes.map((b, i) => {
    const exp = b.grapheme
    if (attempt.slice(pos, pos + exp.length) === exp) {
      pos += exp.length
      return { index: i, expected: exp, actual: exp, ok: true, ipa: b.ipa, hint: b.hint }
    }
    // Look ahead for next matching box to isolate what user wrote in THIS box
    const nextBox = boxes[i + 1]?.grapheme
    let actual = ''
    if (nextBox) {
      const nextIdx = attempt.indexOf(nextBox, pos)
      if (nextIdx >= pos && nextIdx - pos <= exp.length + 2) {
        actual = attempt.slice(pos, nextIdx)
        pos = nextIdx
      } else {
        actual = attempt.slice(pos, pos + exp.length)
        pos = Math.min(attempt.length, pos + exp.length)
      }
    } else {
      actual = attempt.slice(pos)
      pos = attempt.length
    }
    return {
      index: i,
      expected: exp,
      actual: actual || '（漏写）',
      ok: actual === exp,
      ipa: b.ipa,
      hint: b.hint,
    }
  })

  return {
    allCorrect: checks.every((c) => c.ok) && pos === attempt.length,
    checks,
  }
}

const CONFUSABLE_TILES: Record<string, string[]> = {
  igh: ['ie', 'ai', 'y'],
  sh: ['ch', 's', 'th'],
  ch: ['sh', 'th', 'c'],
  th: ['f', 's', 'sh'],
  ph: ['f', 'p', 'gh'],
  ng: ['n', 'nk', 'm'],
  ck: ['k', 'c', 'ch'],
  ee: ['ea', 'i', 'ie'],
  ea: ['ee', 'ai', 'e'],
  ai: ['ay', 'a', 'ei'],
  ay: ['ai', 'a', 'ey'],
  oa: ['ow', 'o', 'oo'],
  ow: ['ou', 'oa', 'o'],
  ou: ['ow', 'oo', 'u'],
  oo: ['u', 'ou', 'o'],
  ar: ['er', 'or', 'a'],
  er: ['ir', 'ur', 'ar'],
  ir: ['er', 'ur', 'i'],
  ur: ['er', 'ir', 'u'],
  or: ['ar', 'er', 'o'],
  tion: ['sion', 'ture', 'shun'],
  ture: ['tion', 'ter', 'cher'],
  a: ['e', 'u', 'i'],
  e: ['a', 'i', 'o'],
  i: ['e', 'a', 'y'],
  o: ['u', 'a', 'e'],
  u: ['o', 'a', 'i'],
  c: ['k', 's', 'g'],
  k: ['c', 'ck', 't'],
  t: ['d', 'p', 'k'],
  d: ['t', 'b', 'n'],
  m: ['n', 'w', 'b'],
  n: ['m', 'l', 'r'],
  l: ['r', 'n', 't'],
  r: ['l', 'w', 'n'],
}

export function buildSoundBoxTilePool(boxes: SoundBox[]): { id: string; text: string }[] {
  const real = boxes.map((b) => b.grapheme)
  const distractors: string[] = []
  const used = new Set(real)

  for (const b of boxes) {
    const pool = CONFUSABLE_TILES[b.grapheme] ?? ['e', 's', 't', 'r']
    for (const d of pool) {
      if (!used.has(d) && distractors.length < 3) {
        used.add(d)
        distractors.push(d)
      }
    }
  }

  // Deterministic-feeling shuffle with variety
  const combined = [...real, ...distractors].map((text, idx) => ({ id: `${idx}-${text}`, text }))
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[combined[i], combined[j]] = [combined[j], combined[i]]
  }
  return combined
}

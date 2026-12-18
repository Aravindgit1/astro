/**
 * Name ideas for each name syllable (Namakshara), keyed by the Devanagari syllable
 * of NAME_SYLLABLES_DEVA. Each entry: [Devanagari, Latin, short English meaning].
 *
 * Only common, well-established names whose first sound matches the syllable's
 * consonant and vowel (short and long vowels are treated alike, as in traditional
 * lists). Sounds that hardly begin any name (ङ, ञ, ण, ठ, ढ, थ, the retroflex ट/ड row,
 * Shravana's ख row …) have no entry: the UI then offers names from the nakshatra's
 * other syllables. Spellings avoid the nukta so Telugu and Malayalam can be derived
 * from the Devanagari by code-point offset.
 *
 * NOTE: hand-written; names and meanings should be reviewed before release.
 */
import { NAME_SYLLABLES_DEVA } from './syllables';

export type BabyName = readonly [deva: string, latin: string, meaning: string];
export interface NameIdeas {
  boy: readonly BabyName[];
  girl: readonly BabyName[];
}

export const BABY_NAMES: Readonly<Record<string, NameIdeas>> = {
  // 1 Ashwini
  'चु': { boy: [['चूडामणि', 'Chudamani', 'crest jewel']], girl: [] },
  'चे': { boy: [['चेतन', 'Chetan', 'consciousness'], ['चेतस', 'Chetas', 'mind, intelligence']], girl: [['चेतना', 'Chetana', 'awareness']] },
  'ला': {
    boy: [['लक्ष्मण', 'Lakshman', 'brother of Rama'], ['ललित', 'Lalit', 'graceful'], ['लव', 'Lav', 'son of Rama']],
    girl: [['लता', 'Lata', 'creeper'], ['ललिता', 'Lalita', 'graceful'], ['लावण्या', 'Lavanya', 'grace, beauty']],
  },
  // 2 Bharani
  'ली': { boy: [['लीलाधर', 'Leeladhar', 'Krishna']], girl: [['लीला', 'Leela', 'divine play'], ['लीना', 'Leena', 'devoted']] },
  'ले': { boy: [], girl: [['लेखा', 'Lekha', 'writing']] },
  'लो': { boy: [['लोकेश', 'Lokesh', 'lord of the world'], ['लोकनाथ', 'Loknath', 'lord of the world']], girl: [['लोचना', 'Lochana', 'eyes']] },
  // 3 Krittika
  'अ': {
    boy: [['अर्जुन', 'Arjun', 'bright, white'], ['अमित', 'Amit', 'boundless'], ['अनिल', 'Anil', 'wind'], ['आदित्य', 'Aditya', 'the Sun']],
    girl: [['अनन्या', 'Ananya', 'unique'], ['अदिति', 'Aditi', 'boundless; mother of the gods'], ['आराध्या', 'Aaradhya', 'worthy of worship']],
  },
  'ई': {
    boy: [['ईशान', 'Ishan', 'lord; the north-east'], ['ईश्वर', 'Ishwar', 'God']],
    girl: [['ईशा', 'Isha', 'goddess'], ['इला', 'Ila', 'earth'], ['इरा', 'Ira', 'earth; Saraswati']],
  },
  'उ': {
    boy: [['उदय', 'Uday', 'rise, dawn'], ['उत्कर्ष', 'Utkarsh', 'excellence'], ['उमेश', 'Umesh', 'Shiva']],
    girl: [['उमा', 'Uma', 'Parvati'], ['उर्वशी', 'Urvashi', 'a celestial dancer'], ['उषा', 'Usha', 'dawn']],
  },
  'ए': { boy: [['एकनाथ', 'Eknath', 'a saint-poet'], ['एकांश', 'Ekansh', 'whole']], girl: [['एकता', 'Ekta', 'unity']] },
  // 4 Rohini
  'ओ': { boy: [['ओम', 'Om', 'the sacred syllable'], ['ओजस', 'Ojas', 'vitality']], girl: [['ओजस्वी', 'Ojasvi', 'radiant, energetic']] },
  'वा': {
    boy: [['वासुदेव', 'Vasudev', 'Krishna'], ['वरुण', 'Varun', 'god of the waters']],
    girl: [['वाणी', 'Vani', 'speech; Saraswati'], ['वसुधा', 'Vasudha', 'earth']],
  },
  'वी': {
    boy: [['वीर', 'Veer', 'brave'], ['विक्रम', 'Vikram', 'valour'], ['विनय', 'Vinay', 'humility']],
    girl: [['विद्या', 'Vidya', 'knowledge'], ['वीणा', 'Veena', 'a stringed instrument']],
  },
  // 5 Mrigashira
  'वे': { boy: [['वेद', 'Ved', 'sacred knowledge'], ['वेदांत', 'Vedant', 'end of the Vedas'], ['वेंकटेश', 'Venkatesh', 'lord of Venkata hill']], girl: [['वेदिका', 'Vedika', 'altar']] },
  'का': {
    boy: [['कार्तिक', 'Kartik', 'son of Shiva'], ['कमल', 'Kamal', 'lotus'], ['कपिल', 'Kapil', 'a sage']],
    girl: [['काव्या', 'Kavya', 'poetry'], ['कविता', 'Kavita', 'poem'], ['कमला', 'Kamala', 'Lakshmi']],
  },
  'की': { boy: [['किशोर', 'Kishore', 'youth'], ['किरण', 'Kiran', 'ray of light']], girl: [['कीर्ति', 'Kirti', 'fame'], ['किरण', 'Kiran', 'ray of light']] },
  // 6 Ardra
  'कू': { boy: [['कुणाल', 'Kunal', 'lotus'], ['कुमार', 'Kumar', 'prince']], girl: [['कुसुम', 'Kusum', 'flower'], ['कुमुद', 'Kumud', 'water lily']] },
  'घ': { boy: [['घनश्याम', 'Ghanshyam', 'Krishna, dark as a rain cloud']], girl: [] },
  'छ': { boy: [], girl: [['छाया', 'Chhaya', 'shade']] },
  // 7 Punarvasu
  'के': { boy: [['केशव', 'Keshav', 'Krishna'], ['केतन', 'Ketan', 'banner; home']], girl: [['केतकी', 'Ketaki', 'a fragrant flower']] },
  'को': { boy: [], girl: [['कोमल', 'Komal', 'tender']] },
  'हा': {
    boy: [['हर्ष', 'Harsh', 'joy'], ['हरीश', 'Harish', 'Vishnu'], ['हार्दिक', 'Hardik', 'heartfelt']],
    girl: [['हर्षिता', 'Harshita', 'joyful'], ['हंसिका', 'Hansika', 'swan']],
  },
  'ही': { boy: [['हितेश', 'Hitesh', 'lord of goodness'], ['हिमांशु', 'Himanshu', 'the Moon']], girl: [['हिमानी', 'Himani', 'snow; Parvati'], ['हिना', 'Hina', 'henna']] },
  // 8 Pushya
  'हे': { boy: [['हेमंत', 'Hemant', 'early winter']], girl: [['हेमा', 'Hema', 'gold']] },
  // 9 Ashlesha
  'डी': { boy: [], girl: [['डिम्पल', 'Dimple', 'dimple']] },
  // 10 Magha
  'मा': {
    boy: [['माधव', 'Madhav', 'Krishna'], ['मनीष', 'Manish', 'lord of the mind']],
    girl: [['माया', 'Maya', 'illusion'], ['मानसी', 'Mansi', 'of the mind'], ['माधुरी', 'Madhuri', 'sweetness']],
  },
  'मी': { boy: [['मिहिर', 'Mihir', 'the Sun'], ['मीत', 'Meet', 'friend']], girl: [['मीरा', 'Meera', 'devotee of Krishna'], ['मीनाक्षी', 'Meenakshi', 'fish-eyed; Parvati']] },
  'मू': {
    boy: [['मुरली', 'Murali', 'flute; Krishna'], ['मुकुंद', 'Mukund', 'Vishnu']],
    girl: [['मुक्ता', 'Mukta', 'pearl; free'], ['मुदिता', 'Mudita', 'joy']],
  },
  'मे': { boy: [['मेघ', 'Megh', 'cloud'], ['मेहुल', 'Mehul', 'rain']], girl: [['मेघा', 'Megha', 'cloud'], ['मेनका', 'Menaka', 'a celestial dancer']] },
  // 11 Purva Phalguni
  'मो': { boy: [['मोहन', 'Mohan', 'charming; Krishna'], ['मोहित', 'Mohit', 'enchanted']], girl: [['मोहिनी', 'Mohini', 'enchanting']] },
  // 12 Uttara Phalguni
  'पा': {
    boy: [['पार्थ', 'Parth', 'Arjuna'], ['पवन', 'Pavan', 'wind'], ['पंकज', 'Pankaj', 'lotus']],
    girl: [['पार्वती', 'Parvati', 'daughter of the mountain'], ['पल्लवी', 'Pallavi', 'new leaves']],
  },
  'पी': { boy: [['पीयूष', 'Piyush', 'nectar'], ['पीताम्बर', 'Pitambar', 'Krishna, clad in yellow']], girl: [] },
  // 13 Hasta
  'पू': {
    boy: [['पुनीत', 'Punit', 'pure'], ['पुष्कर', 'Pushkar', 'lotus; a holy lake']],
    girl: [['पूजा', 'Pooja', 'worship'], ['पूर्णिमा', 'Purnima', 'full moon'], ['पूनम', 'Poonam', 'full moon']],
  },
  'ष': { boy: [['षण्मुख', 'Shanmukh', 'Kartikeya, the six-faced']], girl: [] },
  // 14 Chitra
  'रा': {
    boy: [['राम', 'Ram', 'Rama'], ['राहुल', 'Rahul', 'son of the Buddha'], ['राजेश', 'Rajesh', 'lord of kings']],
    girl: [['राधा', 'Radha', 'beloved of Krishna'], ['रश्मि', 'Rashmi', 'ray of light']],
  },
  'री': { boy: [['रितेश', 'Ritesh', 'lord of truth'], ['रिषभ', 'Rishabh', 'excellent']], girl: [['रिद्धि', 'Riddhi', 'prosperity']] },
  // 15 Swati
  'रू': {
    boy: [['रुद्र', 'Rudra', 'Shiva'], ['रूपेश', 'Rupesh', 'lord of beauty']],
    girl: [['रूपा', 'Rupa', 'beauty'], ['रुचि', 'Ruchi', 'taste, interest'], ['रुक्मिणी', 'Rukmini', 'wife of Krishna']],
  },
  'रे': { boy: [['रेवंत', 'Revant', 'son of Surya']], girl: [['रेखा', 'Rekha', 'line'], ['रेणुका', 'Renuka', 'mother of Parashurama'], ['रेवती', 'Revati', 'a nakshatra']] },
  'रो': { boy: [['रोहन', 'Rohan', 'ascending'], ['रोहित', 'Rohit', 'red; the Sun']], girl: [['रोशनी', 'Roshni', 'light'], ['रोहिणी', 'Rohini', 'a nakshatra']] },
  'ता': { boy: [['तरुण', 'Tarun', 'young'], ['तनय', 'Tanay', 'son']], girl: [['तारा', 'Tara', 'star'], ['तनुजा', 'Tanuja', 'daughter']] },
  // 16 Vishakha
  'ती': { boy: [['तिलक', 'Tilak', 'mark on the forehead'], ['तीर्थ', 'Tirth', 'holy place']], girl: [['तितिक्षा', 'Titiksha', 'patience'], ['तिलोत्तमा', 'Tilottama', 'a celestial dancer']] },
  'तू': { boy: [['तुषार', 'Tushar', 'snow']], girl: [['तुलसी', 'Tulsi', 'holy basil']] },
  'ते': { boy: [['तेजस', 'Tejas', 'brilliance']], girl: [['तेजस्विनी', 'Tejaswini', 'radiant']] },
  // 17 Anuradha
  'ना': {
    boy: [['नारायण', 'Narayan', 'Vishnu'], ['नकुल', 'Nakul', 'one of the Pandavas'], ['नमन', 'Naman', 'salutation']],
    girl: [['नंदिनी', 'Nandini', 'daughter; a holy cow'], ['नयना', 'Nayana', 'eyes']],
  },
  'नी': {
    boy: [['नीरज', 'Neeraj', 'lotus'], ['नीलेश', 'Nilesh', 'Krishna']],
    girl: [['नीलम', 'Neelam', 'sapphire'], ['निधि', 'Nidhi', 'treasure'], ['निशा', 'Nisha', 'night']],
  },
  'नू': { boy: [], girl: [['नूपुर', 'Nupur', 'anklet'], ['नूतन', 'Nutan', 'new']] },
  'ने': { boy: [], girl: [['नेहा', 'Neha', 'love'], ['नेत्रा', 'Netra', 'eyes']] },
  // 18 Jyeshtha
  'या': { boy: [['यश', 'Yash', 'fame'], ['यतिन', 'Yatin', 'ascetic']], girl: [['यामिनी', 'Yamini', 'night'], ['यशोदा', 'Yashoda', 'mother of Krishna']] },
  'यू': { boy: [['युवराज', 'Yuvraj', 'crown prince']], girl: [['यूथिका', 'Yuthika', 'a jasmine']] },
  // 19 Mula
  'यो': { boy: [['योगेश', 'Yogesh', 'lord of yoga']], girl: [['योगिनी', 'Yogini', 'one who practises yoga']] },
  'भा': {
    boy: [['भरत', 'Bharat', 'a king; India'], ['भास्कर', 'Bhaskar', 'the Sun']],
    girl: [['भारती', 'Bharati', 'Saraswati'], ['भाग्यश्री', 'Bhagyashree', 'fortunate']],
  },
  'भी': { boy: [['भीम', 'Bhim', 'mighty'], ['भीष्म', 'Bhishma', 'of the terrible vow']], girl: [] },
  // 20 Purva Ashadha
  'भू': { boy: [['भूपेंद्र', 'Bhupendra', 'king'], ['भूषण', 'Bhushan', 'ornament']], girl: [['भूमि', 'Bhumi', 'earth']] },
  'धा': {
    boy: [['धनंजय', 'Dhananjay', 'Arjuna'], ['धर्मेंद्र', 'Dharmendra', 'lord of dharma'], ['धवल', 'Dhaval', 'white']],
    girl: [['धारा', 'Dhara', 'stream; earth'], ['धन्या', 'Dhanya', 'blessed']],
  },
  'फा': { boy: [['फाल्गुन', 'Phalgun', 'a month; Arjuna']], girl: [] },
  // 21 Uttara Ashadha
  'भो': { boy: [['भोला', 'Bhola', 'innocent; Shiva']], girl: [] },
  'जा': {
    boy: [['जय', 'Jay', 'victory'], ['जगदीश', 'Jagdish', 'lord of the world'], ['जनक', 'Janak', 'father of Sita']],
    girl: [['जानकी', 'Janaki', 'Sita'], ['जया', 'Jaya', 'victory'], ['जाह्नवी', 'Jahnavi', 'the Ganga']],
  },
  'जी': { boy: [['जितेंद्र', 'Jitendra', 'who has conquered the senses'], ['जीवन', 'Jeevan', 'life']], girl: [['जिज्ञासा', 'Jigyasa', 'curiosity']] },
  // 23 Dhanishta
  'गा': {
    boy: [['गणेश', 'Ganesh', 'lord of the ganas'], ['गगन', 'Gagan', 'sky']],
    girl: [['गायत्री', 'Gayatri', 'a sacred hymn'], ['गार्गी', 'Gargi', 'a learned sage'], ['गंगा', 'Ganga', 'the river Ganga']],
  },
  'गी': { boy: [['गिरीश', 'Girish', 'lord of the mountains; Shiva'], ['गिरिधर', 'Giridhar', 'Krishna']], girl: [['गीता', 'Geeta', 'song; the Gita'], ['गीतांजलि', 'Geetanjali', 'an offering of songs']] },
  'गू': { boy: [['गुरुदेव', 'Gurudev', 'revered teacher']], girl: [['गुंजन', 'Gunjan', 'humming of bees']] },
  // 24 Shatabhisha
  'गो': { boy: [['गोपाल', 'Gopal', 'Krishna'], ['गोविंद', 'Govind', 'Krishna']], girl: [['गोपिका', 'Gopika', 'a cowherd girl']] },
  'सा': {
    boy: [['सागर', 'Sagar', 'ocean'], ['समीर', 'Sameer', 'breeze'], ['संजय', 'Sanjay', 'victorious']],
    girl: [['साक्षी', 'Sakshi', 'witness'], ['सरस्वती', 'Saraswati', 'goddess of learning']],
  },
  'सी': { boy: [['सिद्धार्थ', 'Siddharth', 'one who has reached the goal']], girl: [['सीता', 'Sita', 'wife of Rama'], ['सिमरन', 'Simran', 'remembrance']] },
  'सू': {
    boy: [['सूरज', 'Suraj', 'the Sun'], ['सुरेश', 'Suresh', 'lord of the gods'], ['सुनील', 'Sunil', 'dark blue']],
    girl: [['सुधा', 'Sudha', 'nectar'], ['सुमन', 'Suman', 'flower'], ['सुनीता', 'Sunita', 'well-mannered']],
  },
  // 25 Purva Bhadrapada
  'सो': { boy: [['सोमनाथ', 'Somnath', 'lord of the Moon; Shiva'], ['सोहन', 'Sohan', 'handsome']], girl: [['सोनल', 'Sonal', 'golden'], ['सोनाली', 'Sonali', 'golden']] },
  'दा': {
    boy: [['दामोदर', 'Damodar', 'Krishna'], ['दर्शन', 'Darshan', 'vision'], ['दक्ष', 'Daksh', 'able']],
    girl: [['दामिनी', 'Damini', 'lightning'], ['दया', 'Daya', 'kindness']],
  },
  'दी': {
    boy: [['दीपक', 'Deepak', 'lamp'], ['दिनेश', 'Dinesh', 'the Sun'], ['दिलीप', 'Dilip', 'a king']],
    girl: [['दीपिका', 'Deepika', 'little lamp'], ['दीप्ति', 'Deepti', 'brightness'], ['दिव्या', 'Divya', 'divine']],
  },
  // 26 Uttara Bhadrapada
  'दू': { boy: [['दुष्यंत', 'Dushyant', 'a king']], girl: [['दुर्गा', 'Durga', 'the goddess Durga']] },
  'झ': { boy: [], girl: [['झलक', 'Jhalak', 'glimpse']] },
  // 27 Revati
  'दे': {
    boy: [['देव', 'Dev', 'god'], ['देवेंद्र', 'Devendra', 'Indra'], ['देवांश', 'Devansh', 'part of the divine']],
    girl: [['देवकी', 'Devaki', 'mother of Krishna'], ['देविका', 'Devika', 'little goddess']],
  },
  'चा': {
    boy: [['चंद्र', 'Chandra', 'the Moon'], ['चाणक्य', 'Chanakya', 'a sage and statesman']],
    girl: [['चारु', 'Charu', 'beautiful'], ['चांदनी', 'Chandni', 'moonlight']],
  },
  'ची': { boy: [['चिराग', 'Chirag', 'lamp'], ['चिन्मय', 'Chinmay', 'full of knowledge']], girl: [['चित्रा', 'Chitra', 'picture']] },
};

const NONE: NameIdeas = { boy: [], girl: [] };
/** Name ideas for a Devanagari syllable; empty lists when no common name starts with it. */
export const nameIdeas = (syllable: string): NameIdeas => BABY_NAMES[syllable] ?? NONE;

export interface NameSuggestions extends NameIdeas {
  /** True when the pada's own syllable has no names and these come from the nakshatra's other syllables. */
  fromOtherSounds: boolean;
}

/** Names for the Moon's nakshatra (1–27) and pada (1–4), falling back to the nakshatra's other syllables. */
export function suggestNames(nakshatra: number, pada: number): NameSuggestions {
  const row = NAME_SYLLABLES_DEVA[nakshatra - 1]!;
  const own = nameIdeas(row[pada - 1]!);
  if (own.boy.length + own.girl.length > 0) return { ...own, fromOtherSounds: false };
  const others = row.filter((_, i) => i !== pada - 1).map(nameIdeas);
  const unique = (l: readonly BabyName[]) => l.filter((n, i) => l.findIndex((m) => m[0] === n[0]) === i);
  return {
    boy: unique(others.flatMap((o) => o.boy)),
    girl: unique(others.flatMap((o) => o.girl)),
    fromOtherSounds: true,
  };
}

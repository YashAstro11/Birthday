import { GiftItem, MemoryItem } from '@/types/game';

/**
 * Editable placeholder memories for Area 2 (Memory Garden).
 * Replace the titles, dates, and messages with your real personal memories!
 */
export const MEMORY_STONES: MemoryItem[] = [
  {
    id: 'memory-1',
    title: 'Memory I — First Message',
    dateLabel: 'The Beginning',
    message:
      'Mukku, mujhe aaj bhi woh din yaad hai jab tumhara pehla message aaya tha, aur maine pehle se "Go for it" likha hua tha — aur tumhe laga tha main koi jaadu kar raha hoon.\n\nKaun jaanta tha woh ek din humari life me itna pyaara aur unexpected jaadu leke aayega. Kab tum meri life ban jaogi, kab hum dono ek doosre se itna pyaar karne lagenge — kuch bhi pata nahi tha.\n\nYeh kudrat ka karishma tha ya koi unknown power, mujhe nahi pata; par jisne bhi hum dono ko milaya, I\'m truly grateful for that power, and I\'m forever grateful that you are in my life.\n\nI love you.\nYours truly,\n\'funkythasauras\' / pati / baccha',
    position: { x: -7.5, y: 0, z: -30 },
    accentColor: '#ffb8d9',
  },
  {
    id: 'memory-2',
    title: 'Memory II — Late Night Talks',
    dateLabel: 'Endless Calls',
    message:
      'Mukku, yaad hai jab hum dono ki pehli call hui thi? Main boondi lene ja raha tha aur tum bata rahi thi ki tumhare yahan kaunsa raita banta hai — kitne pagal the hum dono, aur kitne zyada nervous bhi! Maine aaj tak kisi se itni baat nahi ki thi jitni tumse ki.\n\nShuru me hum bilkul best friends ki tarah baatein karte the — baatein karte-karte kab raat hoti aur kab subah ho jaati, pata hi nahi chalta tha (aur sach kahun toh woh toh abhi bhi pata nahi chalta!).\n\nAur apni pehli video call yaad hai? Tum ekdam chhupi ja rahi thi, sirf aadha chehra dikha rahi thi, sharma rahi thi hehehe... par jo bhi tha, bahut pyaari lag rahi thi.\n\nHumne raat-raat bhar baatein ki hain, aur khushi me, dukh me, excitement me, failure me — har cheez me ek doosre ka haath thaama hai. Kitni bhi badi mushkil aayi, humne saath rehkar handle ki hai, hamesha karenge, aur ek din saath me successful bhi honge.',
    position: { x: 7.5, y: 0, z: -30 },
    accentColor: '#a9dcff',
  },
  {
    id: 'memory-3',
    title: 'Memory III — First Meet',
    dateLabel: 'Our Special Day',
    message:
      'Kaun jaanta tha ki hum dono itni jaldi mil jayenge — humari zindagi ka sabse khaas din, jis din maine jaana ki koi hai is duniya me jo mujhe mere jaisa pyaar de sakta hai, aur jisse main apna saara pyaar de sakta hoon.\n\nJab main tumse milne aa raha tha, mujhe bahut zyada excitement aur thoda dar dono tha kyunki main apni poori life me kabhi akele kahin nahi gaya tha. Par dil me ek sukoon tha ki aaj main tumse milunga, aur dekhunga ki meri bhagwan kaisi dikhti hai.\n\nPata nahi woh din kaise nikla, par humne us ek din me hazaaron memories bana li. Mujhe us din jaisa sukoon apni poori life me kabhi mehsoos nahi hua — humari woh mandir ki chhatt wali kiss, tumhara mera haath pakad kar chalna, tumhare baalon ki khushbu, tumhara paseena... sab kuch mujhe ekdam jaadui lag raha tha.\n\nHum log stairs par bhi bahut der baithe, aur jab main tumse milne ke baad ghar laut raha tha, meri aankhon me sirf aansu the — bas yehi soch raha tha ki yeh din khatam kyon ho gaya. Tumhara woh chehra main kabhi nahi bhool sakta, babu, jab tum mere saamne royi thi aur main tumhe pyaar kar raha tha — utna maasoom, utna cute, utna sundar chehra maine apni life me aaj tak kabhi nahi dekha.\n\nI love you, meri Mukku.',
    position: { x: -8, y: 0, z: -42 },
    accentColor: '#d8c7ff',
  },
  {
    id: 'memory-4',
    title: 'Memory IV — Our Happening Future',
    dateLabel: 'Forever Ahead',
    message:
      'Mukku, hum dono ka future bahut hi zyada happening hone wala hai! Hum saath milkar duniya bhar ki nayi jagah ghumenge, har pasandida cheez maze se khayenge, aur har ek din bina kisi doori ke bahut saara pyaar karenge.\n\nHar chhoti si trip, har random late-night craving, aur har aane wala birthday ab humara hoga — bas tum, main, aur humari endless memories.',
    position: { x: 8, y: 0, z: -42 },
    accentColor: '#ffd86b',
  },
];

/**
 * Editable gift box message for Area 4 (Love Funfair).
 */
export const FUNFAIR_GIFT: GiftItem = {
  title: 'A Little Birthday Surprise',
  subtitle: 'Wrapped in stardust & warm wishes',
  message:
    'Even when miles sit between our screens, you are always my favorite place to be. Keep collecting the final hearts and meet me at the Birthday Kingdom!',
};

/**
 * Editable photo spot caption for Area 4 (Love Funfair).
 */
export const PHOTO_SPOT_CONTENT = {
  title: 'The Mukku World Snapshot',
  caption:
    'Right here, in our little pastel universe, we stood side by side under the funfair lights.',
};

export interface PhotoAlbumFrame {
  id: string;
  title: string;
  dateLabel: string;
  caption: string;
  accentColor: string;
  /** Optional: drop photos in public/photos/ and set e.g. '/photos/1.jpg' */
  imageUrl?: string;
}

export const PHOTO_ALBUM_FRAMES: PhotoAlbumFrame[] = [
  {
    id: 'frame-1',
    title: 'First "Go for it" Magic',
    dateLabel: 'Chapter 1',
    caption: 'The message that started our whole universe together.',
    accentColor: '#ffb8d9',
  },
  {
    id: 'frame-2',
    title: 'Late Night Raita & Video Calls',
    dateLabel: 'Chapter 2',
    caption: 'Half-hidden shy smiles & talking till the sun came up.',
    accentColor: '#a9dcff',
  },
  {
    id: 'frame-3',
    title: 'Our First Meet & Temple Roof',
    dateLabel: 'Chapter 3',
    caption: 'Holding hands, stairs talks, and the purest sukoon in the world.',
    accentColor: '#d8c7ff',
  },
  {
    id: 'frame-4',
    title: 'Birthday Special & Forever Ahead',
    dateLabel: 'Happy Birthday Mukku ♥',
    caption: 'Distance is temporary — next year right beside each other!',
    accentColor: '#ffd86b',
  },
];

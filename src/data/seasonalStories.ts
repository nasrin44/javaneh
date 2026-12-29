import type { SeasonId } from '../types';

export type WeatherKind =
  | 'calm'
  | 'light'
  | 'heavy'
  | 'blizzard'
  | 'rain'
  | 'drizzle'
  | 'rainbow'
  | 'windy'
  | 'sunset'
  | 'night'
  | 'aurora'
  | 'fog';

export type LakeState = 'none' | 'forming' | 'water' | 'frozen' | 'icehole';

export type ActorKind =
  | 'person'
  | 'penguin'
  | 'husky'
  | 'cat'
  | 'bird'
  | 'duck'
  | 'fox'
  | 'deer'
  | 'owl'
  | 'bear'
  | 'squirrel'
  | 'crab'
  | 'frog'
  | 'butterfly';

export type ActorAction =
  | 'ball'
  | 'snowball'
  | 'build'
  | 'run'
  | 'waddle'
  | 'fish'
  | 'skate'
  | 'sled'
  | 'drink'
  | 'read'
  | 'wave'
  | 'paint'
  | 'music'
  | 'stretch'
  | 'sleep'
  | 'walk'
  | 'rake'
  | 'jump'
  | 'umbrella'
  | 'kite'
  | 'plant'
  | 'picnic'
  | 'camp'
  | 'pick'
  | 'look'
  | 'knit'
  | 'carry';

export type ScenePropKind =
  | 'ball'
  | 'snowballs'
  | 'snowman'
  | 'fishingHole'
  | 'campfire'
  | 'tent'
  | 'sled'
  | 'bench'
  | 'lantern'
  | 'igloo'
  | 'pineDecor'
  | 'basket'
  | 'ladder'
  | 'umbrella'
  | 'kite'
  | 'paperBoat'
  | 'flowerPatch'
  | 'pumpkin'
  | 'easel'
  | 'picnic'
  | 'iceCreamCart'
  | 'parasol'
  | 'sandcastle'
  | 'hammock'
  | 'telescope'
  | 'wateringCan'
  | 'soupPot'
  | 'leafPile'
  | 'sunflower'
  | 'bicycle'
  | 'swing'
  | 'woodBoat'
  | 'fountain'
  | 'chestnutPan'
  | 'acorns'
  | 'mushrooms'
  | 'cocoaMug'
  | 'rock'
  | 'bush'
  | 'fence';

export interface StoryActor {
  id: string;
  kind: ActorKind;
  x: number;
  y: number;
  enterFrom: 'left' | 'right';
  shirt?: string;
  hair?: string;
  scarf?: string;
  skin?: string;
  action: ActorAction;
  scale?: number;
  lines: string[];
}

export interface StoryProp {
  id: string;
  kind: ScenePropKind;
  x: number;
  y: number;
  lines: string[];
}

export interface HiddenGiftSpot {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  variant: 'box' | 'letter';
  hintLabel: string;
}

export interface StoryChapter {
  id: string;
  title: string;
  durationSec: number;
  weather: WeatherKind;
  lakeState: LakeState;
  actors: StoryActor[];
  props: StoryProp[];
  envLines: {
    leftTree: string[];
    rightTree: string[];
    lake: string[];
    sky: string[];
  };
  hiddenGift: HiddenGiftSpot;
}

const HIDDEN_SPOTS: Omit<HiddenGiftSpot, 'variant'>[] = [
  { x: 118, y: 274, scale: 0.72, rotation: -12, hintLabel: 'پشت تنه درخت' },
  { x: 834, y: 275, scale: 0.68, rotation: 16, hintLabel: 'لابه‌لای ریشه‌های درخت راست' },
  { x: 196, y: 286, scale: 0.66, rotation: 8, hintLabel: 'پشت بوته کوچک' },
  { x: 752, y: 288, scale: 0.64, rotation: -18, hintLabel: 'کنار سنگ خاکستری' },
  { x: 256, y: 278, scale: 0.65, rotation: -9, hintLabel: 'زیر پایه فانوس' },
  { x: 696, y: 292, scale: 0.62, rotation: 22, hintLabel: 'کنار چمن‌های لبه زمین' },
  { x: 306, y: 286, scale: 0.68, rotation: -6, hintLabel: 'پشت تپه برف یا برگ' },
  { x: 882, y: 272, scale: 0.66, rotation: -15, hintLabel: 'دورتر سمت راست' },
  { x: 78, y: 282, scale: 0.64, rotation: 14, hintLabel: 'گوشه آرام سمت چپ' },
  { x: 526, y: 296, scale: 0.6, rotation: 11, hintLabel: 'پایین تپه نزدیک' },
];

function spot(index: number, variant: 'box' | 'letter'): HiddenGiftSpot {
  const base = HIDDEN_SPOTS[index % HIDDEN_SPOTS.length];
  return { ...base, variant };
}

function p(
  id: string,
  x: number,
  shirt: string,
  action: ActorAction,
  lines: string[],
  opts?: { y?: number; enterFrom?: 'left' | 'right'; scarf?: string; hair?: string; scale?: number }
): StoryActor {
  return {
    id,
    kind: 'person',
    x,
    y: opts?.y ?? 232,
    enterFrom: opts?.enterFrom ?? (x < 480 ? 'left' : 'right'),
    shirt,
    scarf: opts?.scarf,
    hair: opts?.hair ?? '#3b2b23',
    skin: '#f6d2b6',
    action,
    scale: opts?.scale ?? 1,
    lines,
  };
}

function critter(
  id: string,
  kind: Exclude<ActorKind, 'person'>,
  x: number,
  y: number,
  action: ActorAction,
  lines: string[],
  enterFrom?: 'left' | 'right',
  scale?: number
): StoryActor {
  return {
    id,
    kind,
    x,
    y,
    enterFrom: enterFrom ?? (x < 480 ? 'left' : 'right'),
    action,
    scale: scale ?? 1,
    lines,
  };
}

function pr(id: string, kind: ScenePropKind, x: number, y: number, lines: string[]): StoryProp {
  return { id, kind, x, y, lines };
}

// ============================================================
// WINTER: 30 Continuous Sequential Chapters
// (Starts exactly as requested: ball play -> snowballs -> snowman -> blizzard -> penguins -> lake forms -> ice fishing -> +23 more!)
// ============================================================
const WINTER_CHAPTERS: StoryChapter[] = [
  {
    id: 'w01',
    title: 'توپ‌بازی دو نفر در برف',
    durationSec: 13,
    weather: 'light',
    lakeState: 'none',
    actors: [
      p('w1a', 385, '#0369a1', 'ball', ['بگیر! الان نوبت توئه!', 'توپ‌بازی تو هوای سرد خیلی می‌چسبه!'], { scarf: '#fde68a' }),
      p('w1b', 575, '#be3b57', 'ball', ['هووورا! گرفتمش!', 'مواظب باش نره سمت درخت!'], { scarf: '#e0f2fe', hair: '#231c18' }),
    ],
    props: [
      pr('w1-ball', 'ball', 480, 266, ['توپ رنگی روی برف می‌جه!', 'بپر، بپر!']),
      pr('w1-rock', 'rock', 748, 282, ['سنگ سرد شده و برف روش نشسته.']),
    ],
    envLines: {
      leftTree: ['برف‌های سبک از شاخه می‌ریزن.', 'زمستون تازه شروع شده!'],
      rightTree: ['خش‌خش باد سرد بین شاخه‌ها...'],
      lake: ['هنوز دریاچه‌ای تشکیل نشده.'],
      sky: ['دونه‌های برف آروم‌آروم می‌بارن.'],
    },
    hiddenGift: spot(0, 'box'),
  },
  {
    id: 'w02',
    title: 'جنگ گلوله‌برفی',
    durationSec: 14,
    weather: 'light',
    lakeState: 'none',
    actors: [
      p('w2a', 330, '#0f766e', 'snowball', ['بفرما، یه گلوله برفی خنک!', 'حواست باشه الان پرت می‌کنم!'], { scarf: '#fca5a5' }),
      p('w2b', 475, '#d97706', 'snowball', ['وای به سرم خورد!', 'تسلیم نمی‌شم، دوتا دیگه می‌سازم!'], { scarf: '#bae6fd', hair: '#2d1f18' }),
      p('w2c', 625, '#be3b57', 'snowball', ['پشت سرمو نگاه نکن، شلیک!', 'برف امروز چسبنده و عالیه!'], { scarf: '#fef08a' }),
    ],
    props: [
      pr('w2-sb', 'snowballs', 405, 276, ['کلی گلوله برفی آماده پرتاب!', 'یکی دیگه بسازیم؟']),
      pr('w2-sb2', 'snowballs', 560, 278, ['پشته برف‌های گرد!']),
    ],
    envLines: {
      leftTree: ['یه گلوله برفی خورد به تنه درخت!'],
      rightTree: ['پوف! برف ریخت زمین.'],
      lake: ['زمین هنوز پوشیده از برفه.'],
      sky: ['برف کم‌کم بیشتر می‌شه!'],
    },
    hiddenGift: spot(1, 'letter'),
  },
  {
    id: 'w03',
    title: 'ساختن آدم‌برفی مهربان',
    durationSec: 15,
    weather: 'light',
    lakeState: 'none',
    actors: [
      p('w3a', 392, '#0369a1', 'build', ['دماغ هویجی‌ش عالی شد!', 'شالگردن قرمز بهش می‌آد.'], { scarf: '#fde68a' }),
      p('w3b', 562, '#9a3412', 'build', ['کلاهش رو صاف بذار!', 'اسمشو چی بذاریم؟'], { scarf: '#e0f2fe', hair: '#231812' }),
    ],
    props: [
      pr('w3-sm', 'snowman', 478, 250, ['سلام! من تازه درست شدم!', 'سرده ولی دلم گرمه!']),
      pr('w3-bk', 'basket', 330, 278, ['سبد وسایل آدم‌برفی: هویج، دکمه و شال!']),
    ],
    envLines: {
      leftTree: ['درخت‌ها دارن به آدم‌برفی لبخند می‌زنن.'],
      rightTree: ['ابرهای سنگین دارن نزدیک می‌شن...'],
      lake: ['سردی هوا بیشتر شده.'],
      sky: ['انگاری قراره برف شدید بیاد!'],
    },
    hiddenGift: spot(2, 'box'),
  },
  {
    id: 'w04',
    title: 'کولاک شدید و رفتن همه',
    durationSec: 13,
    weather: 'blizzard',
    lakeState: 'none',
    actors: [
      p('w4a', 380, '#0f766e', 'run', ['وای! برف خیلی شدید شد، بدو!', 'بریم خونه تا یخ نزدیم!'], { scarf: '#be3b57' }),
      p('w4b', 520, '#0369a1', 'run', ['باد خیلی تنده، کلاهم رفت!', 'فردا دوباره برمی‌گردیم!'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w4-sm', 'snowman', 478, 252, ['من همین‌جا می‌مونم، نترسین!', 'وووی چه باد خنکی!']),
      pr('w4-lt', 'lantern', 265, 252, ['فانوس تو کولاک سوسو می‌زنه.']),
    ],
    envLines: {
      leftTree: ['شاخه‌ها زیر باد و برف خم شدن!'],
      rightTree: ['سفیدِ سفید شده همه‌جا!'],
      lake: ['این سرما الان آب‌ها رو یخ می‌زنه.'],
      sky: ['کولاک! همه‌جا پر از برف تند شده!'],
    },
    hiddenGift: spot(4, 'letter'),
  },
  {
    id: 'w05',
    title: 'ورود پنگوئن‌های بامزه',
    durationSec: 14,
    weather: 'calm',
    lakeState: 'none',
    actors: [
      critter('w5a', 'penguin', 380, 274, 'waddle', ['قورقور! بالاخره خلوت شد!', 'ببین چه آدم‌برفی قشنگی!'], 'left', 1.05),
      critter('w5b', 'penguin', 462, 278, 'waddle', ['بیا سر بخوریم رو برف!', 'من برف نرم خیلی دوست دارم!'], 'left', 0.92),
      critter('w5c', 'penguin', 555, 274, 'waddle', ['یک، دو، یک، دو، قدم‌های کوچولو!'], 'right', 1),
    ],
    props: [
      pr('w5-sm', 'snowman', 640, 252, ['به به! دوستای جدید اومدن!']),
      pr('w5-rk', 'rock', 278, 282, ['جای نشستن پنگوئن‌ها!']),
    ],
    envLines: {
      leftTree: ['هوا بعد از کولاک چقدر آروم شده!'],
      rightTree: ['رد پای کوچولوی پنگوئن‌ها روی برف...'],
      lake: ['کم‌کم آب برف‌ها جمع می‌شه.'],
      sky: ['آسمون دوباره صاف و آروم شد.'],
    },
    hiddenGift: spot(6, 'box'),
  },
  {
    id: 'w06',
    title: 'تشکیل دریاچه یخی',
    durationSec: 14,
    weather: 'calm',
    lakeState: 'forming',
    actors: [
      critter('w6a', 'penguin', 345, 276, 'waddle', ['نگاه کن! یه دریاچه داره یخ می‌زنه!', 'اینجا عالی می‌شه برای لیز خوردن!']),
      critter('w6b', 'penguin', 625, 276, 'waddle', ['چقدر شیشه‌ای و براق شده!']),
    ],
    props: [
      pr('w6-sm', 'snowman', 240, 252, ['منظره‌ی دریاچه از اینجا خیلی قشنگه!']),
      pr('w6-rk', 'rock', 735, 282, ['لب دریاچه کمی لغزنده‌ست.']),
    ],
    envLines: {
      leftTree: ['درخشش یخ روی برگ‌های سفید افتاده.'],
      rightTree: ['هوا اونقدر سرده که یخ ضخیم‌تر می‌شه!'],
      lake: ['تق‌تق! بلورهای یخ دارن بهم می‌چسبن!'],
      sky: ['آفتاب کمرنگ زمستونی می‌تابه.'],
    },
    hiddenGift: spot(3, 'letter'),
  },
  {
    id: 'w07',
    title: 'ماهی‌گیری روی یخ',
    durationSec: 15,
    weather: 'light',
    lakeState: 'icehole',
    actors: [
      p('w7a', 392, '#0f766e', 'fish', ['هیس! شناور تکون خورد!', 'یه ماهی نقره‌ای بزرگ می‌گیرم!'], { scarf: '#fde68a' }),
      p('w7b', 572, '#334155', 'fish', ['سرده ولی صبوری یاد می‌ده.', 'توی سطل دوتا ماهی داریم!'], { scarf: '#f97316', hair: '#271e19' }),
    ],
    props: [
      pr('w7-fh', 'fishingHole', 482, 278, ['آب زیر یخ تیره و پر از ماهیه!', 'پلک! یه ماهی پرید!']),
      pr('w7-bk', 'basket', 330, 278, ['سطل ماهی‌گیری پر از خنده و صبر!']),
    ],
    envLines: {
      leftTree: ['صدای آب زیر یخ شنیده می‌شه.'],
      rightTree: ['آروم باش، ماهی‌ها صدا رو می‌شنون!'],
      lake: ['دریاچه کامل یخ زده و امنه.'],
      sky: ['دونه‌های ریز برف میان رو قلاب.'],
    },
    hiddenGift: spot(5, 'box'),
  },
  {
    id: 'w08',
    title: 'هاسکی و سورتمه روی یخ',
    durationSec: 14,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      critter('w8a', 'husky', 475, 272, 'sled', ['هاپ! بریم سریع‌تر رو یخ!', 'دمم از خوشحالی تکون می‌خوره!']),
      p('w8b', 335, '#be3b57', 'wave', ['یواش‌تر هاسکی کوچولو!', 'چه سواری جذابی!'], { scarf: '#fff' }),
    ],
    props: [
      pr('w8-sl', 'sled', 610, 278, ['سورتمه چوبی آماده پرواز رو برفه!']),
    ],
    envLines: {
      leftTree: ['باد لای پشمای هاسکی می‌پیچه.'],
      rightTree: ['درخت‌ها دارن تشویق می‌کنن!'],
      lake: ['یخ شیشه‌ای زیر پنجه‌ها می‌درخشه.'],
      sky: ['آسمون آبی روشن زمستونی!'],
    },
    hiddenGift: spot(7, 'letter'),
  },
  {
    id: 'w09',
    title: 'اسکیت‌بازی روی دریاچه',
    durationSec: 14,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      p('w9a', 410, '#7c3aed', 'skate', ['ببین چطوری می‌چرخم!', 'یخ امروز مثل آینه‌ست!'], { scarf: '#fbcfe8' }),
      p('w9b', 555, '#0369a1', 'skate', ['دستمو بگیر نیفتی!', 'اووو، داشتم سر می‌خوردم!'], { scarf: '#bae6fd' }),
    ],
    props: [
      pr('w9-lt', 'lantern', 250, 250, ['نور فانوس روی یخ منعکس می‌شه.']),
    ],
    envLines: {
      leftTree: ['رد اسکیت‌ها خط‌های قشنگی کشیده.'],
      rightTree: ['هورا برای اسکیت‌بازها!'],
      lake: ['سُرررر! چه لغزش نرمی!'],
      sky: ['نسیم خنک صورت‌ها رو سرخ کرده.'],
    },
    hiddenGift: spot(8, 'box'),
  },
  {
    id: 'w10',
    title: 'شکلات داغ کنار آتش',
    durationSec: 14,
    weather: 'sunset',
    lakeState: 'frozen',
    actors: [
      p('w10a', 392, '#b45309', 'drink', ['هوم... بوی شکلات داغ و دارچین!', 'دستام بالاخره گرم شدن.'], { scarf: '#fef3c7' }),
      p('w10b', 558, '#0f766e', 'drink', ['بعد از یخ‌بازی هیچ‌چی مثل این نمی‌شه!'], { scarf: '#fecdd3' }),
    ],
    props: [
      pr('w10-cf', 'campfire', 478, 278, ['آتش گرم می‌گه: نزدیک‌تر بشین!', 'جرقه‌های ریز دارن می‌رقصن!']),
      pr('w10-mg', 'cocoaMug', 348, 276, ['لیوان بخاردار شکلات داغ!']),
    ],
    envLines: {
      leftTree: ['نور نارنجی آتش رو تنه درخت افتاده.'],
      rightTree: ['هوا داره گرگ‌ومیش می‌شه.'],
      lake: ['رنگ غروب توی یخ دریاچه افتاده.'],
      sky: ['غروب صورتی و بنفش زمستونی...'],
    },
    hiddenGift: spot(9, 'letter'),
  },
  {
    id: 'w11',
    title: 'ساختن کلبه یخی ایگلو',
    durationSec: 15,
    weather: 'light',
    lakeState: 'frozen',
    actors: [
      p('w11a', 355, '#0369a1', 'build', ['آجر برفی بعدی رو بیار!', 'تو ایگلو از بیرون خیلی گرم‌تره!'], { scarf: '#e0f2fe' }),
      p('w11b', 595, '#be3b57', 'carry', ['آوردم! این یکی خیلی محکمه!'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w11-ig', 'igloo', 478, 272, ['کلبه یخی دنج و سفید!']),
    ],
    envLines: {
      leftTree: ['یه کلبه واقعی تو حیاط!'],
      rightTree: ['برف‌ها مثل آجر روی هم نشستن.'],
      lake: ['یخ‌های دریاچه آروم استراحت می‌کنن.'],
      sky: ['دونه‌های برف آروم می‌بارن.'],
    },
    hiddenGift: spot(0, 'letter'),
  },
  {
    id: 'w12',
    title: 'چراغانی شب و شفق قطبی',
    durationSec: 15,
    weather: 'aurora',
    lakeState: 'frozen',
    actors: [
      p('w12a', 410, '#0f766e', 'look', ['آسمون رو ببین! سبز و آبی می‌رقصه!', 'این قشنگ‌ترین شب زمستونه!'], { scarf: '#a7f3d0' }),
      p('w12b', 550, '#7c3aed', 'look', ['یه آرزوی قشنگ کن...'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w12-ig', 'igloo', 300, 274, ['از تو ایگلو هم نور گرمی می‌تابه.']),
      pr('w12-lt', 'lantern', 655, 250, ['فانوس کنار شفق قطبی!']),
    ],
    envLines: {
      leftTree: ['درخت‌ها زیر نور شفق جادویی شدن.'],
      rightTree: ['سکوت شاعرانه شب...'],
      lake: ['رنگ‌های آسمون روی یخ می‌درخشن.'],
      sky: ['شفق قطبی! پرده‌ای از نور سبز و فیروزه‌ای!'],
    },
    hiddenGift: spot(1, 'box'),
  },
  {
    id: 'w13',
    title: 'فرشته برفی ساختن',
    durationSec: 13,
    weather: 'light',
    lakeState: 'frozen',
    actors: [
      p('w13a', 392, '#be3b57', 'stretch', ['بال‌هام رو تکون می‌دم تو برف!', 'ببین فرشته‌م چقدر خوشگل شد!'], { scarf: '#fff' }),
      p('w13b', 562, '#0369a1', 'jump', ['یوهوو! پریدم تو برف پفکی!'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w13-sb', 'snowballs', 480, 278, ['برف تازه و پنبه‌ای!']),
    ],
    envLines: {
      leftTree: ['همه جا شده تشک نرم برفی.'],
      rightTree: ['بخند و یه نفس عمیق بکش!'],
      lake: ['دریاچه زیر برف پنهون نشده، هنوز می‌درخشه.'],
      sky: ['برف‌های سبک و شاد!'],
    },
    hiddenGift: spot(2, 'letter'),
  },
  {
    id: 'w14',
    title: 'آواز پرنده‌های زمستونی',
    durationSec: 13,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      p('w14a', 385, '#b45309', 'wave', ['براتون دونه آوردم کوچولوها!'], { scarf: '#fef3c7' }),
      critter('w14b', 'bird', 510, 266, 'jump', ['جیک! مرسی از دونه‌ها!', 'سرما با مهربونی گرم می‌شه!']),
      critter('w14c', 'bird', 575, 262, 'jump', ['جیک‌جیک! چه غذای خوشمزه‌ای!']),
    ],
    props: [
      pr('w14-bk', 'basket', 452, 278, ['سبد پر از گندم و دونه!']),
    ],
    envLines: {
      leftTree: ['لونه پرنده‌ها تو شاخه امنه.'],
      rightTree: ['جیک‌جیک کوچولوها فضا رو پر کرده.'],
      lake: ['پرنده‌ها هم به دریاچه نگاه می‌کنن.'],
      sky: ['آفتاب کم‌جون صبح می‌تابه.'],
    },
    hiddenGift: spot(3, 'box'),
  },
  {
    id: 'w15',
    title: 'تزئین درخت کاج زمستونی',
    durationSec: 14,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      p('w15a', 402, '#0f766e', 'build', ['ستاره طلایی‌ش بره بالا!'], { scarf: '#be3b57' }),
      p('w15b', 556, '#be3b57', 'build', ['ریسه چراغ‌هاش روشن شد، چه قشنگ!'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w15-pd', 'pineDecor', 478, 250, ['درخت کاج پر از چراغ‌های رنگی و ستاره!']),
    ],
    envLines: {
      leftTree: ['درخت بغلی هم چشمش به این ستاره‌ست!'],
      rightTree: ['چراغ‌ها دارن چشمک می‌زنن.'],
      lake: ['بازتاب نورهای رنگی روی یخ...'],
      sky: ['هوا آرام و پر از شادیه.'],
    },
    hiddenGift: spot(4, 'box'),
  },
  {
    id: 'w16',
    title: 'گذر گوزن مهربان',
    durationSec: 13,
    weather: 'fog',
    lakeState: 'frozen',
    actors: [
      critter('w16a', 'deer', 465, 258, 'walk', ['آروم قدم می‌زنم تو مه صبحگاهی...'], 'left', 1.1),
      critter('w16b', 'deer', 590, 266, 'walk', ['مامان! اونجا یه جغد روی درخته!'], 'left', 0.8),
    ],
    props: [
      pr('w16-rk', 'rock', 320, 282, ['مه سرد روی سنگ نشسته.']),
    ],
    envLines: {
      leftTree: ['تو مه همه چیز رویایی دیده می‌شه.'],
      rightTree: ['یه صدای آرام از لابه‌لای شاخه‌ها میاد.'],
      lake: ['دریاچه تو مه سفید محو شده.'],
      sky: ['مه نقره‌ای و آروم صبح...'],
    },
    hiddenGift: spot(5, 'letter'),
  },
  {
    id: 'w17',
    title: 'روباه کوچولو و رد پاها',
    durationSec: 13,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      critter('w17a', 'fox', 420, 274, 'walk', ['اینجا رد پای پنگوئنه یا خرگوش؟', 'برف بوی تمیزی می‌ده!']),
      critter('w17b', 'owl', 630, 212, 'look', ['هوو هوو! من از بالا همه‌چیز رو می‌بینم!']),
    ],
    props: [
      pr('w17-bs', 'bush', 310, 276, ['پشت بوته جای قایم‌موشکه!']),
    ],
    envLines: {
      leftTree: ['دم نارنجی روباه رو برف می‌درخشه!'],
      rightTree: ['جغد دانا روی شاخه نشسته.'],
      lake: ['سکوت سفید اطراف دریاچه...'],
      sky: ['هوای تمیز و شفاف زمستون!'],
    },
    hiddenGift: spot(6, 'letter'),
  },
  {
    id: 'w18',
    title: 'بافتن شالگردن گرم',
    durationSec: 14,
    weather: 'light',
    lakeState: 'frozen',
    actors: [
      p('w18a', 415, '#9a3412', 'knit', ['دونه به دونه، یه شالگردن قرمز بلند!'], { scarf: '#fef3c7' }),
      critter('w18b', 'cat', 562, 276, 'sleep', ['خررر! کاموا چقدر نرمه!']),
    ],
    props: [
      pr('w18-bn', 'bench', 460, 272, ['نیمکت چوبی دنج و صمیمی!']),
    ],
    envLines: {
      leftTree: ['صدای میل بافتنی آروم‌آروم میاد.'],
      rightTree: ['زمستون با هنر گرم‌تر می‌شه.'],
      lake: ['گربه حتی تو سرما با آرامش می‌خوابه.'],
      sky: ['برف ریز روی شالگردن می‌شینه و آب می‌شه.'],
    },
    hiddenGift: spot(7, 'box'),
  },
  {
    id: 'w19',
    title: 'بلوط و شاه‌بلوط برشته',
    durationSec: 14,
    weather: 'sunset',
    lakeState: 'frozen',
    actors: [
      p('w19a', 392, '#7c2d12', 'drink', ['بوی شاه‌بلوط داغ همه‌جا رو برداشته!'], { scarf: '#fde68a' }),
      p('w19b', 568, '#0f766e', 'wave', ['یکی داغش رو بده من فوت کنم!'], { scarf: '#e0f2fe' }),
    ],
    props: [
      pr('w19-cp', 'chestnutPan', 480, 274, ['جیزجیز! شاه‌بلوط‌ها آماده خوردنن!']),
      pr('w19-cf', 'campfire', 480, 282, ['ذغال‌های سرخ و گرم!']),
    ],
    envLines: {
      leftTree: ['عطر ذغال و شاه‌بلوط تو هوا پیچیده.'],
      rightTree: ['چه عصر دل‌نشینی!'],
      lake: ['یخ‌های دریاچه آرنجشون رو زدن به ساحل.'],
      sky: ['آسمون رنگ عسل و زردآلو شده.'],
    },
    hiddenGift: spot(8, 'letter'),
  },
  {
    id: 'w20',
    title: 'خرس قطبی و توله‌اش',
    durationSec: 14,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      critter('w20a', 'bear', 415, 260, 'waddle', ['بیا کوچولو، دریاچه امنه!'], 'left', 1.15),
      critter('w20b', 'bear', 530, 272, 'jump', ['مامان! دارم لیز می‌خورم!'], 'left', 0.72),
    ],
    props: [
      pr('w20-fh', 'fishingHole', 650, 278, ['شاید زیر یخ ماهی پیدا بشه!']),
    ],
    envLines: {
      leftTree: ['دو تا مهمون سفید از شمال!'],
      rightTree: ['همه‌جا سفید و یکدسته.'],
      lake: ['دریاچه زیر قدم‌های پفکی آرومه.'],
      sky: ['آسمون آبی کم‌رنگ قطبی...'],
    },
    hiddenGift: spot(9, 'box'),
  },
  {
    id: 'w21',
    title: 'مطالعه کتاب کنار چادر',
    durationSec: 14,
    weather: 'night',
    lakeState: 'frozen',
    actors: [
      p('w21a', 392, '#334155', 'read', ['این صفحه از داستان خیلی هیجان‌انگیزه!'], { scarf: '#fbbf24' }),
      critter('w21b', 'cat', 565, 276, 'sleep', ['منم قصه رو تو خواب گوش می‌دم!']),
    ],
    props: [
      pr('w21-tn', 'tent', 495, 262, ['چادر گرم و پرنور شب!']),
      pr('w21-lt', 'lantern', 330, 252, ['نور مطالعه تو شب آروم.']),
    ],
    envLines: {
      leftTree: ['ستاره‌ها از بین شاخه‌ها چشمک می‌زنن.'],
      rightTree: ['شب آرومی برای خوندن کتاب...'],
      lake: ['مهتاب روی یخ دریاچه افتاده.'],
      sky: ['آسمون شب پر از ستاره‌های درخشانه!'],
    },
    hiddenGift: spot(0, 'box'),
  },
  {
    id: 'w22',
    title: 'قلعه برفی کوچک',
    durationSec: 14,
    weather: 'light',
    lakeState: 'frozen',
    actors: [
      p('w22a', 385, '#0369a1', 'build', ['برجش رو محکم‌تر کنیم!'], { scarf: '#bae6fd' }),
      p('w22b', 575, '#be3b57', 'build', ['پرچم کوچیکش کو؟'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w22-ig', 'igloo', 480, 272, ['یه قلعه برفی شبیه قصر قصه‌ها!']),
      pr('w22-sb', 'snowballs', 330, 278, ['دیوار برفی آماده!']),
    ],
    envLines: {
      leftTree: ['هر دونه برف به قلعه‌مون اضافه می‌شه.'],
      rightTree: ['انگار توی سرزمین یخ‌هاییم!'],
      lake: ['دریاچه مثل خندق قلعه می‌درخشه.'],
      sky: ['برف لطیف بی‌صدا می‌باره.'],
    },
    hiddenGift: spot(1, 'letter'),
  },
  {
    id: 'w23',
    title: 'نقاشی منظره سفید',
    durationSec: 14,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      p('w23a', 418, '#0f766e', 'paint', ['آبی یخی و کمی صورتی برای آسمون...'], { scarf: '#fde68a' }),
      p('w23b', 580, '#d97706', 'look', ['چه نقاشی زنده‌ای شده!'], { scarf: '#fff' }),
    ],
    props: [
      pr('w23-es', 'easel', 500, 246, ['تابلوی برف و کوه و سکوت!']),
    ],
    envLines: {
      leftTree: ['سایه آبی درخت روی برف خیلی قشنگه.'],
      rightTree: ['همه رنگ‌های سرد توی بوم جمع شدن.'],
      lake: ['یخ‌های شفاف بهترین مدل نقاشین.'],
      sky: ['نور نرم برای نقاشی عالیه.'],
    },
    hiddenGift: spot(2, 'box'),
  },
  {
    id: 'w24',
    title: 'دیگ سوپ داغ گروهی',
    durationSec: 14,
    weather: 'light',
    lakeState: 'frozen',
    actors: [
      p('w24a', 392, '#be3b57', 'drink', ['سوپ عدس و سبزیجات آماده شد!'], { scarf: '#fef3c7' }),
      p('w24b', 568, '#0f766e', 'wave', ['کاسه‌م رو آوردم، بکش برام!'], { scarf: '#a7f3d0' }),
    ],
    props: [
      pr('w24-sp', 'soupPot', 480, 268, ['قل‌قل! بخار سوپ داغ می‌پیچه تو هوا!']),
    ],
    envLines: {
      leftTree: ['حتی درخت‌ها بوی سوپ داغ رو حس می‌کنن!'],
      rightTree: ['دورهمی گرم وسط زمستون.'],
      lake: ['گرمای سوپ دل‌ها رو شاد می‌کنه.'],
      sky: ['برف‌های درشت و آروم.'],
    },
    hiddenGift: spot(3, 'letter'),
  },
  {
    id: 'w25',
    title: 'نواختن گیتار و آواز',
    durationSec: 14,
    weather: 'sunset',
    lakeState: 'frozen',
    actors: [
      p('w25a', 415, '#7c3aed', 'music', ['یه ملودی آروم برای برف...'], { scarf: '#fbcfe8' }),
      p('w25b', 555, '#0369a1', 'wave', ['چه صدای قشنگی می‌دی!'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w25-cf', 'campfire', 485, 280, ['آتیش با ریتم موزیک می‌رقصه!']),
    ],
    envLines: {
      leftTree: ['نت‌های موسیقی لابه‌لای شاخه‌ها می‌رن.'],
      rightTree: ['همه با ریتم تاب می‌خورن.'],
      lake: ['آواز روی یخ دریاچه می‌پیچه.'],
      sky: ['نارنجی و یاسی تو آسمون!'],
    },
    hiddenGift: spot(4, 'letter'),
  },
  {
    id: 'w26',
    title: 'سر خوردن با سورتمه',
    durationSec: 13,
    weather: 'calm',
    lakeState: 'frozen',
    actors: [
      p('w26a', 420, '#e11d48', 'sled', ['یوهووو! باد تو صورتم می‌پیچه!'], { scarf: '#fff' }),
      p('w26b', 565, '#0f766e', 'run', ['وایسا منم سوار شم!'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('w26-sl', 'sled', 482, 278, ['سورتمه تیز و سریع!']),
    ],
    envLines: {
      leftTree: ['هورا! برف به اطراف می‌پاشه!'],
      rightTree: ['تندتر، تندتر!'],
      lake: ['مسیر طولانی و یخی!'],
      sky: ['آفتاب درخشان روز زمستونی!'],
    },
    hiddenGift: spot(5, 'box'),
  },
  {
    id: 'w27',
    title: 'رژه فانوس‌ها در شب',
    durationSec: 14,
    weather: 'night',
    lakeState: 'frozen',
    actors: [
      p('w27a', 355, '#b45309', 'walk', ['فانوس من مثل ستاره می‌درخشه!'], { scarf: '#fef3c7' }),
      p('w27b', 475, '#be3b57', 'walk', ['صف آروم و نورانی ما!'], { scarf: '#fbcfe8' }),
      p('w27c', 595, '#0f766e', 'walk', ['هر فانوس یه شکرگزاری روشنه!'], { scarf: '#a7f3d0' }),
    ],
    props: [
      pr('w27-lt', 'lantern', 260, 250, ['یه چراغ اضافه برای راه!']),
    ],
    envLines: {
      leftTree: ['شب تاریک با نور کوچولوها قشنگ می‌شه.'],
      rightTree: ['روشنایی راه...'],
      lake: ['ستاره‌های کوچک تو آینه دریاچه!'],
      sky: ['آسمون مخملی پر از ستاره.'],
    },
    hiddenGift: spot(6, 'box'),
  },
  {
    id: 'w28',
    title: 'نگاه کردن به ستاره‌ها',
    durationSec: 14,
    weather: 'night',
    lakeState: 'frozen',
    actors: [
      p('w28a', 415, '#1e3a8a', 'look', ['اونجا! صورت فلکی شکارچی!'], { scarf: '#e0f2fe' }),
      critter('w28b', 'fox', 565, 276, 'sleep', ['زیر ستاره‌ها خواب عمیقی می‌چسبه...']),
    ],
    props: [
      pr('w28-tl', 'telescope', 492, 260, ['تلسکوپ ستاره‌ها رو نزدیک می‌کنه!']),
    ],
    envLines: {
      leftTree: ['شاخه‌ها به آسمون اشاره می‌کنن.'],
      rightTree: ['شب آرام و بی‌صدا.'],
      lake: ['آینه ستاره‌های شب!'],
      sky: ['یه شهاب‌سنگ رد شد! آرزو کن!'],
    },
    hiddenGift: spot(7, 'letter'),
  },
  {
    id: 'w29',
    title: 'بازگشت پنگوئن‌ها برای خداحافظی',
    durationSec: 13,
    weather: 'light',
    lakeState: 'forming',
    actors: [
      critter('w29a', 'penguin', 415, 275, 'waddle', ['کم‌کم هوا داره ملایم‌تر می‌شه!']),
      critter('w29b', 'penguin', 540, 275, 'waddle', ['مرسی که باهامون تو زمستون موندی!']),
      critter('w29c', 'husky', 630, 272, 'wave', ['هاپ! به زودی بهار میاد!']),
    ],
    props: [
      pr('w29-sm', 'snowman', 325, 252, ['کمی آب شدم ولی لبخندم هنوز هست!']),
    ],
    envLines: {
      leftTree: ['اولین نفس گرم توی باد زمستونی...'],
      rightTree: ['زمستون آروم‌آروم می‌ره.'],
      lake: ['یخ‌های دریاچه کم‌کم نازک می‌شن.'],
      sky: ['برف‌های خداحافظی...'],
    },
    hiddenGift: spot(8, 'box'),
  },
  {
    id: 'w30',
    title: 'آخرین چای گرم و طلوع بهار',
    durationSec: 14,
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('w30a', 410, '#0f766e', 'drink', ['زمستون قشنگی بود، پر از خاطره‌های خوب.'], { scarf: '#fde68a' }),
      p('w30b', 555, '#be3b57', 'wave', ['بیا بریم استقبال فصل بعدی!'], { scarf: '#fce7f3' }),
    ],
    props: [
      pr('w30-bn', 'bench', 480, 272, ['نیمکتی که سی فصل داستان دید!']),
      pr('w30-mg', 'cocoaMug', 480, 264, ['آخرین جرعه گرم قبل از نسیم بهاری!']),
    ],
    envLines: {
      leftTree: ['انگار نوک شاخه‌ها یه غنچه بیدار شده!'],
      rightTree: ['خداحافظ برف، سلام شکوفه!'],
      lake: ['دریاچه دوباره آبی و روان شده!'],
      sky: ['آسمون گرم و پر از امید!'],
    },
    hiddenGift: spot(9, 'letter'),
  },
];

// Helper generator to craft cohesive, rich, genuinely distinct 30-chapter arcs for Spring, Summer, Autumn
function buildSeasonArc(
  prefix: string,
  specs: Array<{
    title: string;
    weather: WeatherKind;
    lakeState: LakeState;
    actors: StoryActor[];
    props: StoryProp[];
    env: { l: string; r: string; k: string; s: string };
  }>
): StoryChapter[] {
  return specs.map((sp, i) => ({
    id: `${prefix}${String(i + 1).padStart(2, '0')}`,
    title: sp.title,
    durationSec: 13 + (i % 3),
    weather: sp.weather,
    lakeState: sp.lakeState,
    actors: sp.actors,
    props: sp.props,
    envLines: {
      leftTree: [sp.env.l],
      rightTree: [sp.env.r],
      lake: [sp.env.k],
      sky: [sp.env.s],
    },
    hiddenGift: spot(i, i % 2 === 0 ? 'box' : 'letter'),
  }));
}

// ============================================================
// SPRING: 30 Continuous Sequential Chapters
// ============================================================
const SPRING_CHAPTERS = buildSeasonArc('sp', [
  {
    title: 'بیدار شدن غنچه‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp1a', 395, '#0f766e', 'stretch', ['آخیش! هوای تازه بهار!', 'بوی شکوفه‌ها همه‌جا رو پر کرده!']),
      critter('sp1b', 'butterfly', 540, 215, 'jump', ['بال‌های من تازه وا شدن!']),
    ],
    props: [pr('sp1-fp', 'flowerPatch', 485, 278, ['اولین گل‌های صورتی بیدار شدن!'])],
    env: { l: 'شکوفه‌ها دارن باز می‌شن!', r: 'سبزِ سبز شدن شاخه‌ها!', k: 'آب برکه صاف و زلاله.', s: 'صبح روشن بهاری!' },
  },
  {
    title: 'کاشتن دانه و آبیاری',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp2a', 392, '#be3b57', 'plant', ['این دانه‌ها زود گل می‌دن!']),
      p('sp2b', 562, '#0369a1', 'plant', ['یه کم آب بدیم به خاک تازه!']),
    ],
    props: [
      pr('sp2-wc', 'wateringCan', 475, 276, ['شرشر آب تازه روی خاک!']),
      pr('sp2-fp', 'flowerPatch', 625, 278, ['خاک آماده رشد!']),
    ],
    env: { l: 'بهار فصل شروع‌های تازه‌ست.', r: 'پرنده‌ها تو شاخه لونه می‌سازن.', k: 'آب برکه برای آبیاری عالیه.', s: 'نسیم لطیف می‌وزه.' },
  },
  {
    title: 'باران نرم و چترها',
    weather: 'drizzle',
    lakeState: 'water',
    actors: [
      p('sp3a', 398, '#0f766e', 'umbrella', ['صدای بارون روی چتر خیلی آروم‌بخشه!']),
      p('sp3b', 558, '#d97706', 'umbrella', ['بریم زیر بارون قدم بزنیم!']),
    ],
    props: [pr('sp3-um', 'umbrella', 330, 266, ['چتر رنگی بهاری!'])],
    env: { l: 'قطره‌های ریز از برگ می‌چکن.', r: 'درخت‌ها دارن حموم می‌کنن!', k: 'حلقه‌های بارون روی آب...', s: 'بارون ملایم بهاری!' },
  },
  {
    title: 'قایق‌های کاغذی روی آب',
    weather: 'drizzle',
    lakeState: 'water',
    actors: [
      p('sp4a', 385, '#0369a1', 'walk', ['ببین قایق کاغذیم چقدر سریع می‌ره!']),
      p('sp4b', 585, '#be3b57', 'wave', ['آفرین! رسید به اون سر برکه!']),
    ],
    props: [pr('sp4-pb', 'paperBoat', 485, 278, ['یه قایق کوچیک پر از آرزو!'])],
    env: { l: 'خیس و شاداب و سرزنده!', r: 'بعد از بارون همه‌جا تمیز می‌شه.', k: 'موج‌های کوچیک قایق رو می‌برن!', s: 'ابرها دارن آروم کنار می‌رن.' },
  },
  {
    title: 'ظهور رنگین‌کمان',
    weather: 'rainbow',
    lakeState: 'water',
    actors: [
      p('sp5a', 405, '#be3b57', 'look', ['نگاه کن! رنگین‌کمان هفت‌رنگ!']),
      p('sp5b', 555, '#0f766e', 'wave', ['قشنگ‌ترین منظره بهاره!']),
    ],
    props: [pr('sp5-fp', 'flowerPatch', 480, 278, ['گل‌ها زیر رنگین‌کمان می‌درخشن!'])],
    env: { l: 'آفتاب بعد از بارون!', r: 'برگ‌ها مثل زمرد برق می‌زنن.', k: 'رنگین‌کمان تو آب افتاده!', s: 'هفت رنگ توی آسمون!' },
  },
  {
    title: 'رقص پروانه‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('sp6a', 'butterfly', 380, 200, 'jump', ['روی این گل یا اون گل؟']),
      critter('sp6b', 'butterfly', 520, 180, 'jump', ['با نسیم می‌رقصیم!']),
      p('sp6c', 455, '#d97706', 'wave', ['پروانه‌ها خیلی نازن!']),
    ],
    props: [pr('sp6-fp', 'flowerPatch', 480, 278, ['دشت پر از گل‌های شاد!'])],
    env: { l: 'گلبرگ‌های صورتی روی چمن.', r: 'آواز زنبور و پروانه!', k: 'آب آبی و آروم.', s: 'روز آفتابی بهار!' },
  },
  {
    title: 'اردک‌های کوچولو در برکه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('sp7a', 'duck', 415, 276, 'waddle', ['کوآک! پشت سر من بیاین بچه‌ها!']),
      critter('sp7b', 'duck', 482, 278, 'waddle', ['کوآک کوآک! آب گرمه!'], 'left', 0.72),
      critter('sp7c', 'duck', 535, 278, 'waddle', ['من آخر صفم!'], 'left', 0.68),
    ],
    props: [pr('sp7-rk', 'rock', 675, 282, ['جای استراحت کنار برکه!'])],
    env: { l: 'چه خانواده بامزه‌ای!', r: 'نسیم آرام روی برگ‌ها.', k: 'اردک‌ها خط قشنگی رو آب کشیدن!', s: 'آسمون آبی بهاری.' },
  },
  {
    title: 'قورباغه روی برگ',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('sp8a', 'frog', 478, 274, 'jump', ['قور! یه مگس رد شد!', 'پَرش منو دیدی؟']),
      critter('sp8b', 'duck', 580, 276, 'waddle', ['سلام قورباغه همسایه!']),
    ],
    props: [pr('sp8-fp', 'flowerPatch', 355, 278, ['گل‌های نیلوفر کنار آب!'])],
    env: { l: 'برگ‌ها مثل سایه‌بان خنک.', r: 'آواز قورباغه و جیرجیرک.', k: 'شَلَپ! موج افتاد رو آب!', s: 'گرمای ملایم صبح.' },
  },
  {
    title: 'پرواز بادبادک رنگی',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('sp9a', 392, '#0369a1', 'kite', ['بالاتر برو بادبادک!']),
      p('sp9b', 575, '#be3b57', 'run', ['نخش رو شل کن تا بره بالا!']),
    ],
    props: [pr('sp9-kt', 'kite', 540, 120, ['ووش! باد منو می‌بره بالا!'])],
    env: { l: 'باد بهاری برگ‌ها رو می‌رقصونه.', r: 'چه باد عالی برای بادبادک!', k: 'باد موج‌های کوچیک ساخته.', s: 'آسمون پر از بادبادک!' },
  },
  {
    title: 'پیک‌نیک زیر شکوفه‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp10a', 402, '#0f766e', 'picnic', ['زیر درخت شکوفه عالی‌ترین جاست!']),
      p('sp10b', 556, '#d97706', 'picnic', ['توت‌فرنگی و چای بهارنارنج!']),
    ],
    props: [
      pr('sp10-pc', 'picnic', 478, 278, ['سفره رنگی زیر باران شکوفه!']),
      pr('sp10-bk', 'basket', 350, 278, ['سبد پر از خوراکی تازه!']),
    ],
    env: { l: 'یه شکوفه افتاد توی لیوان چای!', r: 'بهار عطر شادی می‌ده.', k: 'آرامش کامل کنار برکه.', s: 'نور طلایی لابه‌لای ابرها.' },
  },
  {
    title: 'تاب‌بازی روی شاخه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp11a', 478, '#be3b57', 'jump', ['بالاتر! پاهام به برگ‌ها می‌خوره!']),
      p('sp11b', 360, '#0f766e', 'wave', ['یکی دیگه هُل بدم؟']),
    ],
    props: [pr('sp11-sw', 'swing', 478, 240, ['تاب چوبی خاطرات کودکی!'])],
    env: { l: 'درخت محکم تاب رو نگه داشته!', r: 'باد تو موها می‌پیچه.', k: 'خنده تو برکه منعکس می‌شه.', s: 'آسمون آبی روشن.' },
  },
  {
    title: 'دوچرخه‌سواری در دشت',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp12a', 415, '#0369a1', 'walk', ['سبد دوچرخه‌م پر از گله!']),
      p('sp12b', 565, '#0f766e', 'run', ['زنگ بزن، بریم دور بزنیم!']),
    ],
    props: [pr('sp12-bc', 'bicycle', 485, 268, ['دینگ‌دینگ! دوچرخه بهاری!'])],
    env: { l: 'جاده سبز کنار درخت‌ها!', r: 'باد ملایم صورت رو خنک می‌کنه.', k: 'رد چرخ‌ها کنار ساحل.', s: 'روز پرانرژی!' },
  },
  {
    title: 'نقاشی شکوفه‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp13a', 415, '#be3b57', 'paint', ['صورتی پاستلی برای گلبرگ‌ها...']),
      p('sp13b', 575, '#0369a1', 'look', ['مثل عکس واقعی شده!']),
    ],
    props: [pr('sp13-es', 'easel', 495, 246, ['تابلوی باغ بهاری!'])],
    env: { l: 'درخت بهترین مدل نقاشیه.', r: 'پرنده‌ها از بالای بوم رد می‌شن.', k: 'رنگ سبز و آبی ترکیب شدن.', s: 'نور ملایم و شفاف.' },
  },
  {
    title: 'چیدن توت‌فرنگی تازه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp14a', 392, '#be3b57', 'pick', ['این یکی قرمز و شیرینه!']),
      p('sp14b', 562, '#0f766e', 'pick', ['سبدمون دیگه داره پر می‌شه!']),
    ],
    props: [
      pr('sp14-bk', 'basket', 478, 278, ['سبد پر از توت‌فرنگی قرمز!']),
      pr('sp14-bs', 'bush', 625, 276, ['بوته پر از میوه‌های کوچولو!']),
    ],
    env: { l: 'عطر توت‌فرنگی تازه!', r: 'تابستون از الان سلام می‌ده.', k: 'کنار برکه هوا عالیه.', s: 'آفتاب شیرین بهاری!' },
  },
  {
    title: 'گربه و تعقیب گلبرگ‌ها',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      critter('sp15a', 'cat', 445, 274, 'jump', ['میو! اون گلبرگ رو می‌گیرم!']),
      critter('sp15b', 'butterfly', 540, 210, 'jump', ['هاها به من نمی‌رسی!']),
    ],
    props: [pr('sp15-fp', 'flowerPatch', 360, 278, ['گلبرگ‌ها همه جا می‌چرخن!'])],
    env: { l: 'بارون شکوفه از درخت!', r: 'نسیم پر از شادی.', k: 'گلبرگ‌ها روی آب شناورن.', s: 'آسمون پاک!' },
  },
  {
    title: 'موسیقی صبحگاهی پرنده‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp16a', 410, '#0f766e', 'music', ['آهنگ با صدای پرنده‌ها هماهنگه!']),
      critter('sp16b', 'bird', 550, 250, 'jump', ['جیک‌جیک! هم‌خوانی می‌کنیم!']),
    ],
    props: [pr('sp16-bn', 'bench', 480, 272, ['نیمکت گوش دادن به موسیقی!'])],
    env: { l: 'هر شاخه یه خواننده داره.', r: 'بهار سمفونی طبیعته.', k: 'موج‌های ریز هم گوش می‌دن.', s: 'نور آرام صبح!' },
  },
  {
    title: 'ساختن لانه پرنده‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('sp17a', 'bird', 390, 232, 'build', ['یه شاخه کوچیک دیگه بیار!']),
      critter('sp17b', 'bird', 540, 224, 'carry', ['آوردم! این خیلی نرمه!']),
    ],
    props: [pr('sp17-fp', 'flowerPatch', 480, 278, ['پرهای نرم کنار گل‌ها!'])],
    env: { l: 'یک لونه گرم برای جوجه‌ها!', r: 'برگ‌ها سقف خونه می‌شن.', k: 'آب کنار لونه آرومه.', s: 'آسمون امن و روشن.' },
  },
  {
    title: 'آرزوی قاصدک‌ها',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('sp18a', 412, '#be3b57', 'wave', ['پوووف! قاصدک آرزوم رو ببر!']),
      p('sp18b', 558, '#0369a1', 'look', ['ببین چقدر دور پرواز کردن!']),
    ],
    props: [pr('sp18-fp', 'flowerPatch', 485, 278, ['پر از قاصدک‌های سفید و سبک!'])],
    env: { l: 'آرزوهای قشنگ تو هوا می‌رقصن.', r: 'نسیم پیام‌ها رو می‌رسونه.', k: 'چند تا قاصدک رو آب نشستن.', s: 'باد مهربون!' },
  },
  {
    title: 'چای عصرانه با دوستان',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('sp19a', 398, '#b45309', 'drink', ['چای سبز و نعنای تازه!']),
      p('sp19b', 562, '#0f766e', 'drink', ['چه عصر آرومی ساختیم!']),
    ],
    props: [
      pr('sp19-bn', 'bench', 480, 272, ['نیمکت دوستی!']),
      pr('sp19-mg', 'cocoaMug', 480, 264, ['عطر بهارنارنج و نعنا!']),
    ],
    env: { l: 'رنگ هلویی عصر روی برگ‌ها!', r: 'نرم‌ترین نور روز.', k: 'غروب تو برکه ذوب می‌شه.', s: 'آسمون صورتی و طلایی!' },
  },
  {
    title: 'نرمش و تنفس عمیق',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp20a', 392, '#0f766e', 'stretch', ['دم... بازدم... چقدر سبکم!']),
      p('sp20b', 562, '#0369a1', 'stretch', ['آرامش تو همین لحظه‌ست!']),
    ],
    props: [pr('sp20-fp', 'flowerPatch', 480, 278, ['بوی علف تازه و بارون!'])],
    env: { l: 'درخت‌ها آروم همراهی می‌کنن.', r: 'هوای اکسیژن‌دار بهار!', k: 'مثل آینه ساکن و آروم.', s: 'روشنایی لطیف.' },
  },
  {
    title: 'گوش دادن به کتاب زیر درخت',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp21a', 415, '#7c3aed', 'read', ['این فصل کتاب فوق‌العاده‌ست!']),
      critter('sp21b', 'cat', 560, 276, 'sleep', ['خررر... سایه درخت عالیه!']),
    ],
    props: [pr('sp21-bn', 'bench', 478, 272, ['جای دنج برای مطالعه!'])],
    env: { l: 'برگ‌ها سایه خنک می‌دن.', r: 'باد ورق‌ها رو ناز می‌کنه.', k: 'صدای آروم آب...', s: 'آفتاب ملایم.' },
  },
  {
    title: 'سگ هاسکی و گلبرگ‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('sp22a', 'husky', 420, 272, 'jump', ['هاپ! شکوفه افتاد رو بینیم!']),
      p('sp22b', 570, '#be3b57', 'wave', ['آفرین پسر باهوش، بدو!']),
    ],
    props: [pr('sp22-ball', 'ball', 495, 268, ['توپ قرمز وسط چمن‌ها!'])],
    env: { l: 'چقدر پرانرژی و خوشحالن!', r: 'سبز و صورتی کنار هم.', k: 'آب‌تنی کوچیک بعد از دویدن!', s: 'روز پر از لبخند.' },
  },
  {
    title: 'جمع کردن قارچ‌های تازه',
    weather: 'drizzle',
    lakeState: 'water',
    actors: [
      p('sp23a', 405, '#9a3412', 'pick', ['بعد بارون همیشه قارچ پیدا می‌شه!']),
      critter('sp23b', 'squirrel', 565, 272, 'look', ['سلام! اینا رو می‌ذاریم برای مهمونی؟']),
    ],
    props: [pr('sp23-ms', 'mushrooms', 485, 278, ['قارچ‌های کوچولوی چتری!'])],
    env: { l: 'بوی خاک بارون‌خورده...', r: 'هوای خنک و لطیف.', k: 'برکه پرآب و شادابه.', s: 'بارون نم‌نم بهاری.' },
  },
  {
    title: 'آبتنی گنجشک‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('sp24a', 'bird', 435, 276, 'jump', ['شَلَپ! آب‌تنی چقدر حال می‌ده!']),
      critter('sp24b', 'bird', 525, 276, 'jump', ['پرهامو تکون می‌دم، پاشید!']),
    ],
    props: [pr('sp24-fn', 'fountain', 480, 266, ['فواره کوچیک خنک و شاد!'])],
    env: { l: 'صدای آب‌تنی پرنده‌ها...', r: 'قطره‌ها تو آفتاب برق می‌زنن.', k: 'پرنده‌ها عاشق آب تازه‌ان.', s: 'نور خندون آفتاب.' },
  },
  {
    title: 'قایق‌سواری آرام در برکه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp25a', 425, '#0f766e', 'wave', ['پارو زدن چقدر آروم‌بخشه!']),
      p('sp25b', 540, '#be3b57', 'look', ['آب زلاله، ماهیا معلومن!']),
    ],
    props: [pr('sp25-wb', 'woodBoat', 482, 276, ['قایق چوبی روی آب آبی!'])],
    env: { l: 'برگ‌ها از ساحل دست تکون می‌دن.', r: 'نسیم روی صورت می‌وزه.', k: 'آرامش بی‌انتها روی برکه!', s: 'آسمون آبی صیقلی!' },
  },
  {
    title: 'جشن حباب‌های صابون',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('sp26a', 402, '#0369a1', 'wave', ['یه حباب خیلی بزرگ ساختم!']),
      p('sp26b', 562, '#d97706', 'jump', ['پُق! ترکید تو هوا!']),
    ],
    props: [pr('sp26-fp', 'flowerPatch', 480, 278, ['حباب‌ها رنگ گل‌ها رو گرفتن!'])],
    env: { l: 'صدتا حباب رنگی می‌ره بالا!', r: 'رقص نور روی حباب‌ها.', k: 'چندتا حباب رو آب نشستن!', s: 'آفتاب رنگین‌کمونی!' },
  },
  {
    title: 'روباه کنجکاو و نیلوفرها',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      critter('sp27a', 'fox', 420, 274, 'look', ['چقدر نیلوفرهای قشنگی!']),
      critter('sp27b', 'frog', 545, 276, 'wave', ['قور! خوش اومدی روباه!']),
    ],
    props: [pr('sp27-fp', 'flowerPatch', 482, 278, ['گلبرگ‌های باز در غروب!'])],
    env: { l: 'غروب لطیف بهار.', r: 'گنجشک‌ها دارن می‌رن لونه.', k: 'آب طلایی شده.', s: 'صورتی و نارنجی نرم.' },
  },
  {
    title: 'ظهور اولین کرم‌های شب‌تاب',
    weather: 'night',
    lakeState: 'water',
    actors: [
      p('sp28a', 415, '#0f766e', 'look', ['یه نقطه نور کوچولو پرواز کرد!']),
      p('sp28b', 560, '#7c3aed', 'wave', ['کرم‌های شب‌تاب بهارن!']),
    ],
    props: [pr('sp28-lt', 'lantern', 485, 250, ['فانوس هم با شب‌تاب‌ها دوست شده!'])],
    env: { l: 'چراغ‌های زنده بین برگ‌ها!', r: 'شب خوشبو و معتدل.', k: 'نورها رو آب چشمک می‌زنن.', s: 'آسمون شب پرستاره.' },
  },
  {
    title: 'شام زیر فانوس‌های باغ',
    weather: 'night',
    lakeState: 'water',
    actors: [
      p('sp29a', 398, '#be3b57', 'picnic', ['شبی پر از شکرگزاری و خنده!']),
      p('sp29b', 562, '#0f766e', 'picnic', ['مرسی از تمام خوبی‌های بهار!']),
    ],
    props: [
      pr('sp29-pc', 'picnic', 480, 278, ['سفره ساده و پر از مهر!']),
      pr('sp29-lt', 'lantern', 330, 250, ['نور گرم در دل شب بهاری!']),
    ],
    env: { l: 'شب‌های ملایم آخر بهار...', r: 'هوا داره گرم‌تر می‌شه.', k: 'آرامش شبانه برکه.', s: 'ماه روشن و لبخند به لب!' },
  },
  {
    title: 'استقبال از آفتاب تابستان',
    weather: 'rainbow',
    lakeState: 'water',
    actors: [
      p('sp30a', 410, '#d97706', 'wave', ['بهار تموم شد و کلی یادگاری قشنگ گذاشت!']),
      p('sp30b', 555, '#0369a1', 'wave', ['بریم توی تابستون آفتابی!']),
    ],
    props: [pr('sp30-sf', 'sunflower', 480, 258, ['اولین گل آفتابگردون باز شد!'])],
    env: { l: 'برگ‌ها پرپشت و سبز شدن!', r: 'خورشید پرانرژی‌تر می‌تابه.', k: 'آماده آب‌تنی تابستونی!', s: 'روزهای بلند و روشن!' },
  },
]);

// ============================================================
// SUMMER: 30 Continuous Sequential Chapters
// ============================================================
const SUMMER_CHAPTERS = buildSeasonArc('su', [
  {
    title: 'بیدار شدن گل آفتابگردون',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su1a', 395, '#d97706', 'stretch', ['صبح بخیر خورشید درخشان!']),
      p('su1b', 565, '#0f766e', 'plant', ['آفتابگردونمون قد کشیده!']),
    ],
    props: [pr('su1-sf', 'sunflower', 480, 254, ['رو به آفتاب می‌خندم!'])],
    env: { l: 'درخت‌ها سبزِ سبز و پر از سایه‌ان.', r: 'تابستون اومده!', k: 'آب آبی و خنک چشمک می‌زنه.', s: 'آفتاب زرین!' },
  },
  {
    title: 'چرخ بستنی خنک',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su2a', 392, '#be3b57', 'drink', ['من توت‌فرنگی و وانیلی می‌خوام!']),
      p('su2b', 568, '#0369a1', 'wave', ['زود بخور آب نشه!']),
    ],
    props: [pr('su2-ic', 'iceCreamCart', 480, 260, ['دینگ‌دینگ! بستنی خنک تابستونی!'])],
    env: { l: 'زیر سایه بستنی می‌چسبه.', r: 'بوی وانیل و کاکائو!', k: 'بستنی کنار آب عالیه!', s: 'گرمای شیرین ظهر!' },
  },
  {
    title: 'چتر ساحلی و شن‌های گرم',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su3a', 398, '#0f766e', 'build', ['چتر رو باز کردیم، چه سایه خنکی!']),
      p('su3b', 562, '#d97706', 'picnic', ['کلاه آفتابیم رو بزن!']),
    ],
    props: [pr('su3-ps', 'parasol', 480, 248, ['چتر راه‌راه رنگارنگ!'])],
    env: { l: 'نسیم دریایی می‌وزه.', r: 'هوای تعطیلات!', k: 'آب شفاف ساحل!', s: 'آسمون بدون ابر!' },
  },
  {
    title: 'ساختن قلعه شنی',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su4a', 385, '#0369a1', 'build', ['یه برج بلند با صدف روش!']),
      critter('su4b', 'crab', 575, 278, 'waddle', ['کلیک‌کلیک! منم مهندس شنم!']),
    ],
    props: [pr('su4-sc', 'sandcastle', 480, 268, ['قلعه شنی کنار موج‌ها!'])],
    env: { l: 'صدف‌های کوچولو پیدا کردیم.', r: 'آفتاب داغ روی شن‌ها.', k: 'موج نزدیک قلعه نیا!', s: 'روز درخشان ساحل!' },
  },
  {
    title: 'والیبال و توپ‌بازی',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su5a', 385, '#be3b57', 'ball', ['آبشار! بزن!']),
      p('su5b', 575, '#0f766e', 'ball', ['گرفتم! نذار بخوره زمین!']),
    ],
    props: [pr('su5-bl', 'ball', 480, 260, ['توپ ساحلی رنگارنگ!'])],
    env: { l: 'تشویق پرنده‌ها از بالای درخت!', r: 'تابستون یعنی حرکت و خنده.', k: 'توپ نزدیکه بیفته تو آب!', s: 'آسمون پرنور.' },
  },
  {
    title: 'قایق چوبی و نسیم دریاچه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su6a', 420, '#0369a1', 'wave', ['نسیم خنک روی آب عالیه!']),
      p('su6b', 540, '#d97706', 'look', ['ببین خورشید چقدر می‌درخشه!']),
    ],
    props: [pr('su6-wb', 'woodBoat', 480, 276, ['قایق سفید در سفر تابستونی!'])],
    env: { l: 'درخت‌ها دور دریاچه ایستادن.', r: 'آرامش واقعی وسط روز.', k: 'موج‌های نقره‌ای!', s: 'آبیِ بی‌انتها!' },
  },
  {
    title: 'چرت آرام در ننو',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su7a', 480, '#0f766e', 'sleep', ['تاب‌تاب... خواب بعدازظهر می‌چسبه!']),
      critter('su7b', 'cat', 620, 276, 'sleep', ['منم این پایین چرت می‌زنم!']),
    ],
    props: [pr('su7-hm', 'hammock', 480, 256, ['ننوی نرم بین درخت‌ها!'])],
    env: { l: 'یه سایه دنج و خنک.', r: 'خش‌خش ملایم برگ‌ها.', k: 'صدای لالایی آب...', s: 'آفتاب طلایی بعدازظهر.' },
  },
  {
    title: 'چیدن سیب‌های رسیده',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su8a', 392, '#b45309', 'pick', ['این سیب‌ها خیلی آبدارن!']),
      p('su8b', 562, '#0f766e', 'pick', ['نردبون رو محکم نگه دار!']),
    ],
    props: [
      pr('su8-ld', 'ladder', 220, 225, ['نردبون چوبی باغ میوه!']),
      pr('su8-bk', 'basket', 480, 278, ['سبد پر از سیب و هلو!']),
    ],
    env: { l: 'درخت پر از میوه‌های قرمز!', r: 'بوی شیرین باغ میوه!', k: 'یه سیب هم برای آب‌میوه!', s: 'تابستون پربرکت!' },
  },
  {
    title: 'فواره خنک وسط گرما',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su9a', 395, '#0369a1', 'jump', ['هووورا! قطره خنک پاشید رو صورتم!']),
      p('su9b', 565, '#be3b57', 'wave', ['چه بازی خنکی!']),
    ],
    props: [pr('su9-fn', 'fountain', 480, 266, ['شرشر آب خنک تو روز گرم!'])],
    env: { l: 'رنگین‌کمان کوچیک کنار فواره!', r: 'برگ‌ها تازه شدن.', k: 'همه‌جا خنک شد!', s: 'آفتاب درخشان!' },
  },
  {
    title: 'پیک‌نیک هندوانه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su10a', 402, '#0f766e', 'picnic', ['هندوانه خنک و شیرین!']),
      p('su10b', 558, '#be3b57', 'picnic', ['مسابقه هسته پرت‌کردن!']),
    ],
    props: [pr('su10-pc', 'picnic', 480, 278, ['سفره قرمز و سبز تابستون!'])],
    env: { l: 'زیر درخت طعمش دوچندانه!', r: 'چه‌قدر رنگارنگ و شاده!', k: 'برش هندوانه کنار دریاچه!', s: 'روز خوشمزه!' },
  },
  {
    title: 'ماهی‌گیری تابستانی',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su11a', 398, '#0369a1', 'fish', ['تابستون هم ماهی‌گیری عالیه!']),
      p('su11b', 565, '#b45309', 'fish', ['یه ماهی رنگین‌کمونی اومد!']),
    ],
    props: [pr('su11-bk', 'basket', 330, 278, ['سبد کنار ساحل!'])],
    env: { l: 'آروم و بی‌صدا منتظریم.', r: 'سنجاقک‌ها رو آب می‌رقصن.', k: 'آب آفتابی و پرحیات!', s: 'نسیم لطیف!' },
  },
  {
    title: 'دوچرخه‌سواری در غروب',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('su12a', 415, '#be3b57', 'run', ['غروب تابستون بهترین وقت دوچرخه‌ست!']),
      p('su12b', 565, '#0f766e', 'walk', ['نسیم خنک تو صورتمون!']),
    ],
    props: [pr('su12-bc', 'bicycle', 485, 268, ['دینگ! راه باز کنین!'])],
    env: { l: 'سایه‌های بلند روی جاده!', r: 'آسمون نارنجی شده.', k: 'درخشش طلایی روی آب.', s: 'غروب قشنگ!' },
  },
  {
    title: 'آتش‌بازی کرم‌های شب‌تاب',
    weather: 'night',
    lakeState: 'water',
    actors: [
      p('su13a', 405, '#7c3aed', 'look', ['انگار ستاره‌ها اومدن پایین!']),
      p('su13b', 555, '#0f766e', 'wave', ['آروم دستتو بیار جلو!']),
    ],
    props: [pr('su13-lt', 'lantern', 480, 250, ['هم‌نوری فانوس و شب‌تاب‌ها!'])],
    env: { l: 'شب‌های جادویی تابستون!', r: 'جیرجیرک‌ها می‌خونن.', k: 'آب سیاه و پرستاره.', s: 'آسمون پاک شب!' },
  },
  {
    title: 'گیتار کنار آتش کمپ',
    weather: 'night',
    lakeState: 'water',
    actors: [
      p('su14a', 398, '#b45309', 'music', ['آهنگ خاطره‌انگیز دور آتیش!']),
      p('su14b', 562, '#0369a1', 'camp', ['صدای جیرجیرک و گیتار با هم...']),
    ],
    props: [
      pr('su14-cf', 'campfire', 480, 280, ['ترق‌تروق! چوب‌ها می‌سوزن!']),
      pr('su14-tn', 'tent', 630, 262, ['چادر آماده خواب شب!']),
    ],
    env: { l: 'نور آتیش رو تنه درخت می‌رقصه.', r: 'گرما و دوستی.', k: 'ستاره‌ها تو آب تکثیر شدن.', s: 'شب آرام کمپ!' },
  },
  {
    title: 'رصد ستاره‌های دنباله‌دار',
    weather: 'night',
    lakeState: 'water',
    actors: [
      p('su15a', 415, '#1e3a8a', 'look', ['یه شهاب‌سنگ رد شد!']),
      p('su15b', 560, '#be3b57', 'look', ['آرزومو کردم!']),
    ],
    props: [pr('su15-tl', 'telescope', 488, 260, ['تلسکوپ رو به کهکشان راه شیری!'])],
    env: { l: 'هوای شب خیلی مطبوعه.', r: 'سکوت کیهان...', k: 'دریاچه مثل آسمون دومه.', s: 'بارش شهابی تابستون!' },
  },
  {
    title: 'ساختن بادبادک ساحلی',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('su16a', 395, '#d97706', 'kite', ['باد دریا خیلی قویه!']),
      p('su16b', 565, '#0f766e', 'wave', ['تا ابرها رفت بالا!']),
    ],
    props: [pr('su16-kt', 'kite', 530, 118, ['رقص بادبادک تو آسمون!'])],
    env: { l: 'برگ‌ها محکم تکون می‌خورن.', r: 'صدای باد و دریا.', k: 'موج‌های شاد!', s: 'آسمون بزرگ و آبی!' },
  },
  {
    title: 'خرچنگ و بازی با صدف‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('su17a', 'crab', 420, 278, 'waddle', ['این صدف سفید منه!']),
      critter('su17b', 'crab', 540, 278, 'waddle', ['چقدر براق و قشنگه!']),
    ],
    props: [pr('su17-sc', 'sandcastle', 480, 270, ['برج صدف‌ها!'])],
    env: { l: 'ساحل پر از گنج‌های کوچولو.', r: 'گرمای آفتاب روی شن.', k: 'موج صدف‌ها رو میاره.', s: 'صبح درخشان!' },
  },
  {
    title: 'اردک‌ها و غازهای تابستان',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('su18a', 'duck', 430, 276, 'waddle', ['آب گرمه، بیاین شنا!']),
      critter('su18b', 'duck', 530, 276, 'waddle', ['کوآک! تابستون عالیه!']),
    ],
    props: [pr('su18-ps', 'parasol', 310, 250, ['سایه خنک ساحل!'])],
    env: { l: 'آفتاب می‌تابه رو بال‌هاشون.', r: 'روز شاد کنار برکه.', k: 'حلقه‌های شنا روی آب.', s: 'آسمون طلایی!' },
  },
  {
    title: 'آب‌میوه لیموناد تازه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su19a', 402, '#eab308', 'drink', ['لیموناد یخ با نعنا!']),
      p('su19b', 562, '#0f766e', 'drink', ['خستگیم کامل در رفت!']),
    ],
    props: [
      pr('su19-bn', 'bench', 480, 272, ['نیمکت سایه‌دار!']),
      pr('su19-bk', 'basket', 350, 278, ['سبد لیموهای زرد تازه!']),
    ],
    env: { l: 'بوی لیموترش تو هوا!', r: 'بهترین نوشیدنی تابستون.', k: 'خنکی آب و لیمو!', s: 'روز پرانرژی!' },
  },
  {
    title: 'نقاشی غروب نارنجی',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('su20a', 415, '#be3b57', 'paint', ['نارنجی و زرشکی برای خورشید...']),
      p('su20b', 575, '#0369a1', 'look', ['رنگ‌هاش خیلی زنده‌ست!']),
    ],
    props: [pr('su20-es', 'easel', 495, 246, ['بوم نقاشی غروب!'])],
    env: { l: 'نور غروب مثل طلاست.', r: 'یه تابلو که هیچ‌وقت کهنه نمی‌شه.', k: 'دریاچه آینه آسمون نارنجی.', s: 'غروب باشکوه!' },
  },
  {
    title: 'مطالعه روی چمنزار',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su21a', 415, '#0f766e', 'read', ['تابستون وقت خوندن کتاب‌های خوبه!']),
      critter('su21b', 'squirrel', 565, 274, 'look', ['منم کنار درخت بلوط می‌خورم!']),
    ],
    props: [pr('su21-pc', 'picnic', 480, 278, ['زیرانداز دنج زیر سایه!'])],
    env: { l: 'نسیم خنک کتاب رو ورق می‌زنه.', r: 'چه آرامش عمیقی!', k: 'صدای آروم موج‌ها.', s: 'روشنایی شفاف!' },
  },
  {
    title: 'سوپ ذرت و دورهمی',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('su22a', 392, '#d97706', 'drink', ['بوی ذرت تازه کبابی!']),
      p('su22b', 568, '#0f766e', 'wave', ['یکی دیگه هم برام بذار!']),
    ],
    props: [
      pr('su22-sp', 'soupPot', 480, 268, ['قابلمه داغ و خوش‌عطر!']),
      pr('su22-cf', 'campfire', 480, 282, ['آتیش روشن عصر!']),
    ],
    env: { l: 'گرمای آتیش و خنده!', r: 'خاطره خوب دور هم بودن.', k: 'نور آتش تو آب افتاده.', s: 'شب کم‌کم میاد.' },
  },
  {
    title: 'نرمش صبحگاهی زیر آفتاب',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('su23a', 392, '#0369a1', 'stretch', ['انرژی خورشید مال ماست!']),
      p('su23b', 562, '#be3b57', 'stretch', ['کش‌وقوس و نفس عمیق!']),
    ],
    props: [pr('su23-sf', 'sunflower', 480, 258, ['آفتابگردون هم همراهی می‌کنه!'])],
    env: { l: 'شروع سرحال یک روز خوب!', r: 'گنجشک‌ها سلام می‌دن.', k: 'آرامش صبح کنار آب.', s: 'طلوع روشن!' },
  },
  {
    title: 'هاسکی و آب‌پاشی',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('su24a', 'husky', 435, 272, 'jump', ['هاپ! آب خنک چه حالی می‌ده!']),
      p('su24b', 565, '#0f766e', 'wave', ['تکون نخور همه‌مون خیس شدیم!']),
    ],
    props: [pr('su24-fn', 'fountain', 480, 266, ['آب‌بازی با هاسکی!'])],
    env: { l: 'قطره‌ها تو آفتاب برق می‌زنن!', r: 'خنده و شادی!', k: 'شنا تو روز داغ!', s: 'آسمون آبی روشن!' },
  },
  {
    title: 'آبتنی پروانه‌ها کنار گل',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('su25a', 'butterfly', 415, 210, 'jump', ['نوشیدن شهد گل آفتابگردون!']),
      critter('su25b', 'butterfly', 540, 195, 'jump', ['این تابستون بهترینه!']),
    ],
    props: [pr('su25-fp', 'flowerPatch', 480, 278, ['گل‌های پرانرژی تابستون!'])],
    env: { l: 'همه‌جا پر از رنگه.', r: 'وزوز آروم طبیعت.', k: 'زلال و آرام.', s: 'گرمای ملایم.' },
  },
  {
    title: 'تاب‌بازی در هوای عصر',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('su26a', 478, '#be3b57', 'jump', ['انگار دارم پرواز می‌کنم!']),
      p('su26b', 360, '#0369a1', 'wave', ['آسمون زرد و نارنجی رو ببین!']),
    ],
    props: [pr('su26-sw', 'swing', 478, 240, ['تاب‌بازی تو نسیم غروب!'])],
    env: { l: 'شاخه‌ها بوی تابستون می‌دن.', r: 'صدای خنده‌ها...', k: 'نور غروب رو آب می‌درخشه.', s: 'آسمون شاعرانه!' },
  },
  {
    title: 'رنگین‌کمان بعد از رگبار کوتاه',
    weather: 'rainbow',
    lakeState: 'water',
    actors: [
      p('su27a', 405, '#0f766e', 'look', ['بارون پنج‌دقیقه‌ای تموم شد!']),
      p('su27b', 555, '#d97706', 'wave', ['رنگین‌کمان اومد!']),
    ],
    props: [pr('su27-fp', 'flowerPatch', 480, 278, ['برگ‌ها خنک و درخشان شدن!'])],
    env: { l: 'بوی خاک خیس تو گرما عالیه!', r: 'رنگ‌ها تندتر شدن!', k: 'قطره‌ها هنوز رو آب می‌رقصن.', s: 'هفت رنگ درخشان!' },
  },
  {
    title: 'آوای جغد در شب آرام',
    weather: 'night',
    lakeState: 'water',
    actors: [
      critter('su28a', 'owl', 478, 210, 'look', ['هوو هوو! شب خنک تابستون بخیر!']),
      critter('su28b', 'fox', 595, 274, 'walk', ['نسیم شب خیلی خوبه!']),
    ],
    props: [pr('su28-tn', 'tent', 360, 262, ['آرامش درون چادر!'])],
    env: { l: 'ماه بین برگ‌ها پنهون شده.', r: 'سکوت شبانه باغ.', k: 'ماه تو آب می‌لرزه.', s: 'آسمون صاف و پرستاره!' },
  },
  {
    title: 'خداحافظی با چادر ساحل',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('su29a', 398, '#0369a1', 'carry', ['وسایلمون رو جمع کنیم کم‌کم.']),
      p('su29b', 562, '#be3b57', 'wave', ['چه تابستون پرخاطره‌ای بود!']),
    ],
    props: [pr('su29-tn', 'tent', 480, 262, ['چادر دوستی و سفر!'])],
    env: { l: 'اولین برگ زرد اون بالا دیده می‌شه!', r: 'باد کم‌کم خنک‌تر شده.', k: 'موج‌های آخر تابستون.', s: 'غروب نارنجی آرام.' },
  },
  {
    title: 'اولین نسیم پاییز',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('su30a', 410, '#b45309', 'wave', ['ببین! یه برگ طلایی افتاد!']),
      p('su30b', 555, '#0f766e', 'look', ['بریم به استقبال فصل رنگ‌ها!']),
    ],
    props: [pr('su30-lp', 'leafPile', 480, 278, ['اولین برگ‌های طلایی روی زمین!'])],
    env: { l: 'شروع رنگ‌آمیزی برگ‌ها!', r: 'نسیم دل‌پذیر شهریوری.', k: 'آب سردتر و شفاف‌تر شده.', s: 'طلوع لطیف پاییز!' },
  },
]);

// ============================================================
// AUTUMN: 30 Continuous Sequential Chapters
// ============================================================
const AUTUMN_CHAPTERS = buildSeasonArc('au', [
  {
    title: 'اولین برگ‌های طلایی',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('au1a', 395, '#b45309', 'walk', ['پاییز اومد با رنگ‌های گرمش!'], { scarf: '#fde68a' }),
      p('au1b', 565, '#9a3412', 'wave', ['خش‌خش برگ‌ها رو گوش کن!'], { scarf: '#fed7aa' }),
    ],
    props: [pr('au1-lp', 'leafPile', 480, 278, ['خش‌خش! برگ‌های نارنجی و طلایی!'])],
    env: { l: 'درخت‌ها دارن طلایی می‌شن!', r: 'نسیم خنک پاییزی.', k: 'برگ‌ها مثل قایق رو آبن.', s: 'آفتاب گرم کهربایی.' },
  },
  {
    title: 'جارو زدن برگ‌ها',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('au2a', 398, '#0f766e', 'rake', ['همه برگ‌ها رو جمع کنیم یه جا!'], { scarf: '#fde68a' }),
      p('au2b', 562, '#d97706', 'rake', ['یه تپه بزرگ درست شد!'], { scarf: '#fef3c7' }),
    ],
    props: [pr('au2-lp', 'leafPile', 480, 276, ['تپه بزرگ و نرم برگ‌ها!'])],
    env: { l: 'باز دوتا برگ دیگه افتاد!', r: 'صدای آرام جارو...', k: 'رنگ نارنجی تو آب افتاده.', s: 'عصر روشن پاییز!' },
  },
  {
    title: 'پرش توی تپه برگ‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au3a', 405, '#be3b57', 'jump', ['یوهووو! پریدم تو برگ‌ها!'], { scarf: '#fde68a' }),
      p('au3b', 555, '#0369a1', 'jump', ['خش‌خش! چه سرگرم‌کننده‌ست!'], { scarf: '#fed7aa' }),
    ],
    props: [pr('au3-lp', 'leafPile', 480, 276, ['پف! برگ‌ها رفتن هوا!'])],
    env: { l: 'خنده‌ها تو هوا پیچیده!', r: 'برگ‌ها می‌رقصن!', k: 'باد آروم می‌وزه.', s: 'آسمون طلایی!' },
  },
  {
    title: 'چیدن سیب و انار',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au4a', 392, '#9a3412', 'pick', ['سیب‌های قرمز پاییزی آماده چیدنن!'], { scarf: '#fde68a' }),
      p('au4b', 562, '#0f766e', 'pick', ['بذارش تو سبد چوبی!'], { scarf: '#fed7aa' }),
    ],
    props: [
      pr('au4-ld', 'ladder', 220, 225, ['نردبون باغ پاییزی!']),
      pr('au4-bk', 'basket', 480, 278, ['سبد پر از سیب و انار قرمز!']),
    ],
    env: { l: 'میوه‌های شیرین پاییز!', r: 'برگ‌های نارنجی لابه‌لای سیب‌ها.', k: 'هوای خنک و باطراوت.', s: 'نور ملایم!' },
  },
  {
    title: 'سنجاب و جمع کردن بلوط',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      critter('au5a', 'squirrel', 415, 272, 'carry', ['این بلوط‌ها برای زمستون خوبن!']),
      critter('au5b', 'squirrel', 545, 272, 'jump', ['اونجا یکی بزرگ‌تر پیدا کردم!']),
    ],
    props: [pr('au5-ac', 'acorns', 480, 278, ['کلی بلوط تمیز و براق!'])],
    env: { l: 'ذخیره خوشمزه برای روزهای سرد.', r: 'سنجاب‌ها خیلی فرزن!', k: 'ساحل پر از برگ.', s: 'پاییز زحمتکش و زیبا!' },
  },
  {
    title: 'کدو تنبل‌های نارنجی',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au6a', 392, '#d97706', 'build', ['چه کدو تنبل گرد و قشنگی!'], { scarf: '#7c2d12' }),
      p('au6b', 568, '#7c2d12', 'wave', ['شب توش یه شمع کوچیک می‌ذاریم!'], { scarf: '#fde68a' }),
    ],
    props: [pr('au6-pk', 'pumpkin', 480, 272, ['کدوی نارنجی و لبخندون!'])],
    env: { l: 'رنگ نارنجی همه‌جا هست!', r: 'بوی دارچین و کدو.', k: 'آرامش عصر مهر و آبان.', s: 'آفتاب کم‌رنگ پاییز.' },
  },
  {
    title: 'باران نرم پاییزی و چتر',
    weather: 'rain',
    lakeState: 'water',
    actors: [
      p('au7a', 398, '#9a3412', 'umbrella', ['پاییز با بارون و چتر شاعرانه‌ست!'], { scarf: '#fef3c7' }),
      p('au7b', 558, '#0f766e', 'umbrella', ['بوی خاک خیس و برگ...'], { scarf: '#fed7aa' }),
    ],
    props: [pr('au7-um', 'umbrella', 325, 266, ['چتر گرم پاییزی!'])],
    env: { l: 'قطره‌ها برگ‌ها رو می‌شورن.', r: 'هوای خنک و آرام.', k: 'موج‌های تند بارون!', s: 'آسمون خاکستری و آرام.' },
  },
  {
    title: 'قایق کاغذی تو بارون',
    weather: 'drizzle',
    lakeState: 'water',
    actors: [
      p('au8a', 405, '#0369a1', 'wave', ['قایق بین برگ‌های زرد شناوره!'], { scarf: '#fde68a' }),
      p('au8b', 565, '#be3b57', 'look', ['چه مسیر قشنگی می‌ره!'], { scarf: '#fed7aa' }),
    ],
    props: [pr('au8-pb', 'paperBoat', 485, 278, ['قایق کاغذی میان برگ‌های پاییز!'])],
    env: { l: 'صدای شرشر بارون.', r: 'رنگ برگ‌ها تو بارون پررنگ‌تره.', k: 'آب پر از رنگ‌های گرم.', s: 'ابرهای نرم!' },
  },
  {
    title: 'چای گرم و خرمالو',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('au9a', 398, '#b45309', 'drink', ['چای دارچین و خرمالوی شیرین!'], { scarf: '#fef3c7' }),
      p('au9b', 562, '#0f766e', 'drink', ['چه طعم پاییزی دنجی!'], { scarf: '#fed7aa' }),
    ],
    props: [
      pr('au9-bn', 'bench', 480, 272, ['نیمکت دنج عصر پاییز!']),
      pr('au9-mg', 'cocoaMug', 480, 264, ['بخار گرم تو هوای خنک!']),
    ],
    env: { l: 'رنگ عسل و نارنجی روی درخت!', r: 'آروم‌ترین ساعت روز.', k: 'آینه غروب!', s: 'آسمون کهربایی!' },
  },
  {
    title: 'روباه پشت برگ‌ها',
    weather: 'fog',
    lakeState: 'water',
    actors: [
      critter('au10a', 'fox', 435, 274, 'walk', ['رنگم دقیقاً مثل برگ‌های پاییزه!']),
      critter('au10b', 'owl', 625, 212, 'look', ['هوو! تو مه همه‌چیز آرومه.']),
    ],
    props: [pr('au10-lp', 'leafPile', 485, 278, ['روباه دوست داره بین برگ‌ها قایم شه!'])],
    env: { l: 'مه نازک روی تنه درخت‌ها.', r: 'بوی چوب خیس.', k: 'برکه تو مه پنهون شده.', s: 'صبح مه‌آلود!' },
  },
  {
    title: 'نقاشی برگ‌های سرخ',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au11a', 415, '#9a3412', 'paint', ['قرمز، نارنجی، طلایی، قهوه‌ای...'], { scarf: '#fde68a' }),
      p('au11b', 575, '#0f766e', 'look', ['پاییز خودِ نقاشیه!'], { scarf: '#fef3c7' }),
    ],
    props: [pr('au11-es', 'easel', 495, 246, ['تابلوی پاییز طلایی!'])],
    env: { l: 'هر برگ یه رنگ خاصه.', r: 'بوم پر از گرما شده.', k: 'انعکاس رنگ‌ها در آب.', s: 'آسمون لطیف!' },
  },
  {
    title: 'قارچ‌های جنگلی بعد باران',
    weather: 'fog',
    lakeState: 'water',
    actors: [
      p('au12a', 405, '#7c2d12', 'pick', ['چقدر قارچ رنگی دراومده!'], { scarf: '#fde68a' }),
      critter('au12b', 'squirrel', 565, 272, 'look', ['اونا برای تزیین جنگلن!']),
    ],
    props: [pr('au12-ms', 'mushrooms', 485, 278, ['قارچ‌های بامزه زیر درخت!'])],
    env: { l: 'بوی خاک تازه و خزه.', r: 'شاخه‌ها خیس و قشنگن.', k: 'مه نرم روی برکه.', s: 'نور ملایم.' },
  },
  {
    title: 'شاه‌بلوط و آتش گرم',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('au13a', 392, '#b45309', 'drink', ['شاه‌بلوط داغ تو هوای خنک!'], { scarf: '#fed7aa' }),
      p('au13b', 568, '#0f766e', 'camp', ['دستامون رو گرم کنیم!'], { scarf: '#fef3c7' }),
    ],
    props: [
      pr('au13-cp', 'chestnutPan', 480, 274, ['جیزجیز شاه‌بلوط‌ها!']),
      pr('au13-cf', 'campfire', 480, 282, ['آتیش نارنجی مثل برگ‌ها!']),
    ],
    env: { l: 'عطر آتیش و برگ خشک.', r: 'گرما تو هوای خنک.', k: 'درخشش نارنجی تو آب.', s: 'غروب قشنگ!' },
  },
  {
    title: 'بافتن کلاه و شالگردن',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au14a', 415, '#9a3412', 'knit', ['دارم خودمو آماده روزای سردتر می‌کنم!'], { scarf: '#fde68a' }),
      critter('au14b', 'cat', 562, 276, 'sleep', ['خررر... کاموا گرم و نرمه!']),
    ],
    props: [pr('au14-bn', 'bench', 475, 272, ['نیمکت بافتنی و آرامش!'])],
    env: { l: 'باد آروم برگ‌ها رو می‌ریزه.', r: 'آرامش عصر پاییزی.', k: 'برگ‌ها آروم می‌چرخن.', s: 'روشنایی نرم.' },
  },
  {
    title: 'سوپ کدو و سبزیجات',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('au15a', 392, '#d97706', 'drink', ['سوپ کدوی داغ آماده شد!'], { scarf: '#fef3c7' }),
      p('au15b', 568, '#be3b57', 'wave', ['عطرش همه‌جا رو پر کرده!'], { scarf: '#fde68a' }),
    ],
    props: [pr('au15-sp', 'soupPot', 480, 268, ['بخار معطر سوپ پاییزی!'])],
    env: { l: 'هوای خنک سوپ رو خوشمزه‌تر می‌کنه.', r: 'همه‌جا طلایی و گرم.', k: 'موج‌های کوچیک تو باد.', s: 'ابرهای سفید و نرم.' },
  },
  {
    title: 'کتاب خوندن با گربه',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au16a', 415, '#7c3aed', 'read', ['پاییز بهترین فصل کتاب خوندنه!'], { scarf: '#fbcfe8' }),
      critter('au16b', 'cat', 560, 276, 'sleep', ['منم کنار پاهات خوابم می‌بره...']),
    ],
    props: [pr('au16-bn', 'bench', 480, 272, ['گوشه دنج مطالعه!'])],
    env: { l: 'یه برگ افتاد لا‌به‌لای کتاب!', r: 'سکوت شیرین.', k: 'آب صاف و آرام.', s: 'آفتاب زرد کمرنگ.' },
  },
  {
    title: 'پرواز بادبادک در باد پاییزی',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      p('au17a', 395, '#0369a1', 'kite', ['باد پاییز بادبادک رو برد بالا!'], { scarf: '#fde68a' }),
      p('au17b', 565, '#9a3412', 'run', ['مواظب شاخه درخت‌ها باش!'], { scarf: '#fed7aa' }),
    ],
    props: [pr('au17-kt', 'kite', 540, 118, ['بادبادک بین برگ‌های پرنده!'])],
    env: { l: 'هزارتا برگ همراه بادبادک می‌رقصن.', r: 'نسیم تند و خنک!', k: 'آب پر از موج‌های کوچیک.', s: 'آسمون روشن پاییز!' },
  },
  {
    title: 'فانوس‌های گرم شب پاییز',
    weather: 'night',
    lakeState: 'water',
    actors: [
      p('au18a', 405, '#b45309', 'walk', ['شب‌های پاییز زودتر میان، فانوس بردار!'], { scarf: '#fef3c7' }),
      p('au18b', 560, '#be3b57', 'look', ['کدو تنبل‌ها روشن شدن!'], { scarf: '#fde68a' }),
    ],
    props: [
      pr('au18-pk', 'pumpkin', 480, 274, ['نور طلایی از لبخند کدو!']),
      pr('au18-lt', 'lantern', 330, 250, ['چراغ گرم راه!']),
    ],
    env: { l: 'درخشش فانوس روی برگ‌های زرد.', r: 'شب خنک و آروم.', k: 'نورها رو آب می‌رقصن.', s: 'آسمون مخملی!' },
  },
  {
    title: 'مهاجرت پرنده‌ها',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      critter('au19a', 'bird', 420, 195, 'wave', ['ما داریم می‌ریم سمت آفتاب گرم!']),
      critter('au19b', 'bird', 520, 175, 'wave', ['بهار دوباره برمی‌گردیم!']),
      p('au19c', 480, '#0f766e', 'wave', ['سفرتون بی‌خطر پرنده‌ها!'], { scarf: '#fde68a' }),
    ],
    props: [pr('au19-lp', 'leafPile', 350, 278, ['برگ‌ها دارن خداحافظی می‌کنن!'])],
    env: { l: 'شاخه‌ها کم‌کم خلوت‌تر می‌شن.', r: 'فصل تغییر و آرامش.', k: 'نسیم پاییزی رو برکه.', s: 'آسمون وسیع و پاک!' },
  },
  {
    title: 'گذر گوزن در مه عصر',
    weather: 'fog',
    lakeState: 'water',
    actors: [
      critter('au20a', 'deer', 465, 258, 'walk', ['برگ‌های نرم زیر سم‌های من صدا نمی‌دن...']),
      critter('au20b', 'fox', 605, 274, 'look', ['سلام رفیق جنگلی!']),
    ],
    props: [pr('au20-rk', 'rock', 320, 282, ['سنگ خزه‌بسته و آرام.'])],
    env: { l: 'مه کهربایی خیلی شاعرانه‌ست.', r: 'سایه‌های بلند و آرام.', k: 'برکه در آرامش فرو رفته.', s: 'مه عصرگاهی!' },
  },
  {
    title: 'دانه دادن به گنجشک‌ها',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au21a', 392, '#b45309', 'wave', ['این گنجشک‌ها تو همین باغ می‌مونن!'], { scarf: '#fef3c7' }),
      critter('au21b', 'bird', 535, 266, 'jump', ['جیک! مرسی از نون و دونه!']),
    ],
    props: [pr('au21-bk', 'basket', 475, 278, ['سبد دونه‌های خوشمزه!'])],
    env: { l: 'مهربونی هیچ فصلی نداره.', r: 'جیک‌جیک صمیمی!', k: 'هوا سردتر شده.', s: 'نور ملایم صبح.' },
  },
  {
    title: 'گیتار و آهنگ دلتنگی',
    weather: 'sunset',
    lakeState: 'water',
    actors: [
      p('au22a', 415, '#7c3aed', 'music', ['آهنگ پاییزی خیلی به دل می‌شینه!'], { scarf: '#fde68a' }),
      p('au22b', 560, '#9a3412', 'drink', ['با چای گرم محشره!'], { scarf: '#fed7aa' }),
    ],
    props: [pr('au22-cf', 'campfire', 485, 280, ['آتیش آروم همراه ساز!'])],
    env: { l: 'نت‌ها بین برگ‌های طلایی می‌رقصن.', r: 'حس آرامش عمیق.', k: 'آینه غروب!', s: 'نارنجی و بنفش!' },
  },
  {
    title: 'رنگین‌کمان بعد از باران پاییز',
    weather: 'rainbow',
    lakeState: 'water',
    actors: [
      p('au23a', 405, '#0f766e', 'look', ['چه تضاد قشنگی با برگ‌های نارنجی!'], { scarf: '#fef3c7' }),
      p('au23b', 555, '#be3b57', 'wave', ['یه لحظه جادویی!'], { scarf: '#fde68a' }),
    ],
    props: [pr('au23-lp', 'leafPile', 480, 278, ['برگ‌های خیس و درخشان!'])],
    env: { l: 'تمیزی بعد از بارون!', r: 'همه رنگ‌ها دوبرابر شدن.', k: 'بازتاب رنگین‌کمان!', s: 'هفت رنگ تو آسمون!' },
  },
  {
    title: 'پیک‌نیک با پتوی گرم',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au24a', 402, '#9a3412', 'picnic', ['پتوی پشمی رو پهن کردیم رو برگ‌ها!'], { scarf: '#fde68a' }),
      p('au24b', 558, '#0f766e', 'picnic', ['کیک سیب و دارچین آوردیم!'], { scarf: '#fed7aa' }),
    ],
    props: [pr('au24-pc', 'picnic', 480, 278, ['سفره گرم پاییزی!'])],
    env: { l: 'بوی دارچین همه‌جا رو برداشته.', r: 'چه دورهمی شیرینی.', k: 'آرامش عصرانه.', s: 'نور زرین.' },
  },
  {
    title: 'قدم‌زدن آرام با هاسکی',
    weather: 'windy',
    lakeState: 'water',
    actors: [
      critter('au25a', 'husky', 425, 272, 'jump', ['هاپ! برگ‌ها رو گرفتم!']),
      p('au25b', 565, '#0369a1', 'walk', ['هاسکی داره منتظر برف می‌شه!'], { scarf: '#e0f2fe' }),
    ],
    props: [pr('au25-lp', 'leafPile', 490, 278, ['خش‌خش پنجه‌ها رو برگ!'])],
    env: { l: 'هوا دیگه حسابی خنکه.', r: 'برگ‌ها تقریباً همه‌شون ریختن.', k: 'برکه سرد و آماده یخه.', s: 'آسمون آبی روشن!' },
  },
  {
    title: 'جمع کردن مخروط‌های کاج',
    weather: 'calm',
    lakeState: 'water',
    actors: [
      p('au26a', 398, '#7c2d12', 'pick', ['این مخروط‌ها برای تزیین عالی‌ان!'], { scarf: '#fde68a' }),
      p('au26b', 562, '#0f766e', 'pick', ['سبدمون پر از هدیه طبیعت شد!'], { scarf: '#fef3c7' }),
    ],
    props: [
      pr('au26-bk', 'basket', 480, 278, ['مخروط، بلوط و برگ قرمز!']),
      pr('au26-ac', 'acorns', 355, 278, ['آثار هنری پاییز!']),
    ],
    env: { l: 'بوی چوب کاج و پاییز.', r: 'هر چیز کوچیکی قشنگه.', k: 'آب سردتر از دیروزه.', s: 'هوای صاف!' },
  },
  {
    title: 'چادر زدن زیر آسمان شب',
    weather: 'night',
    lakeState: 'water',
    actors: [
      p('au27a', 405, '#334155', 'camp', ['شب سرد شده، کیسه خواب آماده!'], { scarf: '#fde68a' }),
      p('au27b', 560, '#9a3412', 'look', ['ستاره‌های پاییزی خیلی پرنورن!'], { scarf: '#fed7aa' }),
    ],
    props: [
      pr('au27-tn', 'tent', 485, 262, ['پناهگاه گرم تو شب پاییز!']),
      pr('au27-lt', 'lantern', 330, 250, ['چراغی روشن در دل شب!']),
    ],
    env: { l: 'خش‌خش شبانه برگ‌ها.', r: 'آرامش بی‌صدا.', k: 'شب آروم برکه.', s: 'آسمون صاف و ستاره‌بارون!' },
  },
  {
    title: 'اولین برف‌ریزه اواخر پاییز',
    weather: 'light',
    lakeState: 'forming',
    actors: [
      p('au28a', 405, '#0369a1', 'look', ['نگاه کن! اولین دونه برف!'], { scarf: '#e0f2fe' }),
      p('au28b', 560, '#be3b57', 'wave', ['پاییز و زمستون به هم دست دادن!'], { scarf: '#fde68a' }),
    ],
    props: [pr('au28-lp', 'leafPile', 480, 278, ['پودر سفید روی برگ‌های طلایی!'])],
    env: { l: 'برف سبک رو شاخه‌های خلوت.', r: 'یه جادوی آروم تو هواست.', k: 'کناره‌های برکه داره یخ می‌زنه!', s: 'دونه‌های سفید ریز!' },
  },
  {
    title: 'تماشای مهتاب روی آب سرد',
    weather: 'night',
    lakeState: 'forming',
    actors: [
      critter('au29a', 'owl', 475, 210, 'look', ['هوو هوو! زمستون پشت دره!']),
      p('au29b', 375, '#0f766e', 'read', ['یه شب آروم قبل از برف بزرگ.'], { scarf: '#fde68a' }),
    ],
    props: [pr('au29-lt', 'lantern', 565, 250, ['نور گرم در برابر سرما!'])],
    env: { l: 'درخت‌ها آماده خواب زمستونی‌ان.', r: 'سکوت عمیق.', k: 'لایه نازک یخ کنار ساحل.', s: 'ماه نقره‌ای!' },
  },
  {
    title: 'خداحافظی با برگ‌ها و سلام برف',
    weather: 'sunset',
    lakeState: 'forming',
    actors: [
      p('au30a', 410, '#b45309', 'drink', ['چه پاییز گرم و رنگارنگی بود!'], { scarf: '#fde68a' }),
      p('au30b', 555, '#0369a1', 'wave', ['بیا بریم توپ‌بازی تو برف!'], { scarf: '#e0f2fe' }),
    ],
    props: [pr('au30-bn', 'bench', 480, 272, ['نیمکتی که منتظر برف جدیده!'])],
    env: { l: 'خداحافظ نارنجی و طلایی!', r: 'سلام سفید و آروم!', k: 'دریاچه کم‌کم یخ می‌زنه.', s: 'غروب باشکوه آخر پاییز!' },
  },
]);

export const SEASONAL_STORIES: Record<SeasonId, StoryChapter[]> = {
  winter: WINTER_CHAPTERS,
  spring: SPRING_CHAPTERS,
  summer: SUMMER_CHAPTERS,
  autumn: AUTUMN_CHAPTERS,
};

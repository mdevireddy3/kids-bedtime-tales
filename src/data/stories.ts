export type StoryId =
  | 'cover'
  | 'ganesha'
  | 'krishna'
  | 'hanuman'
  | 'rama'
  | 'prahlada'
  | 'yudhishthira'
  | 'back';

export type AccentTone = 'pink' | 'teal' | 'gold' | 'purple';

export interface StoryCard {
  label: string;
  text: string;
  tone: AccentTone;
}

export interface StoryPage {
  id: StoryId;
  pageNumber: number;
  imageSrc: string;
  title: string;
  subtitle: string;
  shortLabel: string;
  altText: string;
  accentTone: AccentTone;
  cards: StoryCard[];
  moral?: string;
  attribution?: string;
  narrationScript: string;
}

export const STORIES: StoryPage[] = [
  {
    id: 'cover',
    pageNumber: 1,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/CoverPage_4b6defdf.jpg`,
    title: 'Candy-Colored Bedtime Tales',
    subtitle: 'Timeless Stories of Kindness, Wisdom & Courage',
    shortLabel: 'Cover',
    altText:
      'Cover of Candy-Colored Bedtime Tales showing young Bheema with a royal drum, little Ganesha holding a golden mango, baby Krishna smiling with a peacock feather, and little Hanuman waving beside a mouse and peacock.',
    accentTone: 'pink',
    cards: [
      {
        label: 'Welcome',
        text: 'Timeless Stories of Kindness, Wisdom & Courage.',
        tone: 'teal',
      },
      {
        label: 'Collection',
        text: 'Traditional Indian Wisdom Tales Retold for Kids.',
        tone: 'pink',
      },
    ],
    attribution: 'Illustrated Storybook Collection',
    narrationScript:
      'Candy-Colored Bedtime Tales. Timeless Stories of Kindness, Wisdom, and Courage. Traditional Indian Wisdom Tales retold for kids. Illustrated Storybook Collection. Turn the page to begin!',
  },
  {
    id: 'ganesha',
    pageNumber: 2,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/Ganesha_Parents_are_Universe_d5006bf7.jpg`,
    title: 'The Circle of Love',
    subtitle: 'A Tale of Young Ganesha & Kartikeya',
    shortLabel: 'Ganesha',
    altText:
      'The Circle of Love storybook page with four panels illustrating Lord Shiva and Parvati offering a golden mango race, Kartikeya flying on his peacock, Ganesha walking lovingly around his parents, and Shiva and Parvati awarding the golden mango to Ganesha.',
    accentTone: 'gold',
    cards: [
      {
        label: '1. The Great Race',
        text: 'Lord Shiva and Parvati hold a golden mango. "Whoever circles the universe first wins this prize!"',
        tone: 'pink',
      },
      {
        label: '2. Kartikeya Flies Off',
        text: 'Kartikeya zooms around the planets on his peacock. Ganesha stops and thinks carefully.',
        tone: 'gold',
      },
      {
        label: "3. Ganesha's Clever Walk",
        text: 'Ganesha walks lovingly around his parents. "You both are my whole universe!"',
        tone: 'purple',
      },
      {
        label: '4. The Golden Prize',
        text: 'Shiva and Parvati proudly award the golden fruit to Ganesha for his wisdom and love.',
        tone: 'teal',
      },
    ],
    moral: 'Our parents are our whole universe.',
    attribution: 'Adapted from traditional Puranic retellings (Shiva Purana).',
    narrationScript:
      'The Circle of Love. A Tale of Young Ganesha and Kartikeya. One: The Great Race. Lord Shiva and Parvati hold a golden mango. Whoever circles the universe first wins this prize! Two: Kartikeya Flies Off. Kartikeya zooms around the planets on his peacock. Ganesha stops and thinks carefully. Three: Ganesha\'s Clever Walk. Ganesha walks lovingly around his parents. You both are my whole universe! Four: The Golden Prize. Shiva and Parvati proudly award the golden fruit to Ganesha for his wisdom and love. Moral: Our parents are our whole universe.',
  },
  {
    id: 'krishna',
    pageNumber: 3,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/Krishna_BigWonders_69ce4272.jpg`,
    title: 'The Universe in a Mouth',
    subtitle: 'A Tale of Little Krishna & Yashoda',
    shortLabel: 'Krishna',
    altText:
      'The Universe in a Mouth storybook page with four panels showing little Krishna playing in the yard, Mother Yashoda asking if he ate mud, Yashoda seeing glowing stars, planets, and galaxies inside Krishna\'s open mouth, and a warm loving hug.',
    accentTone: 'purple',
    cards: [
      {
        label: '1. Playing in the Yard',
        text: 'Little Krishna plays outside with his friends. Soon, his friends tease, "Krishna is eating dirt from the ground!"',
        tone: 'pink',
      },
      {
        label: '2. Mother Yashoda Asks',
        text: 'Mother Yashoda rushes over and asks, "Did you eat mud, Krishna?" He shakes his head innocently.',
        tone: 'gold',
      },
      {
        label: '3. A Cosmic Surprise',
        text: 'Yashoda says, "Open your mouth!" Inside, she sees the whole universe—stars, planets, and galaxies glowing!',
        tone: 'purple',
      },
      {
        label: '4. A Warm Hug',
        text: 'Yashoda realizes her little son is divine, but above all, she loves him with all her heart.',
        tone: 'teal',
      },
    ],
    moral: 'Big wonders can hide in the smallest places.',
    attribution: 'Adapted from traditional Puranic retellings (Bhagavata Purana).',
    narrationScript:
      'The Universe in a Mouth. A Tale of Little Krishna and Yashoda. One: Playing in the Yard. Little Krishna plays outside with his friends. Soon, his friends tease, Krishna is eating dirt from the ground! Two: Mother Yashoda Asks. Mother Yashoda rushes over and asks, Did you eat mud, Krishna? He shakes his head innocently. Three: A Cosmic Surprise. Yashoda says, Open your mouth! Inside, she sees the whole universe — stars, planets, and galaxies glowing! Four: A Warm Hug. Yashoda realizes her little son is divine, but above all, she loves him with all her heart. Moral: Big wonders can hide in the smallest places.',
  },
  {
    id: 'hanuman',
    pageNumber: 4,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/Hanuman_TrueStrength_18bcf979.jpg`,
    title: 'The Leap for the Sun',
    subtitle: 'A Tale of Little Hanuman',
    shortLabel: 'Hanuman',
    altText:
      'The Leap for the Sun storybook page with four panels depicting little Hanuman mistaking the rising sun for a mango, leaping happily into the sky, being gently guided back to his mother Anjana by Surya and Indra, and receiving blessings of strength, courage, and kindness.',
    accentTone: 'teal',
    cards: [
      {
        label: '1. A Yummy Mistake',
        text: "Little Hanuman wakes up very hungry. He spots the bright rising sun and thinks it's a giant, sweet mango!",
        tone: 'pink',
      },
      {
        label: '2. Flying to the Sky',
        text: 'With a mighty leap, the brave little monkey flies high into the sky to catch his "fruit"!',
        tone: 'gold',
      },
      {
        label: '3. A Gentle Lesson',
        text: 'The Sun God and Indra gently guide little Hanuman safely back down to his loving mother Anjana.',
        tone: 'purple',
      },
      {
        label: '4. Blessed with Strength',
        text: 'The gods bless Hanuman with extraordinary power, courage, and a heart full of kindness.',
        tone: 'teal',
      },
    ],
    moral: 'True strength is guided by wisdom and kindness.',
    attribution: 'Adapted from traditional retellings (Valmiki Ramayana & Puranas).',
    narrationScript:
      'The Leap for the Sun. A Tale of Little Hanuman. One: A Yummy Mistake. Little Hanuman wakes up very hungry. He spots the bright rising sun and thinks it\'s a giant, sweet mango! Two: Flying to the Sky. With a mighty leap, the brave little monkey flies high into the sky to catch his fruit! Three: A Gentle Lesson. The Sun God and Indra gently guide little Hanuman safely back down to his loving mother Anjana. Four: Blessed with Strength. The gods bless Hanuman with extraordinary power, courage, and a heart full of kindness. Moral: True strength is guided by wisdom and kindness.',
  },
  {
    id: 'rama',
    pageNumber: 5,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/Rama_Creativity_4dd7e947.jpg`,
    title: 'The Moon in the Water',
    subtitle: 'A Tale of Little Rama & Dasharatha',
    shortLabel: 'Rama',
    altText:
      'The Moon in the Water storybook page with four panels showing little Rama pointing at the full moon, minister Sumantra bringing a golden bowl of clear water to King Dasharatha, Rama laughing at the moon reflection inside the bowl, and peacefully falling asleep hugging his father.',
    accentTone: 'purple',
    cards: [
      {
        label: '1. Crying for the Moon',
        text: 'Little Rama points up at the night sky and cries because he wants to hold the bright full moon.',
        tone: 'pink',
      },
      {
        label: '2. A Clever Idea',
        text: 'Wise minister Sumantra brings a golden bowl filled with clear water to King Dasharatha.',
        tone: 'gold',
      },
      {
        label: '3. Catching the Moon',
        text: 'Rama laughs with delight when he sees the moon glowing right inside the bowl of water!',
        tone: 'purple',
      },
      {
        label: '4. Sweet Sleep',
        text: 'Happy little Rama hugs his father tightly and falls asleep peacefully with his moon.',
        tone: 'teal',
      },
    ],
    moral: 'A little creativity can solve big problems.',
    attribution: 'Adapted from traditional retellings (Ramcharitmanas & Puranas).',
    narrationScript:
      'The Moon in the Water. A Tale of Little Rama and Dasharatha. One: Crying for the Moon. Little Rama points up at the night sky and cries because he wants to hold the bright full moon. Two: A Clever Idea. Wise minister Sumantra brings a golden bowl filled with clear water to King Dasharatha. Three: Catching the Moon. Rama laughs with delight when he sees the moon glowing right inside the bowl of water! Four: Sweet Sleep. Happy little Rama hugs his father tightly and falls asleep peacefully with his moon. Moral: A little creativity can solve big problems.',
  },
  {
    id: 'prahlada',
    pageNumber: 6,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/Prahlada_Kindness_8d8dca12.jpg`,
    title: 'Faith in Every Pillar',
    subtitle: 'A Tale of Little Prahlada',
    shortLabel: 'Prahlada',
    altText:
      'Faith in Every Pillar storybook page with four panels illustrating little Prince Prahlada praying kindly, King Hiranyakashipu pointing angrily at a pillar, gentle lion-faced Narasimha appearing from the pillar, and Narasimha smiling warmly as he protects Prahlada under showering flowers.',
    accentTone: 'gold',
    cards: [
      {
        label: '1. A Kind Heart',
        text: 'Little Prince Prahlada prays with love and kindness, believing God lives everywhere.',
        tone: 'pink',
      },
      {
        label: '2. The Angry King',
        text: 'King Hiranyakashipu points angrily at a palace pillar and asks, "Is God inside this stone?"',
        tone: 'gold',
      },
      {
        label: '3. A Roaring Surprise',
        text: 'Prahlada nods calmly. Suddenly, the pillar bursts open and gentle lion-faced Narasimha appears!',
        tone: 'purple',
      },
      {
        label: '4. Courage & Peace',
        text: 'Narasimha protects little Prahlada with a warm smile as flowers shower from above.',
        tone: 'teal',
      },
    ],
    moral: 'Kindness and truth give us true courage.',
    attribution: 'Adapted from traditional Puranic retellings (Bhagavata Purana).',
    narrationScript:
      'Faith in Every Pillar. A Tale of Little Prahlada. One: A Kind Heart. Little Prince Prahlada prays with love and kindness, believing God lives everywhere. Two: The Angry King. King Hiranyakashipu points angrily at a palace pillar and asks, Is God inside this stone? Three: A Roaring Surprise. Prahlada nods calmly. Suddenly, the pillar bursts open and gentle lion-faced Narasimha appears! Four: Courage and Peace. Narasimha protects little Prahlada with a warm smile as flowers shower from above. Moral: Kindness and truth give us true courage.',
  },
  {
    id: 'yudhishthira',
    pageNumber: 7,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/Yudhishthira_NeverWait_bdf80593.jpg`,
    title: 'The Drumbeat of Today',
    subtitle: 'A Tale of Yudhishthira & Bheema',
    shortLabel: 'Yudhishthira',
    altText:
      'The Drumbeat of Today storybook page with four panels illustrating a Brahmin asking King Yudhishthira for help at sunset, Bheema beating the royal victory drum, Bheema sharing wisdom about tomorrow with an hourglass, and Yudhishthira giving the gift immediately that night.',
    accentTone: 'pink',
    cards: [
      {
        label: '1. The Evening Request',
        text: 'At sunset, a poor Brahmin asks for help for his daughter\'s wedding. King Yudhishthira says, "Come back tomorrow morning."',
        tone: 'pink',
      },
      {
        label: '2. The Victory Drum',
        text: 'Hearing this, Bheema loudly beats the royal victory drums. "BOOM! BOOM!"',
        tone: 'gold',
      },
      {
        label: "3. Bheema's Wisdom",
        text: 'Bheema explains: "You assume both of you will still be alive tomorrow! Nobody knows what tomorrow brings."',
        tone: 'purple',
      },
      {
        label: '4. Kindness Today',
        text: 'Realizing Bheema is right, King Yudhishthira gives the gift immediately tonight.',
        tone: 'teal',
      },
    ],
    moral: 'Never wait until tomorrow to do something kind today.',
    attribution:
      'Adapted from traditional retellings in the Varaha Purana & Mahabharata Tatparya Nirnaya.',
    narrationScript:
      'The Drumbeat of Today. A Tale of Yudhishthira and Bheema. One: The Evening Request. At sunset, a poor Brahmin asks for help for his daughter\'s wedding. King Yudhishthira says, Come back tomorrow morning. Two: The Victory Drum. Hearing this, Bheema loudly beats the royal victory drums. Boom! Boom! Three: Bheema\'s Wisdom. Bheema explains: You assume both of you will still be alive tomorrow! Nobody knows what tomorrow brings. Four: Kindness Today. Realizing Bheema is right, King Yudhishthira gives the gift immediately tonight. Moral: Never wait until tomorrow to do something kind today.',
  },
  {
    id: 'back',
    pageNumber: 8,
    imageSrc: `${import.meta.env.BASE_URL}assets/aistudio/BackPage_2e26f4a2.jpg`,
    title: 'Sweet Dreams & Good Deeds',
    subtitle: 'Bedtime Reflection',
    shortLabel: 'Reflection',
    altText:
      'Sweet Dreams and Good Deeds bedtime reflection back page with three gentle questions beside a golden heart, smiling star, and cheerful sun, above a sleeping crescent moon on clouds.',
    accentTone: 'teal',
    cards: [
      {
        label: '1. Kindness',
        text: 'Did I do something kind today?',
        tone: 'gold',
      },
      {
        label: '2. Love & Respect',
        text: 'Did I show love and respect to my parents?',
        tone: 'pink',
      },
      {
        label: '3. Curiosity & Courage',
        text: 'Did I stay curious, brave, and gentle?',
        tone: 'teal',
      },
    ],
    moral: 'The End — Until Our Next Story!',
    attribution:
      'Candy-Colored Bedtime Tales · A Collection of Timeless Wisdom & Kindness',
    narrationScript:
      'Sweet Dreams and Good Deeds. Bedtime Reflection. One: Did I do something kind today? Two: Did I show love and respect to my parents? Three: Did I stay curious, brave, and gentle? The End — until our next story! Goodnight.',
  },
];

export const TOTAL_PAGES = STORIES.length;
export const TOTAL_SPREADS = Math.ceil(TOTAL_PAGES / 2) + 1;

export function pageToSpread(pageIndex: number): number {
  if (pageIndex <= 0) return 0;
  if (pageIndex >= TOTAL_PAGES - 1) return TOTAL_SPREADS - 1;
  return Math.ceil(pageIndex / 2);
}

export function spreadToPages(spreadIndex: number): number[] {
  if (spreadIndex <= 0) return [0];
  if (spreadIndex >= TOTAL_SPREADS - 1) return [TOTAL_PAGES - 1];
  const left = spreadIndex * 2 - 1;
  const right = left + 1;
  return right < TOTAL_PAGES - 1 ? [left, right] : [left];
}

export function spreadToPrimaryPage(spreadIndex: number): number {
  if (spreadIndex <= 0) return 0;
  if (spreadIndex >= TOTAL_SPREADS - 1) return TOTAL_PAGES - 1;
  return spreadIndex * 2 - 1;
}

export function getStoryById(id: string): StoryPage | undefined {
  return STORIES.find((s) => s.id === id);
}

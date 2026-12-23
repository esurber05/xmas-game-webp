// =====================================================================
//  QUIZ: the fill-in-the-blank questions the three columns ask at the witch's tower.
//
//  title     - shown above the column's questions
//  intro     - what's said the first time she touches that column
//  questions - ask:    the question. ____ (four underscores) is the blank she types in
//              answer: the right answer. Capitals, accents and "the" don't matter,
//                      and a small spelling slip still counts
//              also:   other answers that count too (optional)
//              hint:   shown after two wrong tries (optional)
//              image:  a picture to show next to the question (optional)
//  Each column can have more than one question: it's done when all of its are answered.
// =====================================================================
window.QUIZ = [
  // Left column
  {
    title: 'The Column of Shapes',
    intro: [{ text: 'The column hums with old magic. "I guard the shapes of the lands. Look closely, and speak true..."' }],
    questions: [
      {
        ask: 'Behold! From desert sand and ocean mist, I conjure the shape of a land. Speak its name: ____',
        answer: 'Mauritania', image: 'assets/quiz/mauritania.png',
        hint: 'The mist whispers... it lies in West Africa, where the Sahara meets the Atlantic, and it begins with M.',
      },
    ],
  },
  // Middle column
  {
    title: 'The Column of Secrets',
    intro: [{ text: 'The column hums with old magic. "I guard the secrets of hidden kingdoms. Think well, and speak true..."' }],
    questions: [
      {
        ask: 'By an ancient charm, this African country is surrounded on every side by only one other country. The hidden kingdom is ____',
        answer: 'Lesotho',
        hint: 'The mist whispers... this mountain kingdom sits inside South Africa, and it begins with L.',
      },
    ],
  },
  // Right column
  {
    title: 'The Column of Crossings',
    intro: [{ text: 'The column hums with old magic. "I guard the places where worlds meet. Choose wisely, and speak true..."' }],
    questions: [
      {
        ask: 'One enchanted city stands with a foot on two continents at once. It is the largest city in the country of ____',
        answer: 'Turkey', also: ['Türkiye'],
        hint: 'The mist whispers... the city is Istanbul, and the country shares its name with a bird.',
      },
    ],
  },
];

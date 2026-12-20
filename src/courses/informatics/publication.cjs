const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
function lessonMaterial(grade, lesson, filename) {
  return [
    `lessons/grade-${grade}/materials/lesson-${lesson}/${filename}`,
    `assets/informatics/grade-${grade}/lesson-${lesson}/${filename}`,
  ];
}
exports.publicationFiles = () =>
  [
    ['shared/styles/info.css', 'css/info.css'],
    [
      'lessons/grade-4/materials/class-rules.docx',
      'assets/informatics/grade-4/Прізвище_документ.docx',
    ],
    [
      'lessons/grade-4/materials/class-rules.png',
      'assets/informatics/grade-4/class-rules.png',
    ],
    lessonMaterial(3, 15, 'Прізвище_оголошення.docx'),
    lessonMaterial(3, 15, 'origami.png'),
    lessonMaterial(4, 15, 'Прізвище_документ.docx'),
    lessonMaterial(4, 15, 'illustrated-rules.png'),
    ['shared/styles/projector.css', 'css/info/projector.css'],
    ['tools/keyboard/styles/index.css', 'css/info/keyboard.css'],
    ['tools/windows/styles/index.css', 'css/info/win.css'],
    ['tools/paint/workshop.css', 'css/info/paint.css'],
  ].map(([source, destination]) => ({
    source: path.join(__dirname, source),
    destination: path.join(root, 'dist', destination),
  }));

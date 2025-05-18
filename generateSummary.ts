import * as fs from 'fs';
import * as path from 'path';

// Путь к папке src
const SRC_DIR = path.resolve(__dirname, 'src');
// Имя файла для сохранения результата
const OUTPUT_FILE = path.resolve(__dirname, 'srcSummary.txt');

// Список файлов и папок, которые нужно игнорировать
const IGNORED_PATHS = [
  'src/utils/validateTelegram.ts',
  'src/config',
  'src/interfaces',
  'src/types',
  'src/routes/devRoutes.ts',
];

// Функция проверки, нужно ли игнорировать путь
function shouldIgnore(filePath: string): boolean {
  return IGNORED_PATHS.some((ignoredPath) => {
    const absoluteIgnoredPath = path.resolve(__dirname, ignoredPath);
    return filePath.startsWith(absoluteIgnoredPath);
  });
}

// Рекурсивно обходит директорию и собирает пути к файлам
function getAllFiles(dirPath: string, filesArray: string[] = []): string[] {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);

    if (file === '.DS_Store' || shouldIgnore(fullPath)) return; // Пропускаем ненужные файлы и папки

    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, filesArray); // Если папка, обходим её рекурсивно
    } else {
      filesArray.push(fullPath); // Если файл, добавляем его путь
    }
  });

  return filesArray;
}

// Генерация описания файлов
function generateFileSummary() {
  const allFiles = getAllFiles(SRC_DIR); // Получаем список всех файлов в папке src
  const summaryParts: string[] = []; // Массив для накопления итогового текста

  allFiles.forEach((filePath) => {
    const relativePath = path.relative(SRC_DIR, filePath); // Путь относительно src
    const fileContent = fs.readFileSync(filePath, 'utf-8'); // Читаем содержимое файла

    // Добавляем в массив заголовок с путем и содержимое файла
    summaryParts.push(`// Path: /src/${relativePath}\n`);
    summaryParts.push(fileContent);
    summaryParts.push('\n\n'); // Разделяем файлы пустой строкой
  });

  // Сохраняем итоговый текст в файл
  fs.writeFileSync(OUTPUT_FILE, summaryParts.join(''), 'utf-8');
  console.log(`Summary saved to ${OUTPUT_FILE}`);
}

// Выполняем генерацию
generateFileSummary();

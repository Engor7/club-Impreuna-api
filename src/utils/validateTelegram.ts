import crypto from 'crypto';

/**
 * Проверяет валидность initData, полученного от Telegram
 * @param telegramInitData Строка с параметрами, переданными Telegram
 * @param botToken Токен бота из окружения (или иного источника)
 * @returns true, если данные валидны; иначе false
 */

type ValidateTelegramInitData = (telegramInitData: string, botToken: string) => boolean;

export const validateTelegramInitData: ValidateTelegramInitData = (
  telegramInitData: string,
  botToken: string
): boolean => {
  if (!botToken) {
    return false;
  }

  try {
    // Декодируем входные данные
    const decodedInitData: string = decodeURIComponent(telegramInitData);

    // Формируем ключ для HMAC
    const secret: Buffer = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();

    // Разбиваем на массив параметров
    const params: string[] = decodedInitData.split('&');

    // Ищем параметр вида 'hash='
    const hashIndex: number = params.findIndex((param: string): boolean => param.startsWith('hash='));
    if (hashIndex === -1) {
      return false;
    }

    // Извлекаем hash
    const [, hashValue] = params.splice(hashIndex, 1)[0].split('=');
    if (!hashValue) {
      return false;
    }

    // Сортируем оставшиеся параметры
    params.sort((a: string, b: string): number => a.localeCompare(b));

    // Формируем строку для проверки
    const dataCheckString: string = params.join('\n');

    // Считаем контрольную сумму
    const calculatedHash: string = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');

    // Сверяем хэши
    return calculatedHash === hashValue;
  } catch {
    // Любая ошибка — данные считаем невалидными
    return false;
  }
};

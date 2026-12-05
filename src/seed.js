// Демонстрационные данные для NordFlow Tasks (раздел 23 ТЗ)
import { addDays, nowISO, uid } from './utils.js'

const DAY = 86400000

const iso = (offsetDays, withTime = false) => {
  const d = new Date(Date.now() + offsetDays * DAY)
  if (withTime) return d.toISOString()
  return addDays(offsetDays)
}

const time = (offsetDays, hours = 0) =>
  new Date(Date.now() + offsetDays * DAY + hours * 3600000).toISOString()

export function buildSeed() {
  const users = [
    {
      id: 'u1', email: 'anna@nordflow.ru', password: 'demo123',
      firstName: 'Анна', lastName: 'Волкова', role: 'admin',
      position: 'Операционный директор', avatar: '', createdAt: iso(-180),
    },
    {
      id: 'u2', email: 'maxim@nordflow.ru', password: 'demo123',
      firstName: 'Максим', lastName: 'Орлов', role: 'manager',
      position: 'Руководитель проекта', avatar: '', createdAt: iso(-170),
    },
    {
      id: 'u3', email: 'elena@nordflow.ru', password: 'demo123',
      firstName: 'Елена', lastName: 'Соколова', role: 'employee',
      position: 'Дизайнер', avatar: '', createdAt: iso(-150),
    },
    {
      id: 'u4', email: 'ilya@nordflow.ru', password: 'demo123',
      firstName: 'Илья', lastName: 'Морозов', role: 'employee',
      position: 'Frontend-разработчик', avatar: '', createdAt: iso(-150),
    },
    {
      id: 'u5', email: 'victor@nordflow.ru', password: 'demo123',
      firstName: 'Виктор', lastName: 'Лебедев', role: 'employee',
      position: 'Backend-разработчик', avatar: '', createdAt: iso(-140),
    },
    {
      id: 'u6', email: 'olga@nordflow.ru', password: 'demo123',
      firstName: 'Ольга', lastName: 'Крылова', role: 'employee',
      position: 'Маркетолог', avatar: '', createdAt: iso(-130),
    },
    {
      id: 'u7', email: 'dmitry@nordflow.ru', password: 'demo123',
      firstName: 'Дмитрий', lastName: 'Фролов', role: 'employee',
      position: 'Тестировщик', avatar: '', createdAt: iso(-120),
    },
    {
      id: 'u8', email: 'maria@nordflow.ru', password: 'demo123',
      firstName: 'Мария', lastName: 'Белова', role: 'employee',
      position: 'Аналитик', avatar: '', createdAt: iso(-110),
    },
  ]

  const projects = [
    {
      id: 'p1',
      key: 'GRS',
      name: 'Разработка сайта для клиента «GreenStone»',
      description:
        'Корпоративный сайт для клиента GreenStone: дизайн, вёрстка, каталог товаров, интеграция с платёжной системой и запуск на боевом сервере.',
      leadId: 'u2',
      memberIds: ['u2', 'u3', 'u4', 'u5', 'u7', 'u8', 'u1'],
      startDate: iso(-60),
      dueDate: iso(30),
      status: 'active',
      allowEmployeeCreate: true,
      createdAt: iso(-60, true),
      updatedAt: time(-1),
    },
    {
      id: 'p2',
      key: 'ADV',
      name: 'Запуск рекламной кампании NordFlow',
      description:
        'Весенняя рекламная кампания NordFlow: стратегия, креативы для соцсетей, таргетинг, A/B-тесты и отчётность по результатам.',
      leadId: 'u1',
      memberIds: ['u1', 'u6', 'u8', 'u3', 'u7'],
      startDate: iso(-45),
      dueDate: iso(25),
      status: 'active',
      allowEmployeeCreate: false,
      createdAt: iso(-45, true),
      updatedAt: time(-2),
    },
    {
      id: 'p3',
      key: 'AUTO',
      name: 'Внутренняя автоматизация отдела продаж',
      description:
        'Аудит процессов продаж, интеграция с CRM, автоматическая выгрузка отчётов и обучение отдела продаж новым инструментам.',
      leadId: 'u2',
      memberIds: ['u2', 'u4', 'u5', 'u7', 'u8'],
      startDate: iso(-70),
      dueDate: iso(45),
      status: 'active',
      allowEmployeeCreate: true,
      createdAt: iso(-70, true),
      updatedAt: time(-3),
    },
  ]

  // [projectKey, номер, название, статус, приоритет, исполнитель, постановщик, дедлайн(дни), описание, теги]
  const rows = [
    ['GRS', 1, 'Исследование требований клиента', 'done', 'medium', 'u8', 'u2', -40, 'Провести интервью с заказчиком, зафиксовать требования и подготовить документ с перечнем функций первого релиза.', ['исследование']],
    ['GRS', 2, 'Прототип главной страницы', 'done', 'high', 'u3', 'u2', -32, 'Нарисовать кликабельный прототип главной страницы в Figma и согласовать его с заказчиком.', ['дизайн']],
    ['GRS', 3, 'Согласование дизайн-макетов', 'review', 'high', 'u3', 'u2', -1, 'Подготовить финальные макеты всех ключевых экранов и получить визу от заказчика.', ['дизайн', 'клиент']],
    ['GRS', 4, 'Настройка CI-пайплайна', 'in_progress', 'medium', 'u5', 'u2', 5, 'Настроить автоматическую сборку и прогон тестов на каждый коммит в ветке main.', ['инфраструктура']],
    ['GRS', 5, 'Вёрстка главной страницы', 'in_progress', 'high', 'u4', 'u2', 1, 'Сверстать главную страницу по макету, адаптив для планшетов и смартфонов, тёмная тема.', ['frontend']],
    ['GRS', 6, 'Реализация каталога товаров', 'planned', 'high', 'u4', 'u2', 10, 'Страница каталога с фильтрами, сортировкой и пагинацией.', ['frontend']],
    ['GRS', 7, 'Интеграция с платёжной системой', 'planned', 'critical', 'u5', 'u2', 14, 'Подключить эквайринг, тестовые платежи и вебхуки о статусе оплаты.', ['backend', 'интеграции']],
    ['GRS', 8, 'Написание тестов для корзины', 'backlog', 'medium', 'u7', 'u2', 18, 'Покрыть сценарии корзины: добавление, удаление, применение промокода.', ['qa']],
    ['GRS', 9, 'Оптимизация изображений', 'backlog', 'low', 'u3', 'u2', 21, 'Подготовить уменьшенные версии изображений и включить lazy loading.', ['дизайн', 'performance']],
    ['GRS', 10, 'Исправление ошибок после демонстрации', 'in_progress', 'critical', 'u4', 'u2', -2, 'Исправить замечания после демонстрации заказчику: меню на смартфоне, шрифты, форма обратной связи.', ['bug', 'frontend']],
    ['GRS', 11, 'Подготовка контента для лендинга', 'planned', 'low', 'u8', 'u1', -1, 'Написать тексты блоков лендинга и передать их дизайнеру.', ['контент']],
    ['GRS', 12, 'Регрессионное тестирование релиза', 'backlog', 'medium', 'u7', 'u2', 25, 'Прогнать чек-лист по всем ключевым сценариям перед релизом.', ['qa']],
    ['GRS', 13, 'Перенос сайта на боевой сервер', 'backlog', 'high', 'u5', 'u2', 30, 'Развернуть релиз на боевом сервере, настроить домен и SSL.', ['инфраструктура']],
    ['GRS', 14, 'Согласование договора с заказчиком GreenStone', 'review', 'medium', 'u1', 'u2', -1, 'Свести правки юристов, согласовать приложения и подписать договор на второй этап работ.', ['документы', 'клиент']],
    ['GRS', 15, 'Подготовка демонстрации заказчику', 'in_progress', 'medium', 'u2', 'u1', 3, 'Собрать сценарий демо, подготовить презентацию и прототип новых экранов.', ['демо', 'клиент']],

    ['ADV', 1, 'Стратегия рекламной кампании', 'done', 'high', 'u6', 'u1', -25, 'Определить цели, каналы, бюджет и KPI кампании.', ['стратегия']],
    ['ADV', 2, 'Аудит целевой аудитории', 'done', 'medium', 'u8', 'u1', -20, 'Сегментировать аудиторию и оценить размер каждого сегмента.', ['аналитика']],
    ['ADV', 3, 'Брифинг на баннеры', 'review', 'medium', 'u6', 'u1', -1, 'Подготовить бриф для дизайнера на серию баннеров.', ['бриф']],
    ['ADV', 4, 'Дизайн баннеров для соцсетей', 'in_progress', 'high', 'u3', 'u6', 0, 'Сделать набор баннеров 1:1 и 9:16 для VK и Telegram-каналов.', ['дизайн']],
    ['ADV', 5, 'Настройка таргетинга', 'planned', 'critical', 'u6', 'u1', 7, 'Собрать аудитории, настроить кампании и ограничения по бюджету.', ['таргетинг']],
    ['ADV', 6, 'A/B-тесты рекламных объявлений', 'backlog', 'medium', 'u8', 'u1', 12, 'Подготовить варианты объявлений и план теста.', ['аналитика', 'тесты']],
    ['ADV', 7, 'Сбор аналитики и отчётность', 'backlog', 'low', 'u8', 'u1', 20, 'Настроить дашборд с ключевыми метриками кампании.', ['аналитика']],
    ['ADV', 8, 'Креативы для email-рассылки', 'planned', 'low', 'u6', 'u1', -3, 'Подготовить три варианта письма для базы подписчиков.', ['контент']],
    ['ADV', 9, 'Проверка рекламных креативов', 'in_progress', 'medium', 'u7', 'u6', 4, 'Проверить креативы на соответствие брендбуку и требованиям площадок.', ['qa']],
    ['ADV', 10, 'Согласование бюджета рекламной кампании', 'in_progress', 'high', 'u1', 'u6', 2, 'Согласовать распределение бюджета по каналам с финансовым отделом и зафиксировать лимиты.', ['бюджет']],

    ['AUTO', 1, 'Аудит процессов отдела продаж', 'done', 'medium', 'u8', 'u2', -30, 'Описать текущие процессы и найти узкие места.', ['аналитика']],
    ['AUTO', 2, 'Техническое задание на CRM-интеграцию', 'done', 'high', 'u8', 'u2', -18, 'Подготовить ТЗ на интеграцию сайта с CRM компании.', ['документация']],
    ['AUTO', 3, 'Разработка API для CRM', 'in_progress', 'critical', 'u5', 'u2', 6, 'Реализовать REST API для передачи заявок в CRM с авторизацией и логами.', ['backend']],
    ['AUTO', 4, 'Форма заявки для менеджеров', 'planned', 'high', 'u4', 'u2', 9, 'Внутренняя форма создания заявки с валидацией и автосохранением.', ['frontend']],
    ['AUTO', 5, 'Автоматическая выгрузка отчётов', 'backlog', 'medium', 'u5', 'u2', 16, 'Ежедневная выгрузка отчётов о заявках в Google Sheets.', ['backend', 'автоматизация']],
    ['AUTO', 6, 'Тестирование интеграции с CRM', 'backlog', 'high', 'u7', 'u2', 22, 'Проверить все сценарии обмена данными, включая ошибки и повторные попытки.', ['qa']],
    ['AUTO', 7, 'Обучение отдела продаж', 'backlog', 'low', 'u8', 'u2', 28, 'Провести воркушку и записать короткие инструкции.', ['обучение']],
    ['AUTO', 8, 'Рефакторинг вебхуков', 'in_progress', 'low', 'u5', 'u2', -5, 'Привести обработку вебхуков к единому виду, добавить повторные попытки.', ['backend', 'технический долг']],
    ['AUTO', 9, 'Синхронизация сроков с отделом продаж', 'planned', 'low', 'u2', 'u8', 12, 'Согласовать календарь запуска интеграции с командой продаж и зафиксировать контрольные точки.', ['процессы']],
  ]

  const tasks = rows.map(([key, num, title, status, priority, assigneeId, reporterId, dl, description, tags]) => {
    const project = projects.find((p) => p.key === key)
    const created = iso(Math.min(dl - 12, -2), true)
    const task = {
      id: uid('t'),
      key: `${key}-${num}`,
      title,
      description,
      projectId: project.id,
      status,
      priority,
      assigneeId,
      reporterId,
      createdAt: created,
      deadline: iso(dl),
      tags,
      attachments: [],
      comments: [],
      history: [
        { id: uid('h'), actorId: reporterId, text: 'создал(а) задачу', createdAt: created },
      ],
      updatedAt: created,
    }
    return task
  })

  const T = (k) => tasks.find((t) => t.key === k)

  const addComment = (key, authorId, text, dayOffset) => {
    T(key).comments.push({
      id: uid('c'),
      authorId,
      text,
      createdAt: time(dayOffset, 3),
      editedAt: null,
    })
  }

  const addHistory = (key, actorId, text, dayOffset) => {
    T(key).history.push({ id: uid('h'), actorId, text, createdAt: time(dayOffset, 2) })
    T(key).updatedAt = time(dayOffset, 2)
  }

  // Комментарии
  addComment('GRS-10', 'u4', 'Исправил меню на смартфоне и поля формы. Проверьте, пожалуйста, на iPhone.', -1)
  addComment('GRS-10', 'u2', 'Илья, добавь, пожалуйста, ещё увеличение тач-целей для кнопок — жалуются на планшетах.', -1)
  addComment('GRS-10', 'u7', 'Проверил на Android и iPad — большинство замечаний закрыто, осталось два по шрифтам.', 0)
  addComment('GRS-5', 'u3', 'Макет обновлён, отдала новую версию в фигме, ссылка в описании задачи.', -2)
  addComment('GRS-5', 'u4', 'Принято, вёрстка почти готова, сегодня закрою футер.', -1)
  addComment('GRS-3', 'u1', 'Макеты почти согласованы, ждём финальное визу от заказчика по каталогу.', -1)
  addComment('ADV-4', 'u6', 'Нужны варианты и для сторис 9:16, приоритетный — баннер с акцией.', -1)
  addComment('ADV-4', 'u3', 'Сделаю оба варианта сегодня вечером, к утру будут в фигме.', 0)
  addComment('AUTO-3', 'u5', 'Черновик API готов, добавил авторизацию по ключу и логи запросов.', -2)
  addComment('AUTO-3', 'u2', 'Отлично. Параллельно начинай тестовый стенд, Дмитрий будет готовить сценарии.', -1)
  addComment('GRS-7', 'u5', 'Получил тестовые ключи эквайринга, начну с вебхуков о статусе оплаты.', -1)
  addComment('ADV-8', 'u6', 'Тексты писем готовы, дизайн — после завершения баннеров.', -2)
  addComment('GRS-14', 'u2', 'Юристы прислали правки по пункту 4.2 — обнови, пожалуйста, версию договора.', -1)
  addComment('GRS-14', 'u1', 'Приняла, обновляю документ и отправляю заказчику на подпись.', -1)
  addComment('ADV-10', 'u6', 'Расчёт по каналам готов, жду подтверждение по Telegram Ads.', 0)

  // История изменений
  addHistory('GRS-5', 'u4', 'изменил(а) статус: Запланировано → В работе', -4)
  addHistory('GRS-10', 'u4', 'изменил(а) статус: Бэклог → В работе', -2)
  addHistory('GRS-10', 'u2', 'изменил(а) дедлайн: 0 → -2 дня (по результатам демонстрации)', -2)
  addHistory('GRS-3', 'u3', 'изменил(а) статус: В работе → На проверке', -1)
  addHistory('GRS-6', 'u2', 'назначил(а) исполнителя: Илья Морозов', -6)
  addHistory('ADV-4', 'u6', 'изменил(а) приоритет: Средний → Высокий', -3)
  addHistory('ADV-9', 'u7', 'изменил(а) статус: Запланировано → В работе', -2)
  addHistory('AUTO-3', 'u5', 'изменил(а) статус: Запланировано → В работе', -5)
  addHistory('AUTO-8', 'u5', 'изменил(а) статус: Запланировано → В работе', -7)
  addHistory('GRS-11', 'u1', 'изменил(а) дедлайн: +3 дня → -1 день', -2)
  addHistory('ADV-8', 'u1', 'изменил(а) статус: Бэклог → Запланировано', -6)
  addHistory('GRS-14', 'u2', 'изменил(а) статус: В работе → На проверке', -1)
  addHistory('ADV-10', 'u1', 'изменил(а) статус: Запланировано → В работе', -3)
  addHistory('ADV-10', 'u6', 'обновил(а) описание: добавлен расчёт по каналам', -1)
  addHistory('GRS-15', 'u2', 'изменил(а) статус: Запланировано → В работе', -1)
  addComment('GRS-15', 'u1', 'Презентацию обнови к пятнице, заказчик попросил показать новый каталог.', -1)

  // Некоторые вложения (ссылки)
  T('GRS-2').attachments.push({ id: uid('a'), name: 'Прототип главной страницы (Figma)', url: 'https://www.figma.com/', kind: 'link' })
  T('GRS-5').attachments.push({ id: uid('a'), name: 'Макет v3 (Figma)', url: 'https://www.figma.com/', kind: 'link' })
  T('GRS-1').attachments.push({ id: uid('a'), name: 'Документ требований', url: 'https://www.notion.so/', kind: 'link' })
  T('AUTO-2').attachments.push({ id: uid('a'), name: 'ТЗ на интеграцию с CRM', url: 'https://docs.google.com/', kind: 'link' })

  // Уведомления
  const notifications = []
  const notify = (userId, type, text, taskId, dayOffset) => {
    notifications.push({
      id: uid('n'),
      userId,
      type,
      text,
      taskId,
      read: dayOffset < -1,
      createdAt: time(dayOffset, 4),
    })
  }

  notify('u4', 'assignment', 'Вам назначена задача GRS-10 «Исправление ошибок после демонстрации»', T('GRS-10').id, -2)
  notify('u4', 'deadline', 'Дедлайн задачи GRS-5 «Вёрстка главной страницы» наступает завтра', T('GRS-5').id, -1)
  notify('u4', 'comment', 'Новый комментарий в задаче GRS-10: Дмитрий Фролов', T('GRS-10').id, 0)
  notify('u4', 'status', 'Статус задачи GRS-3 изменён: В работе → На проверке', T('GRS-3').id, -1)
  notify('u4', 'overdue', 'Задача GRS-10 просрочена: дедлайн был 2 дня назад', T('GRS-10').id, 0)
  notify('u3', 'comment', 'Новый комментарий в задаче ADV-4: Ольга Крылова', T('ADV-4').id, -1)
  notify('u3', 'assignment', 'Вам назначена задача ADV-4 «Дизайн баннеров для соцсетей»', T('ADV-4').id, -5)
  notify('u5', 'comment', 'Новый комментарий в задаче AUTO-3: Максим Орлов', T('AUTO-3').id, -1)
  notify('u5', 'overdue', 'Задача AUTO-8 «Рефакторинг вебхуков» просрочена: дедлайн был 5 дней назад', T('AUTO-8').id, -1)
  notify('u6', 'assignment', 'Вам назначена задача ADV-3 «Брифинг на баннеры»', T('ADV-3').id, -8)
  notify('u6', 'overdue', 'Задача ADV-8 «Креативы для email-рассылки» просрочена', T('ADV-8').id, -1)
  notify('u8', 'deadline', 'Дедлайн задачи GRS-11 «Подготовка контента для лендинга» просрочен', T('GRS-11').id, -1)
  notify('u2', 'status', 'Статус задачи GRS-3 изменён: В работе → На проверке', T('GRS-3').id, -1)
  notify('u7', 'assignment', 'Вам назначена задача ADV-9 «Проверка рекламных креативов»', T('ADV-9').id, -4)
  notify('u1', 'comment', 'Новый комментарий в задаче GRS-3: Елена Соколова', T('GRS-3').id, -1)
  notify('u1', 'assignment', 'Вам назначена задача GRS-14 «Согласование договора с заказчиком GreenStone»', T('GRS-14').id, -3)
  notify('u1', 'overdue', 'Задача GRS-14 просрочена: дедлайн был вчера', T('GRS-14').id, 0)
  notify('u6', 'comment', 'Новый комментарий в задаче ADV-10: Ольга Крылова', T('ADV-10').id, 0)

  return { users, projects, tasks, notifications }
}

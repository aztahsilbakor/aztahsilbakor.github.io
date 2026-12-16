// Опрос работодателей: потребности рынка труда — тестовая версия.
// Чтобы изменить вопросы, правьте этот файл. Поле id становится названием столбца в Google Таблице.
// Типы: text, number, one (один ответ), many (несколько ответов), scale (1–5), note (просто текст).
// show: (a) => условие показа вопроса; a — уже данные ответы.

const YESNO = [['1', 'Да'], ['0', 'Нет']];
const SCALE5 = ['Очень плохо', 'Плохо', 'Средне', 'Хорошо', 'Отлично'];

const SURVEY = {
  id: 'employers_lm_test',
  version: '0.1',
  title: 'Опрос работодателей',
  subtitle: 'Потребности рынка труда · тестовая версия',
  sections: [
    {
      title: 'A. Интервью',
      questions: [
        { id: 'a1_interviewer', type: 'text', label: 'Код интервьюера', required: true, remember: true },
        { id: 'a2_region', type: 'one', label: 'Регион', required: true, options: [
          ['dushanbe', 'г. Душанбе'], ['sughd', 'Согдийская область'], ['khatlon', 'Хатлонская область'],
          ['gbao', 'ГБАО'], ['rrp', 'Районы республиканского подчинения']] },
        { id: 'a3_city', type: 'text', label: 'Город или район' },
        { id: 'a4_consent', type: 'one', label: 'Респондент согласен участвовать в опросе?', required: true, options: YESNO,
          hint: 'Прочитайте: «Опрос анонимный, ответы используются только в обобщённом виде».' },
      ],
    },
    {
      title: 'B. Предприятие',
      show: (a) => a.a4_consent === '1',
      questions: [
        { id: 'b1_sector', type: 'one', label: 'Основной вид деятельности', required: true, options: [
          ['agri', 'Сельское хозяйство'], ['manuf', 'Производство'], ['constr', 'Строительство'],
          ['trade', 'Торговля'], ['transport', 'Транспорт и логистика'], ['hotel', 'Гостиницы и общепит'],
          ['ict', 'ИКТ и связь'], ['finance', 'Финансы и банки'], ['educ', 'Образование'],
          ['health', 'Здравоохранение'], ['other', 'Другое']] },
        { id: 'b1_other', type: 'text', label: 'Укажите вид деятельности', show: (a) => a.b1_sector === 'other' },
        { id: 'b2_owner', type: 'one', label: 'Форма собственности', required: true, options: [
          ['private', 'Частная местная'], ['foreign', 'Иностранная или совместная'], ['state', 'Государственная']] },
        { id: 'b3_years', type: 'number', label: 'Сколько лет работает предприятие?', min: 0, max: 100 },
        { id: 'b4_staff', type: 'number', label: 'Сколько всего работников сейчас?', required: true, min: 1, max: 100000 },
        { id: 'b5_women', type: 'number', label: 'Из них женщин', min: 0, max: 100000,
          check: (v, a) => +v <= +a.b4_staff || 'Женщин не может быть больше, чем всех работников' },
        { id: 'b6_respondent', type: 'one', label: 'Должность респондента', options: [
          ['owner', 'Владелец или директор'], ['hr', 'Отдел кадров'], ['manager', 'Руководитель подразделения'], ['other', 'Другое']] },
      ],
    },
    {
      title: 'C. Найм и вакансии (последние 12 месяцев)',
      show: (a) => a.a4_consent === '1',
      questions: [
        { id: 'c1_hired', type: 'one', label: 'Нанимали ли вы новых работников?', required: true, options: YESNO },
        { id: 'c2_hired_n', type: 'number', label: 'Сколько человек наняли?', min: 1, max: 100000, show: (a) => a.c1_hired === '1' },
        { id: 'c3_vacancy', type: 'one', label: 'Были ли вакансии, которые трудно заполнить?', required: true, options: YESNO },
        { id: 'c4_hard_jobs', type: 'text', label: 'На какие должности труднее всего найти людей?', show: (a) => a.c3_vacancy === '1' },
        { id: 'c5_reasons', type: 'many', label: 'Почему их трудно заполнить?', show: (a) => a.c3_vacancy === '1', options: [
          ['few_applicants', 'Мало кандидатов'], ['skills', 'У кандидатов не хватает навыков'],
          ['experience', 'Нет опыта работы'], ['wages', 'Кандидатов не устраивает зарплата'],
          ['migration', 'Работники уезжают на заработки'], ['other', 'Другое']] },
      ],
    },
    {
      title: 'D. Навыки новых работников',
      show: (a) => a.a4_consent === '1',
      questions: [
        { id: 'd_note', type: 'note', label: 'Оцените, насколько хорошо развиты эти навыки у работников, которых вы нанимаете.' },
        { id: 'd1_reading', type: 'scale', label: 'Чтение и понимание текста', labels: SCALE5 },
        { id: 'd2_numeracy', type: 'scale', label: 'Счёт и работа с цифрами', labels: SCALE5 },
        { id: 'd3_digital', type: 'scale', label: 'Работа с компьютером и цифровыми сервисами', labels: SCALE5 },
        { id: 'd4_technical', type: 'scale', label: 'Профессиональные и технические навыки', labels: SCALE5 },
        { id: 'd5_problem', type: 'scale', label: 'Решение проблем', labels: SCALE5 },
        { id: 'd6_team', type: 'scale', label: 'Работа в команде и общение', labels: SCALE5 },
        { id: 'd7_discipline', type: 'scale', label: 'Ответственность и дисциплина', labels: SCALE5 },
        { id: 'd8_language', type: 'scale', label: 'Русский или английский язык', labels: SCALE5 },
        { id: 'd9_key', type: 'one', label: 'Какой навык для вас важнее всего при найме?', options: [
          ['technical', 'Профессиональные'], ['digital', 'Цифровые'], ['team', 'Работа в команде'],
          ['discipline', 'Ответственность'], ['language', 'Языки'], ['problem', 'Решение проблем']] },
      ],
    },
    {
      title: 'E. Выпускники',
      show: (a) => a.a4_consent === '1',
      questions: [
        { id: 'e1_tvet', type: 'one', label: 'Нанимали ли вы за последние 3 года выпускников колледжей или профлицеев?', options: YESNO },
        { id: 'e2_tvet_sat', type: 'scale', label: 'Насколько вы ими довольны?', labels: SCALE5, show: (a) => a.e1_tvet === '1' },
        { id: 'e3_uni', type: 'one', label: 'Нанимали ли вы за последние 3 года выпускников вузов?', options: YESNO },
        { id: 'e4_uni_sat', type: 'scale', label: 'Насколько вы ими довольны?', labels: SCALE5, show: (a) => a.e3_uni === '1' },
        { id: 'e5_link', type: 'one', label: 'Сотрудничаете ли вы с учебными заведениями (практика, стажировки)?', options: YESNO },
      ],
    },
    {
      title: 'F. Обучение работников',
      show: (a) => a.a4_consent === '1',
      questions: [
        { id: 'f1_training', type: 'one', label: 'Обучали ли вы работников за последние 12 месяцев?', required: true, options: YESNO },
        { id: 'f2_type', type: 'many', label: 'Какое обучение было?', show: (a) => a.f1_training === '1', options: [
          ['onjob', 'Наставничество на рабочем месте'], ['internal', 'Внутренние курсы'],
          ['external', 'Внешние курсы'], ['abroad', 'Обучение за рубежом']] },
        { id: 'f3_barrier', type: 'one', label: 'Что больше всего мешает обучать работников?', options: [
          ['cost', 'Дорого'], ['providers', 'Нет подходящих курсов'], ['turnover', 'Работники уходят после обучения'],
          ['time', 'Нет времени'], ['noneed', 'Нет необходимости']] },
      ],
    },
    {
      title: 'G. Планы',
      show: (a) => a.a4_consent === '1',
      questions: [
        { id: 'g1_plan', type: 'one', label: 'Как изменится число работников в ближайшие 2 года?', options: [
          ['up', 'Увеличится'], ['same', 'Останется прежним'], ['down', 'Уменьшится'], ['dk', 'Трудно сказать']] },
        { id: 'g2_future_skills', type: 'text', label: 'Какие навыки понадобятся вашим работникам в будущем?' },
        { id: 'g3_migration', type: 'scale', label: 'Насколько трудовая миграция мешает вам находить работников?',
          labels: ['Совсем не мешает', 'Немного', 'Средне', 'Сильно', 'Очень сильно'] },
        { id: 'g4_comment', type: 'text', label: 'Комментарий интервьюера', long: true },
      ],
    },
  ],
};

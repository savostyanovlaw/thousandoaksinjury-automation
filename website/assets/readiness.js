/* No form, persistence, network access or analytics. All state dies on pagehide. */
(() => {
  const panel = document.getElementById('steps');
  const ru = document.documentElement.lang === 'ru';
  const t = (en, rus) => ru ? rus : en;
  const kinds = [
    [t('Vehicle collision', 'Столкновение автомобилей'),
      t('Keep any exchange card, towing receipt and original dashcam file. Note the direction of travel for your own records.', 'Сохраните данные участников, квитанцию об эвакуации и исходную запись регистратора. Для себя отметьте направление движения.')],
    [t('Pedestrian incident', 'Наезд на пешехода'),
      t('If you remember the crossing, sketch the direction of travel and nearby landmarks from memory. Keep existing photos of the intersection.', 'По памяти отметьте на схеме переход, направление движения и ориентиры. Сохраните имеющиеся снимки перекрёстка.')],
    [t('Fall or unsafe property', 'Падение или опасное место'),
      t('Keep the receipt, entry ticket or reservation and note the specific aisle, entrance or walkway. Ask promptly about preserving camera footage.', 'Сохраните чек, билет или бронь. Отметьте конкретный ряд, вход или дорожку. Спросите о сохранении видеозаписей как можно раньше.')],
    [t('Dog bite', 'Укус собаки'),
      t('Set aside any animal control reference, owner contact details and vaccination information already supplied. Do not approach the animal.', 'Отложите номер обращения в службу контроля животных, имеющиеся контакты владельца и полученные сведения о прививках. Не приближайтесь к животному.')],
    [t('Other or unsure', 'Другое или пока не знаю'),
      t('Make a short private timeline from memory. Keep relevant messages and receipts in their original form.', 'Для себя запишите по памяти последовательность событий. Сохраните исходные сообщения и чеки.')]
  ];
  const records = [
    [t('Do you have an incident report or reference number?', 'Есть акт или номер отчёта?'),
      t('Keep the report or reference number with the agency or business name.', 'Сохраните отчёт или его номер вместе с названием ведомства или организации.'),
      t('Ask which agency or business may have a report. You can call without a copy.', 'Спросите, у какого ведомства или организации может быть акт. Можно позвонить и без него.')],
    [t('Do you have photos, video or witness details?', 'Есть фотографии, видео или контакты свидетелей?'),
      t('Back up unedited files. Keep any witness contact details private.', 'Сделайте копии исходных файлов. Не публикуйте контакты свидетелей.'),
      t('Note any cameras or witnesses you remember. Ask promptly how to preserve available recordings.', 'Вспомните, были ли поблизости камеры или свидетели. Спросите, как сохранить записи, пока они доступны.')],
    [t('Do you have insurance correspondence?', 'Есть переписка со страховой компанией?'),
      t('Keep letters, claim references and policy documents together, including any response requests.', 'Соберите письма, номера обращений, полисы и запросы, на которые нужно ответить.'),
      t('Ask which policies may matter. If correspondence arrives, keep the original and check for response dates.', 'Уточните, какие полисы могут иметь значение. Если поступит письмо, сохраните его и проверьте сроки ответа.')],
    [t('Are receipts or expense records available?', 'Есть чеки или документы о расходах?'),
      t('Organize existing bills, receipts and work absence records. Ask for a secure way to share medical records if needed.', 'Соберите имеющиеся счета, чеки и документы о пропущенных рабочих днях. При необходимости уточните безопасный способ передачи медицинских документов.'),
      t('Save receipts as they arrive. Ask which records would be useful before paying for copies.', 'Сохраняйте поступающие чеки. Прежде чем платить за копии, уточните, какие материалы пригодятся.')]
  ];
  const answers = [];
  let step = 0;
  function add(tag, text, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    panel.append(el);
    return el;
  }
  function button(label, action, cls = 'choice') {
    const el = add('button', label, cls);
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  function reset() { answers.length = 0; step = 0; }
  function show(focus = true) {
    panel.replaceChildren();
    const done = step > records.length;
    const progress = add('progress', '');
    progress.max = 5;
    progress.value = done ? 5 : step;
    progress.setAttribute('aria-label', t('Answers completed', 'Дано ответов'));
    const status = done ? t('Checklist ready', 'Список готов') : t('Question ', 'Вопрос ') + (step + 1) + ' / 5';
    add('p', status, 'eyebrow');
    const heading = add('h2', done ? t('Your preparation list', 'Ваш список') :
      step ? records[step - 1][0] : t('Which situation fits best?', 'Что ближе к вашей ситуации?'));
    heading.tabIndex = -1;
    heading.setAttribute('aria-label', status + '. ' + heading.textContent);
    if (done) {
      const list = add('ul', '');
      [kinds[answers[0]][1], ...records.map((row, i) => row[answers[i + 1] === 0 ? 1 : 2])].forEach(text => {
        const li = document.createElement('li');
        li.textContent = text;
        list.append(li);
      });
      add('p', t('No need to complete every item. The separate consultation form does not receive your answers.', 'Не обязательно собрать всё. Ответы не передаются в форму обращения.'));
      const cta = add('a', t('Free case review', 'Бесплатная консультация'), 'btn btn-primary');
      cta.href = ru ? '/ru/#contact' : '/#contact';
    } else {
      const options = step ? [t('Yes', 'Да'), t('No', 'Нет'), t('Not sure', 'Не знаю')] : kinds.map(k => k[0]);
      options.forEach((label, i) => {
        const el = button(label, () => { answers[step++] = i; show(); });
        if (i === answers[step]) el.setAttribute('aria-pressed', 'true');
      });
    }
    if (step) {
      button(t('← Back', '← Назад'), () => { step--; show(); }, 'back');
      button(t('Start over', 'Начать заново'), () => { reset(); show(); }, 'reset');
    }
    if (focus) {
      heading.focus({preventScroll: true});
      panel.scrollIntoView({block: 'nearest', behavior: 'instant'});
      if (heading.getBoundingClientRect().top < 90) panel.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  }
  show(false);
  window.addEventListener('pagehide', () => { reset(); show(false); });
})();

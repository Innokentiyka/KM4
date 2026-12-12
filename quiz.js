const WORD_BANK = {
  'cooling': 'охлаждение|охлаждать',
  'turbine': 'турбина',
  'fossil fuel': 'ископаемое топливо|ископаемые виды топлива|ископаемые топлива|горючее ископаемое',
  'access': 'доступ|доступ к',
  'negative charge': 'отрицательный заряд',
  'positive charge': 'положительный заряд',
  'carbon dioxide': 'углекислый газ|диоксид углерода|двуокись углерода|оксид углерода (iv)|оксид углерода 4',
  'emission': 'выброс|испускание|излучение|эмиссия|выбросы',
  'heating': 'нагрев|нагревание|отопление|обогрев|нагревать',
  'to convert': 'преобразовывать|превращать|преобразовать|превратить|конвертировать|переводить',
  'ionization': 'ионизация',
  'to regenerate': 'восстанавливать|восстановить|регенерировать|возобновлять|возрождать',
  'absorption': 'поглощение|абсорбция|впитывание',
  'pole': 'полюс',
  'petroleum': 'нефть|сырая нефть',
  'renewable': 'возобновляемый|возобновляемая|возобновляемое|восполняемый',
  'conductivity': 'проводимость|электропроводность|удельная проводимость|удельная электропроводность',
  'crystal': 'кристалл',
  'to operate': 'работать|управлять|действовать|эксплуатировать|функционировать|приводить в действие',
  'open circuit': 'разомкнутая цепь|разомкнутая электрическая цепь|открытая цепь|разрыв цепи',
  'biomass': 'биомасса',
  'contribution': 'вклад|внесение вклада|взнос',
  'state': 'состояние|агрегатное состояние',
  'photon': 'фотон|квант света',
  'lattice': 'решётка|кристаллическая решётка',
  'surface': 'поверхность',
  'external circuit': 'внешняя цепь|внешняя электрическая цепь|наружная цепь|внешний контур',
  'solar electric cell': 'солнечный элемент|фотоэлемент|солнечный фотоэлемент|фотовольтаический элемент|фотоэлектрический элемент|солнечная ячейка|солнечная батарея',
  'hole': 'дырка|электронная дырка|отверстие',
  'exhaustible': 'исчерпаемый|исчерпаемая|истощаемый|истощимый',
  'collector': 'коллектор|сборник|солнечный коллектор',
  'dam': 'плотина|дамба',
  'tidal power plant': 'приливная электростанция|приливная станция|пэс',
  'photovoltaic system': 'фотоэлектрическая система|фотовольтаическая система|система фотоэлектрического преобразования|фотогальваническая система',
  'remote area': 'отдалённый район|удалённый район|отдалённая местность|удалённая местность|отдалённая территория|удалённая территория',
};

const WORD_ORDERS = {
  I: 'cooling/turbine/fossil fuel/access/negative charge/positive charge/carbon dioxide/emission/heating/to convert/ionization/to regenerate/absorption/pole/petroleum/renewable/conductivity/crystal/to operate/open circuit/biomass/contribution/state/photon/lattice/surface/external circuit/solar electric cell/hole/exhaustible',
  II: 'external circuit/to regenerate/renewable/conductivity/collector/cooling/emission/open circuit/lattice/state/heating/biomass/absorption/dam/pole/to convert/photon/fossil fuel/contribution/to operate/turbine/crystal/ionization/surface/exhaustible/negative charge/solar electric cell/hole/positive charge/carbon dioxide',
  III: 'renewable/to regenerate/hole/emission/negative charge/contribution/access/state/absorption/exhaustible/cooling/dam/to operate/photon/turbine/surface/petroleum/lattice/fossil fuel/pole/crystal/positive charge/collector/to convert/heating/contribution/ionization/carbon dioxide/biomass/conductivity',
  IV: 'heating/tidal power plant/hole/to regenerate/crystal/negative charge/contribution/petroleum/state/carbon dioxide/photovoltaic system/to convert/positive charge/conductivity/pole/biomass/exhaustible/to operate/absorption/remote area/turbine/dam/cooling/surface/fossil fuel/emission/renewable/ionization/solar electric cell/to regenerate/lattice/contribution',
  V: 'to regenerate/biomass/cooling/petroleum/emission/access/turbine/to operate/tidal power plant/collector/photovoltaic system/remote area/to convert/dam/surface/solar electric cell/absorption/crystal/state/photon/pole/conductivity/positive charge/open circuit/renewable/exhaustible/heating/fossil fuel/carbon dioxide/contribution',
  VI: 'solar electric cell/absorption/crystal/positive charge/state/photon/pole/conductivity/photovoltaic system/remote area/open circuit/renewable/exhaustible/heating/fossil fuel/to convert/ionization/negative charge/carbon dioxide/lattice/external circuit/contribution/surface/to operate/turbine/access/emission/petroleum/biomass/to regenerate',
};

const GRAMMAR = {
  I: [
    ['(To launch) a satellite is done by (to fire) it from a multistage rocket.', ['Launched … firing', 'Launching … firing', 'Launching … fired'], [1], 'Launching — подлежащее, firing — герундий после предлога by.'],
    ["(To use) a laser beam, scientists obtained accurate calculations of Jupiter’s temperature.", ['Having used', 'Used', 'Being used'], [0], 'Having used показывает, что учёные сначала использовали луч, а затем получили результаты.'],
    ['Boron is used in (to make) solid propellants for rockets.', ['making', 'made', 'having been making'], [0], 'После in нужен герундий. Простая форма making подходит для описания процесса изготовления.'],
    ['(To overheat) an engine is prevented by (to provide) a cooling system.', ['Being overheated … providing', 'Overheated … providing', 'Overheating … providing'], [2], 'Overheating an engine — подлежащее, providing — герундий после by.'],
  ],
  II: [
    ['(To produce) by the laser, the narrow intense beam travels great distances without spreading.', ['Produced', 'Being produced', 'Producing'], [0], 'Produced by the laser описывает происхождение луча. Participle II даёт пассивное значение «созданный лазером».'],
    ['(To make) the experiment, the researcher recorded the data.', ['Having made', 'Made', 'Being made'], [0], 'Исследователь сначала провёл эксперимент, затем записал данные. Предшествование выражает Having made.'],
    ['The temperature at which the (to melt) of a substance occurs is the (to melt) point of that substance.', ['melting … melting', 'melting … melted', 'melted … melting'], [0], 'The melting of a substance обозначает процесс плавления, а melting point — устойчивый термин «температура плавления».'],
    ['Scientifically speaking, energy is the capacity of (to do) work.', ['having been done', 'done', 'doing'], [2], 'После of стоит герундий doing work, который уточняет, в чём состоит способность.'],
  ],
  III: [
    ['Various methods of (to cool) transformers are adopted in practice, depending upon the size and the local conditions.', ['cooling', 'having been cooled', 'being cooled'], [0], 'После of нужен герундий cooling. Transformers — объект охлаждения.'],
    ['In (to rotate) the magnet, we also rotate its magnetic field.', ['having rotated', 'rotating', 'having been rotated'], [1], 'После in нужен герундий. Простая форма подходит, потому что два действия происходят одновременно.'],
    ['We know of the experiment (to carry out) in the laboratory now.', ['carrying out', 'being carried out', 'having been carried out'], [1], 'Эксперимент проводят сейчас. Being carried out выражает действие в процессе и пассивное значение.'],
    ['(To introduce) several carbon rods instead of one, the scientists made the lamp serve a longer period.', ['Having introduced', 'Being introduced', 'Having been introduced'], [0], 'Учёные ввели стержни, и затем лампа стала служить дольше. Действие выполняют сами учёные, поэтому подходит активная перфектная форма.'],
    ['(To connect) a galvanometer to the circuit, we were able to detect the current.', ['being connected', 'having been connected', 'having connected'], [2], 'We сами подключили гальванометр перед измерением. Нужна активная перфектная форма Having connected.'],
  ],
  IV: [
    ['This is the result of our not (to specify) input and output variables for the network.', ['having been specified', 'being specified', 'specifying'], [2], 'После of идёт герундиальный оборот our not specifying. Our указывает, кто должен был задать переменные.'],
    ['(To understand) the physics of the Sun has more than academic interest.', ['Having been understood', 'Being understood', 'Understanding'], [2], 'Understanding the physics of the Sun — герундий в роли подлежащего к has.'],
    ['A steam engine is driven by steam (to go) through the cylinders.', ['going', 'having gone', 'having been gone'], [0], 'Going through the cylinders определяет steam. Пар проходит через цилиндры во время работы двигателя.'],
    ['(To make) the experiment, the researcher recorded the data.', ['making', 'being made', 'having been made'], [0], 'Из данных форм подходит Making: исследователь сам проводил эксперимент и записывал данные. Для явно предшествующего действия было бы Having made, как в варианте II.'],
    ['We know of the atomic reactor (to be) fed with uranium.', ['being', 'being been', 'having been'], [0, 2], 'Учебный ответ being fed описывает процесс. Having been fed тоже грамматически возможен, если имеется в виду уже состоявшаяся загрузка урана.'],
  ],
  V: [
    ['… must know that like charges repel and unlike charges attract.', ['He', 'One', 'Scientists'], [1, 0, 2], 'Ответ по теме Unit 11 — One: «Нужно знать». He и Scientists тоже дают грамматически правильные предложения с конкретным подлежащим.'],
    ['The first incandescent lamps … of a glass bulb with a carbon rod … as a filament were imperfect, their life … only 30 minutes.', ['consisting, serving, being', 'consisting, serving, been', 'consisted, served, been'], [0], 'Consisting определяет lamps, serving — rod. У being есть собственное подлежащее their life, поэтому это независимый причастный оборот.'],
    ['… are concerned with only the latter effect.', ['It', 'One', 'They'], [2], 'Только They согласуется со сказуемым are. В зависимости от контекста можно перевести «они рассматривают» или «рассматривают».'],
    ['Very small transformers are cooled by the atmosphere, no special cooling arrangements … necessary.', ['being', 'been', 'having been'], [0], 'После запятой независимый причастный оборот. Being necessary описывает положение дел одновременно с основной ситуацией.'],
    ['… is easy to understand why warmer water evaporates more rapidly than a cold one.', ['One', 'It', 'They'], [1], 'It — формальное подлежащее. It is easy to understand переводится «легко понять».'],
  ],
  VI: [
    ['… say that solids and liquids are almost incompressible.', ['They', 'One', 'She'], [0], 'В форме say нет окончания -s. Подходит They. В обобщённом высказывании They say переводится «говорят».'],
    ['The failure was due to the operator’s … careless in using the instrument.', ['been', 'having been', 'being'], [1, 2], 'В исходном предложении стоит having been, указывающее на предшествующую причину. Being также грамматически допустимо, если предшествование явно не подчёркивается.'],
    ['… has been found that laser beams can be turned into electricity with very high efficiency.', ['We', 'It', 'One'], [1], 'It has been found that — безличная пассивная конструкция. Можно перевести «установлено, что».'],
    ['We know of the atomic reactor … with uranium.', ['being fed', 'fed', 'feeding'], [0, 1], 'Учебный ответ being fed сообщает о загрузке реактора. Вариант fed возможен как определение к reactor и изменяет смысл: «мы знаем о реакторе, заправленном ураном».'],
    ['… will have to make further simplifying calculations.', ['He', 'Scientists', 'One'], [2, 0, 1], 'Ответ по теме Unit 11 — One: «Придётся выполнить дальнейшие упрощающие расчёты». С He и Scientists высказывание тоже грамматически правильно и называет исполнителя.'],
  ],
};

const VARIANTS = Object.keys(WORD_ORDERS);
const SECTIONS = {
  words: {label: 'Лексика', cue: 'Переведите термин на русский', prompt: 'Введите перевод'},
  translations: {label: 'Перевод', cue: 'Переведите предложение на русский', prompt: 'Введите свой перевод'},
  grammar: {label: 'Грамматика', cue: 'Выберите подходящую форму', prompt: ''},
};

const QUIZ = Object.fromEntries(VARIANTS.map(variant => [variant, {
  words: WORD_ORDERS[variant].split('/').map(word => ({question: word, answers: WORD_BANK[word].split('|')})),
  translations: TRANSLATIONS[variant].map(([question, sample, explanation]) => ({question, sample, explanation})),
  grammar: GRAMMAR[variant].map(([question, options, correct, explanation]) => ({question, options, correct, explanation})),
}]));

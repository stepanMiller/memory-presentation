(() => {
  'use strict';
  const w = 1672;
  const h = 941;
  const anatomyAssets = '../mechanisms/assets/';
  const brain = anatomyAssets + 'brain-surface.webp';
  const cutaway = anatomyAssets + 'brain-cutaway.webp';
  const artery = anatomyAssets + 'arteriole-normal.webp';
  const changedArtery = anatomyAssets + 'arteriole-changed.webp';
  const nerve = anatomyAssets + 'nerve-normal.webp';
  const changedNerve = anatomyAssets + 'nerve-changed.webp';
  const frames = [
    {
      id: 'episode-2', chapter: 'Как работает память', title: 'Сначала услышать',
      description: '«Завтра в десять, у входа в парк». Мозг воспринимает слова.',
      plate: brain, effect: 'hear', focus: [1080, 440],
      alt: 'Общий вид мозга. Световая метка показывает, как поступает информация.',
    },
    {
      id: 'attention', chapter: 'Как работает память', title: 'Выделить главное',
      description: 'Из разговора мы выделяем две детали: в 10:00, у входа в парк.',
      plate: cutaway, effect: 'attention', focus: [1090, 440],
      alt: 'Разрез мозга. Последовательно подсвечиваются две условные области.',
    },
    {
      id: 'episode-3', chapter: 'Как работает память', title: 'Связать и сохранить',
      description: 'Мозг связывает время встречи со знакомым местом.',
      plate: cutaway, effect: 'encode', focus: [1100, 440],
      alt: 'По условным линиям проходят световые метки, связывая несколько областей мозга.',
    },
    {
      id: 'recall', chapter: 'Как работает память', title: 'Вспомнить по подсказке',
      description: '«Во сколько встречаемся?» Знакомый вопрос помогает вспомнить время и место.',
      plate: cutaway, effect: 'recall', focus: [1100, 440],
      alt: 'Метка возвращается по условной сети связей.',
      note: 'Учебная модель · условные связи',
    },
    {
      id: 'episode-4', chapter: 'Кровоснабжение', title: 'От ветвей к капиллярам',
      description: 'По мелким ветвям сосудов кровь доходит до капилляров рядом с клетками мозга.',
      plate: brain, effect: 'network', focus: [1070, 420],
      alt: 'На поверхности мозга выделяется разветвление сосудов.',
    },
    {
      id: 'episode-5', chapter: 'Кровоснабжение', title: 'Кислород достигает ткани',
      description: 'Кислород проходит через стенку капилляра к нервным клеткам.',
      plate: '../vascular/assets/microvascular.webp', effect: 'oxygen', focus: [1070, 490],
      alt: 'Эритроциты остаются внутри капилляра. Небольшие светлые метки кислорода движутся к соседней клетке.',
      note: 'Светлые точки · кислород. Масштаб условный.',
    },
    {
      id: 'episode-6', chapter: 'Мелкие сосуды', title: 'Кровь идёт по просвету',
      description: 'Так выглядит открытый просвет артериолы рядом с нервными волокнами.',
      plate: artery, effect: 'vessel', focus: [995, 505],
      alt: 'Продольный разрез малого сосуда с открытым просветом. Внутри эритроциты, рядом нервные волокна.',
      note: 'Артериола · исходный учебный образец',
    },
    {
      id: 'small-vessel-change', chapter: 'Мелкие сосуды', title: 'Стенка может утолщаться',
      description: 'Если просвет становится уже, кровоснабжение окружающей ткани может ухудшиться.',
      plate: changedArtery, effect: 'vesselChange', focus: [995, 505],
      alt: 'Тот же ракурс малого сосуда. Стенка толще, просвет уже. Отметка выделяет соседнюю ткань.',
      note: 'Артериола · возможное изменение',
    },
    {
      id: 'episode-7', chapter: 'Нервное волокно', title: 'Миелин окружает аксон',
      description: 'В разрезе видны слои оболочки вокруг волокна.',
      plate: nerve, effect: 'myelin', focus: [720, 560],
      alt: 'Учебный разрез показывает аксон внутри слоёв миелина.',
    },
    {
      id: 'signal', chapter: 'Нервное волокно', title: 'Миелин помогает сигналу',
      description: 'Сигнал обновляется в промежутках между участками оболочки и быстро идёт дальше.',
      plate: nerve, effect: 'signal', focus: [1030, 450],
      alt: 'Промежутки между участками миелина подсвечиваются по очереди.',
      note: 'Подсветка обозначает электрический процесс',
    },
    {
      id: 'b12', chapter: 'Нервное волокно', title: 'Почему важен B12',
      description: 'При подтверждённом дефиците B12 работа нервной системы может нарушаться.',
      plate: changedNerve, effect: 'myelinChange', focus: [1000, 460],
      alt: 'Учебное сравнение показывает участки повреждения оболочки вокруг непрерывного аксона.',
      note: 'Повреждение миелина · условный пример',
    },
  ];

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  function ease(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }

  function svgNode(parent, tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }

  function motionFor(svg, effect) {
    const ring = (cx, cy, rx, ry) => svgNode(svg, 'ellipse', {
      cx, cy, rx, ry, fill: 'none', stroke: '#fff4d7', 'stroke-width': 3,
    });
    const dot = (r = 9) => svgNode(svg, 'circle', { r, fill: '#fff4d7', stroke: '#fff4d766', 'stroke-width': 8 });
    const line = (d, options = {}) => svgNode(svg, 'path', {
      d, fill: 'none', stroke: '#fff0c6', 'stroke-width': 3, ...options,
    });
    const point = (node, x, y) => {
      node.setAttribute('cx', x);
      node.setAttribute('cy', y);
    };

    if (effect === 'oxygen') {
      const destinations = [[1080,405],[1120,445],[1178,493],[1110,525],[1220,550],[1180,395],
        [1245,610],[1305,650],[1400,480],[1370,580],[1080,485],[1170,570]];
      const marks = destinations.map(() => dot(4.5));
      return progress => {
        marks.forEach((mark, i) => {
          const p = ease((progress - i * .017) / .84);
          const startX = 900 + i % 3 * 13;
          const startY = 371 + i % 4 * 12;
          const [endX, endY] = destinations[i];
          point(mark, startX + (endX - startX) * p, startY + (endY - startY) * p + Math.sin(p * Math.PI) * (i % 2 ? 10 : -10));
          mark.style.opacity = .25 + .60 * ease((progress - i * .017) * 3);
        });
      };
    }

    if (effect === 'signal') {
      const nodes = [[824,500],[1118,360],[1405,220]].map(([x,y]) => ring(x,y,31,25));
      return (p, still) => nodes.forEach((node, i) => {
        node.style.opacity = still ? .78 : .19 + .80 * clamp(1 - Math.abs(p - (.16 + i * .34)) * 3.2);
      });
    }

    if (effect === 'myelin' || effect === 'myelinChange' || effect === 'vessel' || effect === 'vesselChange') {
      const focus = {
        myelin: [535,620,125,122],
        myelinChange: [1000,425,158,106],
        vessel: [1015,458,111,58],
        vesselChange: [1000,548,108,62],
      };
      const outline = ring(...focus[effect]);
      if (effect === 'vessel' || effect === 'vesselChange') {
        const [x,y] = focus[effect];
        outline.setAttribute('transform', `rotate(-29 ${x} ${y})`);
      }
      const tissue = effect === 'vesselChange' && ring(1150,735,155,65);
      if (tissue) tissue.setAttribute('transform', 'rotate(-22 1150 735)');
      return (p, still) => {
        outline.style.opacity = still ? .82 : .48 + .47 * ease(p);
        if (tissue) tissue.style.opacity = still ? .73 : .26 + .51 * ease(p);
      };
    }

    if (effect === 'network') {
      const branch = ring(1040,380,135,122);
      const paths = [
        'M930 597 C1000 486 1001 425 1086 362',
        'M1001 453 Q1100 490 1167 402',
        'M1086 362 Q1163 326 1194 255',
      ].map(d => line(d, { pathLength: 1, 'stroke-dasharray': 1 }));
      return p => {
        branch.style.opacity = .55 + .27 * p;
        paths.forEach((path, i) => { path.style.strokeDashoffset = 1 - ease(.25 + p * 1.24 - i * .20); });
      };
    }

    const memoryPoints = [[770,370],[1135,165],[1400,360],[1175,540]];
    if (effect === 'attention') {
      const areas = memoryPoints.slice(0,2).map(([x,y]) => ring(x,y,43,43));
      return p => areas.forEach((node,i) => { node.style.opacity = .33 + .60 * ease(.3 + p - i * .19); });
    }
    const path = effect === 'hear'
      ? line('M590 435 Q690 400 770 370', { opacity: .6 })
      : line('M770 370 Q900 240 1135 165 Q1390 160 1400 360 Q1410 540 1175 540 Q960 590 770 370', { 'stroke-dasharray': '5 13', opacity: .78 });
    if (effect === 'hear') {
      for (let i = 0; i < 3; i++) line(`M${575+i*35} 390 Q${615+i*35} 435 ${575+i*35} 480`, { opacity: .35+i*.15 });
    } else {
      memoryPoints.forEach(([x,y]) => ring(x,y,20,20));
    }
    const mark = dot();
    let length;
    return p => {
      length ??= path.getTotalLength();
      const location = path.getPointAtLength(length * (effect === 'recall' ? 1 - p : p));
      point(mark, location.x, location.y);
    };
  }

  function buildScene(data, index) {
    const section = document.createElement('section');
    section.id = data.id;
    section.className = 'frame';
    section.dataset.effect = data.effect;
    section.setAttribute('aria-labelledby', data.id + '-title');
    const heading = index === 0 ? 'h1' : 'h2';
    section.innerHTML = `
      <div class="copy">
        <p class="kicker"></p>
        <${heading} id="${data.id}-title"></${heading}>
        <p class="description"></p>
      </div>
      <figure class="anatomy">
        <div class="world">
          <img decoding="async" width="${w}" height="${h}">
          <svg viewBox="0 0 ${w} ${h}" aria-hidden="true"></svg>
        </div>
      </figure>
      ${data.note ? '<p class="scene-note"></p>' : ''}
      ${index === 0 ? '<p class="swipe-hint"><span class="mobile">Смахните вверх <span aria-hidden="true">↑</span></span><span class="desktop">Листайте вниз <span aria-hidden="true">↓</span></span></p>' : ''}`;
    section.querySelector('.kicker').textContent = data.chapter;
    section.querySelector(heading).textContent = data.title;
    section.querySelector('.description').textContent = data.description;
    if (data.note) section.querySelector('.scene-note').textContent = data.note;
    const art = section.querySelector('.anatomy');
    const world = section.querySelector('.world');
    const img = section.querySelector('img');
    img.alt = data.alt;
    if (index === 0) img.fetchPriority = 'high';
    else if (index > 1) img.loading = 'lazy';
    img.src = data.plate;
    const motion = motionFor(section.querySelector('svg'), data.effect);
    return { section, art, world, motion, data };
  }

  const story = document.getElementById('story');
  const scenes = frames.map(buildScene);
  story.append(...scenes.map(scene => scene.section));
  const mobile = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  function draw() {
    frame = 0;
    const screen = document.documentElement.clientHeight;
    const narrow = mobile.matches;
    const still = reduced.matches;
    // The viewport position is the sole input to the animation.
    // No timer, scroll commands, or interception of native gestures.
    const geometry = scenes.map(({ section, art }) => {
      const rect = section.getBoundingClientRect();
      const width = art.clientWidth;
      const height = art.clientHeight;
      const entry = Math.min(screen, rect.height);
      const progress = still ? .72 : clamp(.62 - rect.top / Math.max(1, entry));
      return { width, height, progress };
    });
    for (const [index, scene] of scenes.entries()) {
      const { width, height, progress } = geometry[index];
      if (!width || !height) continue;
      const signature = `${width}/${height}/${progress.toFixed(4)}/${narrow}/${still}`;
      if (scene.signature === signature) continue;
      scene.signature = signature;
      const { focus, effect } = scene.data;
      const cover = Math.max(width / w, height / h);
      const base = narrow ? Math.max(cover, width * 1.67 / w) : cover;
      const comparisons = ['vessel', 'vesselChange', 'myelinChange'].includes(effect);
      const zoom = still || comparisons ? 0 : effect === 'network' ? .2 : .055;
      const scale = base * (1 + ease(progress) * zoom);
      const x = clamp(width * .5 - focus[0] * scale, width - w * scale, 0);
      const y = clamp(height * .51 - focus[1] * scale, height - h * scale, 0);
      scene.world.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${scale.toFixed(5)})`;
      scene.motion(progress, still);
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('pageshow', schedule);
  reduced.addEventListener('change', schedule);
  draw();
})();

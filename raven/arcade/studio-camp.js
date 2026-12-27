import { kit, art, rect, line, label, dot, stars, list, blue, gold, teal, rose, clamp } from './studio-kit.js'

export function tray(g) {
  const { grid, draw, button, caption } = kit(g)
  const pos = [-2, -1, 1, 2],
    steps = [1, -1, -1, 1, 1, -1]
  const items = [
    ['دلة', 3],
    ['صحن', 2],
    ['فنجان', 1],
    ['فنجان', 1],
  ]
  let selected = -1,
    carrying = false,
    x = 0,
    sway = 0
  const balance = () => items.reduce((s, item, i) => s + pos[i] * item[1], 0)
  function render() {
    const angle = carrying ? sway : balance()
    draw(
      () =>
        caption(carrying ? 'المجلس · ' + x + ' من ٦' : 'بدّل موضعي قطعتين لموازنة الصينية') +
        art(
          list(5, (i) => rect(i * 111, 24, 74, 166, '#9d69352d', 36)) +
            line(20, 208, 500, 208, '#855e4c', 31) +
            list(21, (i) => dot(i * 22 + 38, 208, 4, gold)) +
            `<g transform="rotate(${angle * 2} 260 140)">` +
            rect(45, 136, 430, 13, gold) +
            items
              .map(([name, w], i) => {
                let cx = 260 + pos[i] * 82
                return (
                  (w === 3
                    ? `<path d="M${cx - 16} 132 q-15 -10 5 -45 l-6 -12 h34 l-6 12 q20 35 5 45Z M${cx - 9} 111 l-28 -25 18 39Z" fill="#e5b977"/>` +
                      dot(cx, 69, 6)
                    : w === 2
                      ? rect(cx - 34, 122, 68, 12, blue) + list(3, (j) => dot(cx + 17 * j - 17, 114, 8, '#bb6945'))
                      : rect(cx - 17, 103, 34, 30, '#e5f0fa', 10) + line(cx - 15, 110, cx + 15, 110, gold, 4)) +
                  label(cx, 55, name, w == 3 ? gold : blue)
                )
              })
              .join('') +
            '</g>' +
            dot(260, 157, 9, teal) +
            label(
              260,
              190,
              'الميل ' + Math.abs(angle) + (angle > 0 ? ' يمين' : angle < 0 ? ' يسار' : ''),
              angle === 0 ? teal : gold,
              19,
            ),
        ) +
        (carrying
          ? ''
          : grid(
              4,
              items
                .map(([name, w], i) => button(name + ' · ' + w, () => swap(i), selected === i ? 'on' : ''))
                .join(''),
              'ltr',
            )),
    )
    if (!carrying) {
      g.say('الأرقام أوزان. ضع الثقيل قرب المنتصف حتى يصبح الميل صفراً.')
      g.actions([
        'احمل الصينية',
        () => {
          carrying = true
          render()
        },
        balance() !== 0,
      ])
    } else {
      g.say('الخطوة تميل ' + (steps[x] > 0 ? 'يميناً' : 'يساراً') + '، عوّض بالاتجاه المعاكس. تسقط الأكواب عند ميل ٣.')
      g.actions(['وازن يميناً', () => step(1)], ['وازن يساراً', () => step(-1)])
    }
  }
  function swap(i) {
    if (selected < 0) selected = i
    else {
      ;[items[selected], items[i]] = [items[i], items[selected]]
      selected = -1
    }
    render()
  }
  function step(dir) {
    sway += steps[x++] + dir
    if (Math.abs(sway) >= 3) {
      sway = x = 0
      render()
      g.say('انسكبت القهوة. ابدأ المشي من جديد وعاكس ميل الخطوة.')
      return
    }
    if (x === steps.length) {
      if (sway === 0) return g.win('وصلت الضيافة بسلام إلى المجلس.')
      sway = x = 0
    }
    render()
  }
  render()
}

export function coffee(g) {
  let heat = 2,
    order = 0,
    phase = 0
  const recipes = [
    ['خفيفة', [5, 4]],
    ['وسط', [7, 5]],
    ['ثقيلة', [8, 6]],
  ]
  const { show, caption } = kit(g)
  function render() {
    const [name, targets] = recipes[order],
      target = targets[phase],
      fire = heat >= 8 ? rose : gold
    show(
      caption('طلب ' + (order + 1) + ' من ٣ · قهوة ' + name) +
        art(
          list(7, (i) => dot(182 + 32 * i, 198, 12, '#a94b29')) +
            list(
              9,
              (i) =>
                `<path d="M${151 + i * 24} 192 q-3 -18 11 -${heat * (4 + (i % 3))} q8 18 13 ${heat * (4 + (i % 3))}Z" fill="${fire}"/>`,
            ) +
            '<path d="M230 63 Q175 167 226 171 H304 Q351 151 291 63Z M211 111 Q145 105 132 47 Q134 128 219 144Z" fill="#d9a45b"/><path d="M300 91 Q394 52 317 159" stroke="#cb9758" stroke-width="13" fill="none"/><path d="M211 58 Q260 0 310 58Z" fill="#ffe4b0"/>' +
            dot(260, 24, 9) +
            line(201, 143, 322, 143, '#855e35', 5) +
            list(10, (i) => rect(44 + i * 44, 217, 38, 14, i < heat ? fire : '#304860')) +
            line(63 + 44 * (target - 1), 214, 63 + 44 * (target - 1), 234, teal, 6) +
            label(440, 108, heat + ' / 10', blue, 26),
          248,
        ),
    )
    g.say((phase ? 'أضف الهيل' : 'أضف البن') + ' عند الدرجة ' + target + ' بالضبط. ينخفض الجمر درجة كل ثانيتين.')
    g.actions(
      [
        'زِد الجمر',
        () => {
          heat = clamp(heat + 1, 1, 10)
          render()
        },
      ],
      [
        phase ? 'أضف الهيل' : 'أضف البن',
        () => {
          if (heat !== target) {
            phase = 0
            render()
            g.say('الحرارة غير مناسبة. ابدأ الطلب من البن.')
            return
          }
          g.tone(410 + phase * 180)
          if (phase) {
            phase = 0
            if (++order === 3) return g.win('ثلاث دلّات حسب الطلب.')
            heat = 3
          } else phase = 1
          render()
        },
      ],
    )
  }
  render()
  g.every(() => {
    if (order < 3 && heat > 1) {
      heat--
      render()
    }
  }, 2000)
}

export function camp(g) {
  const { draw, caption, grid, button } = kit(g)
  const sites = [
    ['الوادي', 5, 2, 4],
    ['التل', 2, 5, 4],
    ['قرب البئر', 3, 2, 3],
  ]
  let site = -1,
    cook = 0,
    crew = [0, 0],
    done = [],
    task = []
  function start(i) {
    site = i
    cook = 0
    crew = [0, 0]
    done = []
    task = sites[i].slice(1)
    render()
  }
  function work(person, index) {
    crew[person] += task[index]
    done.push(index)
    render()
  }
  function render() {
    const minutes = Math.max(...crew, cook)
    draw(
      () =>
        caption('باقي على الغروب ' + Math.max(0, 7 - minutes) + ' ساعات') +
        art(
          stars +
            dot(405, 38 + minutes * 13, 32, '#ffba77') +
            '<path d="M0 127 Q70 20 255 120 Q384 74 520 111V200H0Z" fill="#775442"/><path d="M0 145 Q110 100 229 148 Q405 114 520 132V200H0Z" fill="#ba8352"/>' +
            (done.includes(0)
              ? '<path d="M30 156L106 65L183 156Z" fill="#ecd5a2"/><path d="M80 156L106 65L134 156Z" fill="#412d32"/>'
              : '') +
            (done.includes(1) ? rect(362, 122, 42, 48, '#89c7de') : '') +
            (done.includes(2) ? line(219, 170, 288, 149, gold, 10) + line(219, 149, 288, 170, gold, 10) : ''),
          184,
        ) +
        grid(3, sites.map(([text], i) => button(text, () => start(i), site === i ? 'on' : '')).join('')) +
        (site < 0
          ? ''
          : grid(
              3,
              ['نصب الخيمة', 'جلب الماء', 'جمع الحطب']
                .map((name, i) =>
                  button(
                    name + '<small>' + task[i] + ' س</small>',
                    done.includes(i) ? null : () => work(selected, i),
                    done.includes(i) ? 'ok' : '',
                  ),
                )
                .join(''),
            )),
    )
    if (site < 0) {
      g.say('اختر مكان المخيم. عندك عاملان وسبع ساعات حتى الظلام.')
      return
    }
    if (minutes > 7) {
      g.say('غربت الشمس. اختر موقعاً لتوزيع المهام من جديد.')
      g.actions()
      return
    }
    if (done.length === 3) {
      g.say('يتطلب العشاء ساعتين بعد وصول الماء والحطب.')
      g.actions([
        'اطبخ العشاء',
        () => {
          cook = minutes + 2
          if (cook <= 7) g.win('جهز المخيم والعشاء قبل الظلام.')
          else render()
        },
      ])
      return
    }
    g.say('اختر العامل ثم المهمة. عامل ' + (selected + 1) + ' محدد الآن. غيّر الموقع للبدء من جديد.')
    g.actions(
      ...crew.map((n, i) => [
        'عامل ' + (i + 1) + ' · ' + n + ' س',
        () => {
          selected = i
          render()
        },
        i === selected,
      ]),
    )
  }
  let selected = 0
  render()
}

export function constellation(g) {
  const { draw, grid, button, caption } = kit(g)
  const points = [
    [93, 77],
    [195, 54],
    [298, 82],
    [428, 37],
    [127, 174],
    [269, 191],
    [405, 158],
  ]
  const stories = [
    ['بوابة الوادي', [0, 1, 2, 5], 'عند البوابة وجدت رسالة تدلّ على المنارة.'],
    ['المنارة', [3, 6, 5, 4], 'كشف ضوء المنارة أثر بئر قديمة.'],
    ['بئر القمر', [1, 4, 2, 6, 3], 'فتحت البئر طريق العودة.'],
  ]
  let level = 0,
    trace = []
  function render(note = 'اتبع المسار الذهبي أسفل الخريطة. اختر أرقام النجوم من الأخضر إلى الذهبي.') {
    const [name, route] = stories[level]
    const path = (pts, ink) =>
      pts
        .slice(1)
        .map((i, k) => line(...points[pts[k]], ...points[i], ink, 4))
        .join('')
    draw(
      () =>
        caption('دفتر الرحلة · ' + name) +
        art(
          stars +
            '<path d="M0 250L120 193L214 258L382 224L520 243V290H0Z" fill="#273c51"/>' +
            path(trace, blue) +
            points
              .map(
                ([x, y], i) =>
                  dot(x, y, 17, trace.includes(i) ? teal : '#31537b') +
                  label(x, y + 7, i + 1, trace.includes(i) ? '#07121f' : 'white', 21),
              )
              .join('') +
            `<g transform="translate(5 209) scale(.37)">${path(route, gold) + route.map((i, k) => dot(...points[i], 10, k ? gold : teal)).join('')}</g>` +
            label(342, 262, 'مسار النجوم', gold),
          300,
        ) +
        grid(7, points.map((p, i) => button(i + 1, () => pick(i), trace.includes(i) ? 'ok' : '')).join(''), 'ltr'),
    )
    g.say(note)
  }
  function pick(i) {
    const route = stories[level][1]
    if (route[trace.length] !== i) {
      trace = []
      render('ضاع المسار. ابدأ من النقطة الخضراء.')
      return
    }
    trace.push(i)
    g.tone(250 + i * 47)
    if (trace.length < route.length) return render()
    const note = stories[level++][2]
    trace = []
    if (level === 3) return g.win(note)
    render(note)
  }
  render()
}

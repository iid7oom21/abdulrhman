import {
  kit,
  art,
  rect,
  line,
  label,
  dot,
  stars,
  list,
  blue,
  gold,
  teal,
  rose,
  shuffle,
  skyline,
} from './studio-kit.js'

export function hotel(g) {
  const { draw, grid, button, caption } = kit(g)
  const guests = ['الجليد', 'النار', 'البومة', 'العازف', 'الضباب']
  const rules = [
    'الجليد يريد غرفة زرقاء بعيداً عن النار.',
    'النار تحتاج الشرفة الذهبية.',
    'البومة لا تنام بجوار العازف.',
    'العازف يريد إحدى الغرفتين الطرفيتين.',
    'الضباب يحتاج غرفة وسطى.',
  ]
  let rooms = Array(5).fill(-1),
    selected = 0
  function put(i) {
    rooms = rooms.map((v) => (v === selected ? -1 : v))
    rooms[i] = selected
    selected = guests.findIndex((_, j) => !rooms.includes(j))
    if (selected < 0) selected = 0
    render()
  }
  function render() {
    draw(
      () =>
        caption(rules[selected]) +
        art(
          stars +
            list(
              5,
              (i) =>
                rect(7 + i * 102, 34, 96, 108, [blue, '#4f6980', gold, blue, gold][i]) +
                rect(14 + i * 102, 53, 82, 89, '#132133', 36) +
                label(55 + i * 102, 107, guests[rooms[i]] || '—') +
                label(55 + i * 102, 173, i + 1, gold),
            ),
          190,
        ) +
        grid(
          5,
          guests
            .map((name, i) =>
              button(
                name,
                () => {
                  selected = i
                  render()
                },
                selected === i ? 'on' : rooms.includes(i) ? 'ok' : '',
              ),
            )
            .join(''),
        ) +
        grid(
          5,
          list(5, (i) => button('غرفة ' + (i + 1), () => put(i))),
          'ltr',
        ),
    )
    g.say('اختَر الضيف لقراءة طلبه ثم رقم الغرفة. يمكنك نقل الضيوف.')
    g.actions([
      'استقبل الضيوف',
      () => {
        const [ice, fire, owl, music, fog] = guests.map((_, k) => rooms.indexOf(k))
        const fail = [
          [0, 3].includes(ice) && Math.abs(ice - fire) > 1,
          [2, 4].includes(fire),
          Math.abs(owl - music) > 1,
          [0, 4].includes(music),
          fog > 0 && fog < 4,
        ].indexOf(false)
        if (fail < 0) return g.win('اطمأن الضيوف وبقيت الجدران سليمة.')
        selected = fail
        render()
        g.say('راجع طلب ' + guests[fail])
      },
      rooms.includes(-1),
    ])
  }
  render()
}

export function stove(g) {
  const { draw, grid, button, caption } = kit(g)
  const orders = [
    ['خبز', 3, 7],
    ['حساء', 2, 3],
    ['شاي', 1, 9],
    ['أرز', 4, 14],
  ]
  let elapsed = 0,
    pot = -1,
    done = []
  function reset() {
    elapsed = 0
    pot = -1
    done = []
    render()
  }
  function advance(minutes, next) {
    elapsed += minutes
    if (pot >= 0) done.push(pot)
    pot = next
    if (orders.some(([, , end], i) => !done.includes(i) && elapsed + 1 > end)) {
      reset()
      g.say('فات موعد طبق. ابدأ بالأقرب موعداً واحسب دقيقة للتقديم.')
      return
    }
    if (done.length === 4) return g.win('قُدمت الطلبات في مواعيدها.')
    render()
  }
  function render() {
    draw(
      () =>
        caption('الدقيقة ' + elapsed + ' من ١٤') +
        art(
          rect(130, 141, 260, 27, '#617788') +
            list(8, (i) => dot(163 + i * 28, 126, 12, pot >= 0 ? rose : blue)) +
            rect(160, 36, 200, 83, '#386389', 23) +
            line(142, 49, 377, 49, blue, 8) +
            line(240, 30, 278, 30, gold, 10) +
            label(260, 92, pot < 0 ? 'موقد متاح' : orders[pot][0], '#ffffff', 26),
          180,
        ) +
        grid(
          2,
          orders
            .map(([dish, min, end], i) =>
              button(
                dish + '<small>طبخ ' + min + ' · موعد ' + end + '</small>',
                pot === -1 && !done.includes(i) ? () => advance(min, i) : null,
                done.includes(i) ? 'ok' : i === pot ? 'on' : '',
              ),
            )
            .join(''),
        ),
    )
    g.say('كل طبق يشغل الموقد لوقت طبخه. خصص دقيقة لتقديمه قبل الموعد أو عنده.')
    g.actions(['قدّم الطبق', () => advance(1, -1), pot === -1])
  }
  render()
}

export function beast(g) {
  const { draw, grid, button, caption } = kit(g)
  const types = ['بيت', 'حديقة', 'برج', 'جسر'],
    mass = [2, 1, 4, 5],
    motion = [1, -1, 2, -2]
  let sites = [-1, -1, -1, -1],
    selected = 0,
    moving = false,
    step = 0
  function weight() {
    return sites.reduce((n, k, i) => n + (mass[k] || 0) * [-2, -1, 1, 2][i], 0)
  }
  function render() {
    const lean = weight() + (moving ? motion[step] || 0 : 0)
    draw(
      () =>
        caption('ميل المدينة ' + lean + ' · الحد ±٢') +
        art(
          stars +
            `<g transform="rotate(${lean * 2} 260 182) translate(0,${(step % 2) * 6})">` +
            '<path d="M16 134 Q54 171 89 141 Q242 64 468 149 L501 185 Q342 266 88 179 L8 203Z" fill="#406777"/>' +
            dot(446, 168, 7, teal) +
            line(89, 137, 425, 137, gold, 7) +
            sites
              .map((k, i) => {
                const x = 102 + i * 85,
                  h = mass[k] * 21
                return (
                  (k < 0
                    ? ''
                    : rect(x, 136 - h, 58, h, [gold, teal, blue, rose][k]) +
                      list(mass[k], (j) => rect(x + 11, 123 - j * 20, 29, 7, '#42526f'))) +
                  label(x + 29, 159, i + 1, '#fff')
                )
              })
              .join('') +
            '</g>',
          260,
        ) +
        grid(
          4,
          types
            .map((name, k) =>
              button(
                name + ' · ' + mass[k],
                moving
                  ? null
                  : () => {
                      selected = k
                      render()
                    },
                selected === k ? 'on' : '',
              ),
            )
            .join(''),
        ) +
        grid(
          4,
          list(4, (i) =>
            button(
              'موقع ' + (i + 1),
              moving
                ? null
                : () => {
                    sites = sites.map((k) => (k === selected ? -1 : k))
                    sites[i] = selected
                    render()
                  },
            ),
          ),
          'ltr',
        ),
    )
    g.actions([
      'تحرّك',
      () => {
        moving = true
        step = 0
        next()
      },
      sites.includes(-1) || moving,
    ])
  }
  function next() {
    render()
    if (Math.abs(weight() + motion[step]) > 2) {
      moving = false
      g.say('فقد الحي توازنه. وزّع الأثقال حتى يصبح الميل صفراً.')
      render()
      return
    }
    if (++step === 4) return g.win('بقي الحي متوازناً خلال الرحلة.')
    g.after(next, 520)
  }
  g.say('ضع المباني الأربعة على ظهر المخلوق. وزن المبنى يتضاعف في المواقع الطرفية.')
  render()
}

export function dreams(g) {
  const { draw, grid, button, caption } = kit(g)
  const packs = shuffle([
    ['موجة تعزف على الأوتار', 0, 2],
    ['سحاب يخبز أرغفة', 1, 1],
    ['حوت يرسم لوحات', 0, 0],
    ['غيمة ترسم القمر', 1, 0],
    ['لؤلؤة تغنّي', 0, 2],
    ['نجوم تُخبز في فرن', 1, 1],
  ])
  const towns = ['البحر', 'السماء'],
    jobs = ['الرسامة', 'الخباز', 'العازف']
  let n = 0,
    town = -1
  function render() {
    draw(
      () =>
        caption('الطرد ' + (n + 1) + ' من ٦ · ' + packs[n][0]) +
        art(
          stars +
            list(5, (i) => line(0, 122 + 13 * i, 520, 122 + 13 * i, '#3671a2', 9)) +
            dot(74, 47, 31, gold) +
            dot(88, 40, 27, '#15324d') +
            rect(218, town === 0 ? 110 : 27, 86, 53, '#edca94') +
            `<path d="M218 ${town === 0 ? 110 : 27}l43 33 43 -33" fill="none" stroke="#725741" stroke-width="4"/>`,
          190,
        ) +
        grid(
          2,
          towns
            .map((t, i) =>
              button(
                t,
                () => {
                  town = i
                  render()
                },
                town === i ? 'on' : '',
              ),
            )
            .join(''),
        ) +
        grid(3, jobs.map((j, i) => button(j, town < 0 ? null : () => send(i))).join('')),
    )
  }
  function send(i) {
    const [dream, place, person] = packs[n]
    if (town !== place || person !== i) {
      g.say('عاد الطرد. راجع المكان والمهنة معاً.')
      return
    }
    g.tone(510)
    if (++n === 6) return g.win('كل حالم استلم حلمه.')
    town = -1
    render()
  }
  g.say('صنّف الحلم حسب مكانه أولاً ثم اختر المستلم من تفاصيل مهنته.')
  render()
}

export function library(g) {
  const { draw, grid, button, caption } = kit(g)
  let books = [2, 0, 1, 4, 5, 3],
    moves = 6,
    selected = -1,
    opened = [false, false]
  const names = ['أ', 'ب', 'ج', 'د', 'هـ', 'و']
  function reset() {
    books = [2, 0, 1, 4, 5, 3]
    moves = 6
    selected = -1
    opened = [false, false]
  }
  function render() {
    if (opened.every(Boolean)) return g.win('فتحت الممرات قبل وصول القراء.')
    if (!moves) {
      reset()
      g.say('وصل القراء. كل رف يحتاج تبديلين ثم فتح الممر.')
    }
    draw(
      () =>
        caption('قبل وصول القراء · ' + moves + ' حركات') +
        [0, 1]
          .map(
            (k) =>
              grid(
                3,
                books
                  .slice(k * 3, k * 3 + 3)
                  .map((v, i) => {
                    const j = k * 3 + i
                    return button(
                      '<span style="border-inline:4px double ' +
                        [blue, teal, gold, rose, blue, gold][v] +
                        ';padding:.5em 1em;font-size:1.4em">' +
                        names[v] +
                        '</span><small>مكان ' +
                        names[j] +
                        '</small>',
                      opened[k] ? null : () => swap(j),
                      selected === j ? 'on' : j === v ? 'ok' : '',
                    )
                  })
                  .join(''),
              ) +
              grid(
                1,
                button(
                  opened[k] ? 'الممر مفتوح' : 'افتح ممر الرف ' + (k + 1),
                  opened[k] || books.slice(k * 3, k * 3 + 3).some((v, i) => v !== i + k * 3)
                    ? null
                    : () => {
                        opened[k] = true
                        selected = -1
                        moves--
                        render()
                      },
                ),
              ),
          )
          .join(''),
    )
  }
  function swap(i) {
    if (selected < 0) selected = i
    else {
      if (selected !== i) {
        ;[books[selected], books[i]] = [books[i], books[selected]]
        moves--
      }
      selected = -1
    }
    render()
  }
  g.say('حدّد كتابين لتبديلهما. كل تبديل وفتح ممر يستهلك حركة.')
  render()
}

export function robot(g) {
  const { draw, grid, button, caption } = kit(g)
  const parts = [
    ['عجلات', 'مروحة', 'محرك عالق'],
    ['مجس', 'كاميرا', 'عدسة معكوسة'],
    ['بطارية', 'شمسية', 'بطارية مشوّشة'],
  ]
  const targets = [
    'اقطع الطريق على عجلات مستعيناً بالكاميرا والبطارية.',
    'حلّق عكس الريح واقرأ المرآة بالطاقة الشمسية.',
    'حرّر اهتزازاً مزدوجاً لفتح القفل وحدد مكانه بالمجس.',
  ]
  let n = 0,
    selected = [2, 0, 1],
    testing = false
  function render() {
    draw(
      () =>
        caption(targets[n]) +
        art(
          stars +
            `<g transform="translate(${testing ? (selected[0] === 2 ? -11 : 64) : 0} ${testing && selected[0] === 1 ? -25 : 0})">` +
            rect(169, 69, 182, 100, '#608aa2', 35) +
            rect(146, 40, 228, 73, blue, 24) +
            [195, 319]
              .map((x) => dot(x, 76, 19, '#102a42') + dot(x + (selected[1] === 2 ? -7 : 5), 76, 7, teal))
              .join('') +
            list(3, (i) => rect(209 + 36 * i, 128, 27, 26, i === selected[2] ? gold : '#284465')) +
            (selected[0] === 1
              ? line(184, 184, 336, 184, teal, 10)
              : [191, 327]
                  .map((x) => dot(x, 179, 25, '#1d3545') + dot(x, 179, 13, selected[0] === 2 ? rose : gold))
                  .join('')) +
            '</g>',
          215,
        ) +
        parts
          .map((row, i) =>
            grid(
              3,
              row
                .map((v, k) =>
                  button(
                    v,
                    testing
                      ? null
                      : () => {
                          selected[i] = k
                          render()
                        },
                    selected[i] === k ? 'on' : '',
                  ),
                )
                .join(''),
            ),
          )
          .join(''),
    )
    g.actions(['اختبر السلوك', test, testing])
  }
  function test() {
    testing = true
    render()
    const expected = [
      [0, 1, 0],
      [1, 2, 1],
      [2, 0, 2],
    ][n]
    const errors = expected
      .map((v, i) => (selected[i] === v ? '' : ['الحركة', 'الرؤية', 'الطاقة'][i]))
      .filter(Boolean)
    g.after(() => {
      testing = false
      if (errors.length) g.say('راجع قطع ' + errors.join('، ') + '. القطع المعطلة تولّد اهتزازاً.')
      else if (++n === 3) return g.win('استفدت من العطل لإنقاذ الروبوت.')
      else g.say('انتهى الاختبار بنجاح. جهّز الروبوت للمهمة التالية.')
      render()
    }, 600)
  }
  g.say('اختر قطعة من كل صف. العدسة المعكوسة تقرأ المرآة، والعطل يولّد اهتزازاً.')
  render()
}

export function farm(g) {
  const { draw, grid, button, caption } = kit(g)
  const crops = ['زهرة الضباب', 'سنابل الريح', 'ثمرة الضوء']
  const needs = [
      [0, 0, 1],
      [0, 2, 2],
      [1, 1, 2],
    ],
    weather = ['مطر', 'شمس', 'هواء']
  let field = [],
    weatherId = 0,
    budget = [3, 3, 3],
    growth = [0, 0, 0]
  function render() {
    draw(
      () =>
        caption(field.length < 3 ? 'اختر ترتيب زراعة النباتات الثلاثة' : 'اصنع الطقس ثم اختر الحقل') +
        art(
          stars +
            rect(0, 165, 520, 31, '#8b6744') +
            field
              .map((v, i) => {
                const h = 26 + growth[i] * 37,
                  x = i * 170 + 90
                return (
                  line(x, 165, x, 165 - h, teal, 7) +
                  list(5, (k) =>
                    dot(
                      x + 16 * Math.sin(k * 1.256),
                      165 - h + 16 * Math.cos(k * 1.256),
                      11,
                      [blue, teal, gold][v],
                    ),
                  ) +
                  dot(x, 165 - h, 10, gold) +
                  label(x, 188, crops[v], 'white', 18)
                )
              })
              .join(''),
          203,
        ) +
        (field.length < 3
          ? grid(
              3,
              crops
                .map((c, i) =>
                  button(
                    c,
                    field.includes(i)
                      ? null
                      : () => {
                          field.push(i)
                          render()
                        },
                  ),
                )
                .join(''),
            )
          : grid(
              3,
              weather
                .map((w, j) =>
                  button(
                    w + ' · ' + budget[j],
                    budget[j]
                      ? () => {
                          weatherId = j
                          render()
                        }
                      : null,
                    weatherId === j ? 'on' : '',
                  ),
                )
                .join(''),
            ) +
            grid(
              3,
              field
                .map((v, i) =>
                  button(
                    crops[v] +
                      '<small>' +
                      needs[v]
                        .slice(growth[i])
                        .map((k) => weather[k])
                        .join(' ← ') +
                      '</small>',
                    growth[i] === 3 ? null : () => water(i),
                    growth[i] === 3 ? 'ok' : '',
                  ),
                )
                .join(''),
              'ltr',
            )),
    )
  }
  function water(i) {
    if (needs[field[i]][growth[i]] !== weatherId) {
      g.say('هذه البقعة لا تناسب المرحلة. اقرأ ترتيب الطقس تحت اسم النبتة.')
      return
    }
    budget[weatherId]--
    growth[i]++
    if (growth.every((n) => n === 3)) return g.win('أزهرت الحقول الثلاثة بلا هدر.')
    render()
  }
  g.say('ازرع البذور ثم اتبع الطقس المطلوب لكل نبتة بالترتيب.')
  render()
}

export function balloons(g) {
  const { draw, caption, button, grid } = kit(g)
  const sites = ['الندى', 'الفجر', 'الغيم'],
    queue = [2, 1, 0, 2, 0, 1]
  let turn = 0,
    docks = [0, 1, 2],
    busy = -1,
    selected = -1,
    moves = 0
  function render() {
    draw(
      () =>
        caption('حركة ' + moves + ' من ٨ · هبط ' + turn + ' من ٦') +
        art(
          stars +
            list(3, (i) => {
              const x = 86 + 173 * i
              return (
                dot(x, 56, 40, [teal, gold, blue][docks[i]]) +
                line(x - 22, 83, x, 127, blue) +
                line(x + 22, 83, x, 127, blue) +
                rect(x - 19, 117, 38, 25, '#ba8361') +
                rect(x - 76, 157, 152, 50, i === busy ? '#632b38' : '#23536a', 25) +
                label(x, 190, sites[docks[i]] + (i === busy ? ' ×' : ''), '#ffffff')
              )
            }),
          220,
        ) +
        grid(
          3,
          queue
            .slice(0, 3)
            .map((v, i) =>
              button(
                'إلى ' + sites[v],
                () => {
                  selected = i
                  render()
                },
                selected === i ? 'on' : '',
              ),
            )
            .join(''),
        ) +
        grid(
          3,
          list(3, (i) => button('رصيف ' + (i + 1), i === busy || selected < 0 ? null : () => land(i))),
          'ltr',
        ),
    )
    g.actions(['انتظر دورة', () => rotate(-1)])
  }
  function rotate(i) {
    docks.unshift(docks.pop())
    busy = i
    selected = -1
    if (++moves === 8) {
      moves = turn = 0
      queue.splice(0, queue.length, 2, 1, 0, 2, 0, 1)
      busy = -1
      g.say('انتهت نافذة الوصول. رتّب الرحلات لتقليل الانتظار.')
    }
    render()
  }
  function land(i) {
    if (docks[i] !== queue[selected]) {
      g.say('الجزيرة غير مطابقة. راقب موقعها الحالي.')
      return
    }
    queue.splice(selected, 1)
    turn++
    if (!queue.length) return g.win('وصلت كل الرحلات في الموعد.')
    rotate(i)
  }
  g.say('اختر منطاداً ثم رصيف جزيرته. تنتقل الجزر يميناً ويغلق الرصيف المستخدم لدورة.')
  render()
}

export function museum(g) {
  const { draw, button, caption, grid } = kit(g)
  let exhibits = ['لوحة', 'مرآة', 'شمس', 'ساعة', 'زهرة'],
    selected = -1
  function render() {
    const near = (a, b) => Math.abs(exhibits.indexOf(a) - exhibits.indexOf(b)) === 1
    const grows = near('ساعة', 'لوحة'),
      lit = near('شمس', 'مرآة'),
      blooms = near('زهرة', 'لوحة') && near('زهرة', 'مرآة')
    draw(
      () =>
        caption(
          'نمو اللوحة ' +
            (grows ? '✓' : '—') +
            ' · ضوء المرآة ' +
            (lit ? '✓' : '—') +
            ' · الإزهار ' +
            (blooms ? '✓' : '—'),
        ) +
        art(
          exhibits
            .map((v, i) => {
              const x = 56 + i * 102
              const piece = {
                ساعة:
                  dot(x, 90, 34, gold) + line(x, 90, x, 61, '#17232e', 4) + line(x, 90, x + 16, 102, '#17232e', 4),
                شمس: dot(x, 90, 43, '#e9a14438') + dot(x, 90, 28, gold),
                مرآة: rect(x - 25, 50, 50, 85, lit ? gold : blue, 25) + line(x - 17, 95, x + 13, 69, 'white', 4),
                زهرة:
                  line(x, 147, x, 96, teal, 6) +
                  list(6, (j) =>
                    dot(
                      x + 20 * Math.cos(1.047 * j),
                      100 + 20 * Math.sin(1.047 * j),
                      14,
                      blooms ? rose : '#3b6e68',
                    ),
                  ) +
                  dot(x, 99, 12, gold),
                لوحة:
                  rect(x - 34, 43, 68, 98, gold) +
                  rect(x - 29, 48, 58, 88, '#22324b') +
                  dot(x, 99, grows ? 26 : 8, teal),
              }[v]
              return rect(x - 44, 151, 88, 40, '#4d4b4b') + label(x, 178, v, '#fff') + piece
            })
            .join(''),
          208,
        ) +
        grid(5, exhibits.map((v, i) => button(v, () => swap(i), i === selected ? 'on' : '')).join(''), 'ltr'),
    )
    if (lit && grows && blooms) g.win('أزهرت القاعة واتصلت المعروضات.')
  }
  function swap(i) {
    if (selected < 0) selected = i
    else {
      ;[exhibits[selected], exhibits[i]] = [exhibits[i], exhibits[selected]]
      selected = -1
    }
    render()
  }
  g.say('بدّل قطعتين. الساعة تنمّي اللوحة بجوارها. ضَع الشمس بجانب المرآة والزهرة بين المرآة واللوحة.')
  render()
}

export function theatre(g) {
  const { show, caption } = kit(g)
  const scenes = ['قصر', 'مرفأ', 'صحراء'],
    performers = ['الملك', 'البحّار', 'المسافر']
  let level = 0,
    decor = 1,
    actor = -1,
    open = false,
    playing = false,
    repair = false,
    time = 40
  function render() {
    const x = open ? 44 : 260
    show(
      caption('الفصل ' + (level + 1) + ' · ' + scenes[level] + ' · ' + performers[level]) +
        art(
          (decor === 0
            ? skyline
            : decor === 1
              ? stars + rect(0, 120, 520, 85, '#325d78')
              : dot(355, 70, 45, gold) + '<path d="M0 70 Q251 170 520 85V205H0Z" fill="#b97c53"/>') +
            (actor >= 0 ? dot(260, 109, 20, '#eac8a4') + rect(228, 128, 64, 70, [blue, teal, rose][actor]) : '') +
            rect(0, 0, x, 208, '#752133') +
            rect(520 - x, 0, x, 208, '#752133') +
            line(0, 13, 520, 13, gold, 22) +
            rect(172, 24, 176, 40, '#0b1624') +
            label(260, 52, repair ? 'انقطع الضوء' : time + ' ث', '#ffffff', 25) +
            label(260, 238, scenes[decor] + ' · ' + (performers[actor] || 'خشبة خالية'), gold, 23),
          258,
        ),
    )
    if (!playing) return
    g.actions(
      [open ? 'أسدل الستارة' : 'ارفع الستارة', toggle],
      [
        'غيّر الديكور',
        () => {
          decor = (decor + 1) % 3
          render()
        },
        open,
      ],
      [
        'أدخل الممثل',
        () => {
          actor = (actor + 1) % 3
          render()
        },
        !open || repair,
      ],
      [
        'أصلح الضوء',
        () => {
          repair = false
          render()
        },
        !repair,
      ],
    )
  }
  function toggle() {
    if (!open) {
      open = true
      repair = level === 1
      render()
      return
    }
    if (actor === level && decor === level && !repair) {
      if (++level === 3) {
        playing = false
        return g.win('انتهى العرض قبل انطفاء الأنوار.')
      }
    } else {
      time -= 2
      g.say('الديكور أو الممثل غير صحيح. خسرت ثانيتين.')
    }
    actor = -1
    open = false
    repair = false
    render()
  }
  function start() {
    level = 0
    actor = -1
    open = false
    decor = 1
    time = 40
    playing = true
    repair = false
    render()
    g.say('اضبط الديكور، ارفع الستارة، أصلح العطل إن ظهر، بدّل الممثل حتى يطابق الفصل ثم أسدل الستارة.')
  }
  render()
  g.actions(['ابدأ العرض', start])
  g.say('ثلاثة فصول في ٤٠ ثانية. راقب الأسماء تحت الخشبة.')
  g.every(() => {
    if (!playing) return
    if (--time <= 0) {
      playing = false
      g.say('انتهى الوقت. أعد العرض.')
      g.actions(['ابدأ العرض', start])
    } else render()
  }, 1000)
}

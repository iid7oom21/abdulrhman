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
  clamp,
  shuffle,
  tune,
} from './studio-kit.js'

export function tapes(g) {
  const { draw, caption, button, grid } = kit(g)
  const tracks = [
    ['القمة', 'اللحن يصعد', [240, 330, 440, 520], blue],
    ['السفح', 'اللحن يهبط', [520, 440, 330, 240], rose],
    ['المرآة', 'يعود إلى بدايته', [240, 440, 440, 240], teal],
    ['القطار', 'يتكرر زوج من النغمات', [330, 490, 330, 490], gold],
  ]
  const orders = shuffle(tracks)
  let n = 0,
    preview = null,
    heard = false
  function play(track) {
    preview = track
    tune(g, track[2])
    render()
  }
  function render() {
    draw(
      () =>
        caption('الزبون ' + (n + 1) + ' · ' + orders[n][1]) +
        art(
          rect(95, 18, 330, 181, preview?.[3] || '#6c88a7', 15) +
            rect(119, 37, 282, 101, '#0e1922') +
            [176, 343]
              .map(
                (x) =>
                  dot(x, 87, 40, '#273f55') +
                  dot(x, 87, 21, '#081729') +
                  list(8, (i) => dot(x + 15 * Math.sin(i * 0.785), 87 + 15 * Math.cos(i * 0.785), 4, blue)),
              )
              .join('') +
            (preview
              ? preview[2].map((v, i) => rect(224 + 20 * i, 121 - v / 8, 12, v / 8, preview[3])).join('')
              : '') +
            label(260, 177, 'R A V E N    •    A ' + (n + 1), '#091a30', 22),
          220,
        ) +
        grid(2, tracks.map((t) => button(t[0] + ' ◀︎', () => play(t), t === preview ? 'on' : '')).join('')),
    )
    g.say('اسمع طلب الزبون ثم جرّب الأشرطة واختر المطابق له.')
    g.actions(
      [
        'اسمع الطلب',
        () => {
          heard = true
          tune(g, orders[n][2])
          preview = null
          render()
        },
      ],
      [
        'سلّم الشريط',
        () => {
          if (preview !== orders[n]) return g.say('هذا غلاف مختلف. قارن ترتيب النغمات.')
          if (++n === 4) return g.win('سلّمت كل الأشرطة لأصحابها.')
          preview = null
          heard = false
          render()
        },
        !heard || !preview,
      ],
    )
  }
  render()
}

export function store(g) {
  const { draw, grid, button, caption } = kit(g)
  const goods = ['تمر', 'لبن', 'خبز', 'ماء', 'أرز', 'عسل']
  let shelves = shuffle(goods),
    order = shuffle(goods).slice(0, 3),
    stock = '',
    n = 1,
    until = 0
  function render() {
    draw(
      () =>
        caption(stock ? 'شحنة جديدة · ' + stock : 'طلب ' + n + ' · ' + order.join('، ')) +
        art(
          list(
            6,
            (i) =>
              rect(13 + i * 84, 26, 73, 75, '#273c52') +
              (shelves[i]
                ? rect(29 + i * 84, 40, 42, 55, [gold, blue, teal, rose][goods.indexOf(shelves[i]) % 4]) +
                  line(31 + i * 84, 59, 69 + i * 84, 59, '#fffffe', 9)
                : ''),
          ) +
            rect(9, 100, 503, 10, '#99755a') +
            rect(9, 124, 503, 8, '#203449') +
            '<rect x="9" y="124" height="8" width="503" fill="#a6dfff" id="s-timer"/>',
          145,
        ) +
        grid(3, shelves.map((item, i) => button(item || 'رف فارغ', () => pick(i), item ? '' : 'on')).join('')),
    )
    g.say(stock ? 'ضع الشحنة في الرف الفارغ.' : 'اجمع الأغراض بالترتيب خلال ٢٠ ثانية. تتغير الرفوف بعد كل طلب.')
    if (!until) until = performance.now() + 20000
  }
  function pick(i) {
    if (stock) {
      if (shelves[i]) return g.say('اختر الرف الفارغ.')
      shelves[i] = stock
      stock = ''
    } else {
      if (shelves[i] !== order[0]) {
        until -= 1500
        g.say('غرض مختلف، خسرت ثانية ونصف.')
        return
      }
      stock = order.shift()
      shelves[i] = ''
      g.tone(490)
      if (!order.length) {
        if (++n === 4) return g.win('ثلاث سلال قبل الإغلاق.')
        shelves = shuffle(goods)
        order = shuffle(goods).slice(0, 3)
        stock = ''
        until = 0
      }
    }
    render()
  }
  g.frame((now) => {
    if (n > 3) return
    if (now >= until) {
      until = 0
      shelves = shuffle(goods)
      order = shuffle(goods).slice(0, 3)
      stock = ''
      render()
      g.say('تأخرت. حاول مجدداً مع طلب جديد.')
    }
    g.stage.querySelector('#s-timer')?.setAttribute('width', clamp((until - now) / 20000, 0, 1) * 503)
  })
  render()
}

export function bargain(g) {
  const { draw, button, grid, caption } = kit(g)
  const buyers = [
    ['نورة', 'بتوصلني قبل المناسبة؟ عندي أقل من خمسين.', 1, 47],
    ['عمر', 'أبيها هدية جاهزة. معي ستين بالكثير.', 2, 60],
    ['دانة', 'أهم شيء عندي الضمان. ميزانيتي حول ٧٠.', 0, 69],
  ]
  const extras = ['ضمان', 'توصيل', 'تغليف']
  let n = 0,
    price = 50,
    bonus = -1,
    profit = 0,
    limit = 3
  function render() {
    const [name, quote] = buyers[n]
    draw(
      () =>
        caption(name + ' · ' + quote) +
        art(
          stars +
            rect(61, 123, 398, 43, '#826040') +
            dot(126, 58, 32, '#d2a381') +
            rect(86, 89, 80, 53, [teal, blue, rose][n], 24) +
            rect(332, 81, 73, 59, gold) +
            line(369, 81, 369, 140, rose, 9) +
            label(247, 83, price + ' ر.س', gold, 26),
          184,
        ) +
        grid(
          3,
          extras
            .map((e, i) =>
              button(
                e,
                () => {
                  bonus = i
                  render()
                },
                bonus === i ? 'on' : '',
              ),
            )
            .join(''),
        ),
    )
    g.say(
      'اختر ميزة وحدد سعرك. التكلفة ٣٥، والهدف ربح ٥٠ من ثلاث صفقات. الربح ' + profit + '، بقي ' + limit + ' عروض.',
    )
    g.actions(
      [
        '− ٥',
        () => {
          price -= 5
          render()
        },
        price <= 35,
      ],
      ['قدّم العرض', offer, bonus < 0],
      [
        '+ ٥',
        () => {
          price += 5
          render()
        },
        price >= 80,
      ],
    )
  }
  function offer() {
    const [, , pref, max] = buyers[n]
    if (price > max - (bonus === pref ? 0 : 15)) {
      if (!--limit) {
        limit = 3
        price = 50
        bonus = -1
        render()
        g.say('ابدأ التفاوض من جديد.')
      } else {
        render()
        g.say(bonus === pref ? 'السعر فوق الميزانية.' : 'أفضل ميزة ثانية بهذا السعر.')
      }
      return
    }
    profit += price - 35
    price = 50
    limit = 3
    bonus = -1
    if (++n === buyers.length) {
      if (profit >= 50) return g.win('ربحت ' + profit + ' من ثلاث صفقات.', profit)
      profit = 0
      n = 0
      render()
      g.say('ربحك أقل من المطلوب. فاوض على سعر أعلى.')
      return
    }
    render()
  }
  render()
}

export function district(g) {
  const { draw, grid, button, caption } = kit(g)
  const original = ['البيت', 'البئر', 'السوق', 'البستان', 'المقهى', 'المدرسة']
  let tiles = shuffle(original),
    first = null,
    clue = 0
  const memories = [
    'البيت في الركن الشمالي الغربي. البئر شرقه.',
    'السوق في الشمال. المقهى جنوب البئر.',
    'البستان غرب المقهى والمدرسة شرقه.',
  ]
  function render() {
    draw(
      () =>
        caption('شمال ↑') +
        grid(
          3,
          tiles
            .map((name, i) => {
              const n = original.indexOf(name)
              const building =
                n === 1
                  ? dot(53, 36, 25, blue) + dot(53, 36, 17, '#183050')
                  : n === 3
                    ? list(3, (j) => dot(24 + j * 27, 32, 19, teal))
                    : rect(23, 24, 60, 34, '#a89379') +
                      `<path d="M10 24L53 3L96 24Z" fill="${[gold, blue, rose, teal, blue, gold][n]}"/>` +
                      rect(44, 37, 16, 21, '#192235')
              return button(
                '<svg width="65" viewBox="0 0 106 64">' + building + '</svg>' + name,
                () => swap(i),
                first === i ? 'on' : '',
              )
            })
            .join(''),
          'ltr',
        ) +
        caption('الشاهد ' + (clue + 1) + ' · ' + memories[clue]),
    )
    g.say('اضغط مبنيين لتبديلهما. اجمع شهادات الثلاثة لتستعيد الحارة.')
    g.actions(
      [
        'اسأل التالي',
        () => {
          clue = (clue + 1) % 3
          render()
        },
      ],
      [
        'طابق الذاكرة',
        () => {
          const correct = tiles.filter((v, i) => v === original[i]).length
          if (correct === 6) return g.win('اجتمعت الذكريات على حارة واحدة.')
          g.say(correct + ' مواقع صحيحة. قارن الجهات بشهادات الجيران.')
        },
      ],
    )
  }
  function swap(i) {
    if (first === null) first = i
    else {
      ;[tiles[i], tiles[first]] = [tiles[first], tiles[i]]
      first = null
    }
    render()
  }
  render()
}

export function cart(g) {
  const { show, caption } = kit(g)
  const corners = [0, -1, 1, 0, 1, 1, -1, 0],
    names = ['يسار', 'مستقيم', 'يمين']
  let wheels = 0,
    body = 0,
    lap = 0,
    lead = 0
  function render() {
    show(
      caption(lap ? 'المنعطف ' + lap + ' · الفارق ' + lead : 'اختر العجلات والهيكل') +
        art(
          rect(58, 10, 404, 220, '#394754') +
            list(8, (i) => line(260, i * 29, 260, i * 29 + 12, '#eac789', 4)) +
            [0, 1]
              .map((i) => {
                const x = 100 + i * 226,
                  y = 90 + (i ? lead * 16 : 0)
                return (
                  rect(x, y, 85, 62, i ? rose : body ? gold : blue) +
                  rect(x + 13, y + 9, 60, 20, '#0d2034') +
                  list(4, (j) =>
                    rect(x - 9 + (j % 2) * 81, y - 5 + Math.floor(j / 2) * 49, 13, wheels ? 33 : 20, '#06101b'),
                  )
                )
              })
              .join('') +
            label(141, 214, 'عربتك') +
            label(368, 214, 'المنافس'),
        ),
    )
    if (!lap) {
      g.say('الكبيرة أسرع في المستقيم، والصغيرة أثبت في المنعطف. الخفيف أسرع من المتين عند القيادة الصحيحة.')
      g.actions(
        [
          wheels ? 'كبيرة' : 'صغيرة',
          () => {
            wheels ^= 1
            render()
          },
        ],
        [
          body ? 'متين' : 'خفيف',
          () => {
            body ^= 1
            render()
          },
        ],
        [
          'انطلق',
          () => {
            lap++
            render()
          },
        ],
      )
    } else {
      g.say('اتجاه المضمار ' + names[corners[lap - 1] + 1] + ' · تجاوز منافسك في ثمانية منعطفات.')
      g.actions(...names.map((name, i) => [name, () => move(i - 1)]))
    }
  }
  function move(turn) {
    const target = corners[lap - 1]
    lead = clamp(
      lead + (turn !== target ? (body ? -1 : -3) : (Boolean(wheels) === !target ? 1 : 0) - body * 0.5),
      -4,
      4,
    )
    if (++lap > 8) {
      if (lead > 0) return g.win('سبقت منافسك بفارق ' + lead + ' أمتار.')
      lap = lead = 0
    }
    render()
  }
  render()
}

export function falcon(g) {
  const { show, caption } = kit(g)
  const wind = [0, 0, -1, 0, 1, 0, 1, 0, 0]
  let x = 0,
    y = 1,
    marks = [2, 4, 6],
    dir = 1
  function render() {
    show(
      caption('علامات ' + (3 - marks.length) + ' من ٣ · ' + (dir > 0 ? 'نحو الشرق' : 'نحو العش')) +
        art(
          stars +
            list(
              9,
              (i) =>
                rect(10 + i * 56, 15, 52, 219, '#49617b38') +
                label(35 + i * 56, 46, ['↑', '·', '↓'][1 + wind[i]], blue, 26),
            ) +
            list(3, (i) => line(12, 78 + i * 66, 503, 78 + i * 66, '#40617a')) +
            marks.map((i) => label(34 + i * 56, 87 + (i === 2 ? 0 : i === 4 ? 132 : 66), '✦', gold, 35)).join('') +
            dot(34, 144, 17, '#90582c') +
            `<path d="M-26 -14L-4 -4L0 -10L4 -4L26 -14L5 7L0 16L-6 7Z" transform="translate(${34 + x * 56} ${78 + y * 66})" fill="#ebf9ff"/>`,
        ),
    )
    g.say('كل حركة تقدّمك عموداً ثم يحرّكك تياره. اجمع النجوم وارجع إلى الدائرة البنية.')
    g.actions(['اصعد', () => fly(-1)], ['حلّق', () => fly(0)], ['اهبط', () => fly(1)])
  }
  function fly(d) {
    x += dir
    y = clamp(y + d + wind[x], 0, 2)
    if (marks.includes(x) && y === (x === 2 ? 0 : x === 4 ? 2 : 1)) {
      marks = marks.filter((v) => v !== x)
      g.tone(620)
    }
    if (x === 8 || x === 0) dir *= -1
    if (!x && y === 1 && !marks.length) return g.win('عاد الصقر بكل العلامات.')
    render()
  }
  render()
}

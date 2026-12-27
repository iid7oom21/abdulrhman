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
  choice,
  tune,
  skyline,
} from './studio-kit.js'

const pitches = [220, 277, 330, 440, 494, 554]
const strip = (seq, active = -1, ink = blue) =>
  art(
    seq
      .map((n, i) => {
        const w = 500 / seq.length,
          h = n ? 25 + n * 14 : 10
        return (
          rect(10 + i * w, 134 - h, w - 6, h, i === active ? gold : n ? ink : '#30465c') +
          label(8 + (i + 0.5) * w, 164, n || '·', ink, 23)
        )
      })
      .join(''),
    174,
  )

export function composer(g) {
  const { show, caption } = kit(g)
  const parts = [
      [1, 0, 1, 1],
      [3, 5, 0, 3],
      [6, 4, 2, 6],
    ],
    names = ['القرار', 'الوتر', 'اللحن']
  let selected = -1,
    won = [],
    notes = []
  function render() {
    show(
      caption('المسارات · ' + (won.map((i) => names[i]).join(' ← ') || 'اختر الطبقة الأولى')) +
        (selected < 0
          ? art(skyline, 205)
          : strip(parts[selected]) + strip(notes.concat(Array(4 - notes.length).fill(0)), -1, teal)),
    )
    if (selected < 0) {
      if (won.length === 3) {
        g.say('شغّل المقطوعة. تدخل الطبقات بترتيب فوزك.')
        g.actions([
          'شغّل الأغنية',
          () => {
            g.actions()
            won.forEach((i, k) =>
              g.after(
                () =>
                  tune(
                    g,
                    Array(3 - k)
                      .fill(parts[i])
                      .flat()
                      .map((n) => pitches[n - 1]),
                    300,
                    ['sine', 'triangle', 'sine'][i],
                  ),
                k * 1200,
              ),
            )
            g.after(() => g.win('اكتملت الأغنية بترتيبك الخاص.'), 3700)
          },
        ])
      } else {
        g.say('اختر أي طبقة أولاً ثم اعزف نمطها من اليسار. النقطة تعني سكتة.')
        g.actions(
          ...names.map((name, i) => [
            name,
            () => {
              selected = i
              tune(
                g,
                parts[i].map((n) => pitches[n - 1]),
              )
              render()
            },
            won.includes(i),
          ]),
        )
      }
    } else g.actions(...[...new Set(parts[selected])].map((n) => [n ? String(n) : 'سكتة', () => hit(n)]))
  }
  function hit(n) {
    if (n) g.tone(pitches[n - 1])
    if (parts[selected][notes.length] !== n) {
      notes = []
      render()
      g.say('ابدأ النمط من اليسار مجدداً.')
      return
    }
    notes.push(n)
    if (notes.length === 4) {
      won.push(selected)
      selected = -1
      notes = []
    }
    render()
  }
  render()
}

export function rhythm(g) {
  const { show, caption } = kit(g)
  const route = Array.from({ length: 10 }, () => choice([0, 1, 2]))
  let i = 0,
    pulse = 0,
    until = 0,
    playing = false
  function render() {
    show(
      caption('خطوة ' + (i + 1) + ' من ١٠') +
        art(
          list(4, (j) =>
            list(3, (k) =>
              rect(
                52 + 141 * k,
                8 + j * 55,
                130,
                45,
                j === 3 && k === route[i] && playing
                  ? gold
                  : playing && k === route[i + 3 - j]
                    ? '#426b82'
                    : '#22405b',
              ),
            ),
          ) +
            list(3, (k) =>
              label(117 + k * 141, 204, ['منخفض', 'وسط', 'عالٍ'][k], k === route[i] && playing ? '#101e28' : blue),
            ),
          244,
        ),
    )
  }
  function beat() {
    pulse = route[i]
    until = performance.now() + 1450
    playing = true
    g.tone([220, 330, 550][pulse], 0.3)
    render()
  }
  function jump(k) {
    if (!playing) return
    if (k !== pulse || performance.now() > until) {
      i = Math.max(0, i - 1)
      g.say('فاتت النبضة. عد خطوة.')
    } else if (++i === 10) {
      playing = false
      return g.win('قطعت الأرضية بعشر نبضات.')
    }
    playing = false
    render()
    g.after(beat, 350)
  }
  render()
  g.say('اضغط النغمة المنيرة خلال ثانية ونصف من سماعها.')
  g.actions([
    'ابدأ النبض',
    () => {
      g.actions(['عالٍ', () => jump(2)], ['وسط', () => jump(1)], ['منخفض', () => jump(0)])
      beat()
    },
  ])
  g.every(() => {
    if (playing && performance.now() > until) jump(-1)
  }, 90)
}

export function conductor(g) {
  const { draw, grid, button, caption } = kit(g)
  const names = ['البرج', 'المحطة', 'المرسى', 'المسرح']
  const beats = [
    [110, 0, 0, 110],
    [0, 280, 0, 0],
    [0, 0, 440, 330],
    [660, 0, 554, 0],
  ]
  let active = new Set(),
    t = 0,
    completed = new Set(),
    chain = 0
  function render() {
    draw(
      () =>
        caption('أدخل المباني الأربعة · ' + completed.size + ' من ٤') +
        art(
          stars +
            list(4, (i) => {
              const h = [176, 103, 74, 121][i],
                x = 16 + 126 * i
              return (
                rect(x, 202 - h, 108, h, active.has(i) ? '#3f6381' : '#183754') +
                list(6, (j) =>
                  rect(
                    x + (j % 3) * 30 + 16,
                    210 - h + 26 * Math.floor(j / 3),
                    16,
                    17,
                    active.has(i) && beats[i][t] ? gold : '#64839a',
                  ),
                ) +
                label(x + 54, 228, names[i], active.has(i) ? gold : blue)
              )
            }),
          245,
        ) +
        grid(
          4,
          names
            .map((name, i) =>
              button(
                name,
                () => {
                  if (active.has(i)) active.delete(i)
                  else {
                    active.add(i)
                    g.tone(beats[i].find(Boolean))
                  }
                  render()
                },
                active.has(i) ? 'ok' : '',
              ),
            )
            .join(''),
          'ltr',
        ),
    )
  }
  g.say('اضغط مبنى لتشغيل دوره. اسمع الأربعة، ثم أبقِ مبنيين فقط معاً لأربع نبضات.')
  render()
  g.every(() => {
    if (!active.size) return
    t = (t + 1) % 4
    for (const i of active)
      if (beats[i][t]) {
        g.tone(beats[i][t], 0.23)
        completed.add(i)
      }
    chain = completed.size === 4 && active.size === 2 ? chain + 1 : 0
    render()
    if (chain === 4) g.win('قدت المدينة إلى ثنائي متوازن.')
  }, 530)
}

export function duel(g) {
  const { show, caption } = kit(g)
  const riffs = [
    [1, 0, 1, 0],
    [1, 1, 0, 1, 0, 0],
    [0, 1, 0, 0, 1, 1, 0, 1],
  ]
  let n = 0,
    response = []
  function render() {
    show(caption('جملة الخصم') + strip(riffs[n]) + caption('ردّك') + strip(response, -1, teal))
    g.actions(
      [
        'اسمع',
        () =>
          tune(
            g,
            riffs[n].map((v) => v * 240),
          ),
      ],
      ['اضرب', () => hit(1)],
      ['اسكت', () => hit(0)],
    )
  }
  function hit(v) {
    if (v) g.tone(440, 0.16)
    response.push(v)
    if (response.length === riffs[n].length) {
      if (response.some((v, k) => v === riffs[n][k])) {
        response = []
        render()
        g.say('تداخل أو فراغ. املأ السكتات فقط.')
        return
      }
      tune(
        g,
        response.map((v) => (v ? 440 : 240)),
        180,
      )
      if (++n === 3) return g.win('اكتملت الإيقاعات الثلاثة.')
      response = []
    }
    render()
  }
  g.say('ابدأ من اليسار. اسكت عند كل ضربة، واضرب في كل فراغ.')
  render()
}

export function silence(g) {
  const { draw, grid, button, caption } = kit(g)
  const names = ['المذياع', 'قطار', 'جرس', 'ريح'],
    hz = [330, 110, 660, 220]
  const found = [],
    active = new Set([0, 1, 2, 3])
  function touch(i) {
    if (found.length < 4) {
      if (!found.includes(i)) found.push(i)
      g.tone(hz[i], 0.27)
    } else {
      const high = Math.max(...Array.from(active, (j) => hz[j]))
      if (high !== hz[i]) {
        names.forEach((_, k) => active.add(k))
        g.say('عاد الضجيج. ابدأ من الأعلى تردداً.')
      } else active.delete(i)
      if (!active.size) {
        g.actions(['افتح المخرج', () => g.win('فتحت الباب في لحظة الصمت.')])
        g.say('ساد الصمت. اخرج الآن.')
      }
    }
    render()
  }
  function render() {
    draw(
      () =>
        caption(found.length === 4 ? 'أسكتها من الأعلى إلى الأدنى' : 'اجمع الأصوات · ' + found.length + ' من ٤') +
        art(
          skyline +
            list(
              4,
              (i) =>
                dot(66 + i * 128, 96, 48, '#021329') +
                label(
                  66 + i * 128,
                  104,
                  found.includes(i) ? hz[i] + ' Hz' : '؟',
                  active.has(i) ? teal : '#4d6483',
                  20,
                ),
            ),
          218,
        ) +
        grid(
          4,
          names
            .map((name, i) => button(name, active.has(i) ? () => touch(i) : null, found.includes(i) ? 'on' : ''))
            .join(''),
          'ltr',
        ),
    )
  }
  render()
  g.say('استمع إلى مصادر الصوت الأربعة بالضغط عليها.')
  let j = 0
  g.every(() => {
    const i = found[j++ % found.length]
    if (active.has(i)) g.tone(hz[i], 0.15)
  }, 500)
}

export function waveform(g) {
  const { show, caption, panel } = kit(g)
  const samples = Array(15).fill(180)
  let ball = 0,
    running = false,
    drawing = false
  const y = (i) => samples[Math.floor(i)] * (1 - (i % 1)) + (samples[Math.ceil(i)] || 0) * (i % 1)
  function render() {
    const pts = samples.map((h, i) => [22 + i * 34, h].join(',')).join(' ')
    show(
      caption('مرّر الموجة من الحلقات الثلاث') +
        art(
          stars +
            `<polygon points="22,256 ${pts} 498,256" fill="#274468"/><polyline points="${pts}" stroke="${blue}" fill="none" stroke-width="5"/>` +
            [3, 7, 11]
              .map(
                (i, k) =>
                  `<circle cx="${22 + i * 34}" cy="${[95, 176, 80][k]}" r="28" stroke="${gold}" stroke-width="5" fill="none"/>`,
              )
              .join('') +
            dot(22 + 34 * ball, y(ball) - 10, 10, teal),
          260,
        ),
    )
  }
  panel.style.touchAction = 'none'
  function paint(e) {
    const bounds = panel.querySelector('svg').getBoundingClientRect()
    if (!drawing || running || e.clientY < bounds.top) return
    let n = clamp(Math.round((((e.clientX - bounds.left) / bounds.width) * 520 - 22) / 34), 0, 14)
    samples[n] = clamp(((e.clientY - bounds.top) * 260) / bounds.height, 36, 240)
    render()
  }
  g.on(panel, 'pointerdown', (e) => {
    if (!running) {
      panel.setPointerCapture(e.pointerId)
      drawing = true
      paint(e)
    }
  })
  g.on(panel, 'pointermove', paint)
  g.on(panel, 'lostpointercapture', () => (drawing = false))
  g.actions([
    'أطلق الكرة',
    () => {
      ball = 0
      running = true
    },
  ])
  g.say('مرّر إصبعك، أو اضغط لتحريك الخط أسفل كل حلقة ثم أطلق الكرة.')
  g.frame((_, dt) => {
    if (!running) return
    const next = Math.min(14, ball + dt * 4)
    for (const [k, i] of [3, 7, 11].entries())
      if (ball < i && next >= i) {
        if (Math.abs(samples[i] - 10 - [95, 176, 80][k]) > 25) {
          running = false
          ball = i
          render()
          g.say('أخطأت الحلقة. عدّل الموجة ثم أعد الإطلاق.')
          return
        }
        g.tone(710 - samples[i] * 2)
      }
    ball = next
    render()
    if (ball === 14) {
      running = false
      g.win('صارت الموجة طريقاً للكرة.')
    }
  })
  render()
}

export function request(g) {
  const { draw, grid, button, caption } = kit(g)
  const sounds = [
    ['قطرات', [880, 0, 660, 880]],
    ['خطوات', [110, 0, 110, 0]],
    ['نسيم', [440, 494, 554, 494]],
    ['رعد', [82, 76, 65, 76]],
    ['جرس', [660, 0, 550, 0]],
    ['قطار', [160, 165, 160, 220]],
  ]
  const briefs = [
    ['شارع بعد المطر، أحدهم يمشي وحده', [0, 1]],
    ['عاصفة تقترب مع الهواء', [2, 3]],
    ['محطة تعلن الرحيل', [4, 5]],
  ]
  let n = 0,
    mix = []
  function render() {
    draw(
      () =>
        caption('«' + briefs[n][0] + '»') +
        art(
          skyline +
            list(
              mix.length,
              (i) =>
                rect(20 + i * 252, 143, 226, 45, '#11223b') + label(133 + i * 252, 172, sounds[mix[i]][0], gold),
            ),
          212,
        ) +
        grid(
          3,
          sounds
            .map(([name, notes], i) =>
              button(
                name,
                () => {
                  if (mix.includes(i)) mix = mix.filter((k) => k !== i)
                  else {
                    if (mix.length === 2) mix.shift()
                    mix.push(i)
                    tune(g, notes, 160)
                  }
                  render()
                },
                mix.includes(i) ? 'on' : '',
              ),
            )
            .join(''),
        ),
    )
    g.actions(
      ['اسمع المزيج', () => mix.forEach((i) => tune(g, sounds[i][1])), !mix.length],
      [
        'سلّم',
        () => {
          if (!briefs[n][1].every((i) => mix.includes(i))) return g.say('المشهد يحتاج إلى صوت آخر. استبدل أحدهما.')
          if (++n === 3) return g.win('اكتملت طلبات الاستوديو الثلاثة.')
          mix = []
          render()
        },
        mix.length !== 2,
      ],
    )
  }
  g.say('امزج صوتين لكل مشهد. الضغط مجدداً يزيل الصوت.')
  render()
}

export function bridge(g) {
  const { draw, grid, button, caption } = kit(g)
  const spans = [
    [0, 1],
    [2, 3, 4],
    [4, 5],
    [2, 3],
    [5, 6, 7],
    [6, 7],
  ]
  const instruments = ['دف', 'وتر', 'صنج', 'ناي', 'عود', 'جرس']
  let active = new Set()
  function render() {
    const count = Array.from({ length: 8 }, (_, i) => Array.from(active).filter((j) => spans[j].includes(i)).length)
    draw(
      () =>
        caption('اكتمل ' + count.filter((k) => k === 1).length + ' من ٨') +
        art(
          stars +
            list(6, (i) => line(0, 166 + i * 8, 520, 166 + i * 8, '#244c6d', 4)) +
            rect(0, 124, 50, 100, '#805a4a') +
            rect(470, 124, 50, 100, '#805a4a') +
            count
              .map(
                (n, i) =>
                  rect(52 + i * 52, 126, 49, 14, n > 1 ? rose : n ? teal : '#415a6f') +
                  label(76 + i * 52, 110, i + 1),
              )
              .join(''),
          224,
        ) +
        grid(
          3,
          instruments
            .map((name, i) =>
              button(
                name + '<small>' + spans[i].map((k) => k + 1).join('، ') + '</small>',
                () => {
                  if (active.has(i)) active.delete(i)
                  else {
                    active.add(i)
                    g.tone(pitches[i])
                  }
                  render()
                },
                active.has(i) ? 'on' : '',
              ),
            )
            .join(''),
        ),
    )
    if (count.every((n) => n === 1)) g.win('عبرت الجسر بلا ازدحام.')
    else
      g.say(
        count.includes(2)
          ? 'الأحمر ازدحام. أسكت إحدى الآلات المتداخلة.'
          : 'شغّل آلات تغطي الجسر كله، مرة واحدة لكل جزء.',
      )
  }
  render()
}

export function missing(g) {
  const { draw, caption, grid, button } = kit(g)
  const melodies = [
      [1, 2, 3, 4],
      [5, 4, 3, 2, 1],
      [1, 3, 1, 3, 1, 3],
    ],
    gaps = [2, 1, 4]
  let n = 0,
    selected = 0,
    heard = false
  function render() {
    const seq = melodies[n],
      gap = gaps[n]
    draw(
      () =>
        caption('اعثر على صوت الفراغ') +
        strip(
          seq.map((x, i) => (i === gap ? selected : x)),
          gap,
        ) +
        art(
          stars +
            list(
              5,
              (i) =>
                line(60 + i * 100, 0, 60 + i * 100, 88 - i * 10, gold) +
                rect(35 + i * 100, 88 - i * 10, 50, 80 - i * 9, selected === i + 1 ? teal : gold) +
                label(60 + i * 100, 109 - i * 10, i + 1, '#05213c'),
            ),
          177,
        ) +
        grid(
          5,
          list(5, (i) =>
            button(
              'جرس ' + (i + 1),
              () => {
                selected = i + 1
                g.tone(pitches[i])
                render()
              },
              i + 1 === selected ? 'on' : '',
            ),
          ),
          'ltr',
        ),
    )
    g.actions(
      [
        'استمع',
        () => {
          heard = true
          tune(
            g,
            seq.map((v, i) => pitches[(i === gap ? selected : v) - 1]),
          )
          render()
        },
      ],
      [
        'ثبّت النغمة',
        () => {
          if (selected !== seq[gap]) {
            g.say('النغمة لا تستمر مع النمط. جرّب جرساً آخر.')
            return
          }
          if (++n === 3) return g.win('استعدت النغمات المفقودة.')
          selected = 0
          heard = false
          render()
        },
        !selected || !heard,
      ],
    )
  }
  g.say('اسمع اللحن الناقص ثم اضغط الأجراس لإكمال تسلسل الأرقام.')
  render()
}

export function concert(g) {
  const { draw, caption, button, grid } = kit(g)
  const scenes = ['المدينة', 'النجوم', 'المسرح'],
    colors = [gold, teal, rose],
    instruments = ['عود', 'ناي', 'دف']
  let scene = 0,
    light = 0,
    track = [],
    timeline = []
  function render() {
    draw(
      () =>
        caption('المشهد ' + (timeline.length + 1) + ' من ٣') +
        art(
          (scene === 0 ? skyline : scene === 1 ? stars : rect(16, 0, 488, 199, '#652432')) +
            list(
              3,
              (i) =>
                `<path d="M${80 + i * 180} 0L${228 + i * 12} 181L${270 + i * 12} 181Z" fill="${colors[light]}66"/>`,
            ) +
            rect(0, 183, 520, 31, '#57464b') +
            track
              .map(
                (v, k) =>
                  dot(150 + k * 110, 123, 21, '#081124') +
                  rect(127 + k * 110, 144, 47, 45, '#081124') +
                  label(150 + k * 110, 209, instruments[v], colors[light]),
              )
              .join(''),
          220,
        ) +
        grid(
          3,
          list(3, (i) =>
            button(
              instruments[i],
              () => {
                if (track.includes(i)) track = track.filter((k) => k !== i)
                else {
                  track.push(i)
                  g.tone(pitches[i * 2])
                }
                render()
              },
              track.includes(i) ? 'on' : '',
            ),
          ),
        ),
    )
    g.actions(
      [
        'خلفية · ' + scenes[scene],
        () => {
          scene = (scene + 1) % 3
          render()
        },
      ],
      [
        'الإضاءة',
        () => {
          light = (light + 1) % 3
          render()
        },
      ],
      ['سجّل المشهد', record, !track.length],
    )
  }
  function record() {
    if (timeline.length && timeline.at(-1).scene === scene) return g.say('غيّر الخلفية بين المشاهد.')
    timeline.push({ scene, light, track: [...track] })
    if (timeline.length < 3) {
      render()
      return
    }
    g.actions()
    g.say('عرضك على المسرح الآن.')
    timeline.forEach((item, i) =>
      g.after(() => {
        scene = item.scene
        light = item.light
        track = item.track
        render()
        g.actions()
        g.stage.querySelectorAll('button').forEach((b) => (b.disabled = true))
        g.stage.querySelector('.s-caption').textContent = scenes[scene]
        track.forEach((v) =>
          tune(
            g,
            [
              [220, 330, 0, 277],
              [0, 550, 440, 0],
              [100, 0, 100, 0],
            ][v],
            300,
          ),
        )
      }, i * 1350),
    )
    g.after(() => g.win('انتهى عرضك بثلاث لوحات موسيقية.'), 4100)
  }
  g.say('اختر الآلات والضوء وسجّل ثلاثة مشاهد بخلفيات متعاقبة.')
  render()
}

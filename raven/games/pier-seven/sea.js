// The index on the film is the clock for every effect, including the wake.
const launch = new Image()
launch.src = new URL('./art/launch.webp', import.meta.url)
const crests = ['★', '☾', '⚓︎']
const tau = Math.PI * 2

function bloom(ctx, x, y, r, color) {
  ctx.save()
  ctx.translate(x, y)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 4)
  glow.addColorStop(0, '#fffde3')
  glow.addColorStop(.28, color)
  glow.addColorStop(1, 'rgba(240,174,81,0)')
  ctx.fillStyle = glow
  ctx.fillRect(-r * 4, -r * 4, r * 8, r * 8)
  ctx.fillStyle = '#fff9cc'
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, tau)
  ctx.fill()
  ctx.restore()
}

function vessel(ctx, craft, t, w, h) {
  const unit = Math.min(.48 * w, .96 * h)
  const swell = Math.sin(t * .17 + craft.at)
  ctx.save()
  ctx.translate(craft.x * w, h * .709 + swell * .01 * h)
  ctx.scale(craft.heading * unit, unit)
  const wake = ctx.createLinearGradient(-1.28, 0, 0, 0)
  wake.addColorStop(0, 'rgba(158,198,214,0)')
  wake.addColorStop(.6, 'rgba(196,217,234,.36)')
  wake.addColorStop(1, 'rgba(27,56,69,.02)')
  ctx.fillStyle = wake
  ctx.beginPath()
  ctx.moveTo(-1.28, .08)
  ctx.lineTo(-.3, -.027)
  ctx.lineTo(-.14, 0)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = 'rgba(0,7,13,.42)'
  ctx.beginPath()
  ctx.ellipse(0, .009, .48, .034, 0, 0, tau)
  ctx.fill()
  ctx.save()
  ctx.rotate(swell * .016 - .022)
  if (launch.naturalWidth) ctx.drawImage(launch, -.5, -.308, 1, .333)
  else {
    ctx.fillStyle = '#071420'
    ctx.fillRect(-.48, -.125, .94, .13)
    ctx.fillRect(-.21, -.24, .31, .15)
  }
  ctx.save()
  ctx.translate(.12, -.056)
  ctx.scale(.001 * craft.heading, .001)
  ctx.fillStyle = '#ffe1a1'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.font = 'bold 88px "DejaVu Sans",serif'
  ctx.fillText(crests[craft.crest], 0, 0)
  ctx.restore()
  for (let i = 0; i < craft.lamps; i++) {
    const x = -.36 + i * .102
    ctx.fillStyle = '#121920'
    ctx.fillRect(x - .007, -.216, .014, .13)
    bloom(ctx, x, -.216, .022, '#ffae42')
  }
  ctx.restore()
  for (let i = 0; i < 96; i++) {
    const a = (i * .619 + t * .018) % 1
    const dy = Math.sin(i * 11.8 + t * .16)
    ctx.fillStyle = 'rgba(202,229,234,' + (.6 * (1 - a)) + ')'
    ctx.fillRect(.46 - a * 1.57, .009 + dy * (.02 + .03 * a), .013 + .046 * a, .002 + (i % 5) * .0013)
    if (i % 3) continue
    ctx.fillStyle = 'rgba(255,180,87,' + .24 * (1 - a) + ')'
    ctx.fillRect(-.33 + .05 * dy, .034 + a * .22, .008 + .035 * a, .003)
  }
  ctx.restore()
}

function size(canvas) {
  const dpr = Math.min(devicePixelRatio || 1, 2)
  const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
  return [canvas.getContext('2d'), w, h]
}
export function project(canvas, shot, time) {
  const [ctx, w, h] = size(canvas)
  if (!ctx || !w || !h) return
  ctx.clearRect(0, 0, w, h)
  for (const craft of shot.boats) {
    if (craft.x > -.42 && craft.x < 1.42) vessel(ctx, craft, time, w, h)
  }
  ctx.strokeStyle = 'rgba(172,206,220,.24)'
  ctx.lineWidth = Math.max(.8, w * .0008)
  ctx.beginPath()
  for (let i = 0; i < 130; i++) {
    const k = 1 + (i % 4) / 10
    const y = (i * .13971 + time * k * .092) % 1
    const x = ((i * .61783 + 50 - time * k * .016) % 1)
    ctx.moveTo(x * w, y * h)
    ctx.lineTo((x - .003) * w, (y + .025) * h)
  }
  ctx.stroke()
  ctx.strokeStyle = shot.boat.aligned ? '#ffe1a0' : '#b6dfff'
  ctx.lineWidth = Math.max(2, w * .003)
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo((.5 + side * .071) * w, h * .25)
    ctx.lineTo((.5 + side * .1) * w, h * .25)
    ctx.lineTo((.5 + side * .1) * w, h * .36)
    ctx.moveTo((.5 + side * .071) * w, h * .83)
    ctx.lineTo((.5 + side * .1) * w, h * .83)
    ctx.lineTo((.5 + side * .1) * w, h * .72)
    ctx.stroke()
  }
  if (!launch.complete) launch.onload = () => { if (canvas.isConnected) project(canvas, shot, time) }
}

export function waveform(canvas, strength, t) {
  const [ctx, w, h] = size(canvas)
  if (!ctx || !w || !h) return
  ctx.clearRect(0, 0, w, h)
  ctx.strokeStyle = strength < 90 ? '#b7e2ea' : '#ffe29f'
  ctx.shadowColor = ctx.strokeStyle
  ctx.shadowBlur = 6
  ctx.lineWidth = Math.max(1.8, w * .003)
  const a = strength / 100
  ctx.beginPath()
  for (let i = 0; i <= w; i += 2) {
    const p = (i / w * 16 + t) * tau
    const carrier = Math.sin(p) * (.6 + .27 * Math.sin(p / 4))
    const noise = .42 * Math.cos(p * 13 + t) + .55 * Math.sin(p * 38 + 2 * t)
    ctx.lineTo(i, h * (.5 + .49 * (a * carrier + (1 - a) * noise)))
  }
  ctx.stroke()
}

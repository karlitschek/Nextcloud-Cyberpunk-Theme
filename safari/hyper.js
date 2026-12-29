// Hyperdrive: what happens when Overdrive isn't enough. Everything here is
// decoration on top of the page. Elements get pushed around with short
// animations and always return to where they were.
(() => {
	const rand = (a, b) => a + Math.random() * (b - a)
	const pick = (list) => list[Math.floor(Math.random() * list.length)]
	const MOVABLE = '.panel, .files-list__row, .app-navigation-entry, .list-item, .card, .fc-event, .task-item, .message, .guest-box, .files-list__header .button-vue, #header .button-vue, .photos-list .file, .settings-section'
	const RUNES = [...'◇△▽✦⌁⟁☍⊹⌬⏃⎔✧']
	const LINES = {
		tap: ['Nice click.', 'I felt that.', 'Click me too?', 'Beep.', 'Bold move.', 'Was that on purpose?', 'Again! Again!'],
		delete: ['It had a family.', 'Into the void.', 'Swallowed. Burp.', 'Nom.', 'The hole is still hungry.'],
		complete: ['Productivity detected!', 'You absolute legend.', 'One down.', 'Can I tell the whale?'],
		send: ['Message in a bottle!', 'Whoosh.', 'They will love it.'],
		error: ['Not my fault.', 'Have you tried yelling at it?', 'I saw nothing.'],
		kraken: ['Do NOT feed it.', 'That is Gerald.', 'So many arms. Zero patience.'],
		idle: ['Hello?', 'I count raindrops.', 'The whale says hi.', 'Type "flip". I dare you.', 'Try typing "kraken".'],
	}
	const RANKS = { 5: 'Warmed up', 8: 'Chrome hands', 11: 'Street legend', 14: 'Overload' }

	let api = null
	let swarm = [], runes = [], trail = [], stars = [], holes = [], arms = []
	let warp = 0, tilt = { x: 0, y: 0 }, pointer = { x: innerWidth / 2, y: innerHeight / 3, moved: 0 }
	let whaleAt = 0, visitor = null, peekAt = 0, idleAt = 0, bubble = null, bubbleTimer = 0
	let rolling = false, abort = null, tilted = false

	/* ---------- Pushing the page around ---------- */
	function nearby(x, y, reach) {
		const found = []
		for (const el of document.querySelectorAll(MOVABLE)) {
			const r = el.getBoundingClientRect()
			if (!r.width || r.bottom < 0 || r.top > innerHeight || r.width * r.height > innerWidth * innerHeight * 0.5) continue
			// Measure from the closest point, so wide rows react where they were hit.
			const cx = Math.max(r.left, Math.min(x, r.right)), cy = r.top + r.height / 2
			const dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy)
			if (d < reach) found.push({ el, dx, dy, d, r })
			if (found.length > 90) break
		}
		return found.filter(({ el }) => !found.some((other) => other.el !== el && other.el.contains(el)))
	}

	function shockwave(x, y, power = 26, reach = 460) {
		for (const { el, dx, dy, d } of nearby(x, y, reach)) {
			const force = power * (1 - d / reach) ** 1.4, n = d || 1
			const px = d < 6 ? 0 : dx / n * force, py = d < 6 ? force * 0.4 : dy / n * force, turn = rand(-1, 1) * force * 0.09
			el.animate([
				{ translate: '0 0', rotate: '0deg' },
				{ translate: `${px}px ${py}px`, rotate: `${turn}deg`, offset: 0.25 },
				{ translate: `${-px * 0.35}px ${-py * 0.35}px`, rotate: `${-turn * 0.4}deg`, offset: 0.55 },
				{ translate: `${px * 0.12}px ${py * 0.12}px`, offset: 0.78 },
				{ translate: '0 0', rotate: '0deg' },
			], { duration: 620, delay: d * 0.55, easing: 'ease-out' })
		}
	}

	function blackHole(x, y) {
		holes.push({ x, y, age: 0, life: 1.7, dust: Array.from({ length: 90 }, () => ({ a: rand(0, 6.3), r: rand(60, 340), s: rand(1.6, 4), w: rand(1, 3) })) })
		const reach = 640
		for (const { el, r, d } of nearby(x, y, reach)) {
			const pull = (1 - d / reach) ** 0.8, cx = x - (r.left + r.width / 2), cy = y - (r.top + r.height / 2)
			const inside = { translate: `${cx * pull * 0.85}px ${cy * pull * 0.85}px`, rotate: `${rand(60, 200) * pull}deg`, scale: `${1 - pull * 0.92}` }
			el.animate([
				{ translate: '0 0', rotate: '0deg', scale: '1', easing: 'cubic-bezier(.7,0,1,.6)' },
				{ ...inside, offset: 0.48 }, { ...inside, offset: 0.62, easing: 'cubic-bezier(.1,1.4,.4,1)' },
				{ translate: '0 0', rotate: '0deg', scale: '1' },
			], { duration: 1700, delay: d * 0.25 })
		}
	}

	function roll() {
		if (rolling) return
		rolling = true
		api.play('roll')
		say('kraken', 'Wheeeeee!')
		const turn = document.body.animate([{ transform: 'perspective(1400px) rotate(0deg) scale(1)' }, { transform: 'perspective(1400px) rotate(180deg) scale(.62)', offset: 0.5 }, { transform: 'perspective(1400px) rotate(360deg) scale(1)' }], { duration: 1500, easing: 'cubic-bezier(.5,0,.3,1)' })
		turn.onfinish = turn.oncancel = () => { rolling = false }
	}

	/* ---------- Drones ---------- */
	function say(kind, text = pick(LINES[kind])) {
		const bot = api?.bot()
		if (!bot) return
		bubble?.remove()
		bubble = document.createElement('div')
		bubble.className = 'nh-say'
		bubble.textContent = text
		bot.append(bubble)
		// Stay on screen: the drone's place decides which side the bubble opens to.
		requestAnimationFrame(() => { if (bubble && bot.getBoundingClientRect().left > innerWidth / 2) bubble.classList.add('left') })
		clearTimeout(bubbleTimer)
		bubbleTimer = setTimeout(() => { bubble?.remove(); bubble = null }, 1900)
		api.play('babble', text.length)
		idleAt = performance.now() + rand(30000, 50000)
	}

	function hatch(count) {
		const parent = api.bot()
		for (let i = swarm.length; parent && i < count; i++) {
			const el = parent.cloneNode(true)
			el.querySelector('.nh-say')?.remove()
			el.className = 'nh-bot nh-mini'
			el.style.filter = `hue-rotate(${i * 70 + 40}deg)`
			api.host().append(el)
			swarm.push({ el, x: innerWidth - 236, y: 10, vx: 0, vy: 0, a: i * 6.283 / count, r: rand(105, 165), v: rand(1.4, 2.4) * (i % 2 ? 1 : -1) })
		}
	}

	function fly(dt, now) {
		const idle = now - pointer.moved > 2600
		for (const [i, b] of swarm.entries()) {
			b.a += b.v * dt
			const tx = idle ? innerWidth - 300 - i * 34 : pointer.x + Math.cos(b.a) * b.r, ty = idle ? 9 + Math.sin(now / 400 + i) * 3 : pointer.y + Math.sin(b.a) * b.r * 0.75
			b.vx += ((tx - b.x) * 22 - b.vx * 7) * dt
			b.vy += ((ty - b.y) * 22 - b.vy * 7) * dt
			b.x += b.vx * dt; b.y += b.vy * dt
			b.el.style.transform = `translate(${b.x - 14}px, ${b.y - 12}px) rotate(${Math.max(-32, Math.min(32, b.vx * 0.05))}deg)`
		}
	}

	/* ---------- Kraken ---------- */
	function arm(g, x, y, length, t, seed, colors, width = 30, reach = 1) {
		const N = 26, pts = []
		let a = -Math.PI / 2 + Math.sin(seed * 9) * 0.25, px = x, py = y
		for (let i = 0; i <= N; i++) {
			const u = i / N
			pts.push([px, py, a, width * (1 - u) ** 0.8 + 1.5])
			a += Math.sin(t * 1.3 + seed * 5 + u * 4.2) * 0.11 * (0.4 + u * 1.7) + Math.sin(t * 0.5 + seed) * 0.05 * u
			px += Math.cos(a) * length * reach / N; py += Math.sin(a) * length * reach / N
		}
		const edge = (side) => pts.map(([ax, ay, aa, w]) => [ax - Math.sin(aa) * w * side, ay + Math.cos(aa) * w * side])
		g.beginPath()
		for (const [i, p] of [...edge(1), ...edge(-1).reverse()].entries()) g[i ? 'lineTo' : 'moveTo'](p[0], p[1])
		g.closePath()
		g.fillStyle = '#12062ae8'; g.fill()
		g.strokeStyle = colors[0] + '44'; g.lineWidth = 7; g.stroke()
		g.strokeStyle = colors[0]; g.lineWidth = 1.8; g.stroke()
		g.strokeStyle = colors[2]
		for (let i = 2; i < N; i += 2) {
			const [ax, ay, aa, w] = pts[i]
			g.beginPath(); g.arc(ax - Math.sin(aa) * w * 0.45, ay + Math.cos(aa) * w * 0.45, Math.max(1, w * 0.24), 0, 7); g.stroke()
		}
	}

	function kraken(big = true) {
		const count = big ? 7 : 1
		for (let i = 0; i < count; i++) arms.push({ x: big ? innerWidth * (i + 0.5) / count + rand(-40, 40) : rand(0.15, 0.85) * innerWidth, seed: rand(0, 9), age: -i * 0.09, life: big ? 4.2 : 3.2, length: innerHeight * (big ? rand(0.5, 0.85) : 0.3), width: big ? rand(26, 42) : 20 })
		api.play(big ? 'kraken' : 'knock')
		if (big) { say('kraken'); setTimeout(() => shockwave(innerWidth / 2, innerHeight, 34, innerWidth), 350) } else setTimeout(() => shockwave(arms[0]?.x ?? 0, innerHeight * 0.75, 12, 300), 800)
	}

	/* ---------- Drawing ---------- */
	function drawBack(g, now, dt, w, h, c) {
		const t = now / 1000, cx = w / 2, cy = h * 0.4
		g.globalCompositeOperation = 'lighter'
		if (stars.length < 260) stars = Array.from({ length: 260 }, () => ({ x: rand(-1, 1), y: rand(-1, 1), z: rand(0.05, 1), c: pick([0, 1, 2]) }))
		const speed = 0.05 + warp * 1.7
		for (const s of stars) {
			const oz = s.z
			s.z -= speed * dt
			if (s.z < 0.03) { s.z = 1; s.x = rand(-1, 1); s.y = rand(-1, 1); continue }
			const x1 = cx + s.x / s.z * cx * 0.7, y1 = cy + s.y / s.z * cy * 0.7, back = oz + 0.012 + warp * 0.09
			g.strokeStyle = c[s.c]; g.globalAlpha = Math.min(1, (1 - s.z) * 1.1); g.lineWidth = (1 - s.z) * 2.6
			g.beginPath(); g.moveTo(cx + s.x / back * cx * 0.7, cy + s.y / back * cy * 0.7); g.lineTo(x1, y1); g.stroke()
		}
		// The harbour becomes a runway
		const hor = h * 0.72
		g.globalAlpha = 0.55; g.lineWidth = 1.3; g.strokeStyle = c[1]
		g.beginPath()
		for (let i = -16; i <= 16; i++) { g.moveTo(cx + i * w * 0.035, hor); g.lineTo(cx + i * w * 0.24, h) }
		const slide = (t * (0.5 + warp * 3)) % 1
		for (let i = 0; i < 12; i++) { const y = hor + (h - hor) * ((i + slide) / 12) ** 2.2; g.moveTo(0, y); g.lineTo(w, y) }
		g.stroke()
		g.globalAlpha = 1
		g.globalCompositeOperation = 'source-over'
		for (let i = 0; i < 5; i++) { g.globalAlpha = 0.85; arm(g, w * (0.09 + i * 0.205), h + 20, h * (0.42 + (i * 37 % 5) * 0.045), t, i + 1, c, 24) }
		g.globalAlpha = 1
	}

	function drawFront(g, now, dt, w, h, c) {
		const t = now / 1000
		warp = Math.max(0, warp - dt * 1.25)
		g.globalCompositeOperation = 'lighter'
		if (warp > 0.25) {
			// Speed lines around the edge; the middle stays readable.
			g.globalAlpha = Math.min(0.75, (warp - 0.25) * 1.2); g.lineWidth = 2
			for (let i = 0; i < 70; i++) {
				const a = i * 2.399 + Math.floor(t * 20) * 0.7, r = Math.max(w, h) * (0.32 + (i * 0.618 % 1) * 0.35)
				g.strokeStyle = c[i % 3]; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); g.lineTo(w / 2 + Math.cos(a) * r * (1.12 + warp * 0.5), h / 2 + Math.sin(a) * r * (1.12 + warp * 0.5)); g.stroke()
			}
		}
		trail = trail.filter((p) => (p.life -= dt * 2.6) > 0)
		for (let i = 1; i < trail.length; i++) {
			const p = trail[i], q = trail[i - 1]
			g.globalAlpha = p.life * 0.8; g.strokeStyle = `hsl(${(t * 220 + i * 14) % 360} 100% 62%)`; g.lineWidth = 9 * p.life; g.lineCap = 'round'
			g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(p.x, p.y); g.stroke()
		}
		g.lineCap = 'butt'
		g.font = '700 19px sans-serif'
		for (const r of runes) { r.life -= dt * 1.3; r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 260 * dt; g.globalAlpha = Math.max(0, r.life); g.fillStyle = r.color; g.fillText(r.glyph, r.x, r.y) }
		runes = runes.filter((r) => r.life > 0)
		g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'

		for (const o of holes) {
			o.age += dt
			const p = o.age / o.life, R = 62 * Math.sin(Math.min(1, p) * Math.PI) ** 0.5
			if (p >= 1) continue
			g.save(); g.translate(o.x, o.y)
			const glow = g.createRadialGradient(0, 0, R, 0, 0, R * 3.4)
			glow.addColorStop(0, c[0] + 'cc'); glow.addColorStop(0.35, c[1] + '55'); glow.addColorStop(1, c[1] + '00')
			g.fillStyle = glow; g.beginPath(); g.arc(0, 0, R * 3.4, 0, 7); g.fill()
			g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill()
			g.rotate(-0.35); g.scale(1, 0.3)
			g.lineWidth = 7; g.strokeStyle = c[2]; g.beginPath(); g.arc(0, 0, R * 1.75, t * 7, t * 7 + 4.4); g.stroke()
			g.lineWidth = 3; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, R * 2.1, -t * 5, -t * 5 + 3.4); g.stroke()
			g.restore()
			for (const s of o.dust) {
				s.a += s.s * 3 * dt; s.r *= 1 - 1.9 * dt
				g.globalAlpha = Math.min(1, s.r / 90); g.fillStyle = c[Math.floor(s.w * 9) % 3]
				g.fillRect(o.x + Math.cos(s.a) * s.r, o.y + Math.sin(s.a) * s.r * 0.6, s.w * 2, s.w * 2)
			}
			g.globalAlpha = 1
		}
		holes = holes.filter((o) => o.age < o.life)

		for (const a of arms) {
			a.age += dt
			const p = a.age / a.life
			if (p > 0 && p < 1) arm(g, a.x, h + 14, a.length, t, a.seed, c, a.width, Math.min(1, Math.sin(p * Math.PI) * 1.7))
		}
		arms = arms.filter((a) => a.age < a.life)

		if (now > whaleAt) { if (whaleAt) summon(); whaleAt = now + rand(45000, 75000) }
		if (now > peekAt) { if (peekAt) kraken(false); peekAt = now + rand(28000, 46000) }
		if (now > idleAt) { if (idleAt) say('idle'); idleAt = now + rand(30000, 50000) }
		if (visitor) {
			visitor.age += dt
			const p = visitor.age / 9, L = w * 0.8
			if (p >= 1) visitor = null
			else { g.globalAlpha = 0.4 * Math.sin(p * Math.PI) ** 0.5; api.whale(g, t * 1.6, w + 60 - p * (w + L * 1.5), h * 0.45 + Math.sin(t) * 40, L, c); g.globalAlpha = 1 }
		}
		fly(dt, now)
		lean()
	}

	// The page leans toward the pointer, except while someone is writing.
	function lean() {
		const writing = document.activeElement?.closest?.('input, textarea, [contenteditable]:not([contenteditable=false])')
		const want = !writing && !rolling
		if (want !== tilted) { tilted = want; document.documentElement.classList.toggle('nh-lean', want) }
		if (!want) return
		tilt.x += ((pointer.y / innerHeight - 0.5) * -2.2 - tilt.x) * 0.08
		tilt.y += ((pointer.x / innerWidth - 0.5) * 2.8 - tilt.y) * 0.08
		document.documentElement.style.setProperty('--nh-rx', `${tilt.x.toFixed(2)}deg`)
		document.documentElement.style.setProperty('--nh-ry', `${tilt.y.toFixed(2)}deg`)
	}

	function summon() { visitor = { age: 0 }; api.play('whalesong') }
	function jump() { warp = 1.5; api.play('warp') }

	const WORDS = { flip: roll, whale: summon, kraken: () => kraken(true), void: () => { blackHole(pointer.x, pointer.y); api.play('blackhole'); say('delete') }, jump }

	globalThis.NeonHarborHyper = {
		start(next) {
			api = next
			abort = new AbortController()
			const on = { capture: true, passive: true, signal: abort.signal }
			document.addEventListener('pointermove', (e) => {
				pointer = { x: e.clientX, y: e.clientY, moved: performance.now() }
				trail.push({ x: e.clientX, y: e.clientY, life: 1 })
				if (trail.length > 40) trail.shift()
			}, on)
			document.addEventListener('scroll', () => { warp = Math.min(0.55, warp + 0.05) }, on)
			const now = performance.now()
			whaleAt = now + 25000; peekAt = now + 14000; idleAt = now + 9000
			warp = 1.2
		},
		stop() {
			abort?.abort()
			clearTimeout(bubbleTimer)
			for (const b of swarm) b.el.remove()
			bubble?.remove()
			swarm = []; runes = []; trail = []; holes = []; arms = []; visitor = null; bubble = null; api = null; tilted = false
			document.documentElement.classList.remove('nh-lean')
			for (const name of ['--nh-rx', '--nh-ry']) document.documentElement.style.removeProperty(name)
		},
		drones(on) { if (on) hatch(4); else { for (const b of swarm) b.el.remove(); swarm = [] } },
		drawBack, drawFront,
		// Returns the sound to play instead of the usual one, if any.
		event(kind, x, y, combo = 0) {
			if (kind === 'delete') { blackHole(x, y); say('delete'); return 'blackhole' }
			if (kind === 'complete') { shockwave(x, y, 60, 900); say('complete'); return }
			if (kind === 'error') { shockwave(innerWidth / 2, innerHeight / 2, 40, 1200); say('error'); return }
			if (kind === 'send') { warp = Math.max(warp, 0.7); say('send'); return }
			if (kind === 'type') {
				for (let i = 0; i < 2; i++) runes.push({ x: x + rand(-6, 6), y, vx: rand(-110, 110), vy: rand(-230, -110), life: 1, glyph: pick(RUNES), color: pick(api.colors()) })
				return
			}
			if (kind === 'nav') warp = 1.1
			shockwave(x, y, kind === 'primary' ? 46 : 24, kind === 'primary' ? 720 : 440)
			if (RANKS[combo + 1]) api.shout(innerWidth / 2 - 110, innerHeight * 0.3, RANKS[combo + 1])
			if (combo + 1 === 14) { kraken(true); return 'overload' }
			if (Math.random() < 0.16) say('tap')
			return kind === 'nav' ? 'warp' : undefined
		},
		word(typed) {
			const hit = Object.keys(WORDS).find((word) => typed.endsWith(word))
			if (hit) WORDS[hit]()
			return !!hit
		},
		surprise() { pick(Object.values(WORDS))() },
	}
})()

// The moving parts: living backdrop, click effects, the drone, and the wiring
// from what people do to what they see and hear. Idle until content.js starts it.
(() => {
	const COLORS = {
		night: ['#ff3f97', '#2fe3f2', '#ffc84a'],
		acid: ['#b8ff3d', '#2deabf', '#fff08a'],
		ember: ['#ff8a3a', '#ff4a5c', '#7fdcff'],
	}
	const still = matchMedia('(prefers-reduced-motion: reduce)')
	const rand = (a, b) => a + Math.random() * (b - a)
	const pick = (list) => list[Math.floor(Math.random() * list.length)]
	const PARTY_STEPS = 128
	const STEP = 0.125

	let cfg = null
	let host = null, back = null, front = null, bot = null
	let abort = null, observer = null, frame = 0
	let synth = null
	let sparks = [], rings = [], drops = [], cars = []
	let combo = 0, lastClick = 0, lastSound = 0, lastBack = 0, bolt = 0, nextBolt = 0
	let party = null
	let busyUntil = 0, lastGesture = -1e4

	// Hyperdrive's extras, when they are on and there is somewhere to draw them.
	let hyperOn = false
	const hyper = () => hyperOn && moving() && !paused ? globalThis.NeonHarborHyper : null

	const inCall = () => !!document.querySelector('#call-container, .in-call')
	const moving = () => cfg.motion && !still.matches

	/* ---------- Sound ---------- */
	function wake() {
		if (!cfg || cfg.sound === 'off') return null
		if (!synth) {
			try { synth = new globalThis.NeonHarborSynth(new AudioContext({ latencyHint: 'interactive' })) } catch { return null }
			synth.setPalette(cfg.palette)
			synth.setVolume(cfg.volume, cfg.sound)
		}
		if (synth.ctx.state !== 'running') synth.ctx.resume().catch(() => {})
		return synth
	}
	function play(name, x = 0) {
		// Never play into a call: the microphone would pick it up.
		if (!host || !cfg || !globalThis.NeonHarborAllows(cfg.sound, name) || inCall()) return
		if (name === 'hover' && !synth) return
		const s = wake()
		if (!s) return
		if (s.ctx.state === 'running') s.play(name, x)
		// The first gesture has to unlock audio; drop anything that would come late.
		else { const asked = performance.now(); s.ctx.resume().then(() => { if (performance.now() - asked < 250) s.play(name, x) }, () => {}) }
	}

	/* ---------- Click effects ---------- */
	function burst(x, y, kind = 'tap') {
		if (!moving()) return
		const colors = kind === 'delete' ? ['#ff2a3c', '#ff7a5c', '#ffffff'] : COLORS[cfg.palette]
		const count = { tap: 12, primary: 38, delete: 52, complete: 90, party: 26 }[kind] ?? 12
		const force = { tap: 210, primary: 430, delete: 480, complete: 640, party: 420 }[kind] ?? 210
		for (let i = 0; i < count && sparks.length < 500; i++) {
			const a = rand(0, Math.PI * 2), v = rand(0.2, 1) * force
			sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === 'complete' ? 260 : 40), life: 1, fade: rand(1, 2.4) * (kind === 'complete' ? 0.6 : 1), size: rand(2, kind === 'tap' ? 4 : 8), color: pick(colors), block: kind !== 'tap' || i % 3 === 0 })
		}
		rings.push({ x, y, r: 4, life: 1, color: colors[0], speed: force * 0.9 }, { x, y, r: 0, life: 1.2, color: colors[1], speed: force * 0.6 })
	}

	function shout(x, y, text) {
		if (!moving()) return
		const el = document.createElement('b')
		el.className = 'nh-combo'
		el.textContent = text
		el.style.left = `${Math.min(innerWidth - 150, Math.max(10, x + 14))}px`
		el.style.top = `${Math.max(50, y - 46)}px`
		host.append(el)
		el.addEventListener('animationend', () => el.remove())
	}

	/* ---------- Reading what was clicked ---------- */
	const TARGET = 'button, a[href], [role=button], [role=tab], [role=menuitem], [role=menuitemradio], [role=option], summary, input[type=submit], .list-item, .fc-event, .card'
	const TRASH = /^M(9,3V4H4V6H5V19|19,4H15\.5L14\.5,3|6,19A2,2 0 0,0 8,21H16A2|6 19c0 1\.1)/
	function classify(el) {
		const action = el.getAttribute('data-cy-files-list-row-action') ?? ''
		if (action === 'delete' || el.querySelector('[class*=trash-can], [class*=delete-icon], [class*=delete-outline], .icon-delete')
			|| (el.matches('button, [role=menuitem]') && TRASH.test(el.querySelector('svg path')?.getAttribute('d') ?? ''))) {
			// The trash bin link in the sidebar only navigates.
			return el.closest('.app-navigation, #app-navigation') ? 'nav' : 'delete'
		}
		if (action === 'favorite' || el.querySelector('.star-icon, .star-outline-icon')) return 'star'
		if (el.hasAttribute('aria-expanded')) return el.getAttribute('aria-expanded') === 'true' ? 'close' : 'open'
		if (el.matches('.button-vue--primary, .button-vue--vue-primary, .primary, input[type=submit]')) return 'primary'
		if (el.matches('[role=tab]') || el.closest('.app-navigation, #app-navigation, .app-menu, #header-start__appmenu') || el.matches('a[href], .list-item')) return 'nav'
		return 'tap'
	}

	function onClick(event) {
		if (!event.isTrusted) return
		const now = performance.now()
		const target = event.target instanceof Element ? event.target : null
		const el = target?.closest(TARGET)
		// Keyboard clicks have no pointer position, so use the element's middle.
		let { clientX: x, clientY: y } = event
		if (!x && !y && el) { const r = el.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2 }
		const label = target?.closest('.checkbox-radio-switch, label, input[type=checkbox], input[type=radio]')
		if (label) {
			// Some checkboxes never send a change event, so look at the result a moment later.
			const box = label.matches('input') ? label : label.control ?? label.querySelector('input[type=checkbox], input[type=radio]')
			if (box) setTimeout(() => toggled(box), 45)
			return
		}
		if (!el) { if (now - lastClick > 60) burst(x, y); return }
		if (now - lastSound < 40) return
		combo = now - lastClick < 900 ? combo + 1 : 0
		lastClick = lastSound = now
		const kind = classify(el)
		const special = hyper()?.event(kind, x, y, combo)
		if (special) play(special)
		else play(kind, Math.min(combo, 14))
		burst(x, y, ['nav', 'star', 'open', 'close'].includes(kind) ? 'tap' : kind)
		if (combo >= 4) shout(x, y, `×${combo + 1}`)
		if (kind === 'delete') jolt()
		botGo(x, y, kind === 'delete' ? 'shock' : 'happy')
	}

	let lastBox = null, lastToggle = 0
	function toggled(box) {
		const now = performance.now()
		// One toggle can report itself twice; a script changing a box is not a person.
		if ((box === lastBox && now - lastToggle < 200) || now - lastGesture > 400) return
		lastBox = box
		lastToggle = now
		const r = (box.closest('.checkbox-radio-switch, .task-checkbox, label') ?? box).getBoundingClientRect()
		const x = r.left + Math.min(20, r.width / 2), y = r.top + r.height / 2
		// Finishing a to-do deserves more than flipping a setting.
		if (box.checked && box.closest('.task-checkbox, .task-list-item, .ProseMirror, .checklist')) complete(x, y)
		else { play(box.checked ? 'on' : 'off'); burst(x, y) }
	}
	function onChange({ target }) {
		if (target.matches?.('input[type=checkbox], input[type=radio]')) toggled(target)
	}

	function complete(x, y) {
		hyper()?.event('complete', x, y)
		play('complete')
		burst(x, y, 'complete')
		botGo(x, y, 'love')
	}

	function onKey(event) {
		if (!event.isTrusted) return
		const field = event.target instanceof Element && event.target.closest('input, textarea, [contenteditable]:not([contenteditable=false])')
		if (field) {
			// Reads only whether a key makes a character, never which one.
			if (event.key === 'Enter' && !event.shiftKey && field.closest('.new-message-form, .new-message, .rich-contenteditable')) {
				if (field.textContent.trim() || field.value) { play('send'); const r = field.getBoundingClientRect(); burst(r.right - 20, r.top + 10, 'primary'); hyper()?.event('send', r.right, r.top) }
			} else if (!event.metaKey && !event.ctrlKey && (event.key.length === 1 || event.key === 'Backspace')) {
				if (cfg.typing) play('type')
				if (hyper()) { const at = caret(field); hyper().event('type', at.x, at.y) }
			}
			return
		}
		if (event.key === 'Escape' && party) stopParty()
		if (event.metaKey || event.ctrlKey || event.altKey || event.key.length !== 1) return
		typed = (typed + event.key.toLowerCase()).slice(-8)
		if (typed.endsWith('party')) startParty()
		else if (!hyper()?.word(typed)) return
		typed = ''
	}
	let typed = ''

	function caret(field) {
		const r = field.getBoundingClientRect()
		if (field.isContentEditable) {
			const range = getSelection().rangeCount && getSelection().getRangeAt(0).getBoundingClientRect()
			if (range && (range.x || range.y)) return { x: range.right, y: range.top + 6 }
		}
		return { x: Math.min(r.right - 14, r.left + 24 + (field.value?.length ?? 0) * 8), y: r.top + 8 }
	}

	let hovered = null
	function onOver(event) {
		const el = event.target instanceof Element && event.target.closest('button, .app-navigation-entry, .files-list__row, .list-item, .app-menu a, [role=menuitem]')
		if (el === hovered) return
		hovered = el
		if (el && event.pointerType === 'mouse') play('hover')
	}

	/* Things that appear: dialogs and toasts */
	function watch() {
		const toast = (node) => {
			const kind = /toast[-_]error/.test(node.className) ? 'error' : /toast[-_]success/.test(node.className) ? 'success' : 'info'
			play(kind)
			if (kind === 'error') { jolt(); botMood('shock'); hyper()?.event('error') }
			if (kind === 'success') botMood('love')
		}
		// Newer toasts live in one container that arrives with the first of them.
		const known = new WeakSet()
		const toasts = new MutationObserver((list) => {
			for (const { addedNodes } of list) for (const node of addedNodes) if (node instanceof Element) toast(node)
		})
		const adopt = (node) => {
			const box = node.querySelector('[class*=toastContainer]')
			if (!box || known.has(box)) return
			known.add(box)
			toasts.observe(box, { childList: true })
			for (const child of box.children) toast(child)
		}
		observer = new MutationObserver((list) => {
			for (const { addedNodes, removedNodes } of list) {
				for (const node of addedNodes) {
					if (!(node instanceof Element)) continue
					if (node.matches('.toastify')) toast(node)
					else if (node.matches('.modal-mask')) play('open')
					else if (!node.id) setTimeout(() => adopt(node), 40)
				}
				for (const node of removedNodes) if (node instanceof Element && node.matches('.modal-mask')) play('close')
			}
		})
		observer.observe(document.body, { childList: true })
	}

	function jolt() {
		if (!moving()) return
		document.documentElement.classList.remove('nh-jolt')
		void document.documentElement.offsetWidth
		document.documentElement.classList.add('nh-jolt')
		setTimeout(() => document.documentElement.classList.remove('nh-jolt'), 420)
	}

	/* ---------- Bit, the drone ---------- */
	const BOT = `<svg viewBox="0 0 64 56" width="44" height="38" aria-hidden="true">
		<g class="nh-rotor"><path d="M4 9h18M42 9h18" stroke="var(--nh-cold)" stroke-width="3" stroke-linecap="round"/></g>
		<path d="M13 10v8M51 10v8" stroke="var(--nh-edge)" stroke-width="3"/>
		<path d="M10 18h44l5 7v14l-9 9H14l-9-9V25z" fill="var(--nh-raise)" stroke="var(--nh-hot)" stroke-width="2.5"/>
		<path d="M14 24h36v13l-5 5H19l-5-5z" fill="var(--nh-ink)"/>
		<g class="nh-face" fill="none" stroke="var(--nh-cold)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
			<path class="idle" d="M24 29v6M40 29v6"/><path class="happy" d="M20 34l4-5 4 5M36 34l4-5 4 5"/>
			<path class="shock" d="M21 29l6 6M27 29l-6 6M37 29l6 6M43 29l-6 6" stroke="#ff5c6c"/>
			<path class="love" d="M24 36l-5-5 2.500-3 2.500 2.500 2.500-2.500 2.500 3zM40 36l-5-5 2.500-3 2.500 2.500 2.500-2.500 2.500 3z" fill="var(--nh-hot)" stroke="none"/>
		</g>
		<path class="nh-jet" d="M22 49l4 7 4-7M34 49l4 7 4-7" fill="var(--nh-spark)"/></svg>`
	let moodTimer = 0, homeTimer = 0
	function botMood(mood, ms = 1300) {
		if (!bot) return
		bot.dataset.mood = mood
		clearTimeout(moodTimer)
		moodTimer = setTimeout(() => { if (bot) bot.dataset.mood = 'idle' }, ms)
	}
	function botAt(x, y) { bot.style.transform = `translate(${x}px, ${y}px)` }
	function botHome() { if (bot) botAt(innerWidth - 236, 3) }
	function botGo(x, y, mood) {
		if (!bot) return
		botMood(mood)
		if (!moving()) return
		// Park beside the click, on whichever side has room, then go home.
		botAt(x + 90 > innerWidth ? x - 84 : x + 44, Math.max(2, y - 58))
		clearTimeout(homeTimer)
		homeTimer = setTimeout(botHome, 1500)
		if (Math.random() < 0.07) setTimeout(() => play('chirp'), 260)
	}

	/* ---------- Party ---------- */
	function startParty() {
		if (party) return stopParty()
		const s = wake()
		party = { start: performance.now(), step: 0, synth: s }
		document.documentElement.classList.add('nh-party')
		botMood('love', PARTY_STEPS * STEP * 1000)
		const tick = () => {
			if (!party) return
			// Schedule from the clock, so a slow frame doesn't bend the beat.
			while (party && (performance.now() - party.start) / 1000 >= party.step * STEP) {
				if (party.step >= PARTY_STEPS) return stopParty()
				play('beat', party.step)
				if (party.step % 8 === 0) burst(rand(0.1, 0.9) * innerWidth, rand(0.15, 0.7) * innerHeight, 'party')
				if (party.step % 8 === 4 && bot && moving()) botAt(rand(0.1, 0.85) * innerWidth, rand(0.1, 0.7) * innerHeight)
				party.step++
			}
			party.timer = setTimeout(tick, 16)
		}
		tick()
	}
	function stopParty() {
		clearTimeout(party?.timer)
		party = null
		document.documentElement.classList.remove('nh-party')
		botHome()
	}

	/* ---------- Drawing ---------- */
	function size() {
		if (!back) return
		back.width = innerWidth; back.height = innerHeight
		front.width = innerWidth; front.height = innerHeight
		drops = Array.from({ length: Math.min(190, innerWidth / 8) }, () => ({ x: rand(0, innerWidth), y: rand(0, innerHeight), v: rand(700, 1500), l: rand(12, 46), a: rand(0.08, 0.34) }))
		cars = Array.from({ length: 15 }, (_, i) => ({ x: rand(0, innerWidth), y: innerHeight * (0.3 + (i % 5) * 0.055) + rand(-8, 8), v: rand(60, 230) * (i % 2 ? 1 : -1), c: i % 3, s: rand(0.7, 1.7) }))
		botHome()
	}

	// Swims its own lap of the sky, or goes where it's told.
	function whale(g, t, w, h, c) {
		const L = Math.min(680, w * 0.5), span = w + L * 2.4
		g.save()
		g.globalAlpha = 0.62 + Math.sin(t * 2.3) * 0.1
		drawWhale(g, t, w + L * 0.5 - ((t * 26 + w * 0.72) % span), h * 0.23 + Math.sin(t * 0.3) * 24, L, c)
		g.restore()
	}
	function drawWhale(g, t, x0, y0, L, c) {
		const half = (u) => L * 0.135 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.75) + L * 0.012
		const spine = (u) => y0 + Math.sin(t * 1.1 - u * 3.4) * L * 0.07 * u * u - Math.sin(u * Math.PI) * L * 0.02
		const N = 30, at = (u) => x0 + u * L
		g.save()
		g.globalCompositeOperation = 'lighter'
		const trace = () => {
			g.beginPath()
			for (let i = 0; i <= N; i++) { const u = i / N; g[i ? 'lineTo' : 'moveTo'](at(u), spine(u) - half(u)) }
			const tx = at(1), ty = spine(1), f = Math.sin(t * 1.1 - 3.6) * L * 0.05
			g.lineTo(tx + L * 0.15, ty - L * 0.085 + f); g.lineTo(tx + L * 0.075, ty + f * 0.5); g.lineTo(tx + L * 0.15, ty + L * 0.07 + f)
			for (let i = N; i >= 0; i--) { const u = i / N; g.lineTo(at(u), spine(u) + half(u) * 0.86) }
			g.closePath()
		}
		trace(); g.fillStyle = c[1] + '16'; g.fill()
		g.strokeStyle = c[1] + '38'; g.lineWidth = 9; g.stroke()
		g.strokeStyle = c[1]; g.lineWidth = 1.7; g.stroke()
		g.lineWidth = 1; g.strokeStyle = c[1] + '66'; g.beginPath()
		for (let i = 2; i < N; i += 1.5) { const u = i / N; g.moveTo(at(u), spine(u) - half(u)); g.quadraticCurveTo(at(u) + L * 0.03, spine(u), at(u), spine(u) + half(u) * 0.86) }
		g.stroke()
		g.strokeStyle = c[0]; g.beginPath()
		for (let k = 1; k <= 5; k++) for (let i = 0; i <= 14; i++) { const u = 0.02 + i / 14 * 0.45; g[i ? 'lineTo' : 'moveTo'](at(u), spine(u) + half(u) * (0.2 + k * 0.125)) }
		g.stroke()
		const flap = Math.sin(t * 1.4) * L * 0.04, fx = at(0.3), fy = spine(0.3) + half(0.3) * 0.5
		g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(fx + L * 0.09, fy + L * 0.12 + flap, fx + L * 0.2, fy + L * 0.15 + flap); g.quadraticCurveTo(fx + L * 0.13, fy + L * 0.05, fx + L * 0.075, fy)
		g.fillStyle = c[0] + '30'; g.fill(); g.lineWidth = 1.7; g.stroke()
		g.fillStyle = c[2]; g.beginPath(); g.arc(at(0.135), spine(0.135) + half(0.135) * 0.12, 3.6, 0, 7); g.fill()
		g.restore()
	}

	function drawBack(now, dt) {
		const g = back.getContext('2d'), w = back.width, h = back.height, t = now / 1000, c = COLORS[cfg.palette]
		g.clearRect(0, 0, w, h)
		// Searchlights
		g.globalCompositeOperation = 'lighter'
		for (const [i, base] of [0.16, 0.83].entries()) {
			const a = -Math.PI / 2 + Math.sin(t * 0.22 + i * 2.6) * 0.55, x = base * w, y = h * 0.62, R = h * 0.95
			const beam = g.createRadialGradient(x, y, 0, x, y, R)
			beam.addColorStop(0, c[i] + '44'); beam.addColorStop(1, c[i] + '00')
			g.fillStyle = beam; g.beginPath(); g.moveTo(x, y); g.arc(x, y, R, a - 0.07, a + 0.07); g.fill()
		}
		if (hyper()) { hyper().drawBack(g, now, dt, w, h, c); g.globalCompositeOperation = 'lighter' }
		whale(g, t, w, h, c)
		for (const car of cars) {
			car.x += car.v * dt
			if (car.x < -90) car.x = w + 80
			if (car.x > w + 90) car.x = -80
			const tail = -Math.sign(car.v) * 62 * car.s, trail = g.createLinearGradient(car.x, 0, car.x + tail, 0)
			trail.addColorStop(0, c[car.c]); trail.addColorStop(1, c[car.c] + '00')
			g.strokeStyle = trail; g.lineWidth = 2.6 * car.s; g.beginPath(); g.moveTo(car.x, car.y); g.lineTo(car.x + tail, car.y); g.stroke()
			g.fillStyle = '#fff'; g.fillRect(car.x - 2, car.y - 1.5 * car.s, 5 * car.s, 3 * car.s)
		}
		g.lineWidth = 1.2; g.strokeStyle = '#cfe6ff'
		for (const d of drops) {
			d.y += d.v * dt; d.x -= d.v * dt * 0.16
			if (d.y > h) { d.y = -d.l; d.x = rand(0, w * 1.15) }
			g.globalAlpha = d.a; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * 0.16, d.y + d.l); g.stroke()
		}
		g.globalAlpha = 1
		// Lightning: one soft swell, far below any flashing threshold.
		if (now > nextBolt) { if (nextBolt) { bolt = 1; if (Math.random() < 0.5) setTimeout(() => play('thunder'), 900) } nextBolt = now + rand(28000, 60000) }
		if (bolt > 0) { g.fillStyle = `rgb(170 190 255 / ${0.2 * Math.sin(Math.PI * bolt)})`; g.fillRect(0, 0, w, h * 0.75); bolt -= dt * 1.4 }
		if (party) {
			const beat = 1 - ((now - party.start) / 1000 / (STEP * 4)) % 1, bars = 48
			for (let i = 0; i < bars; i++) {
				const bh = h * 0.42 * (0.2 + 0.8 * Math.abs(Math.sin(i * 1.7 + Math.floor(t * 8) * 1.3))) * (0.45 + beat * 0.55)
				g.fillStyle = c[i % 3] + 'aa'; g.fillRect(i * w / bars + 2, h - bh, w / bars - 4, bh)
			}
		}
		g.globalCompositeOperation = 'source-over'
	}

	function drawFront(dt, now) {
		const g = front.getContext('2d')
		g.clearRect(0, 0, front.width, front.height)
		g.globalCompositeOperation = 'lighter'
		for (const r of rings) {
			r.r += r.speed * dt; r.life -= dt * 2.6
			if (r.life <= 0) continue
			g.globalAlpha = Math.min(1, r.life); g.strokeStyle = r.color; g.lineWidth = 1 + 4 * r.life
			// Cut-corner ring, like the buttons.
			const q = r.r, n = q * 0.35
			g.beginPath(); g.moveTo(r.x - q, r.y - q); g.lineTo(r.x + q - n, r.y - q); g.lineTo(r.x + q, r.y - q + n); g.lineTo(r.x + q, r.y + q); g.lineTo(r.x - q + n, r.y + q); g.lineTo(r.x - q, r.y + q - n); g.closePath(); g.stroke()
		}
		for (const s of sparks) {
			s.vy += 720 * dt; s.vx *= 1 - 1.4 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= s.fade * dt
			if (s.life <= 0) continue
			g.globalAlpha = Math.min(1, s.life * 1.6)
			if (s.block) { g.fillStyle = s.color; g.fillRect(s.x, s.y, s.size, s.size) }
			else { g.strokeStyle = s.color; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 0.035, s.y - s.vy * 0.035); g.stroke() }
		}
		g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
		if (hyper() && !paused) hyper().drawFront(g, now, dt, front.width, front.height, COLORS[cfg.palette])
		rings = rings.filter((r) => r.life > 0)
		sparks = sparks.filter((s) => s.life > 0)
	}

	// Watches the real frame rate and settles for less when the computer can't keep up.
	let paceFrom = 0, frames = 0, slow = 0
	function pace(now) {
		frames++
		if (now - paceFrom < 1500) return
		const rate = frames / (now - paceFrom) * 1000
		// A gap this long means the tab was hidden, not slow.
		if (now - paceFrom < 4000 && document.hasFocus()) slow = rate < 32 ? slow + 1 : 0
		if (slow === 3) document.documentElement.classList.add('nh-lite')
		paceFrom = now; frames = 0
	}

	let last = 0, dirty = false
	function loop(now) {
		frame = requestAnimationFrame(loop)
		const dt = Math.min(0.05, (now - last) / 1000)
		last = now
		if (moving()) pace(now)
		if (moving()) {
			// 30 frames a second is plenty for weather; calls get the machine to themselves.
			if (now - lastBack > (document.documentElement.classList.contains('nh-lite') ? 62 : 31)) { if (now > busyUntil) { busyUntil = now + 1000; paused = inCall() } if (!paused) drawBack(now, Math.min(0.1, (now - lastBack) / 1000)); lastBack = now }
		} else if (!frozen) { drawBack(now, 0); frozen = true }
		if (sparks.length || rings.length || (hyper() && !paused)) { drawFront(dt, now); dirty = true } else if (dirty) { front.getContext('2d').clearRect(0, 0, front.width, front.height); dirty = false }
	}
	let paused = false, frozen = false

	/* ---------- Start and stop ---------- */
	function start() {
		host = document.createElement('div')
		host.id = 'neon-harbor'
		host.setAttribute('aria-hidden', 'true')
		back = document.createElement('canvas'); back.className = 'nh-back'
		front = document.createElement('canvas'); front.className = 'nh-front'
		host.append(back, front)
		document.documentElement.append(host)
		abort = new AbortController()
		const on = (type, fn, target = document) => target.addEventListener(type, fn, { capture: true, passive: true, signal: abort.signal })
		const gesture = (e) => { if (e.isTrusted) { lastGesture = performance.now(); wake() } }
		on('pointerdown', gesture); on('pointerup', gesture); on('keydown', gesture); on('click', onClick); on('change', onChange); on('keydown', onKey); on('pointerover', onOver)
		on('drop', (e) => { if (e.isTrusted) { play('drop'); burst(e.clientX, e.clientY, 'primary'); jolt() } })
		on('submit', (e) => { if (e.target.matches?.('.login-form, form[name=login]')) play('boot') })
		on('resize', () => { frozen = false; size() }, window)
		watch()
		size()
		frame = requestAnimationFrame(loop)
		let seen = true
		try { seen = sessionStorage.getItem('neon-harbor-boot'); sessionStorage.setItem('neon-harbor-boot', '1') } catch {}
		if (!seen && moving()) {
			const crt = document.createElement('div')
			crt.className = 'nh-crt'
			host.append(crt)
			crt.addEventListener('animationend', () => crt.remove())
		}
	}
	function stop() {
		globalThis.NeonHarborHyper.stop()
		hyperOn = false
		slow = 0
		document.documentElement.classList.remove('nh-lite')
		cancelAnimationFrame(frame)
		if (party) stopParty()
		abort?.abort(); observer?.disconnect(); host?.remove()
		host = back = front = bot = null
		sparks = []; rings = []
	}

	globalThis.NeonHarborFX = {
		update(next) {
			const changed = cfg?.palette !== next.palette
			cfg = next
			if (cfg.mode === 'calm') { if (host) stop(); return }
			if (!host) start()
			frozen = false
			if (synth) { synth.setVolume(cfg.volume, cfg.sound); if (changed) synth.setPalette(cfg.palette) }
			if (cfg.drone && !bot) {
				bot = document.createElement('div'); bot.className = 'nh-bot'; bot.dataset.mood = 'idle'
				bot.innerHTML = BOT
				host.append(bot); botHome()
			} else if (!cfg.drone && bot) { bot.remove(); bot = null }
			const want = cfg.mode === 'hyper'
			if (want && !hyperOn) globalThis.NeonHarborHyper.start({ host: () => host, bot: () => bot, play, whale: drawWhale, shout, colors: () => COLORS[cfg.palette] })
			else if (!want && hyperOn) globalThis.NeonHarborHyper.stop()
			hyperOn = want
			if (want) globalThis.NeonHarborHyper.drones(cfg.drone && moving())
		},
		off() { if (host) stop() },
		party: startParty,
		surprise() { if (hyper()) hyper().surprise(); else startParty() },
	}
})()

// Every sound is synthesized with Web Audio, so there are no audio files.
// Notes come from one scale per palette, which keeps rapid clicking musical.
(() => {
	const PACKS = {
		night: { wave: 'sawtooth', root: 220, scale: [0, 3, 5, 7, 10], cut: 2600, noise: 1, echo: 0.24 },
		acid: { wave: 'square', root: 262, scale: [0, 2, 4, 7, 9], cut: 5200, noise: 0.6, echo: 0.12 },
		ember: { wave: 'triangle', root: 165, scale: [0, 1, 5, 7, 8], cut: 1900, noise: 1.5, echo: 0.32, metal: true },
	}

	// Evens out loudness: clicks sit under the big moments, typing under clicks.
	const LEVEL = { hover: 3, tap: 5, primary: 2.6, nav: 7, on: 2, off: 2, open: 7, close: 7, star: 2.3, send: 2.5, type: 5, delete: 1.3, drop: 4, success: 2, complete: 1.1, error: 1.1, info: 2, chirp: 2.7, boot: 1.4, thunder: 7, beat: 3, warp: 3, blackhole: 1.6, whalesong: 3, kraken: 1.6, knock: 2.4, roll: 2.4, overload: 1.3, babble: 2.2 }

	class Synth {
		constructor(ctx, destination = ctx.destination) {
			this.ctx = ctx
			this.pack = PACKS.night
			this.level = 1
			this.master = ctx.createGain()
			const squash = ctx.createDynamicsCompressor()
			squash.threshold.value = -16
			squash.ratio.value = 6
			// A soft ceiling, so stacked sounds never clip.
			const ceiling = ctx.createWaveShaper()
			ceiling.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 1.15) * 0.92)
			this.master.connect(squash).connect(ceiling).connect(destination)
			const delay = ctx.createDelay(1), feedback = ctx.createGain(), tone = ctx.createBiquadFilter()
			delay.delayTime.value = 0.13
			feedback.gain.value = 0.36
			tone.type = 'lowpass'
			tone.frequency.value = 2400
			this.echo = ctx.createGain()
			this.echo.connect(delay).connect(tone).connect(feedback).connect(delay)
			tone.connect(this.master)
			const frames = ctx.sampleRate
			this.hiss = ctx.createBuffer(1, frames, ctx.sampleRate)
			const data = this.hiss.getChannelData(0)
			for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1
			this.setPalette('night')
		}

		setPalette(name) {
			this.pack = PACKS[name] ?? PACKS.night
			this.echo.gain.value = this.pack.echo
		}

		setVolume(v, level = 'full') { this.master.gain.value = v * v * 1.4 * (level === 'subtle' ? 0.42 : 1) }

		note(step) {
			const { root, scale } = this.pack
			return root * 2 ** (Math.floor(step / scale.length) + scale[((step % scale.length) + scale.length) % scale.length] / 12)
		}

		out(gain) { gain.connect(this.master); gain.connect(this.echo) }

		tone(f, { to = f, at = 0, d = 0.12, g = 0.2, wave = this.pack.wave, cut = this.pack.cut, attack = 0.004, detune = 0 } = {}) {
			const { ctx } = this, t = ctx.currentTime + at + 0.005
			const osc = ctx.createOscillator(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
			osc.type = wave
			osc.detune.value = detune
			osc.frequency.setValueAtTime(f, t)
			osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d)
			filter.type = 'lowpass'
			filter.Q.value = 5
			filter.frequency.setValueAtTime(cut, t)
			filter.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.35), t + d)
			gain.gain.setValueAtTime(0.0001, t)
			gain.gain.exponentialRampToValueAtTime(g * this.level, t + attack)
			gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
			osc.connect(filter).connect(gain)
			this.out(gain)
			osc.start(t)
			osc.stop(t + d + 0.02)
			if (this.pack.metal && wave === this.pack.wave) this.tone(f * 2.76, { to: to * 2.76, at, d: d * 0.6, g: g * 0.3, wave: 'sine', cut: 9000 })
		}

		noise({ from = 2000, to = from, at = 0, d = 0.12, g = 0.2, q = 1, type = 'bandpass', attack = 0.003 } = {}) {
			const { ctx } = this, t = ctx.currentTime + at + 0.005
			const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain()
			src.buffer = this.hiss
			src.loop = true
			filter.type = type
			filter.Q.value = q
			filter.frequency.setValueAtTime(from, t)
			filter.frequency.exponentialRampToValueAtTime(to, t + d)
			gain.gain.setValueAtTime(0.0001, t)
			gain.gain.exponentialRampToValueAtTime(g * this.level * this.pack.noise, t + attack)
			gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
			src.connect(filter).connect(gain)
			this.out(gain)
			src.start(t, Math.random() * 0.5)
			src.stop(t + d + 0.02)
		}

		play(name, x = 0) { this.level = LEVEL[name] ?? 1; SOUNDS[name]?.(this, x) }
	}

	// x is the click combo; pitch climbs with it.
	const SOUNDS = {
		hover: (s) => s.tone(s.note(15), { d: 0.03, g: 0.025, wave: 'sine' }),
		tap: (s, x) => { s.tone(s.note(5 + x), { to: s.note(5 + x) * 0.75, d: 0.09, g: 0.2 }); s.noise({ from: 5000, d: 0.025, g: 0.14 }) },
		primary: (s, x) => {
			s.tone(70, { to: 38, d: 0.24, g: 0.5, wave: 'sine' })
			for (const [i, n] of [0, 2, 3, 5].entries()) s.tone(s.note(5 + n + x), { at: i * 0.028, d: 0.3, g: 0.13, detune: i * 5 })
			s.noise({ from: 400, to: 7000, d: 0.2, g: 0.13 })
		},
		nav: (s, x) => { s.noise({ from: 500, to: 3800, d: 0.17, g: 0.2, q: 3, attack: 0.05 }); s.tone(s.note(3 + x), { to: s.note(8 + x), d: 0.12, g: 0.12 }) },
		on: (s) => { s.tone(s.note(5), { d: 0.07, g: 0.18 }); s.tone(s.note(10), { at: 0.06, d: 0.16, g: 0.2 }) },
		off: (s) => { s.tone(s.note(10), { d: 0.07, g: 0.16 }); s.tone(s.note(4), { at: 0.06, d: 0.18, g: 0.18 }) },
		open: (s) => { s.noise({ from: 250, to: 5000, d: 0.24, g: 0.15, q: 2, attack: 0.08 }); s.tone(s.note(0), { to: s.note(5), d: 0.2, g: 0.13 }) },
		close: (s) => { s.noise({ from: 4200, to: 250, d: 0.2, g: 0.14, q: 2 }); s.tone(s.note(5), { to: s.note(0), d: 0.17, g: 0.12 }) },
		star: (s) => { for (let i = 0; i < 6; i++) s.tone(s.note(10 + i), { at: i * 0.035, d: 0.2, g: 0.09, wave: 'sine', cut: 9000 }) },
		send: (s) => { s.noise({ from: 700, to: 9000, d: 0.3, g: 0.24, q: 2, attack: 0.06 }); s.tone(s.note(2), { to: s.note(12), d: 0.24, g: 0.17 }); s.tone(s.note(15), { at: 0.22, d: 0.16, g: 0.09, wave: 'sine' }) },
		type: (s) => { s.noise({ from: 2500 + Math.random() * 2500, d: 0.022, g: 0.1, q: 2 }); s.tone(160 + Math.random() * 60, { to: 90, d: 0.025, g: 0.07, wave: 'square' }) },
		delete: (s) => {
			s.tone(900, { to: 42, d: 0.42, g: 0.28, cut: 5000 })
			for (let i = 0; i < 7; i++) s.noise({ from: 6000 - i * 760, at: i * 0.05, d: 0.045, g: 0.24, q: 4 })
			s.tone(55, { to: 28, at: 0.3, d: 0.4, g: 0.5, wave: 'sine' })
		},
		drop: (s) => { s.tone(120, { to: 34, d: 0.38, g: 0.6, wave: 'sine' }); s.noise({ from: 900, to: 160, d: 0.24, g: 0.26, type: 'lowpass' }) },
		success: (s) => { for (const [i, n] of [5, 7, 8, 10].entries()) s.tone(s.note(n), { at: i * 0.075, d: 0.34, g: 0.15 }) },
		complete: (s) => { for (const [i, n] of [5, 7, 10, 12, 15].entries()) { s.tone(s.note(n), { at: i * 0.06, d: 0.4, g: 0.14 }); s.tone(s.note(n) * 1.5, { at: i * 0.06, d: 0.3, g: 0.05 }) } s.tone(60, { to: 36, at: 0.24, d: 0.4, g: 0.45, wave: 'sine' }) },
		error: (s) => { for (const at of [0, 0.15]) { s.tone(104, { at, d: 0.13, g: 0.3, wave: 'square', cut: 1500 }); s.tone(110, { at, d: 0.13, g: 0.25, wave: 'sawtooth', cut: 1500 }) } },
		info: (s) => { s.tone(s.note(10), { d: 0.12, g: 0.12, wave: 'sine' }); s.tone(s.note(12), { at: 0.1, d: 0.22, g: 0.12, wave: 'sine' }) },
		chirp: (s) => { for (let i = 0; i < 3; i++) s.tone(1300 + Math.random() * 1300, { to: 1000 + Math.random() * 2000, at: i * 0.07, d: 0.06, g: 0.06, wave: 'sine', cut: 9000 }) },
		boot: (s) => {
			s.tone(40, { to: 160, d: 0.9, g: 0.4, wave: 'sine', attack: 0.3 })
			s.noise({ from: 150, to: 6000, d: 0.85, g: 0.14, attack: 0.5 })
			for (const [i, n] of [0, 3, 5, 8, 10].entries()) s.tone(s.note(n), { at: 0.65 + i * 0.045, d: 0.8, g: 0.12, detune: i * 6 })
		},
		thunder: (s) => { s.noise({ from: 240, to: 50, d: 1.8, g: 0.3, type: 'lowpass', attack: 0.09 }); s.noise({ from: 100, to: 40, at: 0.35, d: 1.7, g: 0.32, type: 'lowpass', attack: 0.2 }) },
		// Hyperdrive
		warp: (s) => { s.tone(90, { to: 1500, d: 0.5, g: 0.1, attack: 0.25, cut: 5000 }); s.tone(92, { to: 1520, d: 0.5, g: 0.1, attack: 0.25, cut: 5000, detune: 14 }); s.noise({ from: 200, to: 9000, d: 0.55, g: 0.14, q: 2, attack: 0.3 }); s.tone(120, { to: 32, at: 0.5, d: 0.35, g: 0.22, wave: 'sine' }) },
		blackhole: (s) => {
			for (const det of [0, 18, -23]) s.tone(420, { to: 26, d: 0.95, g: 0.13, detune: det, cut: 3000 })
			s.noise({ from: 5000, to: 70, d: 0.95, g: 0.18, q: 3, attack: 0.3 })
			s.tone(44, { to: 24, at: 0.75, d: 0.5, g: 0.35, wave: 'sine' })
			s.tone(30, { to: 900, at: 1.12, d: 0.16, g: 0.13, wave: 'sine' }); s.noise({ from: 900, to: 5200, at: 1.14, d: 0.14, g: 0.15 })
		},
		whalesong: (s) => { for (const [at, a, b, d] of [[0, 170, 310, 1.1], [0.95, 330, 140, 1.4], [2.2, 190, 420, 0.8], [2.9, 410, 120, 1.6]]) { s.tone(a, { to: b, at, d, g: 0.13, wave: 'sine', attack: 0.25, cut: 1400 }); s.tone(a * 2.01, { to: b * 1.98, at, d, g: 0.03, wave: 'sine', attack: 0.3, cut: 2400 }) } },
		kraken: (s) => { for (const det of [0, 40, -55]) s.tone(62, { to: 38, d: 1.6, g: 0.18, wave: 'sawtooth', attack: 0.3, detune: det, cut: 700 }); s.tone(130, { to: 58, at: 0.15, d: 1.2, g: 0.13, wave: 'square', attack: 0.3, cut: 500 }); s.noise({ from: 500, to: 2600, d: 1.1, g: 0.18, type: 'lowpass', attack: 0.2 }) },
		knock: (s) => { for (const at of [0.75, 0.93, 1.11]) s.tone(130, { to: 60, at, d: 0.09, g: 0.3, wave: 'sine' }); s.noise({ from: 300, to: 1500, d: 0.6, g: 0.06, attack: 0.3 }) },
		roll: (s) => { s.tone(180, { to: 1300, d: 0.7, g: 0.12, wave: 'sine', attack: 0.1 }); s.tone(1300, { to: 160, at: 0.7, d: 0.7, g: 0.12, wave: 'sine' }); s.noise({ from: 400, to: 3500, d: 1.3, g: 0.07, attack: 0.6 }) },
		overload: (s) => { for (let i = 0; i < 16; i++) s.tone(s.note(3 + i), { at: i * 0.03, d: 0.35, g: 0.09 }); s.tone(80, { to: 24, at: 0.48, d: 1, g: 0.55, wave: 'sine' }); s.noise({ from: 7000, to: 90, at: 0.48, d: 1.1, g: 0.25, type: 'lowpass' }) },
		// Robot chatter; x is how much the drone has to say.
		babble: (s, x) => { for (let i = 0; i < Math.min(9, 2 + x / 4); i++) { const f = 420 + Math.random() * 620; s.tone(f, { to: f * (0.7 + Math.random() * 0.7), at: i * 0.075, d: 0.065, g: 0.055, wave: i % 2 ? 'square' : 'triangle', cut: 2600 }) } },
		// One sixteenth note of the party loop; x counts steps.
		beat: (s, x) => {
			const bar = [0, 0, -2, 1][Math.floor(x / 16) % 4], i = x % 16
			if (i % 4 === 0) s.tone(150, { to: 38, d: 0.2, g: 0.62, wave: 'sine' })
			if (i % 8 === 4) s.noise({ from: 1900, d: 0.15, g: 0.32 })
			if (i % 2) s.noise({ from: 8500, d: 0.03, g: 0.08, type: 'highpass' })
			if (i % 4) s.tone(s.note(bar - 5), { d: 0.1, g: 0.2, cut: 900 })
			s.tone(s.note([5, 7, 10, 12, 9, 7, 10, 8][i % 8] + bar), { d: 0.11, g: 0.075 })
		},
	}

	// The subtle level: only sounds that tell you something, at under half the loudness.
	const SUBTLE = new Set(['primary', 'on', 'off', 'star', 'send', 'delete', 'drop', 'success', 'complete', 'error', 'info', 'beat', 'blackhole'])

	globalThis.NeonHarborAllows = (level, name) => level === 'full' || (level === 'subtle' && SUBTLE.has(name))
	globalThis.NeonHarborSynth = Synth
	globalThis.NeonHarborSounds = Object.keys(SOUNDS)
})()

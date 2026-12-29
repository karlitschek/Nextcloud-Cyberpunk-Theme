// Runs at document_start on sites where the browser has granted access.
// Does nothing unless the page is a Nextcloud: its <head> carries data-requesttoken.
(() => {
	// Chrome may inject this into an open tab that already has it.
	if (globalThis.NeonHarborReady) return
	globalThis.NeonHarborReady = true
	const api = globalThis.browser ?? globalThis.chrome
	const DEFAULTS = { enabled: true, palette: 'night', glow: true, scan: true, overdrive: true, motion: true, drone: true, sound: 'full', typing: true, volume: 0.6, offSites: [] }
	const CACHE = 'neon-harbor'
	const root = document.documentElement
	let isNextcloud = false
	let settings = null

	// The page keeps a small copy so the first paint is already right.
	try { settings = JSON.parse(localStorage.getItem(CACHE)) } catch {}
	settings = { ...DEFAULTS, ...settings }

	function apply() {
		if (!isNextcloud) return
		const on = settings.enabled && !settings.offSites.includes(location.host)
		root.toggleAttribute('data-nh-glow', on && settings.glow)
		root.toggleAttribute('data-nh-scan', on && settings.scan)
		root.toggleAttribute('data-nh-over', on && settings.overdrive)
		root.toggleAttribute('data-nh-still', on && !settings.motion)
		if (on) root.setAttribute('data-nh', settings.palette)
		else root.removeAttribute('data-nh')
		markBody(on)
		if (document.body) {
			if (on) globalThis.NeonHarborFX?.update(settings)
			else globalThis.NeonHarborFX?.off()
		}
	}

	// Icons and components pick their dark variant from attributes on <body>,
	// so present the page as the dark theme and put the original back when off.
	const THEMES = ['data-theme-default', 'data-theme-light', 'data-theme-dark']
	let original = null
	function markBody(on) {
		const body = document.body
		if (!body) return
		if (on && !original) {
			original = ['data-themes', ...THEMES].map((name) => [name, body.getAttribute(name)])
			for (const name of THEMES) body.removeAttribute(name)
			body.setAttribute('data-theme-dark', '')
			body.setAttribute('data-themes', 'dark')
		} else if (!on && original) {
			for (const [name, value] of original) {
				if (value === null) body.removeAttribute(name)
				else body.setAttribute(name, value)
			}
			original = null
		}
	}

	function detect() {
		if (isNextcloud || !document.head) return isNextcloud
		isNextcloud = document.head.hasAttribute('data-requesttoken')
		if (isNextcloud) apply()
		return isNextcloud
	}

	async function load() {
		settings = { ...DEFAULTS, ...await api.storage.local.get(Object.keys(DEFAULTS)) }
		if (!isNextcloud) return
		try { localStorage.setItem(CACHE, JSON.stringify(settings)) } catch {}
		apply()
	}

	// <head> and <body> arrive one after the other while the page is parsed.
	detect()
	const observer = new MutationObserver(() => {
		if (!isNextcloud) detect()
		if (document.body) { observer.disconnect(); apply() }
	})
	observer.observe(root, { childList: true })
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { detect(); load() }, { once: true })
	load()

	api.storage.onChanged.addListener((_, area) => { if (area === 'local') load() })
	api.runtime.onMessage.addListener((message, _sender, reply) => {
		if (message === 'status') reply({ isNextcloud, host: location.host })
		if (message === 'party' && root.hasAttribute('data-nh-over')) globalThis.NeonHarborFX?.party()
	})
})()

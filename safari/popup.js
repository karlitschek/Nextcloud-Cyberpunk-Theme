const api = globalThis.browser ?? globalThis.chrome
const DEFAULTS = { enabled: true, palette: 'night', glow: true, scan: true, overdrive: true, motion: true, drone: true, sound: 'full', typing: true, volume: 0.6, offSites: [] }
const SWITCHES = ['enabled', 'overdrive', 'typing', 'motion', 'drone', 'glow', 'scan']
const $ = (id) => document.getElementById(id)
let settings = { ...DEFAULTS }
let host = null

function render() {
	document.body.dataset.palette = settings.palette
	document.querySelector(`[name=palette][value=${settings.palette}]`).checked = true
	for (const key of SWITCHES) $(key).checked = settings[key]
	$('volume').value = settings.volume
	$('over').hidden = !settings.overdrive
	document.querySelector(`[name=sound][value=${settings.sound}]`).checked = true
	$('soundOptions').hidden = settings.sound === 'off'
	$('typingRow').hidden = settings.sound !== 'full'
	$('site').checked = !settings.offSites.includes(host)
}

function save(change) {
	settings = { ...settings, ...change }
	render()
	return api.storage.local.set(change)
}

for (const key of SWITCHES) $(key).addEventListener('change', (e) => save({ [key]: e.target.checked }))
// Preview what the choice will sound like.
let synth = null
function preview(name) {
	if (settings.sound === 'off' || !settings.overdrive) return
	synth ??= new globalThis.NeonHarborSynth(new AudioContext())
	synth.ctx.resume()
	synth.setPalette(settings.palette)
	synth.setVolume(settings.volume, settings.sound)
	synth.play(name)
}
$('volume').addEventListener('change', (e) => { save({ volume: Number(e.target.value) }); preview('primary') })
for (const radio of document.querySelectorAll('[name=sound]')) radio.addEventListener('change', () => { save({ sound: radio.value }); preview('primary') })
$('party').addEventListener('click', async () => {
	const [tab] = await api.tabs.query({ active: true, currentWindow: true })
	try { await api.tabs.sendMessage(tab.id, 'party') } catch {}
	window.close()
})
for (const radio of document.querySelectorAll('[name=palette]')) radio.addEventListener('change', () => { save({ palette: radio.value }); preview('success') })
$('site').addEventListener('change', (e) => {
	const others = settings.offSites.filter((site) => site !== host)
	save({ offSites: e.target.checked ? others : [...others, host] })
})

async function init() {
	$('version').textContent = api.runtime.getManifest().version
	settings = { ...DEFAULTS, ...await api.storage.local.get(Object.keys(DEFAULTS)) }
	settings.sound = globalThis.NeonHarborSoundLevel(settings.sound)
	render()
	let page = null, tab = null
	try {
		[tab] = await api.tabs.query({ active: true, currentWindow: true })
		page = await api.tabs.sendMessage(tab.id, 'status')
	} catch {}
	if (page?.isNextcloud) {
		host = page.host
		$('host').textContent = host
		$('siteRow').hidden = false
		$('status').textContent = 'This page is a Nextcloud.'
		render()
	} else if (page) {
		$('status').textContent = 'This page is not a Nextcloud, so nothing changes here.'
	} else if (asksPerSite) {
		await offer(tab)
	} else {
		$('status').textContent = 'No access to this page yet. Allow it for your Nextcloud in Safari, then reload.'
	}
}

// Chrome grants access one site at a time, and only when asked to.
const asksPerSite = !!api.runtime.getManifest().optional_host_permissions
async function offer(tab) {
	let found = false
	try {
		const [check] = await api.scripting.executeScript({
			target: { tabId: tab.id },
			func: () => document.head.hasAttribute('data-requesttoken'),
		})
		found = check.result
	} catch {}
	if (!found) {
		$('status').textContent = 'Open your Nextcloud in this tab to turn the theme on there.'
		return
	}
	const { protocol, hostname } = new URL(tab.url)
	$('status').textContent = `${hostname} is a Nextcloud. The theme needs access to it.`
	$('allow').hidden = false
	document.body.classList.add('asking')
	// The popup may close while Chrome asks, so background.js does the rest.
	$('allow').addEventListener('click', async () => {
		if (await api.permissions.request({ origins: [`${protocol}//${hostname}/*`] })) window.close()
	})
}
init()

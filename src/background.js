// Chrome only. Keeps the theme registered for exactly the sites the person
// allowed, and themes tabs that are already open when a site is added.
const ID = 'neon-harbor'
const FILES = { css: ['theme.css'], js: ['settings.js', 'sound.js', 'hyper.js', 'fx.js', 'content.js'] }

async function sync() {
	const { origins = [] } = await chrome.permissions.getAll()
	const [current] = await chrome.scripting.getRegisteredContentScripts({ ids: [ID] })
	if (!origins.length) {
		if (current) await chrome.scripting.unregisterContentScripts({ ids: [ID] })
		return
	}
	const script = { id: ID, matches: origins, ...FILES, runAt: 'document_start', persistAcrossSessions: true }
	if (current) await chrome.scripting.updateContentScripts([script])
	else await chrome.scripting.registerContentScripts([script])
}

// Changes can arrive together; take them one after the other.
let queue = Promise.resolve()
const enqueue = (job) => { queue = queue.then(job).catch(console.error) }

chrome.permissions.onAdded.addListener(({ origins = [] }) => enqueue(async () => {
	await sync()
	if (!origins.length) return
	for (const { id } of await chrome.tabs.query({ url: origins })) {
		try {
			await chrome.scripting.insertCSS({ target: { tabId: id }, files: FILES.css })
			await chrome.scripting.executeScript({ target: { tabId: id }, files: FILES.js })
		} catch { /* A tab that is closing or showing an error page */ }
	}
}))
chrome.permissions.onRemoved.addListener(() => enqueue(sync))
chrome.runtime.onInstalled.addListener(() => enqueue(sync))
chrome.runtime.onStartup.addListener(() => enqueue(sync))

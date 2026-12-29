// Shared by the page and the popup: the defaults, and settings saved by older versions.
globalThis.NeonHarborSettings = {
	DEFAULTS: { enabled: true, palette: 'night', glow: true, scan: true, mode: 'overdrive', motion: true, drone: true, sound: 'full', typing: true, volume: 0.6, offSites: [] },
	// "overdrive" was a switch before 3.0, "sound" before 2.2.
	KEYS: ['enabled', 'palette', 'glow', 'scan', 'mode', 'overdrive', 'motion', 'drone', 'sound', 'typing', 'volume', 'offSites'],
	read(saved) {
		const settings = { ...this.DEFAULTS, ...saved }
		if (!saved?.mode && saved?.overdrive === false) settings.mode = 'calm'
		if (!['calm', 'overdrive', 'hyper'].includes(settings.mode)) settings.mode = 'overdrive'
		if (settings.sound === true) settings.sound = 'full'
		if (settings.sound === false) settings.sound = 'off'
		if (!['off', 'subtle', 'full'].includes(settings.sound)) settings.sound = 'full'
		delete settings.overdrive
		return settings
	},
}

// Update only personal links. Project repositories keep their original URLs.
window.addEventListener('load', async () => {
  try {
    const res = await fetch('https://raw.githubusercontent.com/dsdipu/developer-profile/main/profile.json', {
      credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(5000)
    })
    if (!res.ok) return
    const data = await res.json()
    const defaults = {github:'https://github.com/dsdipu', linkedin:'https://www.linkedin.com/in/dsdipu/'}
    for (const [key, original] of Object.entries(defaults)) {
      const url = new URL(data[key])
      if (url.protocol !== 'https:' || url.username || url.password) continue
      for (const a of document.querySelectorAll('#portfolio a[href]')) {
        if (a.href === original) a.href = url.href
      }
    }
  } catch { /* Keep the embedded profile links. */ }
})

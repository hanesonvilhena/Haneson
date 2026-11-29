/** Detect WebKit's word-spacing/balanced-wrapping regression by behavior,
 * rather than by user agent. Modern WebKit and Android keep their own styles.
 * Runs before hydration; only the document element outside React is marked.
 */
export function applyMobileTextCompatibility() {
  if (!CSS.supports('text-wrap', 'balance')) return
  const probe = document.createElement('div')
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:150px;font:16px/20px Arial;white-space:normal;text-wrap:balance;word-spacing:1px;padding:0;border:0;margin:0'
  probe.textContent = 'Line Wrap'
  ;(document.body ?? document.documentElement).append(probe)
  const spacedHeight = probe.getBoundingClientRect().height
  probe.style.wordSpacing = '0px'
  const normalHeight = probe.getBoundingClientRect().height
  document.documentElement.toggleAttribute('data-word-spacing-wrap-bug', spacedHeight > normalHeight + 1)

  // Chromium keeps a short two-line paragraph greedy; newer WebKit's pretty
  // algorithm balances it. Detect that behavior, keeping Android untouched.
  let prettyBalancesShortLines = false
  if (CSS.supports('text-wrap', 'pretty')) {
    probe.style.width = '200px'
    probe.textContent = 'Alpha beta gamma delta epsilon zeta'
    const word = document.createRange()
    word.setStart(probe.firstChild!, 17)
    word.setEnd(probe.firstChild!, 22)
    probe.style.setProperty('text-wrap', 'wrap')
    const greedyTop = word.getBoundingClientRect().top
    probe.style.setProperty('text-wrap', 'pretty')
    prettyBalancesShortLines = word.getBoundingClientRect().top > greedyTop + 1
  }
  document.documentElement.toggleAttribute('data-pretty-wrap-balances', prettyBalancesShortLines)
  probe.remove()
}

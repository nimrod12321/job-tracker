import { scenes, type MiniScene, type MiniTrack } from './miniScenes'

function bindScene(root: HTMLElement, scene: MiniScene, request: (tracks: MiniTrack[]) => void) {
  const parts = new Map(
    [...root.querySelectorAll<HTMLElement | SVGElement>('[data-part]')]
      .map((part) => [part.dataset.part, part]),
  )
  const buttons = root instanceof HTMLButtonElement
    ? [root]
    : [...root.querySelectorAll<HTMLButtonElement>('button')]
  let animations: Animation[] = []
  let gestureCount = 0
  let acknowledgementTimer: number | undefined
  let lastPreview = -Infinity
  let glance: Animation | undefined
  let lookingAt = 0

  function resetGlance() {
    glance?.cancel()
    glance = undefined
    lookingAt = 0
  }

  function stop() {
    animations.forEach((animation) => animation.cancel())
    animations = []
    root.removeAttribute('data-mini-active')
    resetGlance()
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const interrupt = scene.interrupt
      if (interrupt && animations.some((animation) =>
        animation.effect instanceof KeyframeEffect &&
        animation.effect.target === parts.get(interrupt.whilePartPlays) &&
        ['running', 'paused'].includes(animation.playState),
      )) {
        request(interrupt.play().map((track) => {
          const part = parts.get(track.part)
          if (!part) return track
          const { transform, opacity } = getComputedStyle(part)
          return {
            ...track,
            frames: track.frames.map((frame, index) =>
              index === 0 ? { ...frame, transform, opacity } : frame,
            ),
          }
        }))
        return
      }
      gestureCount += 1
      request(scene.tap(gestureCount))
    })
  }

  const link = root.dataset.miniReactTo && document.querySelector(root.dataset.miniReactTo)
  const preview = scene.preview
  if (link && preview) {
    const previewScene = () => {
      const now = performance.now()
      if (now - lastPreview < 1200) return
      lastPreview = now
      request(preview())
    }
    link.addEventListener('pointerenter', (event) => {
      if (event instanceof PointerEvent && event.pointerType === 'mouse') previewScene()
    })
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) previewScene()
    })
    link.addEventListener('pointerdown', previewScene, { passive: true })
  }

  if (scene.proximity) {
    const area = root.parentElement
    area?.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || animations.length || reducedMotion.matches) return
      const body = parts.get('body')
      if (!body) return
      const rect = root.getBoundingClientRect()
      const x = event.clientX - (rect.left + rect.width / 2)
      const y = event.clientY - (rect.top + rect.height / 2)
      const tilt = Math.hypot(x, y) < 115 ? Math.max(-16, Math.min(16, x / 5)) : 0
      if (Math.abs(lookingAt - tilt) < 3 && tilt !== 0) return
      if (!lookingAt && !tilt) return

      glance?.cancel()
      glance = body.animate([
        { transform: `translateY(${lookingAt ? '7px' : '12px'}) rotate(${lookingAt || -6}deg)` },
        { transform: `translateY(${tilt ? '7px' : '12px'}) rotate(${tilt || -6}deg)` },
      ], { duration: 230, easing: 'ease-out', fill: 'forwards' })
      lookingAt = tilt
    }, { passive: true })
    area?.addEventListener('pointerleave', resetGlance)
  }

  return {
    root,
    scene,
    visible: false,
    entered: false,
    paused: false,
    playable: typeof root.animate === 'function',
    stop,
    acknowledge() {
      window.clearTimeout(acknowledgementTimer)
      buttons.forEach((button) => button.setAttribute('data-mini-ack', ''))
      acknowledgementTimer = window.setTimeout(() => {
        buttons.forEach((button) => button.removeAttribute('data-mini-ack'))
      }, 460)
    },
    play(tracks: MiniTrack[], onFinish: () => void) {
      stop()
      root.setAttribute('data-mini-active', '')
      if (root.dataset.mini === 'parachute') {
        const { top } = root.getBoundingClientRect()
        root.style.setProperty('--mini-drop', `${-Math.max(125, top + 56)}px`)
      }

      animations = tracks.flatMap(({ part, frames, duration, delay }) => {
        const element = parts.get(part)
        return element ? [element.animate(frames, { duration, delay, fill: 'backwards' })] : []
      })
      const current = animations
      void Promise.allSettled(current.map((animation) => animation.finished)).then(() => {
        if (current !== animations) return
        animations = []
        root.removeAttribute('data-mini-active')
        onFinish()
      })
    },
    pause() {
      resetGlance()
      animations.forEach((animation) => animation.pause())
    },
    resume() {
      animations.forEach((animation) => animation.play())
    },
  }
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
type LiveScene = ReturnType<typeof bindScene>

export function initializeInteractiveMinis() {
  const live = new Map<Element, LiveScene>()
  const ready = new Set<LiveScene>()
  let foreground: LiveScene | undefined

  function finished(scene: LiveScene) {
    if (foreground === scene) foreground = undefined
    advance()
  }

  function play(scene: LiveScene, tracks: MiniTrack[]) {
    ready.delete(scene)
    scene.entered = true
    scene.paused = false
    foreground = scene
    scene.play(tracks, () => finished(scene))
  }

  function advance() {
    if (foreground || reducedMotion.matches || document.hidden) return
    for (const next of ready) {
      if (!next.visible) continue
      if (next.paused) {
        ready.delete(next)
        foreground = next
        next.paused = false
        next.resume()
      } else if (!next.entered && next.scene.enter) {
        play(next, next.scene.enter())
      } else {
        ready.delete(next)
      }
      return
    }
  }

  function park(scene: LiveScene) {
    scene.pause()
    scene.paused = true
    ready.add(scene)
    if (foreground === scene) foreground = undefined
  }

  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const scene = live.get(entry.target)
        if (!scene) continue
        scene.visible = entry.isIntersecting
        if (!scene.visible && foreground === scene) {
          park(scene)
        } else if (entry.intersectionRatio >= .68 && scene.scene.enter && !scene.entered) {
          ready.add(scene)
        }
      }
      advance()
    }, { threshold: [0, .68] })
    : null

  for (const root of document.querySelectorAll<HTMLElement>('[data-mini]')) {
    const name = root.dataset.mini
    const behavior = name && scenes[name]
    if (!behavior) continue
    const scene = bindScene(root, behavior, (tracks) => {
      if (reducedMotion.matches || !scene.playable) {
        scene.acknowledge()
        return
      }
      if (foreground && foreground !== scene) {
        foreground.stop()
        foreground.paused = false
      }
      play(scene, tracks)
    })
    if (!scene.playable) continue
    live.set(root, scene)
    observer?.observe(root)
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && foreground) park(foreground)
    else advance()
  })

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      for (const scene of live.values()) {
        scene.stop()
        scene.paused = false
      }
      foreground = undefined
      ready.clear()
    } else {
      for (const scene of live.values()) {
        if (scene.visible && !scene.entered && scene.scene.enter) ready.add(scene)
      }
      advance()
    }
  })
}

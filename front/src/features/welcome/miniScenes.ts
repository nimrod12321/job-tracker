type Pose = [offset: number, transform: string, opacity?: number, easing?: string]

export type MiniTrack = {
  part: string
  frames: Keyframe[]
  duration: number
  delay: number
}

const still = 'translate(0px, 0px) rotate(0deg) scale(1)'
const out = 'cubic-bezier(.19, .74, .3, 1)'
const soft = 'cubic-bezier(.42, 0, .25, 1)'

function track(part: string, duration: number, poses: Pose[], delay = 0): MiniTrack {
  return {
    part,
    duration,
    delay,
    frames: poses.map(([offset, transform, opacity, easing = soft]) => ({
      offset,
      transform,
      ...(opacity === undefined ? {} : { opacity }),
      easing,
    })),
  }
}

function parachute(): MiniTrack[] {
  return [
    track('rig', 2800, [
      [0, 'translate(-24px, var(--mini-drop)) rotate(-9deg)', 0, 'ease-in'],
      [.10, 'translate(-22px, calc(var(--mini-drop) * .76)) rotate(-12deg)', 1, out],
      [.25, 'translate(-25px, calc(var(--mini-drop) * .59)) rotate(-8deg)', 1],
      [.42, 'translate(-1px, calc(var(--mini-drop) * .40)) rotate(8deg)', 1],
      [.61, 'translate(-10px, calc(var(--mini-drop) * .21)) rotate(-6deg)', 1],
      [.76, 'translate(-2px, -16px) rotate(3deg)', 1, 'ease-in'],
      [.80, still, 1],
      [1, still, 1],
    ]),
    track('canopy', 2800, [
      [0, 'scale(.16, .42) rotate(-15deg)', 0],
      [.08, 'scale(.28, .6) rotate(-11deg)', .8, out],
      [.19, 'scale(1.08, .95) rotate(2deg)', 1],
      [.28, 'scale(1) rotate(-4deg)', 1],
      [.49, 'scale(1, .98) rotate(5deg)', 1],
      [.77, 'scale(1, .89) rotate(-5deg)', 1],
      [.85, 'translate(9px, 16px) scale(.65, .29) rotate(20deg)', .9, out],
      [1, 'translate(19px, 25px) scale(.18, .12) rotate(32deg)', 0],
    ]),
    track('body', 2800, [
      [0, 'rotate(10deg)', 1],
      [.25, 'rotate(7deg)', 1],
      [.44, 'rotate(-10deg)', 1],
      [.65, 'rotate(8deg)', 1],
      [.79, 'rotate(0deg) scale(1, 1.04)', 1, 'ease-in'],
      [.83, 'scale(1.1, .81)', 1, out],
      [.9, 'translateY(-4px) scale(.98, 1.04)', 1],
      [1, still, 1],
    ]),
    track('dust', 560, [
      [0, 'scale(.45) translateY(2px)', 0],
      [.22, 'scale(.85) translateY(0)', .69, out],
      [1, 'scale(1.32) translateY(-6px)', 0],
    ], 2190),
  ]
}

function loveStory(reaction: boolean): MiniTrack[] {
  const walk = (side: number) => [
    [0, `translateX(${side * 28}px) rotate(${side * 7}deg)`, 0, out],
    [.22, `translateX(${side * 13}px) rotate(${side * -9}deg)`, 1],
    [.36, `translateX(${side * 11}px) rotate(${side * -12}deg)`, 1],
    [.54, `translateX(${side * 11}px) rotate(${side * -12}deg)`, 1, out],
    [.72, `translateX(${side * -4}px) rotate(${side * -13}deg)`, 1],
    [.86, `translateX(${side * -3}px) rotate(${side * -9}deg)`, 1],
    [1, still, 1],
  ] satisfies Pose[]
  const lean = (side: number) => [
    [0, still, 1],
    [.37, `translateX(${side * -4}px) rotate(${side * -16}deg)`, 1, out],
    [.67, `translateX(${side * -3}px) rotate(${side * -9}deg)`, 1],
    [1, still, 1],
  ] satisfies Pose[]

  return [
    track('left', reaction ? 1250 : 2400, reaction ? lean(-1) : walk(-1), reaction ? 0 : 80),
    track('right', reaction ? 1250 : 2310, reaction ? lean(1) : walk(1), reaction ? 100 : 255),
    track('heart', reaction ? 1050 : 1390, [
      [0, 'translateY(8px) scale(.26) rotate(-14deg)', 0, out],
      [.22, 'translateY(0) scale(1.12) rotate(-5deg)', 1],
      [.36, 'translateY(-3px) scale(.88) rotate(3deg)', 1],
      [.49, 'translateY(-6px) scale(1.04) rotate(0deg)', 1, out],
      [1, 'translateY(-24px) scale(.76) rotate(7deg)', 0],
    ], reaction ? 250 : 1650),
  ]
}

function pizzaToss(double: boolean): MiniTrack[] {
  const spin = double ? 720 : 360
  const duration = double ? 2480 : 2210
  return [
    track('body', duration, [
      [0, still, 1],
      [.17, 'translate(2px, 3px) rotate(9deg) scale(1.06, .92)', 1, out],
      [.28, 'translate(-2px, -3px) rotate(-12deg) scale(.98, 1.05)', 1],
      [.51, 'translate(0, -2px) rotate(9deg) scale(.98, 1.03)', 1],
      [.68, 'translate(2px, 0) rotate(11deg)', 1, 'ease-in'],
      [.78, 'translate(0, 2px) rotate(6deg) scale(1.08, .88)', 1, out],
      [.87, 'translate(0, -1px) rotate(-4deg) scale(.97, 1.03)', 1],
      [1, still, 1],
    ]),
    track('pizza', duration, [
      [0, 'translate(0, 3px) rotate(-21deg) scale(1, .65)', 0],
      [.12, 'translate(0, 3px) rotate(-21deg) scale(1, .72)', 1],
      [.21, 'translate(3px, 1px) rotate(-10deg) scale(1, .74)', 1, out],
      [.35, `translate(17px, -45px) rotate(${spin * .28}deg) scale(1.03, .52)`, 1],
      [.50, `translate(30px, -67px) rotate(${spin * .56}deg) scale(1.08, .94)`, 1, 'ease-in'],
      [.64, `translate(17px, -44px) rotate(${spin * .84}deg) scale(1.03, .57)`, 1, 'ease-in'],
      [.76, `translate(3px, 0) rotate(${spin - 12}deg) scale(1, .72)`, 1, out],
      [.85, `translate(0, 4px) rotate(${spin + 9}deg) scale(1.04, .58)`, 1],
      [1, `translate(0, 12px) rotate(${spin}deg) scale(.82, .54)`, 0],
    ]),
    track('flour', 590, [
      [0, 'translateY(3px) scale(.55)', 0, out],
      [.18, 'translateY(0) scale(.93)', .76],
      [1, 'translateY(-9px) scale(1.35)', 0],
    ], duration * .74),
  ]
}

const shyRest = 'translateY(12px) rotate(-6deg)'
const shyLook: Pose[] = [
  [.40, 'translateY(-2px) rotate(-14deg)', 1],
  [.62, 'translateY(-3px) rotate(13deg)', 1],
  [.79, 'translateY(1px) rotate(9deg)', 1],
  [1, shyRest, 1],
]

function shy(reaction: boolean) {
  const start: Pose[] = reaction
    ? [[0, shyRest, 1, 'ease-in'], [.13, 'translateY(64px) rotate(-13deg)', 1], [.27, 'translateY(64px) rotate(-13deg)', 1, out]]
    : [[0, 'translateY(64px) rotate(-13deg)', 1, out]]
  return [track('body', reaction ? 2380 : 2190, [...start, ...shyLook])]
}

function bartender(miss: boolean): MiniTrack[] {
  return [
    track('body', 2480, [
      [0, still, 1],
      [.11, 'rotate(12deg) scale(1.06, .9)', 1, out],
      [.27, 'rotate(-14deg) scale(.97, 1.07)', 1],
      [.46, 'rotate(-8deg) scale(.99, 1.04)', 1],
      [.63, miss ? 'translateX(6px) rotate(21deg)' : 'rotate(10deg) scale(1.11, .81)', 1],
      [.75, 'rotate(-7deg)', 1],
      [.82, 'rotate(6deg)', 1],
      [.89, 'rotate(-5deg)', 1],
      [1, still, 1],
    ]),
    track('shaker', 2480, [
      [0, 'translate(0, 0) rotate(-20deg)', 0],
      [.12, 'translate(-3px, 4px) rotate(18deg)', 1, out],
      [.29, 'translate(-12px, -39px) rotate(115deg)', 1],
      [.39, 'translate(-11px, -49px) rotate(205deg)', 1, 'ease-in'],
      [.60, miss ? 'translate(14px, 12px) rotate(381deg)' : 'translate(-3px, -3px) rotate(370deg)', 1],
      [.69, miss ? 'translate(13px, 14px) rotate(408deg)' : 'translate(-4px, -7px) rotate(358deg)', 1],
      [.76, 'translate(-3px, -4px) rotate(377deg)', 1],
      [.81, 'translate(-4px, -11px) rotate(346deg)', 1],
      [.86, 'translate(-1px, -3px) rotate(385deg)', 1],
      [.91, 'translate(-3px, -9px) rotate(349deg)', 1],
      [1, 'translate(0, 3px) rotate(369deg)', 0],
    ]),
    track('lines', 540, [
      [0, 'scale(.74)', 0],
      [.24, 'scale(1) rotate(-9deg)', .7],
      [.57, 'scale(.91) rotate(9deg)', .26],
      [.74, 'scale(1.05) rotate(-4deg)', .7],
      [1, 'scale(.9)', 0],
    ], 1850),
  ]
}

const lean = 'rotate(-9deg) translateY(4px)'
const offstage = 'translateX(-68px)'

function packUp(): MiniTrack[] {
  return [
    track('rig', 1090, [
      [0, still, 1],
      [.32, 'translateX(-3px)', 1, 'ease-in'],
      [1, offstage, 1],
    ]),
    track('body', 1040, [
      [0, lean, 1, out],
      [.2, 'translateY(-6px) rotate(15deg) scale(.93, 1.09)', 1],
      [.48, 'translate(5px, 0) rotate(-13deg)', 1],
      [1, lean, 1],
    ]),
    track('cigarette', 390, [
      [0, 'rotate(0deg)', 1, 'ease-in'],
      [1, 'translate(-6px, 11px) rotate(-44deg) scale(.4)', 0],
    ]),
    track('surprise', 690, [
      [0, 'translateY(4px) scale(.3) rotate(-15deg)', 0, out],
      [.26, 'translateY(0) scale(1.05) rotate(-9deg)', 1],
      [.58, 'translateY(-3px) scale(1) rotate(3deg)', 1],
      [1, 'translateY(-9px) scale(.86)', 0],
    ]),
  ]
}

function smokeBreak(exhale: boolean): MiniTrack[] {
  return [
    track('rig', 5100, [
      [0, offstage, 1, out],
      [.18, 'translateX(-12px)', 1],
      [.30, 'translateX(-12px)', 1, out],
      [.43, 'translateX(-2px)', 1],
      [.76, 'translateX(-2px)', 1],
      [.84, 'translateX(-9px)', 1, 'ease-in'],
      [1, offstage, 1],
    ]),
    track('body', 5100, [
      [0, lean, 1],
      [.18, 'translateY(1px) rotate(-16deg)', 1],
      [.29, 'translateY(2px) rotate(9deg)', 1],
      [.43, 'translateY(3px) rotate(-9deg)', 1],
      [.64, 'translateY(2px) rotate(-13deg)', 1],
      [.84, 'translateY(1px) rotate(-19deg)', 1],
      [1, lean, 1],
    ]),
    track('cigarette', 5100, [
      [0, 'translateY(8px) rotate(-25deg)', 0],
      [.26, 'translateY(0) rotate(-8deg)', 1],
      [.78, 'translateY(0) rotate(-5deg)', 1],
      [.86, 'translate(-5px, 8px) rotate(-29deg)', 0],
      [1, 'translateY(8px) rotate(-28deg)', 0],
    ]),
    track('ember', 2700, [
      [0, 'scale(.93)', .22],
      [.24, 'scale(1.15)', .89],
      [.73, 'scale(.96)', .38],
      [1, 'scale(.93)', .22],
    ], 1120),
    track('smoke', 3300, [
      [0, 'translate(0, 10px) scale(.58) rotate(-7deg)', 0],
      [.28, 'translate(1px, 5px) scale(.83) rotate(6deg)', .61],
      [.60, 'translate(6px, -9px) scale(.97) rotate(-8deg)', .33],
      [1, 'translate(12px, -31px) scale(1.28) rotate(13deg)', 0],
    ], 1270),
    ...(exhale ? [track('cloud', 1330, [
      [0, 'translate(-5px, 6px) scale(.52)', 0, out],
      [.33, 'translate(5px, -4px) scale(.87)', .79],
      [1, 'translate(16px, -18px) scale(1.23) rotate(8deg)', 0],
    ], 2290)] : []),
  ]
}

export type MiniScene = {
  enter?: () => MiniTrack[]
  tap: (count: number) => MiniTrack[]
  interrupt?: { whilePartPlays: string; play: () => MiniTrack[] }
  preview?: () => MiniTrack[]
  proximity?: boolean
}

export const scenes: Readonly<Record<string, MiniScene>> = {
  parachute: { enter: parachute, tap: parachute },
  love: { enter: () => loveStory(false), tap: () => loveStory(true) },
  pizza: { tap: (count) => pizzaToss(count % 4 === 0) },
  shy: { enter: () => shy(false), tap: () => shy(true), proximity: true },
  bartender: {
    tap: (count) => bartender(count % 5 === 0),
    preview: () => bartender(false),
  },
  break: {
    enter: () => smokeBreak(false),
    tap: (count) => smokeBreak(count % 3 === 0),
    interrupt: { whilePartPlays: 'smoke', play: packUp },
  },
}

import { useRef, useState, type PointerEvent } from 'react'
import { ArrowLeftRight, ChevronLeft, ChevronRight, Rotate3D } from 'lucide-react'
import { ProjectContent, ProjectSection, H3, P } from '../components/ProjectContent'
import ProjectPager from '../components/ProjectPager'
import Sidenav from '../components/Sidenav'
import contact from '../data/pillowContact.json'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import './LinaAtHome.css'

const base = '/assets/lina-at-home/'
const tabs = [
  { id: 'mori', label: 'First prototype' },
  { id: 'character', label: 'Cloth & hair' },
  { id: 'apartment', label: 'Camera' },
  { id: 'movement', label: 'Movement' },
  { id: 'furniture', label: 'Interaction' },
  { id: 'pillow', label: 'The pillow' },
  { id: 'limits', label: 'AI’s limits' },
]

function Film({ name, caption, poster = name, ratio = '8 / 5' }: {
  name: string; caption: string; poster?: string; ratio?: string
}) {
  return <figure className="lina-film">
    <video controls playsInline muted preload="none" aria-label={caption}
      style={{ aspectRatio: ratio }} poster={base + poster + '.webp'} src={base + name + '.mp4'} />
    <figcaption>{caption}</figcaption>
  </figure>
}

function Options({ label, names, active, select }: {
  label: string; names: string[]; active: number; select: (index: number) => void
}) {
  return <div className="lina-options" role="group" aria-label={label}>
    {names.map((name, i) => <button key={name} type="button" aria-pressed={i === active}
      onClick={() => select(i)}>{name}</button>)}
  </div>
}

function Turntable() {
  const [angle, setAngle] = useState(1)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  function move(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    const steps = Math.round((event.clientX - drag.current.x) * 8 / event.currentTarget.clientWidth)
    setAngle(((drag.current.angle + steps) % 8 + 8) % 8)
  }
  return <figure className="lina-turn">
    <div className="lina-pair" onPointerDown={event => {
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { x: event.clientX, angle }
    }} onPointerMove={move} onLostPointerCapture={() => { drag.current = null }}>
      {['hair', 'down'].map((style, index) => <div key={style}>
        <img draggable={false} width="720" height="720" loading="lazy"
          src={base + style + '-' + angle + '.webp'} alt={`Lina with her hair ${index ? 'down' : 'in a bun'}, angle ${angle * 45}°`} />
        <span>{index ? 'Loose hair' : 'Tied bun'}</span>
      </div>)}
    </div>
    <div className="lina-spin">
      <button type="button" aria-label="Previous angle" onClick={() => setAngle((angle + 7) % 8)}><ChevronLeft size={19} /></button>
      <Rotate3D size={18} aria-hidden="true" /><span>Drag to rotate</span>
      <output>{angle * 45}°</output>
      <button type="button" aria-label="Next angle" onClick={() => setAngle((angle + 1) % 8)}><ChevronRight size={19} /></button>
    </div>
    <figcaption>Eight Blender views. Both hairstyles share the same roots and strand lengths.</figcaption>
  </figure>
}

const cameras = [
  ['Overview', 'camera-a', 'From above, I can plan a route across the kitchen, but Lina’s hands are tiny.'],
  ['Fixed room', 'camera-b', 'A fixed camera keeps the kitchen in frame. Lina gets harder to follow at the far end.'],
  ['Director', 'camera-d', 'The closer camera follows Lina into the kitchen and brings the counter within view.'],
]
const supports = [
  ['At the table', 'support-table', 'The tabletop is within reach. Lina rests her hands on its edge.'],
  ['Table moved', 'support-away', 'Same chair, different reach. Her hands settle near her knees when the table moves away.'],
  ['Armchair', 'support-chair', 'Each hand finds its own armrest before Lina finishes sitting down.'],
  ['Footstool', 'support-stool', 'There’s no surface beside her, so her hands follow her legs.'],
]

function Views({ label, shots }: { label: string; shots: string[][] }) {
  const [index, setIndex] = useState(0)
  const [, file, caption] = shots[index]
  return <figure className={shots === supports ? "lina-views lina-supports" : "lina-views"}>
    <Options label={label} names={shots.map(shot => shot[0])} select={setIndex} active={index} />
    <a href={base + file + '.webp'} target="_blank" rel="noopener noreferrer" aria-label={'Open full-size image. ' + caption}>
      <img width="1200" height="750" loading="lazy" src={base + file + '.webp'} alt={caption} />
    </a>
    <figcaption aria-live="polite">{caption}</figcaption>
  </figure>
}

function ArmComparison() {
  const [angle, setAngle] = useState(0)
  const [split, setSplit] = useState(48)
  const prefix = base + (angle ? 'side-' : 'top-')
  return <figure className="lina-compare">
    <Options label="Pillow camera" names={['Overhead', 'Side view']} active={angle} select={setAngle} />
    <div className="lina-wipe" style={{ aspectRatio: angle ? '835 / 540' : '800 / 700' }}>
      <img loading="lazy" alt="Revised reach, fingers curled over the pillow seam" src={prefix + 'after.webp'} />
      <img loading="lazy" alt="Earlier reach, with the elbow forward" src={prefix + 'before.webp'}
        style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }} />
      {split > 22 && <span>Before</span>}{split < 78 && <span className="lina-right">After</span>}
      <div className="lina-handle" style={{ left: split + '%' }}><ArrowLeftRight size={20} /></div>
      <input type="range" min="0" max="100" value={split} aria-label="Compare the two reaches"
        aria-valuetext={split + '% before, ' + (100 - split) + '% after'} onChange={event => setSplit(event.target.valueAsNumber)} />
    </div>
    <figcaption>Drag the divider across frame 120. {angle ? 'Watch the fingers hook over the seam.' : 'Follow the left elbow back towards the sofa.'}</figcaption>
  </figure>
}

// Capture 44 starts at engine frame 31. The contact probe runs only while the pillow lies flat.
const { firstFrame, clipStart, depthCm, fps } = contact
const peak = Math.max(...depthCm)
const last = depthCm.length - 1
const curve = depthCm.map((depth, i) => i + ',' + (64 - depth / peak * 60)).join(' ')
const cues = [['Placed', 167], ['Peak load', firstFrame + depthCm.indexOf(peak)], ['Released', 490]] as const

function PillowReplay() {
  const player = useRef<HTMLVideoElement>(null)
  const pending = useRef<number | null>(null)
  const [frame, setFrame] = useState(clipStart)
  const index = frame - firstFrame
  const depth = depthCm[index]
  function seek(target: number) {
    const video = player.current
    if (!video) return
    video.pause()
    if (video.readyState === 0) {
      if (pending.current == null) video.load()
      pending.current = target
    } else {
      video.currentTime = (target - clipStart) / fps
    }
    setFrame(target)
  }
  return <figure className="lina-replay">
    <video ref={player} controls playsInline muted preload="none" poster={base + 'nap.webp'} src={base + 'nap.mp4'}
      aria-label="Lina turns the pillow, lies on it and returns it to the sofa back"
      onLoadedMetadata={() => {
        if (pending.current == null) return
        const target = pending.current
        pending.current = null
        seek(target)
      }}
      onTimeUpdate={event => {
        if (pending.current == null) setFrame(clipStart + Math.round(event.currentTarget.currentTime * fps))
      }} />
    <div className="lina-probe">
      <div className="lina-reading"><span>Pillow compression</span>
        <output aria-live="off">{depth == null ? 'Off pillow' : (Math.round(depth * 100) / 100).toFixed(2) + ' cm'}</output></div>
      <div className="lina-chart">
        <svg viewBox={`0 0 ${last} 68`} preserveAspectRatio="none" aria-hidden="true">
          <polygon points={`0,64 ${curve} ${last},64`} fill="currentColor" opacity=".12" />
          <polyline points={curve} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        {depth != null && <i style={{ left: index / last * 100 + '%' }} />}
        <input type="range" aria-label="Scrub the recorded pillow contact" min={0} max={last}
          value={Math.min(last, Math.max(0, index))} onChange={event => seek(firstFrame + event.target.valueAsNumber)} />
      </div>
      <div className="lina-cues">{cues.map(([name, target]) =>
        <button type="button" key={name} onClick={() => seek(target)}>{name}</button>)}</div>
    </div>
    <figcaption>Play the clip or drag across the graph. It shows the deepest indentation on the pillow at each recorded frame while it lies flat.</figcaption>
  </figure>
}

export default function LinaAtHome() {
  useDocumentTitle('Lina at Home')
  return <div className="project-page lina-page">
    <header className="lina-intro shell">
      <div>
        <p className="eyebrow">AI & EXPERIMENTS / LIFE SIMULATION</p>
        <h1>Lina at Home</h1>
        <p className="lina-lead">How far could I take a 3D game with AI?</p>
        <p className="lina-copy">I started by asking Codex for a tiny 3D character. Two playable apartments later, I was studying a close-up of Lina’s elbow. Somewhere between those two moments, I’d discovered how hard it is to get a character to take a nap.</p>
        <a className="text-link" href="#pillow">Jump to the pillow experiment <span aria-hidden="true">↓</span></a>
      </div>
      <Film name="highlights" poster="blanket" caption="Lina’s living room · Unreal Engine 5.9 · Silent gameplay reel" />
      <dl className="lina-facts">
        <div><dt>MY ROLE</dt><dd>Game design, art direction & playtesting</dd></div>
        <div><dt>AI COLLABORATION</dt><dd>Codex · Code, asset generation & testing</dd></div>
        <div><dt>TOOLS</dt><dd>Blender · Three.js · Unreal Engine 5.9</dd></div>
      </dl>
    </header>
    <Sidenav tabs={tabs} />
    <ProjectContent>
      <ProjectSection id="mori" title="Give her a home">
        <P>I wanted to explore how much of a 3D game I could build by directing an AI coding agent. I started with MeiMei, a little character in a green beret. Codex generated the model, rig and movement through code. I kept adding ordinary things for her to do. Walk. Sit. Eat breakfast. Go to bed.</P>
        <figure className="lina-start">
          <img src={base + 'meimei.webp'} loading="lazy" alt="MeiMei, my first character, wearing her green beret" />
          <img src={base + 'mori-wide.webp'} loading="lazy" alt="MeiMei inside the first playable apartment, seen from above" />
          <figcaption>MeiMei and Mori, my first playable apartment.</figcaption>
        </figure>
        <P>As soon as I put her in a room, the furniture gave the game away. The duvet looked like a board. Adding wrinkles just made it a wrinkled board. So I described the sequence I wanted to see. Lift the edge, slide her legs underneath, pull it to her chest, then let the fabric settle.</P>
        <Film name="mori-clean" caption="Watch the sofa spring back after MeiMei stands, then follow the edge of the duvet." />
        <P>Codex built a spring grid for the fabric. The foot of the duvet stays anchored while the top follows MeiMei’s hands. That gave me a way to ask for better results throughout the project. Describe what moves, what stays put and what happens when the character lets go.</P>
      </ProjectSection>
      <ProjectSection id="character" title="Keep the softness">
        <P>For the next prototype I wanted a character who could hold up in close-up. I called her Lina. She had a loose sweater, wide trousers and a bun. In the browser, the sweater looked stiff. One attempt to stop her sleeves clipping into her torso also took away the loose fit I liked. I asked Codex to roll it back.</P>
        <P>This time I asked for the same run in three versions. Moving the original cloth solver into Unreal first let me see what the lighting changed. Switching to Chaos Cloth in the same scene showed what the simulation changed.</P>
        <Film name="cloth" ratio="9 / 4" caption="From left to right · Three.js, Unreal with the original solver, Unreal with Chaos Cloth. The close-ups play at half speed." />
        <H3>Could I take the bun down?</H3>
        <P>Lina’s hair moved in solid chunks. I asked Codex to try Unreal’s Groom system while keeping the shape of her bun.</P>
        <figure>
          <img className="lina-study" src={base + 'hair-study.webp'} width="1200" height="800" loading="lazy" alt="The same portrait with broad mesh locks on the left and fine hair strands on the right" />
          <figcaption>First hair test in Unreal · Mesh locks on the left, individual strands on the right.</figcaption>
        </figure>
        <P>The new hair looked soft from the front. From behind, some strands seemed to grow out of thin air. I asked to see the hair loose, all the way around her head. In the revised groom, 39,474 long strands run continuously from the scalp into the bun.</P>
        <Turntable />
        <H3>Making room for real-time hair</H3>
        <P>I liked the individual strands, but I also wanted 60 frames per second. I asked Codex to keep the silhouette and cloth motion intact. It stopped simulating hidden hair meshes, reduced shadow sampling and adjusted internal resolution with the camera distance. The trade-off was softer detail in close-ups.</P>
        <figure className="lina-bench">
          <table><caption>Earlier hair prototype · Average frames per second</caption>
            <thead><tr><th scope="col">Camera</th><th scope="col">Original</th><th scope="col">Optimised</th></tr></thead>
            <tbody>{[['Full-body run', '42.0', '73.7'], ['Face in wind', '35.4', '63.5'], ['Bun in wind', '31.0', '61.1']].map(([shot, before, after]) =>
              <tr key={shot}><th scope="row">{shot}</th><td>{before}</td><td>{after}</td></tr>)}</tbody>
          </table>
          <figcaption>Single character on my M3 Max · 1440 × 900 offscreen · 300 frames per shot after warm-up. The bun close-up met the 16.67 ms budget on 75.7% of frames.</figcaption>
        </figure>
      </ProjectSection>
      <ProjectSection id="apartment" title="Get closer to Lina">
        <P>I gave Lina her own apartment. I asked for separate objects in Blender so I could move a chair, pick up a bear or shift a table later. Then I ran into a camera problem. From above I could see where to go, but I could barely see what I’d spent all that time working on.</P>
        <Views label="Camera test" shots={cameras} />
        <P>I had Codex record the same route three ways. I kept the overview for navigation and made a click on Lina bring the camera into the room. I also asked for fewer zooms. When she reaches for something, I want the player watching her hand.</P>
      </ProjectSection>
      <ProjectSection id="movement" title="Lose the glide">
        <P>Up close, Lina seemed to skate across the floor. In the side-by-side recordings, the seams between the floorboards gave me a fixed reference. The fix holds a planted foot in place while her hips move over it, then releases it as she steps away.</P>
        <Film name="feet" ratio="32 / 15" caption="Earlier walk on the left, revised walk on the right. Follow one ankle through a turn." />
        <P>On the same walking route, average horizontal ankle movement during a planted step fell from <strong>2.90 to 1.23 mm per frame</strong>. With a cup in hand, the same measure fell from <strong>7.32 to 4.16 mm</strong>. We compared only frame pairs where both versions had the foot down, 221 pairs empty-handed and 43 with the cup at 30 Hz.</P>
        <P>There was still a little drift. I chose to spend the next pass on something much more visible. The dining chair was pulling itself out.</P>
      </ProjectSection>
      <ProjectSection id="furniture" title="Let the room change the move">
        <P>I wanted Lina to grip the chair, step back and walk around it. When there’s no room behind her, she needs to pull from the side. And with legs that short, she’s going to need a little hop to get onto a high seat.</P>
        <Film name="seat" caption="Two approaches · A two-handed pull at the dining table, then a side pull and hop at the counter." />
        <H3>What happens if I move the table?</H3>
        <P>I’d started by asking for individual actions. By the time we got to seating, I wanted to know if AI could help me build behaviour that worked across different pieces of furniture.</P>
        <blockquote className="lina-request">
          <p>“On the armchair, her hands should rest on the armrests. On the flower stool, they should fall naturally onto her knees. If she’s close to a table, they should rest on the table. Can she work that out without hard-coding each pose?”</p>
          <footer>My direction to Codex · Translated and condensed</footer>
        </blockquote>
        <P>The first version got the final pose right. On the way down, though, her hands touched her knees and then snapped to the armrests. I asked for that extra gesture to go. Now Unreal finds a surface within reach of each hand before Lina even bends her knees.</P>
        <Views label="Choose a hand support" shots={supports} />
        <Film name="move" caption="The moving-table test · Watch her hands leave the tabletop and return as it comes back." />
      </ProjectSection>
      <ProjectSection id="pillow" title="One small nap">
        <P>That brought me back to the sofa. Could Lina turn the orange pillow sideways and lie down on it?</P>
        <P>First it floated. Then her head passed through it. Once the pillow finally held her weight, the pickup still looked wrong. The wrist had been adjusted, but her elbow bent the wrong way. I asked to bring it behind the pillow and let her forearm reach over the edge.</P>
        <ArmComparison />
        <Film name="elbow" ratio="1736 / 704" caption="The original and revised reach in motion, first from above and then from the side." />
        <H3>Where animation hands off to physics</H3>
        <P>Blender animation controls the grip and turn. Once the pillow lands, Unreal fits its underside to the cushion. Simple shapes follow Lina’s head and arm, pressing into the surface. Damped springs let the dent ease out as she sits up.</P>
        <PillowReplay />
      </ProjectSection>
      <ProjectSection id="limits" title="How far did I get?">
        <P>The biggest surprise was how far I could go with the same tool. Codex could script a character in Blender, bring her into Unreal, then replay the same walk and measure how far her feet slipped. I directed the look and behaviour, playtested the prototypes and used what felt off to shape the next request.</P>
        <img className="project-section__img" src={base + 'room.webp'} width="1280" height="800" loading="lazy" alt="Lina standing in the finished living room beside the sofa and coffee table" />
        <P>The limit I found was how much carried over to a new situation. A table can move within a tested setup. A new chair still needs its seat height, approach and grip points defined. Sleeves can still clip, and the apartment hasn’t been tested in every possible arrangement.</P>
        <P>My most useful prompts came out of playing. I’d move one thing, ask for the same action again and describe the moment that broke the illusion. That’s how a request to make Lina sit more naturally grew into a system for finding somewhere to rest her hands.</P>
      </ProjectSection>
    </ProjectContent>
    <ProjectPager prevHref="/board-game-ai" nextHref="/harvest-onslaught" />
  </div>
}

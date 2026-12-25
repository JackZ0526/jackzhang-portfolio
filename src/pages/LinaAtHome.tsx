import { useRef, useState, type PointerEvent, type SyntheticEvent } from 'react'
import { ArrowLeftRight, ChevronLeft, ChevronRight, Play, Rotate3D } from 'lucide-react'
import { ProjectContent, ProjectSection, H3, P } from '../components/ProjectContent'
import ProjectPager from '../components/ProjectPager'
import Sidenav from '../components/Sidenav'
import contact from '../data/pillowContact.json'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import './LinaAtHome.css'

const base = '/assets/lina-at-home/'
const tabs = [
  { id: 'mori', label: 'First passes' },
  { id: 'furniture', label: 'Giving direction' },
  { id: 'pillow', label: 'Before & after' },
  { id: 'character', label: 'Modelling limits' },
  { id: 'limits', label: 'Working solo' },
]

const clips = [
  { file: 'highlights', poster: 'blanket', title: 'Lina’s living room', time: '0:30',
    description: 'Lina pulls up a blanket, hugs a bear and tends to the plants.' },
  { file: 'mori-clean', poster: 'mori-clean', title: 'MeiMei at home', time: '0:18',
    description: 'MeiMei tries out the sofa and climbs under a duvet in the first apartment.' },
  { file: 'seat', poster: 'seat', title: 'The high stool', time: '0:20',
    description: 'Lina pulls out a dining chair, then hops onto a stool at the counter.' },
]

function Reel() {
  const [active, setActive] = useState(0)
  const players = useRef<(HTMLVideoElement | null)[]>([])
  function choose(index: number) {
    players.current[active]?.pause()
    setActive(index)
    // Play from the click so mobile browsers keep the user gesture.
    const next = players.current[index]
    if (next) {
      next.currentTime = 0
      void next.play().catch(() => { /* Native controls remain available. */ })
    }
  }
  return <div className="lina-reel">
    <div className="lina-screen">
      {clips.map(({ file, poster, description }, i) =>
        <video key={file} hidden={active !== i} ref={node => { players.current[i] = node }}
          controls playsInline muted preload="none" src={base + file + '.mp4'}
          poster={base + poster + '.webp'} aria-label={description} />)}
    </div>
    <div className="lina-playlist" role="group" aria-label="Prototype clips">
      <p className="eyebrow">GAMEPLAY CLIPS / SILENT</p>
      {clips.map(({ file, poster, title, time }, i) =>
        <button type="button" key={file} aria-pressed={active === i} onClick={() => choose(i)}>
          <img src={base + poster + '.webp'} alt="" width="144" height="90" />
          <span>{title}<small><Play size={11} fill="currentColor" aria-hidden="true" />{time}</small></span>
        </button>)}
      <p className="lina-note" aria-live="polite">{clips[active].description}</p>
    </div>
  </div>
}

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
  ['Armchair', 'support-chair', 'Each hand finds its own armrest before Lina finishes sitting down.'],
  ['At the table', 'support-table', 'The tabletop is within reach. Lina rests her hands on its edge.'],
  ['Table moved', 'support-away', 'Same chair, different reach. Her hands settle near her knees when the table moves away.'],
  ['Footstool', 'support-stool', 'There’s no surface beside her, so her hands follow her legs.'],
]

function Views({ label, shots }: { label: string; shots: string[][] }) {
  const [index, setIndex] = useState(0)
  const [, file, caption] = shots[index]
  return <figure className="lina-views">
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
    <figcaption>Drag the divider to compare the same frame. {angle ? 'Watch the fingers hook over the seam.' : 'Follow the left elbow back towards the sofa.'}</figcaption>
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

function pauseCollapsedVideos(event: SyntheticEvent<HTMLDetailsElement>) {
  const section = event.currentTarget
  if (!section.open) section.querySelectorAll('video').forEach(video => video.pause())
}

export default function LinaAtHome() {
  useDocumentTitle('Lina at Home')
  return <div className="project-page lina-page">
    <header className="lina-intro shell">
      <div className="lina-heading">
        <div>
          <p className="eyebrow">AI & EXPERIMENTS / SOLO PROTOTYPE</p>
          <h1>Lina at Home</h1>
        </div>
        <div>
          <p className="lina-lead">How much of a 3D game could I build with AI in a few days?</p>
          <p className="lina-copy">I kept most of Codex’s first attempts, bugs and all. Then I picked a few awkward moments to see how much better they could get with detailed direction. One of them was as simple as picking up a pillow.</p>
        </div>
      </div>
      <Reel />
      <dl className="lina-facts">
        <div><dt>MY PART</dt><dd>Design, direction & playtesting</dd></div>
        <div><dt>CODEX</dt><dd>Code, scripted assets & animation</dd></div>
        <div><dt>TOOLS</dt><dd>Blender · Three.js · Unreal Engine 5.9</dd></div>
      </dl>
    </header>
    <Sidenav tabs={tabs} />
    <ProjectContent>
      <ProjectSection id="mori" title="A room full of first attempts">
        <P>My first request was for a tiny cartoon character. Once I had MeiMei walking around, I wanted to give her a place to live. Then I wanted to see if she could pull out a chair, have breakfast and go back to bed.</P>
        <figure className="lina-start">
          <img src={base + 'meimei.webp'} loading="lazy" alt="MeiMei wearing a green beret with rabbit ears" />
          <img src={base + 'mori-wide.webp'} loading="lazy" alt="MeiMei in the living room of the first apartment, Mori" />
          <figcaption>MeiMei and the first apartment, Mori. I took the same idea further with Lina.</figcaption>
        </figure>
        <P>I treated most individual tasks as <strong>one-shot experiments</strong>. I gave Codex a prompt, tried the result and moved on without polishing it. The two apartments grew out of many of those small requests.</P>
        <P>From across the room, it felt like a little life sim. Up close, MeiMei’s arm stretched while she ate. Lina’s feet slid over the floor. A dining chair pulled itself out before she touched it. I fixed a few of those problems. You’ll still see clipping, sliding and some odd movements in the footage.</P>
        <details id="apartment" className="lina-extra">
          <summary>See how the camera changes what you notice</summary>
          <P>I tried three views of the same route. I kept the overhead view for moving around and a closer camera for watching Lina interact with things.</P>
          <Views label="Camera test" shots={cameras} />
        </details>
      </ProjectSection>

      <ProjectSection id="furniture" title="When I got specific">
        <P>Lina sat the same way everywhere. I wanted her to respond to the furniture around her, so I described where I’d put my hands in each seat.</P>
        <blockquote className="lina-request">
          <p>“On the armchair, her hands should rest on the armrests. On the flower stool, they should fall naturally onto her knees. If she’s close to a table, they should rest on the table. Can she work that out without hard-coding each pose?”</p>
          <footer>My direction to Codex · Translated and condensed</footer>
        </blockquote>
        <P>The next version got the pose right, but Lina’s hands went to her knees first and then snapped onto the armrests. I asked Codex to cut out that extra movement. Now the game picks a resting place for each hand <strong>before Lina bends her knees</strong>.</P>
        <div className="lina-support-demo">
          <Views label="Choose a hand support" shots={supports} />
          <Film name="move" caption="Watch her hands as the table moves out of reach and comes back." />
        </div>
        <P>When I moved the table out of reach, Lina brought her hands back to her lap. One request about an awkward pose had turned into a rule I could reuse. I still had to specify the height and grip points for each new chair.</P>
        <details id="movement" className="lina-extra" onToggle={pauseCollapsedVideos}>
          <summary>Another revision · Getting her feet to stay put</summary>
          <P>I asked Codex to reduce the sliding. The revised walk holds a planted foot in place while the hips pass over it. Watch the floorboards under her shoes as she turns.</P>
          <Film name="feet" ratio="32 / 15" caption="Earlier walk on the left, revised walk on the right." />
          <P>Average ankle drift fell from <strong>2.90 to 1.23 mm per frame</strong> on a walk and <strong>7.32 to 4.16 mm</strong> while carrying a cup. The test compared 221 and 43 pairs of frames respectively at 30 Hz, counting only steps where both versions had the same foot planted. I was happy to live with the remaining slide.</P>
        </details>
      </ProjectSection>

      <ProjectSection id="pillow" title="A closer look at one reach">
        <P>I spent a surprising amount of time getting Lina to take a nap. At first the pillow floated above the sofa. Then her head sank through it. By the time she could lie down, I was still bothered by the way she picked it up.</P>
        <div className="lina-comparison">
          <ArmComparison />
          <div className="lina-direction">
            <h3>The earlier take</h3>
            <p>Her hand reached the right spot. From above, I could see her left elbow bending the wrong way.</p>
            <h3>What I asked for</h3>
            <p>Bring the elbow back towards the sofa. Let the forearm reach over the top of the pillow and curl the fingers around the seam.</p>
            <h3>What changed</h3>
            <p>Her shoulder turns into the reach. The elbow stays behind her wrist, and the pillow finally looks like something she can pick up.</p>
          </div>
        </div>
        <Film name="elbow" ratio="1736 / 704" caption="Earlier and revised motion, first from above and then from the side." />
        <P>That small correction made the whole movement feel more convincing. A few specific notes could take an AI result much further than the first version. Most of this prototype never got that attention.</P>
        <details className="lina-extra" onToggle={pauseCollapsedVideos}>
          <summary>Play the nap and explore the pillow’s compression</summary>
          <P>The animation turns the pillow. Once it lands, the simulation lets Lina’s head and arm press into it. The graph follows the actual deformation recorded during this take.</P>
          <PillowReplay />
        </details>
      </ProjectSection>

      <ProjectSection id="character" title="Where the modelling fell short">
        <P><strong>Simple cartoon characters were about as far as I could reliably get with this workflow.</strong> I tried giving MeiMei more human proportions and a more detailed face. Codex could add embroidery, ribbons and layers of hair. The shape of her face in profile was much harder to get right.</P>
        <figure className="lina-model">
          <img loading="lazy" src={base + 'atelier-MeiMei.webp'} alt="A more detailed version of MeiMei with longer limbs and an embroidered skirt" />
          <img loading="lazy" src={base + 'atelier-Face.webp'} alt="MeiMei’s face from the front" />
          <img loading="lazy" src={base + 'atelier-Profile.webp'} alt="The same face in profile, showing the nose, mouth and jaw" />
          <figcaption>My attempt at a more detailed MeiMei. The silhouette was hardest to get right from the side.</figcaption>
        </figure>
        <div className="lina-hand">
          <img loading="lazy" src={base + 'early-hand.webp'} alt="An early model of Lina’s hand with short, rounded fingers" />
          <div>
            <H3>Bending a joint</H3>
            <P>Organic shapes gave me the most trouble. A hand that looked fine hanging at Lina’s side had to close around a mug handle. A shoulder had to keep its shape as she raised her arm, with a loose sweater moving over it.</P>
            <P>One fix for the sleeve clipping into her torso took away the loose fit I liked. I rolled it back. More detailed instructions helped with individual poses, but I still couldn’t get a complex character to deform naturally across all those movements.</P>
          </div>
        </div>
        <details className="lina-extra" onToggle={pauseCollapsedVideos}>
          <summary>Inspect the hair and cloth experiments</summary>
          <P>I asked for the same run in three versions to see how the sweater moved when I switched from the browser to Unreal and then changed the cloth simulation.</P>
          <Film name="cloth" ratio="9 / 4" caption="From left to right · Three.js, Unreal with the original solver, Unreal with Chaos Cloth. Close-ups play at half speed." />
          <P>The first hair moved in solid chunks. Switching to individual strands softened it. When I noticed some strands seemed to start in midair, I asked to see the hair down from every angle.</P>
          <figure>
            <img className="lina-study" src={base + 'hair-study.webp'} width="1200" height="800" loading="lazy" alt="Wide locks of hair beside finer strands in an Unreal portrait" />
            <figcaption>Mesh hair on the left, Unreal Groom on the right.</figcaption>
          </figure>
          <Turntable />
          <P>To keep the strands and aim for 60 fps, Codex skipped hidden hair simulations, reduced shadow sampling and adjusted internal resolution with camera distance. Close-ups lost a little detail.</P>
          <figure className="lina-bench">
            <table><caption>Earlier hair prototype · Average frames per second</caption>
              <thead><tr><th scope="col">Camera</th><th scope="col">Original</th><th scope="col">Optimised</th></tr></thead>
              <tbody>{[['Full-body run', '42.0', '73.7'], ['Face in wind', '35.4', '63.5'], ['Bun in wind', '31.0', '61.1']].map(([shot, before, after]) =>
                <tr key={shot}><th scope="row">{shot}</th><td>{before}</td><td>{after}</td></tr>)}</tbody>
            </table>
            <figcaption>Single character on my M3 Max · 1440 × 900 offscreen · 300 frames per shot after warm-up. The bun close-up met the 16.67 ms budget on 75.7% of frames.</figcaption>
          </figure>
        </details>
      </ProjectSection>

      <ProjectSection id="limits" title="Why I’d use AI again">
        <div className="lina-end">
          <img src={base + 'room.webp'} width="1280" height="800" loading="lazy" alt="Lina in the sunlit living room of the second apartment" />
          <div>
            <P>The best part was how soon I could play. In a few days, I had a character, a room and enough animation to try something as specific as moving a table while someone was sitting at it.</P>
            <P>That’s a huge help for a solo developer. I can leave most of a prototype rough and spend my time on the few moments I care about, even if one of them is just a girl picking up a pillow.</P>
          </div>
        </div>
        <div className="lina-next">
          <p className="eyebrow">WHAT’S NEXT</p>
          <p>I’ve already started a more ambitious project. I’m hoping to have some early progress to share soon.</p>
        </div>
      </ProjectSection>
    </ProjectContent>
    <ProjectPager prevHref="/board-game-ai" nextHref="/harvest-onslaught" />
  </div>
}

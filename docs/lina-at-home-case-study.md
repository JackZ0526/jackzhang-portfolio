# Lina at Home

This short solo experiment combines two personal prototypes from 3DPlayground. Most individual tasks kept their first AI-generated result. The chair and pillow examples received several rounds of feedback. The modelling limits describe this particular workflow. Jack directed the look, game interactions and playtests. Codex handled implementation, including scripted modelling, animation and test automation. The seating quote is a condensed English translation of Jack’s direction. The site displays recorded experiments and a Blender turntable, with no live game runtime.

## Media

All assets come from the project. The library cover uses Pillow-Loaded.jpg. The opening reel combines the blanket, bear, plant and curtain sections of Living.mp4. Mori uses the original MeiMei preview, Wide.png and SoftFurniture.mp4. The 1280 × 800 crop starts at (80, 0) on the 1440 × 900 source, keeping the control prompts outside the frame. The other clips come from LinaUE/Preview and Home/Life. All MP4s are silent H.264 exports for the web.

- The detailed MeiMei study uses Atelier/MeiMei.png, Face.png and Profile.png. The early hand comes from Lina/renders/Hands.png. These are project renders.
- Cloth uses Lina-Three-Ways with the labels cropped. Groom-Face compares the earlier mesh and strand versions. Hair and Down views come from Life/Views.
- The three camera stills use 7.5 seconds from Home/Lenses A, B and D. Footwork compares earlier and revised passes.
- The seat video uses frames 0–323 and 736–1008 of ChairActions. Hand support images and MovingTable are from the earlier support test.
- The elbow slider separates the two halves of Elbow-Top-120 and Rest-120. Elbow-Compare shows the complete comparison in motion.

## Recorded data

- The performance table is from Groom60-Perf.json for the earlier 47,886-strand character. The later hair turntable uses 54,056 strands. The timing numbers describe a character-only test on an Apple M3 Max. Fixed-step capture rates cannot measure game performance.
- Footwork.json records world-space horizontal ankle displacement. The article compares frames where the same foot meets the contact criteria in both versions, on the empty-handed route and the cup-carry segment.
- For the chart use Pillow-Contact.json, capture 44, rests[0], column 5 (maximum local indentation in centimetres). Preserve all samples from engine frames 153–495 inclusive. Living-Nap.mp4 starts at frame 31 at 30 Hz. Re-export both the data and the timing if this clip changes. This probe measures the simulated surface, with collision shapes representing the arm and head.

# PROXY 3.0

## Visual direction

The hero returns to the amber desert in the supplied screenshot. The small figure on the ridge gives the floating stone frames a sense of scale. In `src/monuments.ts`, the five frames have individual bevels, interior walls, UV coordinates and rotation axes. A particle shader drops sand from the lower edges. The other two views feature a ribbed figure eight and a sphere made of eleven moving slices. The arrow controls change models. Browsers without WebGL use the three illustrated posters in `public/worlds`.

The local `references/PROXY 3.O.fig` archive contains 23 canvases. The WEBSITE frames, five JPEG references and MOODBOARD informed the orange mark, open lettering, Manrope, Michroma and Space Mono. Deep teal shadows and #48ccbe accents connect the amber desert to the rest of the site. The sky, dunes, valley, and closing landscape crossfade on a shared background, with the foreground controlled separately. The Glimpses photographs form a continuous strip that wraps in either direction.

The three switches in Events follow the hierarchy of Desktop – 28. They pair two lines of teaser copy with a rotating puzzle cube, an articulated walker or a gyroscope. The constellation in Glimpses adapts the star navigation in the prototype. Six hidden touch targets and keyboard codes unlock an original comic. Progress stays in local storage on the current device.

Lenis drives desktop wheel scrolling on the GSAP ticker. Touch devices use native scrolling. The opening animation plays on a fresh load, including links to individual sections. A wheel gesture, touch or key press skips it. Waves, moving gates and layered desert panoramas follow the scroll position. Reduced motion bypasses the loader, and visitors can toggle motion from the hero.

## Research behind the scenes

- The [Dune production design interview](https://www.architecturaldigest.com/story/dune-movie-set-design) and [DNEG’s sand simulation work](https://blogs.nvidia.com/blog/dune-dneg-rtx/) informed the contrast between monumental geometry and fine grain.
- [Union College’s hypercube projections](https://www.math.union.edu/~dpvc/TFB/ICMS-poster/hcube/welcome.html) and [Wolfram’s rotations](https://demonstrations.wolfram.com/ProjectionsOfTheFourCube/) informed the projection in About. Sixteen vertices are connected when their indices differ in a single bit. Two rotations and a perspective divide reveal how the outline changes.
- [MoMath’s guide to Escher](https://momath.org/escher/glossary/) illustrates how scale changes can imply infinity inside a finite frame. The repeated frames between sections use a similar visual cue. [Quantum interference](https://quantum.phys.cmu.edu/CQT/chaps/cqt13.pdf) suggested drawing a coherent surface from individual points. These are artistic interpretations.
- [Shaastra’s virtual campus](https://www.t5eiitm.org/shaastra-2022-code-to-chaos-report%EF%BF%BC/), [Tathva’s exhibition](https://tathva.org/) and [IIT Bombay’s Techfest theme reveal](https://www.youtube.com/watch?v=AEeWWmuPiXo) suggested treating the fest as a place to explore. Visitors can also jump directly to the programme.
- [Drishti’s developer case study](https://ananthu-jayakumar.vercel.app/projects/drishti-techfest) describes parallax and scroll animation. [Bharatham 2023](https://www.pauljoshi.com/projects/bharatham) was the reference used for Rajagiri. [Caltech’s multimedia timeline](https://pastilla.co/insights/digital-storytelling-for-caltechs-e-magazine/) informed the selectable festival dates. Some festival sites exposed only JavaScript shells, so this review includes published accounts and project descriptions.

## Content handoff

- The final brochure cover and four day entries agree with the original site on 21–24 January 2027. One timeline heading says 21–27. Verify the end date before publishing.
- About follows the hero. The main call to action goes straight to Events. The date links to the four-day timeline after Pre-events.
- The public programme contains three teasers in `src/content.ts`. Unreleased programme details, signups and pre-event dates are omitted. Pre-events displays “Coming soon”.
- The current logos are labeled as previous sponsors. Confirm the new roster before changing that label.
- Run `npm run dev` for local development and `npm run build` for the production bundle.

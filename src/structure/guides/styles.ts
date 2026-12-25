import type { StyleGuideDef } from '../types.js';

// Each look says how the style appears: its material, light, type and motion, and several ways to use them. It never says what
// goes where, and it names nothing from the website's example page; validateStyleGuides rejects both.
export const STYLE_GUIDES: readonly StyleGuideDef[] = [
  {
    styleId: 'brutalist-grid',
    example: {
      subject: 'an archive of postwar concrete buildings, standing and demolished',
      parts: ['archive', 'building', 'concrete', 'architect', 'demolished', 'bus station', 'catalogue', 'decade', 'CI-0419', 'postwar', 'year finished', 'plan drawing'],
    },
    look: {
      essence: 'Raw print in one heavy ink: blunt letters the size of a wall, thick rules, nothing softened. Loud, and honest about it.',
      color: 'Raw stock, dense ink and flat shocks of colour laid on like paint: the accent and var(--chosen).',
      type: 'Anton capitals, enormous, at 0.9 line height so that lines nearly touch. Overpass Mono at 16px/1.6 beside them, plain as a typed note.',
      surface: 'Bare stock, flat ink, coarse grain. Dry and matt all over.',
      shape: 'Square and heavy, with rules 3-5px thick that neighbours share.',
      space: 'Packed tight, or one thing blown up until it crowds out the rest.',
      motion: 'Hard switches in one or two steps, like a shutter.',
      imagery: 'Hard, colourless photographs with a lot of contrast, cropped until a part of something becomes a pattern.',
      techniques: [
        'Shared rules: 4px solid in the text colour, with negative margins of the same width so that lines do not double.',
        'Stretched capitals: SVG text with textLength and lengthAdjust="spacingAndGlyphs"; a hollow version has fill none and a 2.4px stroke.',
        'Photographs: grayscale(1) contrast(1.15), with grain left in.',
        'Hard switch: background and text trade places in 120ms with steps(2, end).',
      ],
    },
    moods: [
      {
        id: 'freight-yard', name: 'Freight yard',
        feel: 'Salt wind, diesel and corrugated steel. Pictures of bolts, hooks and gloves, very close. Blunt, heavy, on the clock.',
        scenes: [
          'The side of one steel container, so near that its ribs run off every edge, with name, weight and limits painted across them as tall as a person.',
          'A zinc stencil plate is the whole view. The words are holes in it, and wet ink still bleeds round the ones just used.',
        ],
        colors: { ground: '#cfdade', words: '#11181b', mark: '#a02c0a' },
        vars: { '--chosen': '#ff9f3d' },
      },
      {
        id: 'polling-day', name: 'Polling day',
        feel: 'A school hall, folding tables, a pencil on a string. Pictures of hands, slots and queues. Dutiful, tense, everyone counts once.',
        scenes: [
          'One very long ballot paper: a ruled line, a name and an empty square for every choice, and a pencil cross as thick as a thumb in one of them.',
          'Two enormous figures divide the view in true proportion, and the rule between them jumps with every vote counted.',
        ],
        colors: { ground: '#eff1f4', words: '#13151b', mark: '#1f3fae' },
        vars: { '--chosen': '#b7e3c4' },
      },
      {
        id: 'fight-bill', name: 'Fight bill',
        feel: 'Brown paper, wood type, liniment. Pictures of fists, ropes and broken noses in hard flash. Boastful, cheap, sold out by Friday.',
        scenes: [
          'Names stretched from edge to edge, line under line like a stack of planks, the main one enormous and the last one small.',
          'A scorecard ruled across the whole view: two names, twelve rounds, a heavy figure in every box and the last box still empty.',
        ],
        colors: { ground: '#dcbd8e', words: '#1e1108', mark: '#8c1412' },
        vars: { '--chosen': '#f3ecd9' },
      },
      {
        id: 'strike-week', name: 'Strike week',
        feel: 'Orange paper, house paint and a brazier by the gate. Pictures of boots, banners and breath in cold air. Angry, funny, shoulder to shoulder.',
        scenes: [
          'A crowd seen head-on, hidden behind its placards: square boards touching from edge to edge, one demand, offer or answer on each.',
          'The number of days, painted by hand as tall as the view, with yesterday\'s figure still showing through the wet paint.',
        ],
        colors: { ground: '#ff934a', words: '#180c06', mark: '#6e1020' },
        vars: { '--chosen': '#ffe9c7' },
      },
      {
        id: 'fish-auction', name: 'Fish auction',
        feel: 'Five in the morning, wet slate, chalk and cold tiles. Pictures of scales, hooks and rubber aprons. Cold, quick, nobody explains anything.',
        scenes: [
          'A slate wall ruled in white paint, with the figures in chalk, rubbed out and written again so often that the old ones show as smears.',
          'A tiled wall, hosed down and dripping, runs off every edge. Each tile holds one painted capital, and a bare tile is the space between words.',
        ],
        colors: { ground: '#17211f', words: '#eff3ea', mark: '#ff9a85' },
        vars: { '--chosen': '#1d6b60' },
      },
      {
        id: 'laundrette', name: 'Laundrette on Sunday',
        feel: 'Pink walls, tube light, warm coins and a radio nobody owns. Pictures of drums, buttons and socks, cropped hard. Bored, friendly, oddly beautiful.',
        scenes: [
          'A wall of square machines from edge to edge, each with its number and the minutes left. Those in use are solid, the free ones only outlines.',
          'A thick line painted on the floor turns through the whole view in right angles, and each step of the job is stencilled where you stand to do it.',
        ],
        colors: { ground: '#f7c4d2', words: '#1c1020', mark: '#1f3bb0' },
        vars: { '--chosen': '#c2f0dc' },
      },
    ],
    variables: { '--chosen': '#ffdc36' },
  },
  {
    styleId: 'editorial-silence',
    example: {
      subject: 'a novel sold by its small press, with editions, reviews and shop readings',
      parts: ['novel', 'author', 'publisher', 'ISBN', 'jacket', 'hardback', 'clothbound', 'bookshop', 'biography', 'edition', 'chapter', 'extract', 'review', 'postage', 'basket'],
    },
    look: {
      essence: 'Fine print: one ink on good paper, thin serif letters, and so much margin that each line stands alone.',
      color: 'Paper and a single ink, from full strength down to a whisper. Which ink, and on what paper, comes with the mood.',
      type: 'Instrument Serif (load it as well) at regular weight, very large and close-set. Spectral for slow reading, 200 when large and 300 with old-style figures for text. Instrument Sans for small practical words.',
      surface: 'Uncoated paper with the ink sunk into it, and light so even that the fibres just show.',
      shape: 'Trimmed edges and single 1px rules.',
      space: 'Very generous: one idea at a time, short lines, more paper than ink.',
      motion: 'Barely there: a tint or an underline changes in 160ms.',
      imagery: 'Scenes, portraits and details printed in the ink alone, with fine engraved lines for tone, or a photograph in soft daylight.',
      techniques: [
        'One-ink print: greyscale the picture, raise contrast about 20%, then map its dark end to the darker of the ground and the text colour and its light end to the other with feComponentTransfer.',
        'Rules: 1px of the text colour, or the same at 30% where it should only be felt.',
        'Setting: large names at 0.88 line height and -0.042em; Spectral text at 19px/1.72 with 1.4em indents.',
      ],
    },
    moods: [
      {
        id: 'airmail', name: 'Airmail letter',
        feel: 'Violet ink on thin blue paper that crackles, written small to save weight. Pictures of handwriting, stamps and a far-off porch. Tender, careful, weeks on the way.',
        scenes: [
          'A letter opens fold by fold until one thin sheet covers the view, with one matter between each pair of creases.',
          'The front of an envelope as large as a table: the name stands where the address goes, the date is the postmark, and what a visitor came for is the stamp.',
        ],
        colors: { ground: '#dde8f1', words: '#2e1f52', mark: '#5b3a9e' },
      },
      {
        id: 'linen-cupboard', name: 'Linen cupboard',
        feel: 'Red thread on white cloth, lavender and a key that sticks. Pictures of hems, folds and darned corners. Clean, orderly, handed down.',
        scenes: [
          'Folded sheets stacked from bottom to top of the view, and on the edge of every fold one name sewn small in red.',
          'One white cloth from edge to edge and a single sentence being sewn across it, the needle still in its last letter.',
        ],
        colors: { ground: '#f8f3f2', words: '#5c1424', mark: '#9c1c3a' },
      },
      {
        id: 'first-note', name: 'Before the first note',
        feel: 'A dark piano, a raised hand, two hundred people not coughing. Pictures of strings, cuffs and empty music stands. Poised, formal, holding its breath.',
        scenes: [
          'Five fine lines run from edge to edge. Words sit on them high and low like notes, and a wide gap is a rest.',
          'A breath mark, the comma singers watch for, stands as tall as the view, and the only sentence begins where its tail ends.',
        ],
        colors: { ground: '#e8e8e5', words: '#1d1f21', mark: '#4a4f55' },
      },
      {
        id: 'cloister-noon', name: 'Cloister at noon',
        feel: 'Limewashed walls, box hedges and a bell that has just stopped. Pictures of arches, herbs and worn steps. Cool, regular, nobody hurries.',
        scenes: [
          'A long white passage of identical doors, each with a name in small letters, and one of them ajar with sun falling out of it.',
          'A sundial scratched into plaster, its lines fanning out to the edges. Every hour has its entry, and the thin shadow lies across the one for now.',
        ],
        colors: { ground: '#f2f5eb', words: '#213a22', mark: '#3c6b34' },
      },
      {
        id: 'siesta', name: 'Siesta',
        feel: 'Two in the afternoon, shutters closed, yellow heat outside. Pictures of blinds, tiles and a sleeping dog. Slow, golden, the phone off the hook.',
        scenes: [
          'Closed shutters fill the view, and the light comes only through the slats. Each bright slat carries one line to read.',
          'An empty square seen from high above in full sun. One small figure crosses it, and its long shadow is the sentence.',
        ],
        colors: { ground: '#f5cf57', words: '#3f2308', mark: '#7a3b08' },
      },
      {
        id: 'polar-night', name: 'Polar night',
        feel: 'A hut, a stove and weeks without sun. Pictures of frost, rope and a lamp in a window. Steady, sparse, glad of small things.',
        scenes: [
          'A log kept through the dark, ruled from edge to edge: one short line for each day, and an empty line where nothing happened.',
          'One word says everything, its letters set so far apart that the first touches one edge and the last the other.',
        ],
        colors: { ground: '#0f2b2d', words: '#e3efe9', mark: '#a5d6c7' },
      },
    ],
  },
  {
    styleId: 'kinetic-pop',
    example: {
      subject: 'a two-week pop-up shop where visitors taste six sodas and reserve a crate of twelve cans',
      parts: ['soda', 'soda can', 'fizz', 'flavour', 'tasting', 'pour order', 'crate', 'pop-up', 'package label', 'yuzu', 'six for free'],
    },
    look: {
      essence: 'Pop art with a spring in it: fat curved lettering, bright cut-outs and hard-edged shapes that lean, overlap and jump.',
      color: 'Bright flat colours that clash on purpose, with one dark ink to hold them: the ground, var(--second), var(--sticker) and the accent.',
      type: 'Shrikhand (load it as well), huge and tilted, for a shout of one or two words. Bowlby One, level and heavy. Work Sans for what must be read.',
      surface: 'Flat ink, as if screen-printed: solid fills, thick outlines, hard offsets, now and then dots or stripes.',
      shape: 'Cut shapes with character, stars, arches, ovals, zigzags, beside soft corners up to 36px. Outlines are 3-5px.',
      space: 'Bouncy and full, things in front of other things, with calm level spots for reading.',
      motion: 'Springy and physical: a thing hops, overshoots once and rests.',
      imagery: 'Saturated photographs or bold cartoons with the background cut away, big enough to get in the way of the lettering.',
      techniques: [
        'Curved lettering: the accent, rotated -8 to -11deg, with a text-shadow of .06em .06em 0 var(--second) and no blur.',
        'Raised parts: a 3-4px solid outline in the text colour over a hard offset in var(--drop), 4px 4px 0 to 6px 6px 0; a press closes the gap.',
        'Cut shapes: SVG or clip-path with a 2px stroke. clip-path removes box-shadow, so draw the offset as a second copy moved 4px 5px.',
        'Landing: 340ms with cubic-bezier(.3, 1.5, .6, 1), written inside prefers-reduced-motion: no-preference.',
      ],
    },
    moods: [
      {
        id: 'boardwalk', name: 'Boardwalk',
        feel: 'Aqua and raspberry, hot planks and sun cream. Pictures of ice lollies, sunglasses and gulls with bad manners. Salty, silly, school is out.',
        scenes: [
          'Beach towels from straight above, laid edge to edge, each with its own stripe and name, and wet footprints on the one just picked.',
          'The name as fat inflatable letters on open water. They bob, bump into one another and squeak when pushed.',
        ],
        colors: { ground: '#c3f2ea', words: '#0a3a45', mark: '#b01a4a' },
        vars: { '--drop': '#0a3a45', '--sticker': '#ffdd55', '--second': '#ffd0b0' },
      },
      {
        id: 'comic-page', name: 'Comic page',
        feel: 'Canary yellow and deep blue, dots as big as peas. Pictures of fists, tears and speeding dogs in heavy outline. Breathless, corny, to be continued.',
        scenes: [
          'One comic page fills the view. Every panel is a step, and the shout in the last one bursts its frame and covers half the panel before.',
          'A speech bubble holds the whole message, so big that only its tail and a bit of chin show whose it is.',
        ],
        colors: { ground: '#ffd93b', words: '#17196b', mark: '#a50f4c' },
        vars: { '--drop': '#17196b', '--sticker': '#fffdf2', '--second': '#ffb3a7' },
      },
      {
        id: 'pinball', name: 'Pinball',
        feel: 'Plum dark, chrome and coloured bulbs, a machine that sulks when shoved. Pictures of flippers, flames and winking faces. Jumpy, lucky, one ball left.',
        scenes: [
          'A pinball table tipped up to fill the view: each round bumper is a thing on offer, and the ball\'s track leads from one to the next.',
          'Fat number wheels roll over like a score, each at its own speed, and land one after another on the figure that matters.',
        ],
        colors: { ground: '#2c0e45', words: '#fff0fa', mark: '#ff9ccb' },
        vars: { '--drop': '#12041f', '--sticker': '#a81468', '--second': '#4a1a6b' },
      },
      {
        id: 'party-table', name: 'Party table',
        feel: 'Pistachio and plum, paper hats and a cloth with a stain already. Pictures of jelly, sparklers and jammy fingers. Generous, noisy, too much sugar.',
        scenes: [
          'A round cake as wide as the view, seen from above and cut into slices the size of each share, a name in icing on every one.',
          'Balloons jostle against the top edge, each tugging a string, and one thing a visitor came for dangles from every string.',
        ],
        colors: { ground: '#dff1b5', words: '#3e1140', mark: '#9c1768' },
        vars: { '--drop': '#3e1140', '--sticker': '#ffb7d8', '--second': '#ffd98f' },
      },
      {
        id: 'open-fridge', name: 'Open fridge',
        feel: 'White enamel, primary colours and somebody\'s drawing. Pictures of lemons, eggs and a hungry cat. Homely, bright, everyone adds a bit.',
        scenes: [
          'A fried egg as large as the view. The yolk is the one thing to press, and it wobbles before it does anything.',
          'The door swings open and the light comes on: shelves packed with bright cut-outs from edge to edge, each with its name on a sticker.',
        ],
        colors: { ground: '#f1f5f8', words: '#1d2340', mark: '#1c55c4' },
        vars: { '--drop': '#1d2340', '--sticker': '#ffd257', '--second': '#ffc9c2' },
      },
      {
        id: 'big-dipper', name: 'Big dipper',
        feel: 'Sky blue and wine red, rattling chains and a stomach left behind. Pictures of open mouths, flying hats and lamps on poles. Dizzy, bold, again, again.',
        scenes: [
          'One fat ribbon of track loops across the whole view with a word of the headline in every car, and the last car is just tipping over the top.',
          'Rows of tin ducks glide past in opposite directions, a name on each. The one that is hit flips over and shows its back.',
        ],
        colors: { ground: '#95d6ff', words: '#1b1450', mark: '#98103f' },
        vars: { '--drop': '#1b1450', '--sticker': '#fff08a', '--second': '#ffc7dd' },
      },
    ],
    variables: { '--drop': '#141313', '--sticker': '#fff167', '--second': '#ffbfd5' },
  },
  {
    styleId: 'cyberpunk-glitch',
    example: {
      subject: 'a phone repair stall in a night market with its prices and queue',
      parts: ['repair', 'stall', 'queue', 'now-serving', 'ticket', 'bench', 'battery', 'spare part', 'market', 'Kowloon', 'LED price', 'walking steps'],
    },
    look: {
      essence: 'After hours in a part of town that never shuts: worn signs, buzzing tubes, and print that has slipped out of register.',
      color: 'Hard artificial light against grime: var(--sign), the accent and var(--slip), each as loud as a lit sign.',
      type: 'Tektur, squared and heavy, in capitals or condensed to 75%. The body mono for the rest.',
      surface: 'Painted metal and lit plastic, scratched and stained at the rim, with faint scanlines.',
      shape: 'Square and cut: notched corners, hazard stripes, edges that look sawn.',
      space: 'Crowded, like signs fighting for a wall, with one of them far too big.',
      motion: 'One jolt: slices of a word slide, snap together in 0.6s and hold still.',
      imagery: 'Photographs lit by a tube and a sign: hands, cables, rain, faces, clutter.',
      techniques: [
        'Lit sign: var(--sign) under a radial-gradient, paler in the middle and darker at the rim, a 6px dark edge, and scratches from an feTurbulence mask at about 15%.',
        'Slipped print: text-shadow 5px 0 var(--slip), -5px 0 the accent, no blur, on big words; 2px on smaller ones.',
        'Stripes: repeating-linear-gradient(125deg, var(--sign) 0 12px, black 12px 24px).',
        'Notch: a clip-path that takes 14px off a corner.',
      ],
    },
    moods: [
      {
        id: 'behind-the-letters', name: 'Behind the letters',
        feel: 'A flat roof behind the giant sign, wind in the scaffolding. Pictures of cables, pigeons and rust. High up, illegal, wide awake.',
        scenes: [
          'The back of a rooftop sign. Its huge word reads in reverse, and every cable leads down to a tagged switch.',
          'One letter so near that it is a wall of flaking paint, with notices, prices and dates bolted to it.',
        ],
        colors: { ground: '#11131c', words: '#eef0f5', mark: '#7fd0ff' },
        vars: { '--sign': '#ff6a3d', '--slip': '#ff4fa3' },
      },
      {
        id: 'desert-truck-stop', name: 'Desert truck stop',
        feel: 'Noon, bleached paint, a fridge rattling under a tin roof. Pictures of dust and signs full of holes. Hot, broke, friendly enough.',
        scenes: [
          'A price board on tall poles fills the view, dark figures on flip panels. One has just been turned and hangs crooked.',
          'A tin wall where three old names show through in faded paint, today\'s name sprayed across them all.',
        ],
        colors: { ground: '#efe0c4', words: '#2a1a12', mark: '#0a5f68' },
        vars: { '--sign': '#f0a028', '--slip': '#c2331f' },
      },
      {
        id: 'tiled-underpass', name: 'Tiled underpass',
        feel: 'White tiles, strip lights and a drip under a ring road. Pictures of scuffed arrows and echoing stairs. Bare, public, a little off.',
        scenes: [
          'A wall of white tiles. The word is made of coloured ones, and a few have been put back in the wrong place.',
          'Arrows painted over older arrows fill the passage, each leading to its own exit in its own colour, the distance in figures.',
        ],
        colors: { ground: '#e9efec', words: '#13211e', mark: '#0a5c8f' },
        vars: { '--sign': '#ff8a1f', '--slip': '#b0206a' },
      },
      {
        id: 'borrowed-channel', name: 'Borrowed channel',
        feel: 'Static, solder and a stolen aerial on a van roof, 1994. Pictures of knobs, tape and bad screens. Urgent, home-made, soon off the air.',
        scenes: [
          'The picture tears. Each band slips sideways by a different amount, and the message stands sharp in the widest gap.',
          'Old television sets stacked from edge to edge, one word spread over them, two tuned to something else: the date and the price.',
        ],
        colors: { ground: '#0d1512', words: '#e9f3ec', mark: '#8fe6a2' },
        vars: { '--sign': '#ff4b3e', '--slip': '#5b8cff' },
      },
      {
        id: 'machines-in-snow', name: 'Machines in the snow',
        feel: 'Vending machines humming in deep snow, no one for miles. Pictures of warm cans and light on drifts. Kind, lonely, always open.',
        scenes: [
          'Lit machines in a line across a dark snowfield. Each is a way in, with its things in the window and a path trodden up to it.',
          'The front of one machine, larger than the view: rows of buttons, each with a name and a price, a red lamp on what has run out.',
        ],
        colors: { ground: '#0f1a26', words: '#f0f6fa', mark: '#86d6f2' },
        vars: { '--sign': '#dff1ff', '--slip': '#ff5d5d' },
      },
      {
        id: 'street-dug-open', name: 'Street dug open',
        feel: 'Floodlights, wet clay and striped barriers at 4 a.m. Pictures of pipes, boots and sprayed arrows. Loud, muddy, gone by six.',
        scenes: [
          'The road has been lifted off. Pipes and cables run bare from edge to edge, each sprayed with what it carries and where it goes.',
          'One steel plate covers the hole and the whole view, written over by three crews: arrows, depths, dates, a name.',
        ],
        colors: { ground: '#1a1712', words: '#f7f1e4', mark: '#f7c548' },
        vars: { '--sign': '#ff7b1c', '--slip': '#35c2e0' },
      },
    ],
    variables: { '--sign': '#fde047', '--slip': '#d946ef' },
  },
  {
    styleId: 'swiss-poster',
    example: {
      subject: 'a museum show of one designer\'s printed posters, with a souvenir ticket',
      parts: ['museum', 'exhibition', 'gallery', 'ticket', 'admission', 'souvenir', 'perforated', 'designer', 'Basel', 'room number', 'thumbnail print', 'opening hours'],
    },
    look: {
      essence: 'A screen-printed poster on thick paper: huge tight letters, pure geometry and one strong colour.',
      color: 'Paper, a dense ink and one colour that can be a dot or flood everything.',
      type: 'Inter alone. Large at 680 with -0.077em tracking and 0.96 line height, so letters almost touch; text at 460. Rank comes from size.',
      surface: 'Opaque ink on fibrous paper, with overprinting where two inks cross.',
      shape: 'Pure geometry with exact edges: circles, bars, rays, wedges, steps.',
      space: 'Lopsided on purpose: weight gathers on one side, and a wide field of bare paper balances it.',
      motion: 'A shape turns, grows or travels as one piece, in about 180ms or exactly with the hand.',
      imagery: 'Abstract figures, or a photograph turned into coarse one-ink halftone.',
      techniques: [
        'Fibre: feTurbulence at a baseFrequency near 0.8, multiplied over the ground at 6-10%, kept away from small text.',
        'Figures: one SVG path repeated with rotate() at even steps, or strokes that thin from 6px to 1px.',
        'Overprint: mix-blend-mode multiply, or screen on a dark ground, where ink covers the accent by 1/3 or more.',
        'Coarse halftone: a greyscale picture under a 5-8px dot screen with the contrast turned up.',
      ],
    },
    moods: [
      {
        id: 'departures', name: 'Departures',
        feel: 'Yellow sheets on the station wall, heels on stone, a voice naming platforms. Pictures of clocks, rails and people looking up. Punctual, plain, slightly late.',
        scenes: [
          'One timetable from edge to edge: the hours in heavy figures, every entry on its own minute, and the circle on the next one.',
          'Two black bars cross the whole view at the exact time something starts, like clock hands without a clock, and the words lie along them.',
        ],
        colors: { ground: '#f6c915', words: '#15130c', mark: '#8f1a12' },
      },
      {
        id: 'mountain-survey', name: 'Mountain survey',
        feel: 'Thin air, boots, an instrument on three legs. Pictures of ridges, snowfields and cable cars as plain shapes. Cold, exact, far-sighted.',
        scenes: [
          'Contour lines from edge to edge, crowded where it is steep and wide apart where it is easy, with a name inside every closed ring.',
          'One mountain as wide as the view, built from stacked black bars, each as long as the amount it stands for and with its name inside.',
        ],
        colors: { ground: '#e4ebee', words: '#13212a', mark: '#0b5cab' },
      },
      {
        id: 'dispensary', name: 'White dispensary',
        feel: 'Enamel, glass stoppers and a brass bell, 1962. Pictures of pills, droppers and folded leaflets. Clean, kind, to the milligram.',
        scenes: [
          'A plus sign as large as the view: one fact in each arm, and the answer in the middle where they meet.',
          'Shelves of identical white packets from wall to wall, told apart only by one black shape and one name on each.',
        ],
        colors: { ground: '#eaf4ee', words: '#10261d', mark: '#0a6b47' },
      },
      {
        id: 'long-wave', name: 'Long wave',
        feel: 'A radio left on in a dark kitchen, voices from cities far away. Pictures of masts, dials and valves. Calm, awake, reaching a long way.',
        scenes: [
          'Rings spread from one small bright circle until they leave the view, thinner as they go, and each carries the name of whatever it reaches.',
          'Sound drawn as hundreds of upright bars from edge to edge, close as railings, with a name or a date on each that rises above the rest.',
        ],
        colors: { ground: '#211a2b', words: '#f1ecdf', mark: '#f4b740' },
      },
      {
        id: 'swimming-hall', name: 'Swimming hall',
        feel: 'Chlorine, echo and turquoise tiles at seven in the morning. Pictures of caps, ropes and splashes as flat shapes. Brisk, wet, wide awake.',
        scenes: [
          'A lifebelt as large as the view, in quarters of black and white. One sentence runs round it, and the water in its middle is empty.',
          'One heavy word sticks out over empty water as a diving board, and a single circle drops from its last letter.',
        ],
        colors: { ground: '#7ad3d3', words: '#06242e', mark: '#8c1230' },
      },
      {
        id: 'cellar-jazz', name: 'Cellar jazz',
        feel: 'Low ceiling, upright bass, a room that claps on the wrong beat. Pictures of hands, horns and smoke rings cut down to shapes. Syncopated, warm, up late.',
        scenes: [
          'The letters of one huge word hop off their line in turn, high, low, high, and the small facts sit in the gaps they leave.',
          'Black strokes, thin to thick, burst from one corner like a blast on a horn, and each ends at the far edge in a time or a name.',
        ],
        colors: { ground: '#f6b7a2', words: '#25121b', mark: '#8a1541' },
      },
    ],
  },
  {
    styleId: 'quiet-utility',
    example: {
      subject: 'a metro trip planner with a network map and a departure timetable',
      parts: ['metro', 'schematic', 'station', 'trip', 'journey', 'itinerary', 'departure', 'arrival', 'boarding', 'train', 'timetable', 'platform', 'fastest'],
    },
    look: {
      essence: 'A well-made working tool: plain, exact, nothing for show.',
      color: 'Neutral and calm, so that a little solid colour is seen at once.',
      type: 'Inter for everything, with tabular figures. Size changes little; weight and grey do the ranking.',
      surface: 'Flat fills and clear lines.',
      shape: '1px rules and 4-5px corners.',
      space: 'Dense but aligned: 44px rows on a 4px unit, grouped by rules more than by gaps.',
      motion: 'Almost none: short state changes that confirm an action.',
      imagery: 'Plain photographs, diagrams and tables that carry information.',
      techniques: [
        'Rules: 1px of the text colour, at 30% between groups and at 16% inside one.',
        'Selection: the accent at 10% over the ground and a 3px inset edge in the accent.',
        'Figures: font-variant-numeric tabular-nums, aligned right, with units at 70% strength.',
      ],
    },
    moods: [
      {
        id: 'schoolroom-chart', name: 'Schoolroom chart',
        feel: 'Varnished wall charts, chalk dust and afternoon sun, around 1955. Pictures are flat drawings a child could copy. Patient, clear, a little stern.',
        scenes: [
          'The whole view is a times table: one choice runs along the top, another down the side, and the answer is coloured in where the two lines cross.',
          'The alphabet on the wall, every letter on its own card. Those with something filed under them are coloured in, and the others are left pale.',
        ],
        colors: { ground: '#edf0dc', words: '#1f2c20', mark: '#a12a1e' },
      },
      {
        id: 'greenhouse-march', name: 'Greenhouse in March',
        feel: 'Damp glass, compost and a radio turned low. Pictures of trays, pencilled labels and first green. Hopeful, methodical, soil under the nails.',
        scenes: [
          'A sowing chart for the year: twelve narrow months, one solid bar for each thing from its start to the day it is ready, and a line down through today.',
          'Seedlings in rows, seen from straight above, with a label stuck in at the end of each row. The gaps show at once what did not come up.',
        ],
        colors: { ground: '#e0eed6', words: '#1c2c1a', mark: '#1f6b3a' },
      },
      {
        id: 'swimming-gala', name: 'Swimming gala',
        feel: 'Chlorine, whistles and wet footprints in a loud tiled hall. Pictures of lane ropes, caps and splashes stopped dead. Quick, bright, fair to a hundredth.',
        scenes: [
          'Eight pool lanes from edge to edge, seen from above. Each lane is one job or one person, as far along as it has come, with its figure at the wall.',
          'One stopped time as wide as the view, down to the hundredth. All the others are listed under it by how far behind they came.',
        ],
        colors: { ground: '#064f7d', words: '#f4fbff', mark: '#ffdf4f' },
      },
      {
        id: 'weather-bureau', name: 'Weather bureau',
        feel: 'Pen ink, cold windows and a wind gauge ticking on the roof. Pictures of the sky at the same hour each day. Sober, watchful, careful with promises.',
        scenes: [
          'A weather map from edge to edge. Thin lines join places with the same figure and crowd where change is sharp, and one thick toothed line is on its way.',
          'A strip from a pen recorder runs right through the view: days of level line, one sudden jump, and a plain note at the jump saying what happened.',
        ],
        colors: { ground: '#e7edf2', words: '#1b2939', mark: '#a0195f' },
      },
      {
        id: 'telephone-exchange', name: 'Telephone exchange',
        feel: 'A night room of voices in the 1930s: brown wood, woven cords, headsets and tiny lamps. Pictures of hands that know the way. Warm, brisk, discreet.',
        scenes: [
          'A switchboard fills the view, with a socket and a name for every line. Cords hang between those that are connected, and a small lamp shows who is waiting.',
          'A directory so near that only eight lines fit: a name, a row of dots, a number. The one asked for is lit, and the rest have gone dim.',
        ],
        colors: { ground: '#241a15', words: '#f6ebdd', mark: '#ff9c8a' },
      },
      {
        id: 'sorting-office', name: 'Sorting office',
        feel: 'Five in the morning: string, brown paper and sacks on a stone floor. Pictures of hands, stamps and stacked parcels. Plain-spoken, strong-armed.',
        scenes: [
          'A wall of pigeonholes from floor to ceiling, with a name under each. How full a hole is shows how much is waiting there.',
          'A parcel label as large as the view: from, to, weight and day, each in its own ruled box, and the box still to be filled has the one coloured edge.',
        ],
        colors: { ground: '#dcc7a1', words: '#2a1e12', mark: '#174488' },
      },
    ],
  },
  {
    styleId: 'platform-core',
    example: {
      subject: 'a ticketing API whose sandbox prints a paper ticket and shows the request behind it',
      parts: ['ticket', 'printer', 'planetarium', 'barcode', 'spool', 'admit one', 'venue', 'pass type', 'serial', 'orbit', 'summit', 'tide', 'sandbox'],
    },
    look: {
      essence: 'Calm engineering with a warm side: plain, well-made surfaces, exact small type, and something in it that looks printed and real.',
      color: 'One dull base in several shades, and one clear colour set against it like paper or paint.',
      type: 'Figtree for reading; large at weight 570 and so tight (-0.083em) that letters nearly touch. DM Mono, small, for labels, counts and code.',
      surface: 'Softly lit enamel or plastic beside grained paper with dense ink.',
      shape: '8px corners, straight cuts, thin rules that cross openly.',
      space: 'Orderly and roomy, with air round whatever matters.',
      motion: 'Small and mechanical: a short kick, a drop, and it settles in about half a second.',
      imagery: 'One-ink pictures in halftone dots, engraving or hatching. Photographs are turned into print.',
      techniques: [
        'Paper: the accent with noise at 4-6%, type in the ground colour and one deep shadow, 0 28px 32px of black at 45%.',
        'Halftone: a greyscale picture under a 4px radial-gradient dot screen in hard-light, with contrast(12) on the wrapper and multiply onto the paper.',
        'Enamel: the ground from 16% to 4% lighter, with a 1px white upper edge at 14%.',
        'Ruled ground: a 17px dot grid of the text colour at about 6%, or 1px rules at 18%.',
      ],
    },
    moods: [
      {
        id: 'penny-arcade', name: 'Penny arcade',
        feel: 'A pier out of season: velvet, salt on the glass and a machine humming to itself. Pictures of painted hands, lucky numbers and coins. Cheeky, shabby, on your side.',
        scenes: [
          'A gloved mechanical hand, larger than life, slides a card out towards you, and the whole message is on the card.',
          'A glass case heaped with all that is on offer. A steel claw hangs over the heap, and whatever it stops above lights up and gives its name.',
        ],
        colors: { ground: '#0d1f1b', words: '#edf3ec', mark: '#f6dc8c' },
      },
      {
        id: 'wire-room', name: 'Wire room',
        feel: 'A newsroom cellar in 1936: clatter, smoke and paper underfoot. Pictures of wet streets, crowds and running messengers. Urgent, clipped, first to know.',
        scenes: [
          'Paper tape pours in loops over the whole view, all of it one long line of type. The sentence that matters lies flat across the front.',
          'A front page still wet, larger than the view, held up by two inky thumbs: one headline, and a gap where the last figure will go.',
        ],
        colors: { ground: '#14171d', words: '#eaeef3', mark: '#c9dff0' },
      },
      {
        id: 'loom-shed', name: 'Loom shed',
        feel: 'Thudding floors, lint in the light and oil on iron, about 1880. Pictures of warp threads, shuttles and rough hands. Relentless, skilled, close-woven.',
        scenes: [
          'Punched cards laced into a chain climb out of sight. Each card is one setting, its holes are the values, and beneath them comes the cloth they make.',
          'A long shed with a loom for every job, from near to far. The cloth on each is as long as the work that is done.',
        ],
        colors: { ground: '#211723', words: '#f3ebf0', mark: '#f0b9a0' },
      },
      {
        id: 'blueprint-room', name: 'Blueprint room',
        feel: 'Pale enamel, ammonia in the air and sheets pegged up like washing. Pictures in white line on deep blue, still damp. Bright, technical, proud of the plan.',
        scenes: [
          'A deep blue sheet as wide as the view slides out still damp, with the whole plan on it in white lines. What is already built is filled in solid.',
          'Blue paper left in the sun with things lying on it. Each has kept its own white shape, and its name and size are written inside.',
        ],
        colors: { ground: '#dde6e8', words: '#14212c', mark: '#1d4a8c' },
      },
      {
        id: 'border-post', name: 'Border post',
        feel: 'Snow against a hut, a stove, a barrier and one bored officer. Pictures of faces in profile, seals and breath. Cold, official, oddly polite.',
        scenes: [
          'A striped barrier arm crosses the whole view with one question painted along it. It lifts when the answer has been given.',
          'A rubber stamp the size of the view has just lifted. The one word it left is still wet and thick at the edges, with the date set small inside it.',
        ],
        colors: { ground: '#1b2229', words: '#edf1f2', mark: '#bfe3c6' },
      },
      {
        id: 'carbon-copy', name: 'Carbon copy',
        feel: 'A typing pool in 1974: brown carpet, tube light, rubber plants. Pictures of keys, paper clips and wide collars. Efficient, gossipy, in triplicate.',
        scenes: [
          'One form in four thin layers of different colours, peeled back at a corner. Each copy shows only what its own reader needs.',
          'Every line is a strip of plastic label tape with raised letters, pressed on one under another, a little crooked. The strip in use is another colour.',
        ],
        colors: { ground: '#261d11', words: '#f5ecd9', mark: '#f7b3c2' },
      },
    ],
  },
  {
    styleId: 'runtime-signal',
    example: {
      subject: 'an array of ground-motion sensors on a mountain and its last two minutes of readings',
      parts: ['terrain', 'relief', 'contour', 'mountain', 'station', 'sensor', 'seismic', 'compass', 'bearing', 'scale bar', 'elevation'],
    },
    look: {
      essence: 'Measurements with a body: fine lines and small marks, so many and so close that they turn into light and texture.',
      color: 'A deep or pale ground, and var(--signal) in every strength from a trace to a glare, with the accent as a spark in it.',
      type: 'Geist at weight 600, set tight. Geist Mono for codes, times and readings, tiny or very large.',
      surface: 'Flat ground with a faint grid of hairlines; all the richness is in the drawing.',
      shape: 'Hairlines, ticks and dots, with square tags.',
      space: 'Dense where the drawing is, open where it fades out.',
      motion: 'Quick and exact, like a needle: it follows the hand and stays where it is put.',
      imagery: 'Drawings computed from real values, or a photograph toned to the ground and var(--signal).',
      techniques: [
        'Line body: 150-300 strokes of 1px, 3-4px apart, var(--signal) at 45% where weak and mixed with 60% of the text colour where strong.',
        'Ground: a wash of var(--signal) at 10% under 1px grid lines at 5%.',
        'Fading out: a radial mask from solid at 60% to clear at 100%.',
        'Glow on a dark ground: 0 0 12px of var(--signal) at 40%, on a few points.',
      ],
    },
    moods: [
      {
        id: 'wind-tunnel', name: 'Wind tunnel',
        feel: 'Bare concrete, a roar behind thick glass, threads of smoke in one white light. Pictures of models on wires and rolled-up sleeves. Cool, tense, measured twice.',
        scenes: [
          'Hundreds of fine lines stream from edge to edge and part round a giant word standing in the wind, crowded where it resists and loose behind it.',
          'The air as a field of small strokes, each turned the way it blows there, so that calm and trouble can be told apart from across a room.',
        ],
        colors: { ground: '#10151a', words: '#eef2f4', mark: '#ff9050' },
        vars: { '--signal': '#a9bccb' },
      },
      {
        id: 'ice-core', name: 'Ice core',
        feel: 'A freezer hall, blue daylight through ice, thick gloves. Pictures of trapped air and old ash. Cold, ancient, exact.',
        scenes: [
          'A wall of ice fills the view, lit from behind. Ash, air and a leaf hang in it at different depths, each with its date and its figure on a stem.',
          'Round ends of ice in rows from edge to edge, like honeycomb, each with a number on it, and the deeper its tone the more it holds.',
        ],
        colors: { ground: '#e5f0f6', words: '#0f2430', mark: '#ae2c1c' },
        vars: { '--signal': '#2f7fa6' },
      },
      {
        id: 'tree-rings', name: 'Tree rings',
        feel: 'Fresh-sawn wood, resin, a thumb counting inward. Pictures of bark, grain and the weather of long ago. Slow, kindly, long in memory.',
        scenes: [
          'The rings of a trunk wider than the view, hundreds of fine lines round one point: broad for good years, and each year worth telling has its name.',
          'A plank from edge to edge, its grain parting round one knot like a stream round a stone, and in the knot stands the single figure that matters.',
        ],
        colors: { ground: '#e6cfa6', words: '#2c1a0d', mark: '#0f544c' },
        vars: { '--signal': '#96652f' },
      },
      {
        id: 'sleep-lab', name: 'Sleep lab',
        feel: 'Dim indigo, clean sheets, thin wires, a nurse in socks. Pictures of hands, curtains and slow breathing. Tender, drowsy, watched over.',
        scenes: [
          'Twenty sleepers as twenty rows of strokes, strong for awake and faint for asleep, so the restless hours of a house or a team show at a glance.',
          'Somebody asleep under a blanket, drawn from edge to edge in hundreds of fine lines, and a few words are tucked in wherever the lines dip.',
        ],
        colors: { ground: '#0f1132', words: '#e9e8fb', mark: '#ffc4a0' },
        vars: { '--signal': '#8f93e8' },
      },
      {
        id: 'rehearsal', name: 'Rehearsal',
        feel: 'An empty hall, rose velvet by daylight, everyone tuning at once. Pictures of bows, elbows and marked-up parts. Concentrated, warm, not ready yet.',
        scenes: [
          'Twenty minutes of an orchestra as fine strokes from edge to edge, flutes above and basses beneath, and each player is named where they come in.',
          'One note enlarged until its hundred lines make a feather as long as the view, and the figure at the tip says how loud, how late or how much.',
        ],
        colors: { ground: '#f3dfdc', words: '#32191f', mark: '#17564c' },
        vars: { '--signal': '#a34f63' },
      },
      {
        id: 'starlings', name: 'Starlings',
        feel: 'A winter evening, petrol-coloured sky, birds turning as one. Pictures of rooftops, reeds and people looking up. Sudden, silent, a little dizzy.',
        scenes: [
          'Thousands of short strokes hang in the sky as one twisting shape. Each is one real order, visit or person, and it is thickest where most are.',
          'The flock has just come together as one giant figure, wing to wing, with a few late ones still on their way in from the edges.',
        ],
        colors: { ground: '#0d2328', words: '#eef3ea', mark: '#ff9f85' },
        vars: { '--signal': '#9db9b2' },
      },
    ],
    variables: { '--signal': '#74c2b4' },
  },
  {
    styleId: 'holographic-fluid',
    example: {
      subject: 'the release page of a music album, with a vinyl record sliding out of its sleeve and track previews',
      parts: ['album', 'sleeve', 'vinyl', 'disc', 'waveform', 'player', 'playing', 'playback', 'track list', 'track name', 'track information', 'side a', 'liner notes', 'listening session', 'underwater'],
    },
    look: {
      essence: 'Colour that shifts as you move: thin iridescent bands, like oil on water, against something calm and matt.',
      color: 'A quiet ground, and flashes that run through the accent, var(--foil-1) and var(--foil-2) without settling on any of them.',
      type: 'Fraunces 300, large and tight, roman or italic; Fraunces 400 for reading; Fragment Mono for dates, prices and codes.',
      surface: 'A mirror scored with hairline grooves, so its colour comes in narrow bands that fan out. Around it, matt ink and soft shade.',
      shape: 'Flowing bands inside clean edges.',
      space: 'Plenty of plain ground, so that the shimmer has something to break.',
      motion: 'The colours slide when the pointer, a tilted phone or a choice changes the angle, and stop when that stops.',
      imagery: 'Low-key photographs in the hue of the ground, silk, water, skin, wings, with light sliding over them.',
      techniques: [
        'Iridescence: a conic-gradient of the ground with 3-8deg wedges of the accent, var(--foil-1) and var(--foil-2), under a repeating-linear-gradient at 100deg of 1px lines 3px apart.',
        'Shift: hue-rotate from 0 to 140deg tied to the pointer. Reduced motion holds the bands still.',
        'Tinted type: a 100deg gradient from the accent to the text colour, clipped to the letters.',
        'Liquid edge: an SVG path under feTurbulence and feDisplacementMap at a scale of 20-40, blurred 1px.',
      ],
    },
    moods: [
      {
        id: 'gilders-table', name: 'Gilder\'s table',
        feel: 'Chestnut leather, hot brass stamps and leaf so thin that a breath moves it. Pictures of presses and gilt fingertips. Patient, proud, made once.',
        scenes: [
          'The closed edge of a thick gilt book, as large as the view. Fanned with a thumb, it turns into a painted scene hidden there, title and all.',
          'One leather cover is the whole page: a frame, a name and a list of contents, all pressed in foil with a hot tool.',
        ],
        colors: { ground: '#24140c', words: '#f6e9d2', mark: '#e2b660' },
        vars: { '--foil-1': '#f58f5c', '--foil-2': '#a8d5a0' },
      },
      {
        id: 'petrol-rain', name: 'Petrol after rain',
        feel: 'Black tarmac after a shower, with a skin of petrol turning lilac and lime. Pictures of kerbs, tyres and low cloud. Plain, urban, pretty by accident.',
        scenes: [
          'A puddle larger than the view, from straight above, with a skin of oil on it. Bands of colour bend round the dry patches, and those are the words.',
          'One drop has hit black water and spreads in rings of colour. Each ring is a step or a date, the oldest furthest out.',
        ],
        colors: { ground: '#15181b', words: '#e9eef0', mark: '#c3d76b' },
        vars: { '--foil-1': '#e58ad0', '--foil-2': '#5fd0c4' },
      },
      {
        id: 'passport-desk', name: 'Passport desk',
        feel: 'Mint paper, violet stamps and a strip light. Pictures of fine wavy lines, ink pads and people in coats. Official, exact, faintly exciting.',
        scenes: [
          'Fine wavy lines cover the page, with stamps on them at every angle. Each stamp is something done, with its date, and the one in foil is still valid.',
          'A foil patch as big as the view holds two pictures. Tilted one way it shows the name, the other way the number that goes with it.',
        ],
        colors: { ground: '#e4eee6', words: '#16302a', mark: '#1f6a55' },
        vars: { '--foil-1': '#c77fd0', '--foil-2': '#6fb2e6' },
      },
      {
        id: 'sequin-curtain', name: 'Sequin curtain',
        feel: 'Raspberry velvet, hot bulbs and a draught from the wings. Pictures of sequins, feathers and tired feet. Showy, nervous, five minutes to go.',
        scenes: [
          'A curtain of sequins from edge to edge. A hand has stroked some of them over, and the stroke is one enormous word.',
          'A dressing-room door from inside, with the running order pinned to it and a foil star beside every line that is done.',
        ],
        colors: { ground: '#270a19', words: '#fde6ea', mark: '#ff8fa3' },
        vars: { '--foil-1': '#ffc857', '--foil-2': '#ff5fb0' },
      },
      {
        id: 'beetle-cabinet', name: 'Beetle cabinet',
        feel: 'Straw card, camphor and sun in a museum attic, about 1890. Pictures of pins, legs and copper-green wing cases. Curious, orderly, slightly odd.',
        scenes: [
          'Rows of shining beetles pinned to pale card from edge to edge, no two alike. Each is one thing on offer, named on the label under it.',
          'One wing case so near that its grooves are ploughed fields of green and copper, with a fact running along each.',
        ],
        colors: { ground: '#e5dfc8', words: '#232a17', mark: '#48611a' },
        vars: { '--foil-1': '#1f9e72', '--foil-2': '#c9743a' },
      },
      {
        id: 'sweet-wrappers', name: 'Sweet wrappers',
        feel: 'Rose pink, cherry and crumpled gold after a party. Pictures of small hands, ribbon and empty boxes. Greedy, giggling, sentimental.',
        scenes: [
          'Foil wrappers smoothed flat with a thumb cover the whole table. Every one is a choice, its name running across the creases.',
          'A twist of foil bursts open and throws a strip of paper right across the view, with the message along it.',
        ],
        colors: { ground: '#f8d8dc', words: '#47102a', mark: '#a5123f' },
        vars: { '--foil-1': '#f2b632', '--foil-2': '#3fa7c9' },
      },
    ],
    variables: { '--foil-1': '#cbb9ff', '--foil-2': '#fc9be2' },
  },
  {
    styleId: 'neon-drift',
    example: {
      subject: 'a night street race with its lap by lap results',
      parts: ['race', 'racing', 'racer', 'lap', 'circuit', 'driver', 'car', 'pit', 'standings', 'broadcast', 'km/h', 'showroom'],
    },
    look: {
      essence: 'Speed after rain: neon dragged across something dark and wet, and every loud word leaning forward.',
      color: 'Two lights that face each other, var(--lead) and the accent, smeared over a deep ground or a pale one.',
      type: 'Chakra Petch for everything. Loud words are heavy capitals leaning 9 degrees, in Chakra Petch or the narrower Anton (load it as well). Reading text stands upright.',
      surface: 'Wet and reflective: bright things have a long blurred double.',
      shape: 'Cut on one slant: parallelograms, wedges, long low lines.',
      space: 'Low and wide, sinking into the ground at the edges.',
      motion: 'A glide: fast at first, a long smooth finish, sideways more than up.',
      imagery: 'Photographs or renders from close to the ground, by artificial light or a very low sun, with the place behind out of focus.',
      techniques: [
        'Reflection: a copy flipped with scaleY(-1), blur(14px), 35% opacity, masked out to nothing.',
        'Streaks: lines of 2-6px in var(--lead) and the accent, smeared one way with feGaussianBlur stdDeviation="18 0"; screen blend on a dark ground, multiply on a pale one.',
        'Lean: one angle, skewX(-9deg), wherever something leans.',
      ],
    },
    moods: [
      {
        id: 'last-ferry', name: 'Last ferry',
        feel: 'Diesel, salt rain and a steel deck shining under lamps. Pictures of ropes, ramps and hoods held tight. Windy, late, just in time.',
        scenes: [
          'The bow doors of a ferry drop open, light pours out across wet steel, and the name lies painted on the ramp, leaning into the wind.',
          'A channel between two lines of lit buoys, one colour to each side, smeared over black water. Each pair is a step, the nearest first.',
        ],
        colors: { ground: '#07181a', words: '#e8f3f2', mark: '#74dc8e' },
        vars: { '--lead': '#ff6b57' },
      },
      {
        id: 'salt-flat', name: 'Salt flat',
        feel: 'A finger of water over white salt at sunrise, no edge to the world. Pictures of boots, wheel marks and upside-down hills. Blinding, clean, very fast.',
        scenes: [
          'A white plain under a skin of water. One leaning word as wide as the horizon stands on it and hangs upside down below.',
          'Two tracks run from your feet into the distance, what was planned and what happened, and part where they began to differ.',
        ],
        colors: { ground: '#e8eef2', words: '#14202b', mark: '#0e5f8a' },
        vars: { '--lead': '#d1402f' },
      },
      {
        id: 'container-quay', name: 'Container quay',
        feel: 'Rust, sodium lamps and cranes that never sleep. Pictures of wet concrete, chains and stencilled numbers. Huge, blunt, on schedule.',
        scenes: [
          'Tractors tear across the wet yard, seen from above, each pulling one load, its code stencilled at a slant and its light dragged out behind.',
          'One box hangs low over wet concrete, this month\'s figure on its side taller than a person. The puddle below shows last month\'s.',
        ],
        colors: { ground: '#17120e', words: '#f4eee6', mark: '#ff9a4d' },
        vars: { '--lead': '#58b8e8' },
      },
      {
        id: 'monsoon-street', name: 'Monsoon street',
        feel: 'Warm rain in ropes, scooters, pink and lime shop lights. Pictures of bare feet, plastic capes and flooded kerbs. Hot, soaked, laughing.',
        scenes: [
          'Rain falls over the whole view at one slant and thickens into leaning letters as tall as the street.',
          'Scooters push through a flooded street, seen from above. Each is something on its way, and the bright wake behind it shows how far it has come.',
        ],
        colors: { ground: '#1a0b20', words: '#fbeef6', mark: '#c6e64a' },
        vars: { '--lead': '#ff5fa8' },
      },
      {
        id: 'wet-platform', name: 'Wet platform',
        feel: 'A platform at rush hour, cold tiles, a train coming in fast. Pictures of coat hems, umbrellas and shining rails. Brisk, grey, elbows out.',
        scenes: [
          'A train goes by so close that it is only level streaks of window light, and one leaning word holds still in the middle of them.',
          'The wet platform edge, all of it. Slanted stripes count off the stages, dull where the train has passed and bright where it will stop.',
        ],
        colors: { ground: '#131820', words: '#eff3f7', mark: '#a8c7ff' },
        vars: { '--lead': '#ffb347' },
      },
      {
        id: 'soaked-fairground', name: 'Fairground in the wet',
        feel: 'Puddles, burnt sugar and painted horses after a cloudburst. Pictures of bulbs, dripping canvas and empty rides. Giddy, shabby, one more go.',
        scenes: [
          'A roundabout at full tilt: horses and bulbs drawn out into long level streaks, and the one horse that was picked stands sharp.',
          'A hammer-and-bell tower as tall as the view. Your figure glows where the puck stopped, and the best so far is marked above it.',
        ],
        colors: { ground: '#0d1f17', words: '#f4f3e4', mark: '#ffd25e' },
        vars: { '--lead': '#ff6f91' },
      },
    ],
    variables: { '--lead': '#ff745f' },
  },
  {
    styleId: 'glass-orbit',
    example: {
      subject: 'a lens workshop in Edinburgh that sells tinted, coated spectacle lenses and fittings',
      parts: ['lens', 'eyewear', 'spectacles', 'optician', 'optics', 'acuity', 'reading chart', 'anti-reflection', 'tint strength', 'booking pane'],
    },
    look: {
      essence: 'Thick tinted glass in plain light: you look through it, it colours what is behind, and its rims catch the light.',
      color: 'Clear tints, var(--glass-1) and var(--glass-2), faint alone and rich where they cross, over a ground with a hue in it.',
      type: 'Syne 700, wide, flat-sided and tight; Manrope for reading, labels and prices, with tabular figures.',
      surface: 'Glass with real thickness: a bright rim, a darker inner edge, a clearer centre and a coloured shadow beneath.',
      shape: 'Soft curves and thick bevelled edges, 14px corners on small things.',
      space: 'Unhurried: a few big pieces that overlap, with plain ground around them.',
      motion: 'A piece slides as one solid thing, and what lies behind changes exactly at its edge.',
      imagery: 'Clear, evenly lit photographs, so that what the glass does to them is obvious.',
      techniques: [
        'Pane: a gradient of var(--glass-1) or var(--glass-2) at 20-35% opacity, backdrop-filter blur(5px), a 1px edge at 44% white and a 1.5px rim light at 72% white along the far side.',
        'Frosted piece: blur(22px) saturate(140%), with a 160deg fill of var(--glass-1) from 17% to 8%.',
        'Coloured shadow: a blurred ellipse of the same tint 30px below the piece.',
        'Looking through: a second version of the same picture, cut with clip-path and ringed with a 2px rim at 82% white.',
      ],
    },
    moods: [
      {
        id: 'bottle-window', name: 'Bottles on the sill',
        feel: 'Old bottles on a whitewashed sill, sun behind them: green, brown, one cobalt. Pictures of corks, dust and coloured shadows. Homely, bright, slow.',
        scenes: [
          'Bottles stand shoulder to shoulder from edge to edge. Each is one choice, named on the glass and filled as high as there is of it left.',
          'The glass is out of sight. Only its coloured shadows cross a white wall, a word in each, the main one where two meet.',
        ],
        colors: { ground: '#eef1ea', words: '#1b2f25', mark: '#1f6e4a' },
        vars: { '--glass-1': '#6fae7c', '--glass-2': '#b9702f' },
      },
      {
        id: 'chapel-floor', name: 'Chapel in winter',
        feel: 'Cold stone, lead and a ruby light crawling over the floor. Pictures of chisel marks, candles and dust. Solemn, radiant, seven hundred years old.',
        scenes: [
          'A stained window fills the view. Every piece of glass is one way in, and the one the sun stands behind is lit.',
          'Coloured light from a window lies across worn floor slabs with words carved in them, and picks out the ones that matter now.',
        ],
        colors: { ground: '#1a1a20', words: '#f1ece2', mark: '#ff8f7f' },
        vars: { '--glass-1': '#c2243a', '--glass-2': '#2a5fd0' },
      },
      {
        id: 'glass-brick-stairs', name: 'Glass-brick stairs',
        feel: 'A stairwell of glass bricks, 1936, pink plaster and chrome in morning sun. Pictures of rails, hats and quick shoes. Modern, clean, going up.',
        scenes: [
          'A wall of glass bricks with people passing behind it. Each brick bends its own small picture and is one thing to open.',
          'A floor number as tall as the view, cast in one piece of thick green glass, with stairs and people upside down inside it.',
        ],
        colors: { ground: '#f3e6e2', words: '#32201f', mark: '#a02c3c' },
        vars: { '--glass-1': '#7fc9ae', '--glass-2': '#e39a96' },
      },
      {
        id: 'marble-season', name: 'Marble season',
        feel: 'Warm earth, chalk dust and bulging pockets, late in the holidays. Pictures of grazed knees and swirls of colour. Playful, serious about rules.',
        scenes: [
          'A chalk ring on bare earth from above, scattered with marbles. Each is a job or a person, and nearer the middle means nearer to done.',
          'The view down a kaleidoscope. The same six pieces of glass make a new star at every turn, with another name at its centre.',
        ],
        colors: { ground: '#2b1a14', words: '#f9eadb', mark: '#7ad3c2' },
        vars: { '--glass-1': '#3fb6a8', '--glass-2': '#f08a3c' },
      },
      {
        id: 'hot-shop', name: 'Hot shop',
        feel: 'A furnace roaring in a brick shed, glass the colour of honey. Pictures of pipes, tongs and sweat. Fast, scorching, one chance to get it right.',
        scenes: [
          'A bubble of molten glass swells on a pipe until it nearly fills the view, and the word on it stretches as it grows.',
          'Finished pieces cool on one long shelf, from glowing orange to clear. The hot end has just come in, the clear end is ready to take.',
        ],
        colors: { ground: '#1d0f0b', words: '#ffeedd', mark: '#ffa456' },
        vars: { '--glass-1': '#ff7a33', '--glass-2': '#f7d27a' },
      },
      {
        id: 'sea-glass', name: 'Sea glass',
        feel: 'A grey morning, wet sand, glass rubbed soft by the sea. Pictures of driftwood, cold hands and full pockets. Windy, patient, nothing hurried.',
        scenes: [
          'Wet sand, and one long curved line where the tide stopped. Bits of glass lie along it in the order found, each with a date and a name.',
          'Finds laid out on a grey towel like a chart, palest to deepest one way, smallest to largest the other. A gap is what is still missing.',
        ],
        colors: { ground: '#dce2e0', words: '#1e2a2d', mark: '#1f5c66' },
        vars: { '--glass-1': '#7fc4ad', '--glass-2': '#9fb2dc' },
      },
    ],
    variables: { '--glass-1': '#ffdeee', '--glass-2': '#c4842f' },
  },
  {
    styleId: 'terminal-core',
    example: {
      subject: 'a seed vault in a greenhouse whose rooms and plants are explored with short commands',
      parts: ['greenhouse', 'glasshouse', 'plant', 'pine', 'fern', 'seed', 'vault', 'botanical', 'bonsai', 'field notes', 'humidity', 'west', 'east'],
    },
    look: {
      essence: 'An old one-colour screen: chunky letters, glowing lines, a faint curve of glass. It answers, then waits.',
      color: 'One colour of light at many strengths. Which tube it is, or which dark figures on a pale screen, comes with the mood.',
      type: 'VT323, big enough for its steps to show. DM Mono at 16px for longer reading.',
      surface: 'Curved glass: scanlines, a dark rim, a weak bloom on large bright things.',
      shape: 'Built from whole characters and whole pixels.',
      space: 'Line by line, like printed output, with gaps counted in lines.',
      motion: 'Things are redrawn, not slid: one line sweeps across in 520ms and then all is still.',
      imagery: 'Pictures in about ten steps of one light, drawn in pixels or characters.',
      techniques: [
        'Pixels: draw on a canvas about 460 rows high, map brightness to ten steps between the ground and the text colour, and enlarge it with image-rendering: pixelated.',
        'Scanlines: a repeating-linear-gradient of 1px dark and 2px clear, multiplied at 0.8, with an inset 0 0 75px vignette.',
        'Bloom on a dark ground: text-shadow 0 0 0.2em of the text colour at 40%, on VT323 from 34px up. On a pale ground: 2px 2px 0 at 14%.',
      ],
    },
    moods: [
      {
        id: 'radar-room', name: 'Radar room',
        feel: 'A dark cabin over a harbour, rain on the glass outside and one round tube inside. Pictures of hulls, buoys and squalls as soft blots. Watchful, hushed, wide awake.',
        scenes: [
          'A round sweep wider than the view. Its line has just passed over the names: the newest burn, and the older ones have faded almost to nothing.',
          'Soft blots of light are strewn everywhere, all alike, until one is picked: brackets close on it and it becomes a name, a speed and an hour.',
        ],
        colors: { ground: '#06130f', words: '#c6f5dc', mark: '#4fe3a0' },
      },
      {
        id: 'weather-office', name: 'Weather office',
        feel: 'Cold blue-white light, a kettle, forecasts read out at five in the morning. Pictures of gulls and flooded roads in big dots. Dry, dutiful, fond of bad news.',
        scenes: [
          'Twenty-four bars of dots, one for each hour, tall for heavy rain and low for drizzle, and the one dry hour is left empty with its name in it.',
          'A gull in big dots, as wide as the view, hangs on the wind, and the words are printed small along the front edge of its wings.',
        ],
        colors: { ground: '#08101c', words: '#dcecff', mark: '#7cc4ff' },
      },
      {
        id: 'lecture-panel', name: 'Lecture hall, 1976',
        feel: 'Flat orange light on wood panelling, chalk dust, students who stay for one more go. Textbook drawings of hearts, engines, bridges. Clever, slow, delighted.',
        scenes: [
          'A table of numbers fills the panel from rim to rim, too many to read, and the one row that answers the question burns at full strength.',
          'A textbook drawing as tall as the view, all its chambers dark but one, and the lit one has its name and its figures written inside it.',
        ],
        colors: { ground: '#170804', words: '#ffd9bd', mark: '#ff8a3c' },
      },
      {
        id: 'pocket-screen', name: 'Pocket screen',
        feel: 'Grey-green liquid crystal in full sun, dark shapes and the ghosts of all the others. Pictures of jugglers, cooks and cats. Small, cheeky, hard to put down.',
        scenes: [
          'Every pose of one small figure stands faintly across the view and only one is dark: that is now, and the rest are steps done or still to come.',
          'Four fat numerals made of bars reach from edge to edge, with a row of tiny signs over them for all that is switched on.',
        ],
        colors: { ground: '#c3cbae', words: '#1b2316', mark: '#2a4668' },
      },
      {
        id: 'slow-scan', name: 'Picture from far away',
        feel: 'A photograph sent home from a very long way off, through hiss. Lilac greys, dust, long shadows, a wheel track. Patient, moved, holding its breath.',
        scenes: [
          'A picture is still arriving, line by line. What has come is sharp enough to press, and the words stand on the dark part that is yet to come.',
          'One dotted line runs from a small disc to a smaller one, the whole way across, and each message stands where it was when it was sent.',
        ],
        colors: { ground: '#100e18', words: '#eae6f5', mark: '#b9a7f2' },
      },
      {
        id: 'paper-white', name: 'Paper-white screen',
        feel: 'An early screen that tried to look like paper, on a library desk in the morning. Dark letters, stamp red. Pictures of ladders and reading glasses. Polite, quick, thorough.',
        scenes: [
          'One catalogue entry as large as the view: a stepped name, its number, and ruled line after ruled line of what it is, where it is and who has it.',
          'The whole index from A to Z in tiny lines, and one letter grown so large that its own entries are printed inside it.',
        ],
        colors: { ground: '#eceee9', words: '#16181a', mark: '#9b1c31' },
      },
    ],
  },
  {
    styleId: 'midnight-noir',
    example: {
      subject: 'a mechanical watch repair workshop in Copenhagen that sells services by appointment',
      parts: ['watch', 'watchmaker', 'movement', 'gear', 'mechanism', 'timegrapher', 'balance wheel', 'chronograph', 'tweezers', 'workbench', 'job number', 'service log', 'local clock'],
    },
    look: {
      essence: 'A fine old house after closing time: night air, light on one side of a real material, and pale lettering as sharp as an engraved card.',
      color: 'Night colours: a black with a hue inside it, pale lettering, and a little of something precious.',
      type: 'Bodoni Moda at 500, large enough for its thick and hairline strokes to be seen. Albert Sans for sentences and controls.',
      surface: 'Flat, dark and bare, with the richness in photographs: cool shadow on one side of a thing, warm or bright light on the other.',
      shape: 'Straight cuts and hairlines.',
      space: 'Unhurried: few things, wide dark gaps, and time to look at each.',
      motion: 'Barely there: one picture dissolves into another, a thin line draws itself, controls answer in 160ms.',
      imagery: 'Colour photographs of real material and handwork, very close and with shallow focus: cloth, skin, wood, glass, a printed page.',
      techniques: [
        'Shadow side: the ground deepening into a richer, darker version of itself, laid over the picture at about 60% and fading to transparent, from wherever the words are.',
        'Two lights on a flat photograph: the shadow shade in soft-light over all of it, then a radial-gradient of the accent at 20-30% in screen from one side.',
        'Lettering: Bodoni Moda 500 with optical sizing on, line height about 1.04, lining figures, tighter as it grows, up to -0.055em.',
        'Hairlines: 1px of the text colour at 28%.',
      ],
    },
    moods: [
      {
        id: 'reading-room', name: 'Reading room',
        feel: 'Bottle-green cloth, foxed paper and a low lamp on one corner of a table. Pictures of spines, thread and thumbed edges. Hushed and learned; you lower your voice.',
        scenes: [
          'An open page larger than the view, so near that the paper has a grain. What you came to read is printed on it and runs into the fold, with one line underlined by hand.',
          'A row of worn cloth spines with a stamped name on each, and the one being read pulled out a little.',
        ],
        colors: { ground: '#0b110d', words: '#e9e4d3', mark: '#7dbb8f' },
      },
      {
        id: 'hotel-bar', name: 'Hotel bar',
        feel: 'Oxblood leather, velvet and a brass rail under small shaded lamps. Pictures of ice, hands and polished wood. Warm, grown-up, a little indulgent.',
        scenes: [
          'Lettering centred like a drinks card, small and wide apart, in a pool of lamplight with velvet dark all round.',
          'A glass so near that the room bends inside it, and one large word seen through the ice.',
        ],
        colors: { ground: '#170a0e', words: '#f4e4d8', mark: '#d9a066' },
      },
      {
        id: 'winter-dawn', name: 'Winter dawn',
        feel: 'Blue ink, frost on glass and silver, just before the sun. Pictures with breath and pale window light. Cold, clear and very quiet.',
        scenes: [
          'A frosted pane, with the words wiped clear by a finger and pale light coming through them only.',
          'One thin horizon under an almost empty sky, and an hour in enormous hairline figures that fades into it.',
        ],
        colors: { ground: '#0a111b', words: '#e6edf4', mark: '#9fbcdb' },
      },
      {
        id: 'darkroom', name: 'Darkroom',
        feel: 'Everything black except a red safelight on wet paper. Pictures half developed, one part sharp and the rest still coming. Secret, tense, close.',
        scenes: [
          'A photograph still coming up out of black in red light, sharp in one place and missing at its edges, with the words exposed into it.',
          'A contact sheet of many small frames, one circled in grease pencil and enlarged until its grain shows.',
        ],
        colors: { ground: '#0e0808', words: '#f2dfd9', mark: '#ea6455' },
      },
      {
        id: 'perfume-cabinet', name: 'Perfume cabinet',
        feel: 'Smoked plum glass, powder and silk behind a door left ajar. Pictures of stoppers, petals of light and skin. Sensual, soft-edged, slow.',
        scenes: [
          'Huge letters behind smoked glass, soft and coloured, and sharp only where the door stands open.',
          'One small thing on silk throws a long coloured shadow across the whole view, and the words lie in the shadow.',
        ],
        colors: { ground: '#140c18', words: '#f0e4ef', mark: '#cda0d8' },
      },
      {
        id: 'harbour-night', name: 'Harbour at night',
        feel: 'Wet stone, dark teal water and signal lights that break up in it. Pictures with rain, rope and long reflections. Open, restless, a little lonely.',
        scenes: [
          'Words as lights over water: sharp above, and broken into long trembling strokes below.',
          'Rain on a window with blurred lamps behind it from edge to edge. Each lamp is a place, a time or a name, and comes into focus as it is chosen.',
        ],
        colors: { ground: '#06131a', words: '#e2ece9', mark: '#62c6b8' },
      },
    ],
  },
  {
    styleId: 'console-launch',
    example: {
      subject: 'a satellite flight from countdown to orbit and the sea ice it photographs',
      parts: ['rocket', 'satellite', 'liftoff', 'orbit', 'ascent', 'flight', 'altitude', 'mission', 'sea ice', 'countdown', 'telemetry', 'sensor', 'spacecraft', 'T-minus'],
    },
    look: {
      essence: 'A wide, quiet view at the edge of night, with figures as slim and sure as instruments. Calm, far-seeing, a little awed.',
      color: 'A night with a hue in it, pale words, and light that has a source: a lamp, a window, dawn.',
      type: 'Inter throughout, very large and fairly light with tabular figures, or small. DM Mono, slightly spaced, for codes and times.',
      surface: 'Type lies straight on the picture or on the flat night, with pale hairlines.',
      shape: 'Long straight hairlines and small exact marks.',
      space: 'Vast: seen from very far or very high.',
      motion: 'Continuous and steady, like something travelling a long way off.',
      imagery: 'Wide photographs at dusk or by night, shaded toward the ground colour. Rooms, objects and screens are shot in the same light.',
      techniques: [
        'Shade on photographs: the ground at 90% fading to transparent over about 60% of the picture, from wherever the words are, until small text reaches 4.5:1.',
        'Large figure: Inter at about 490, line height 1, -0.056em, tabular-nums; its unit at 370.',
        'Dissolve: a cross-fade while the picture grows from 1 to 1.045; with reduced motion it is a cut.',
        'Far light: a 2-4px point of the accent with a 40px radial glow at 25%.',
      ],
    },
    moods: [
      {
        id: 'city-from-above', name: 'City from above',
        feel: 'Streets as threads of light, seen from a plane coming in. Pictures of roofs, bridges and tail lights. Awake, connected, a million rooms.',
        scenes: [
          'A city from so high up that streets are lines of light, and the brightest run to the few places or things a visitor came for, named where they end.',
          'One tall building at night fills the view like a table: each window is a room, a date or a number, and one has just been switched on.',
        ],
        colors: { ground: '#080c1b', words: '#f2f5ff', mark: '#ffcf70' },
      },
      {
        id: 'desert-road', name: 'Desert road',
        feel: 'Red dusk, dust and an engine ticking as it cools. Pictures of long straight roads, signs and a very low sun. Dry, free, far to go.',
        scenes: [
          'A road from your feet to the horizon across an empty plain, with the words and distances painted on the road itself, smaller the further they are.',
          'The last band of colour along the horizon is a scale from now until morning, and the one hour that matters rises from it as a tall thin figure.',
        ],
        colors: { ground: '#170c10', words: '#fdf0e9', mark: '#ff9d7c' },
      },
      {
        id: 'night-crossing', name: 'Night crossing',
        feel: 'Black water, engine hum and a lit deck. Pictures of wakes, ropes, harbour lamps and salt on the rail. Steady, lonely, nearly there.',
        scenes: [
          'Black water from edge to edge under one far lamp, and the figure lies on the water as that lamp\'s long broken reflection.',
          'The wake seen from the stern, a pale line going back into the dark, with everything done so far written along it.',
        ],
        colors: { ground: '#04131a', words: '#e8f4f7', mark: '#66cfee' },
      },
      {
        id: 'storm-front', name: 'Storm front',
        feel: 'Violet cloud, a drop in the air, light before sound. Pictures of weather much bigger than the town under it. Tense, electric, exact about when.',
        scenes: [
          'One strike of lightning from top to bottom of the view, branching as it falls, and at the end of every branch one fact.',
          'A wall of cloud takes up nearly everything, with a figure as heavy as itself inside it, and all the small words stand in the thin lit strip beneath.',
        ],
        colors: { ground: '#0f0d1b', words: '#f2effc', mark: '#c6abff' },
      },
      {
        id: 'first-snow', name: 'First snow',
        feel: 'Blue-grey hush and one street lamp. Pictures of footprints, breath and roofs going white. Soft, clear, everything starts again.',
        scenes: [
          'Snow falls through the light of one lamp and settles into the shape of a very large figure, with the small words in the ring of light on the ground.',
          'Untouched snow from above at dusk, with one line of footprints for every choice, each going its own way to a name.',
        ],
        colors: { ground: '#101a24', words: '#f5fafd', mark: '#9ad6ff' },
      },
      {
        id: 'night-harvest', name: 'Night harvest',
        feel: 'Lamps moving over dark fields, seeds and warm engines. Pictures from the air and from the cab. Earthy, hard-working, timed by the weather.',
        scenes: [
          'Fields from the air at night, a patchwork from edge to edge, each as large as what it stands for and numbered the way a farmer would.',
          'A line of lamps goes over the hills until they are too small to see: the near ones are what is done, the far ones what is to come.',
        ],
        colors: { ground: '#0b110b', words: '#f3f6ea', mark: '#cdea70' },
      },
    ],
  },
  {
    styleId: 'bento-bloom',
    example: {
      subject: 'a mood diary that plants one smiling flower for each day of the month',
      parts: ['flower', 'petal', 'garden', 'mood', 'feeling', 'diary', 'bouquet', 'bee', 'hill', 'sky', 'planted', 'happy'],
    },
    look: {
      essence: 'A picture book: big plump drawings in flat colour, soft heavy words, everything friendly and round.',
      color: 'Flat colours side by side like poster paper: the ground, var(--tile-1), var(--tile-2), var(--tile-3) and the accent.',
      type: 'Fraunces 830, huge and so tight that the letters nearly touch. Pretendard Variable 520-800 for the rest, IBM Plex Mono for dates and counts.',
      surface: 'Matt, faintly grained paper; colour alone tells things apart.',
      shape: 'Very round: 24-42px corners, scallops, wings, leaves, plump outlines.',
      space: 'Close and cheerful, pieces of very different size with one even gap, or a single picture that takes everything.',
      motion: 'Small and soft, 180ms and ease-out: a drawing lifts a little and rests.',
      imagery: 'Flat drawings in two tones per colour, with a face where the subject is light-hearted. Photographs are cut out.',
      techniques: [
        'Soft lettering: load Fraunces with SOFT and WONK, then font-variation-settings "SOFT" 82, "WONK" 1, letter-spacing -0.098em, line-height .98.',
        'Drawings: SVG with flat fills; eyes and mouth are 2-3px strokes with round caps.',
        'Grain: feTurbulence, baseFrequency .65, multiplied at 26%.',
      ],
    },
    moods: [
      {
        id: 'palm-house', name: 'Palm house at night',
        feel: 'Warm glass in the dark, dripping, croaking. Pictures of huge leaves, toes and round eyes. Steamy, secretive, amused.',
        scenes: [
          'A glass building fills the view like a lit cake, and every bay between two ribs holds one plant and one name.',
          'Frogs of every size sit packed together, mouths open. The biggest sings the headline, the small ones the details.',
        ],
        colors: { ground: '#10281f', words: '#f3f1db', mark: '#f6a8bd' },
        vars: { '--tile-1': '#1f5c49', '--tile-2': '#7b2f55', '--tile-3': '#8a5a1c' },
      },
      {
        id: 'beetle-box', name: 'Beetle box',
        feel: 'A collector\'s case from about 1880: pins, labels, legs in careful rows. Pictures of horns, spots and wing cases. Curious, exact, quietly comic.',
        scenes: [
          'One plump beetle from above, as large as the view, wing cases shut. They open like two doors, and the words are underneath.',
          'Everything on offer drawn to one scale on one sheet, each with its size, from a speck to something that hangs over both edges.',
        ],
        colors: { ground: '#d0d8cc', words: '#1f2a25', mark: '#1f4a7d' },
        vars: { '--tile-1': '#e3a742', '--tile-2': '#8db3a8', '--tile-3': '#b8a3d3' },
      },
      {
        id: 'pond-life', name: 'Pond life',
        feel: 'Blue-green water in early summer, and something always watching. Pictures of webbed feet, reeds and ripples. Cool, nosy, lazy.',
        scenes: [
          'Water from above, crowded with round leaves of every size. Each holds one line or offer, and a newt sits on the newest.',
          'Stepping stones cross the water from bank to bank, one for each thing to do, and a duck waits on the next.',
        ],
        colors: { ground: '#0f3f54', words: '#f5f4e3', mark: '#ffd06a' },
        vars: { '--tile-1': '#24705c', '--tile-2': '#8e3a5c', '--tile-3': '#4a5aa6' },
      },
      {
        id: 'snail-weather', name: 'Snail weather',
        feel: 'Grey-lilac rain on cobbles, gutters running, nobody about. Pictures of wet shells, boots and shiny trails. Slow, soft, contented.',
        scenes: [
          'One snail as large as the view, its shell a spiral of rooms growing outwards from the first year to today.',
          'Rain in fat drops, row under row like a calendar, a date or a figure in each, and today\'s about to land.',
        ],
        colors: { ground: '#cdc6da', words: '#2c2340', mark: '#7d2a12' },
        vars: { '--tile-1': '#f0b39c', '--tile-2': '#86bfae', '--tile-3': '#efd88a' },
      },
      {
        id: 'winter-burrow', name: 'Winter burrow',
        feel: 'Brown dark, hay and one yellow light under the snow. Pictures of whiskers, jars and sleeping heaps. Snug, secret, well stocked.',
        scenes: [
          'A burrow cut open from edge to edge, rooms and tunnels under a thin line of grass, with one part of the offer living in each.',
          'A winter store packed wall to wall with jars, each as full as the amount it stands for, its figure on the paper lid.',
        ],
        colors: { ground: '#2b1a15', words: '#fbecd3', mark: '#f4b650' },
        vars: { '--tile-1': '#7a3b2a', '--tile-2': '#4f5b33', '--tile-3': '#6b4a6e' },
      },
      {
        id: 'parrot-house', name: 'Parrot house',
        feel: 'Hot coral, turquoise and egg yolk, all shouting at once. Pictures of beaks, claws and seed husks. Rowdy, gorgeous, gossiping.',
        scenes: [
          'One fat word as tall as the view, with parrots in the holes of its letters, each holding a smaller word in its beak.',
          'One wing spread from edge to edge. Every feather is a long coloured tile with one line on it.',
        ],
        colors: { ground: '#ffc4ad', words: '#3c1030', mark: '#971046' },
        vars: { '--tile-1': '#3fb3ab', '--tile-2': '#f3c43f', '--tile-3': '#ee7a66' },
      },
    ],
    variables: { '--tile-1': '#f4d56a', '--tile-2': '#a7d3b8', '--tile-3': '#f1c6a6' },
  },
  {
    styleId: 'earth-atelier',
    example: {
      subject: 'a plant-dye workshop in Porto that sells linen and shows which colour is in which vat',
      parts: ['dye', 'vat', 'mordant', 'madder', 'indigo', 'linen', 'napkin', 'scarf', 'basket', 'stock line', 'botanical', 'workshop', 'colourway', 'bath'],
    },
    look: {
      essence: 'Natural materials in low light: wood, wool, clay, stone, close enough to feel the grain. Rough, warm and honest.',
      color: 'Colours from plants, stones, smoke and animals: the ground, var(--earth-1), var(--earth-2) and the accent, none of them quite even.',
      type: 'Instrument Serif (load it as well), large and full of contrast. Hedvig Letters Serif for names, Hedvig Letters Sans 17px/1.62 for reading. One weight each; size does the ranking.',
      surface: 'Grain, fibre, knots and tool marks catching low light. Plain areas are matt.',
      shape: 'Cut, torn, chipped or worn by hand; edges are a little uneven.',
      space: 'Slow and roomy around one large texture.',
      motion: 'Weighty and slight: something is lifted, turned over or set down.',
      imagery: 'Photographs with the light low and from one side, near enough to show fibre, wood grain, skin or soil. Long shadows and real places.',
      techniques: [
        'Fibre: two repeating-linear-gradients at right angles, one light and one dark thread of 1px every 3px, at 10-18% over the colour.',
        'Raw surface: feTurbulence at a baseFrequency of 0.02 by 0.4 for wood or 0.6 for clay, into feDiffuseLighting lit from one side, at 15-25%.',
        'Uneven edge: a clip-path or mask whose outline wanders by 2-5px.',
        'Veil over a picture: a linear-gradient of the ground at 65%, 20% and 48%, heaviest where the lettering is.',
      ],
    },
    moods: [
      {
        id: 'hill-weather', name: 'Hill weather',
        feel: 'Wet wool, bracken and low cloud over stone walls. Pictures of flecked yarn, muddy hems and dogs. Blunt, dependable, smelling of peat.',
        scenes: [
          'Tweed so near that its flecks are as big as pebbles. One bright thread crosses it from edge to edge, over and under the words in the order they are read.',
          'A name in raw wool, as tall as the view, pulled out of one fleece and still joined to it by strands.',
        ],
        colors: { ground: '#2b312b', words: '#eeeadd', mark: '#dfb84c' },
        vars: { '--earth-1': '#5f6b47', '--earth-2': '#7d5f78' },
      },
      {
        id: 'carpets-at-noon', name: 'Carpets at noon',
        feel: 'Rugs thrown over walls and roofs to fade, dust, and tea in small glasses. Pictures of knots, fringes and bare feet. Hot, proud, talkative.',
        scenes: [
          'One carpet as large as the view: the name in the middle field, the facts woven round the border, and a small animal in each corner for the maker.',
          'A carpet is being rolled out toward you, and its pattern comes into sight piece by piece with the words woven in.',
        ],
        colors: { ground: '#e6c3b4', words: '#3b0f18', mark: '#17494f' },
        vars: { '--earth-1': '#98390f', '--earth-2': '#8f1f3a' },
      },
      {
        id: 'boat-shed', name: 'Boat shed',
        feel: 'Cedar planks, tar and shavings to the ankle, with sea light from a long row of windows. Pictures of knots, pegs and salt stains. Airy, practical, strong.',
        scenes: [
          'The ribs of an unfinished boat stand across the whole view, and a name or a step is cut into each one.',
          'Shavings curl up toward you from a plane as wide as the view, and the words come out on the freshly cut wood.',
        ],
        colors: { ground: '#dbe2e2', words: '#15283a', mark: '#9c1f2a' },
        vars: { '--earth-1': '#c79a2b', '--earth-2': '#35667a' },
      },
      {
        id: 'charcoal-kiln', name: 'Charcoal kiln',
        feel: 'Black earth, blue smoke and a mound that has to be watched all night. Pictures of soot, bark and red cracks. Patient, wakeful, old.',
        scenes: [
          'Charred wood so near that its cracks make a map. Red light shows through the cracks, and the words lie on the black squares between them.',
          'Smoke rises from one point and opens over the whole view, and the lines of text hang in it, the newest still thick at the bottom.',
        ],
        colors: { ground: '#17181c', words: '#f0ebe0', mark: '#f0915a' },
        vars: { '--earth-1': '#5a4a42', '--earth-2': '#7d8794' },
      },
      {
        id: 'beaten-earth', name: 'Beaten earth',
        feel: 'Ochre walls smoothed again by hand after every rain, and blue doors. Pictures of palms, ladders and long shade. Dry, ancient, sociable.',
        scenes: [
          'A wall of beaten earth from edge to edge. Every layer is a year or a stage with its line pressed in, and the newest, on top, is still damp.',
          'A house front painted by hand from edge to edge. Its doors and windows are the ways in, each with its own pattern and a word on the lintel.',
        ],
        colors: { ground: '#dfb265', words: '#2c150b', mark: '#1d3f7a' },
        vars: { '--earth-1': '#7f3a22', '--earth-2': '#33504a' },
      },
      {
        id: 'snowbound', name: 'Snowbound',
        feel: 'A farmhouse in the far north: red wool, candles and snow up to the sill. Pictures of shuttles, mittens and wood smoke. Close, slow, festive.',
        scenes: [
          'A loom as wide as the view. Cloth is woven as far as today, and what is still to come is bare thread with the dates tied on.',
          'Rows of small woven figures from edge to edge, houses, reindeer and people, one for every ten, so that amounts can be counted.',
        ],
        colors: { ground: '#3a1118', words: '#fcefe2', mark: '#f2ba66' },
        vars: { '--earth-1': '#b3323a', '--earth-2': '#6f8a86' },
      },
    ],
    variables: { '--earth-1': '#ab6b49', '--earth-2': '#56653d' },
  },
  {
    styleId: 'liquid-metal',
    example: {
      subject: 'a headphone amplifier in brushed aluminium, sold with its volume knob and measured power',
      parts: ['amplifier', 'headphone', 'volume knob', 'volume control', 'knob', 'mute', 'impedance', 'ohm', 'decibel', 'gain switch', 'rear panel', 'faceplate', 'audio', 'loudness'],
    },
    look: {
      essence: 'Metal on black: flowing like mercury or milled flat, with long highlights and edges bright enough to cut.',
      color: 'Black, var(--metal) and pale words, with one small lamp of colour. The mood says which metal it is.',
      type: 'Michroma, wide and square; Hind for sentences; a small tracked mono for labels.',
      surface: 'Polished or finely brushed, a bright edge, highlights that stretch and bend. Whatever stands on black is reflected in it.',
      shape: 'Milled flats with 4px corners, or one smooth molten outline.',
      space: 'One piece of metal, huge: it takes up two thirds of the view, or runs past its edges, with black round the rest.',
      motion: 'Smooth and heavy: a highlight runs along an edge and stops.',
      imagery: 'A real 3D render or a photograph of metal, straight on, from right above, or so near that its grain is a landscape.',
      techniques: [
        'Things of metal are true 3D renders, never flat SVG or CSS shapes: from an image generator if there is one, else one frame of three.js, saved as a wide and a tall WebP and placed as an image, because a page opened as a file runs no module scripts. MeshPhysicalMaterial, metalness 1: roughness .07 and a smooth noise of 16% on a dense IcosahedronGeometry for mercury, .35 with anisotropy .9 for milled parts.',
        'Metal shows only what it reflects: through PMREMGenerator.fromScene, large grey panels (colour times .7-1.5) round half the scene, 3 thin white strips at 4-7 and one strip in the accent, placed so that long white highlights run down the metal beside deep black. ACESFilmicToneMapping.',
        'Chrome letters, one SVG filter. With H their height: blur the alpha at .05H and .015H, add them at .7 and .2 as a height map; feDiffuseLighting, surfaceScale .16H, azimuth 265, elevation 38, blurred .012H; then feComponentTransfer tables that jump, .04 .1 .62 .16 .3 .92 .55 .8 1, clipped to the letters.',
        'Reflection: a mirrored copy at about 25% opacity, faded out by a mask-image within 60-120px.',
      ],
    },
    moods: [
      {
        id: 'flight-deck', name: 'Flight deck at night',
        feel: 'Matt black panels, cool aluminium and small green lamps. Pictures of dials and gloved hands with the night outside. Trained, alert, everything in its place.',
        scenes: [
          'A control panel from edge to edge, where every fact is a gauge, a guarded switch or an engraved plate, and the one that matters now has its lamp on.',
          'The top edge of the panel and, beyond it, a black horizon with one line of lights; the words hang in the glass between the two.',
        ],
        colors: { ground: '#05080b', words: '#edf2f5', mark: '#7fe08d' },
        vars: { '--metal': '#b4bfc8' },
      },
      {
        id: 'race-shop', name: 'Race shop',
        feel: 'Magnesium, red anodising and titanium burnt blue. Pictures of sparks, torque marks and parts still warm. Fast, sweaty, nothing to spare.',
        scenes: [
          'A number as tall as the view, milled out of one block, with bright chips of metal still lying in its corners and the facts stamped on its faces.',
          'Everything taken apart and hung in the air along one diagonal, each part a little away from the next, with its name and weight on it.',
        ],
        colors: { ground: '#0b0707', words: '#f6f0ee', mark: '#ff5a47' },
        vars: { '--metal': '#cbd0da' },
      },
      {
        id: 'mercury', name: 'Mercury',
        feel: 'Mirror metal that will not hold still, with violet and blue sliding over it. Pictures of drops, ripples and bent reflections. Strange, beautiful, a little dangerous.',
        scenes: [
          'Drops of mirror metal run together into one word that fills the view, and every drop holds a bent picture of the room.',
          'A pool of metal from edge to edge, seen from above. The words lie on it as reflections, and rings spread from wherever it is touched.',
        ],
        colors: { ground: '#07070f', words: '#eff0fa', mark: '#a497ff' },
        vars: { '--metal': '#c3c8e2' },
      },
      {
        id: 'coin-press', name: 'Coin press',
        feel: 'Copper, nickel and the thump of a machine. Pictures of raised letters, milled edges and metal worn by pockets. Trusted, everyday, heavy in the hand.',
        scenes: [
          'A sheet of copper with rows of round blanks punched out of it, from edge to edge. Each coin is one thing to choose, and a hole is what is already gone.',
          'One coin so large that its raised lettering bends across the whole view, lit so low that only the edges of the words shine.',
        ],
        colors: { ground: '#0c0806', words: '#f6ece3', mark: '#f0975f' },
        vars: { '--metal': '#cf9f82' },
      },
      {
        id: 'observatory', name: 'Observatory',
        feel: 'Brass rings, etched degrees and an indigo night in the gap. Pictures of star fields, gears and ladders going up. Grand, curious, measured by hand.',
        scenes: [
          'Great engraved rings one inside another, running out of the view, that turn until the right date, place or size lines up under one fixed mark.',
          'Two dark halves of a metal dome with a slot of stars between them. Words and figures sit among the stars, the answer brightest.',
        ],
        colors: { ground: '#070a16', words: '#eff1fa', mark: '#f3d67f' },
        vars: { '--metal': '#bfae8b' },
      },
      {
        id: 'machine-shop', name: 'Machine shop',
        feel: 'Green enamel, oil, steel rules and yellow paint on the floor. Pictures of tools worn by one person\'s grip. Useful, proud, oily.',
        scenes: [
          'A wall of tools, each hung on its own painted outline. Every outline is something on offer, and an empty one shows what is out at work.',
          'A steel rule lies across the whole view and is the only drawing. Every date, size or price stands at its true distance along it.',
        ],
        colors: { ground: '#070c09', words: '#eef3ee', mark: '#ffd94a' },
        vars: { '--metal': '#a9b6ad' },
      },
    ],
    variables: { '--metal': '#c9c9cb' },
  },
  {
    styleId: 'aurora-gradient',
    example: {
      subject: 'northern-lights tours in Norway with a sky forecast by the hour and pickup times',
      parts: ['sky', 'tour', 'fjord', 'cabin', 'Kp', 'cloud', 'forecast', 'pickup', 'guest', 'seat', 'gear', 'clothing', 'temperature', 'weather', 'polar', 'tonight'],
    },
    look: {
      essence: 'One light in a dim, quiet place: a tall veil of it hangs there, and thin, exact type is read in its shade.',
      color: 'Shade with a hue in it, quiet words, and the colour of the light. The mood says whose light it is.',
      type: 'Public Sans 200, very large and tight; Literata 500-600 for names; Public Sans 400 for reading; a small tracked mono for labels.',
      surface: 'The light is see-through, strongest along one edge and thinning away from it.',
      shape: 'Soft folds of light against straight hairlines.',
      space: 'Far more shade than light.',
      motion: 'Slow or still, as if the air were cold.',
      imagery: 'Photographs with one light source in them, graded to the ground and the accent, whose edges fade out instead of ending.',
      techniques: [
        'Veil: three or four gradients from the accent at about 50% to clear, skewed 6-14deg and blurred 20-40px, with one harder edge; screen blend on a dark ground, plain white light on a pale one.',
        'Photograph: a scrim of the ground from 84% to clear on whichever side is in shade, and a fade into the ground over its last quarter.',
        'Large thin type: weight 200, line-height 1.04, -0.066em, tabular figures.',
      ],
    },
    moods: [
      {
        id: 'glowing-tide', name: 'Glowing tide',
        feel: 'A warm black beach where every breaking wave lights up blue. Pictures of wet sand, ankles and sparks in the foam. Hushed, salty, hard to believe.',
        scenes: [
          'A black beach from above, and one long wave breaking in cold light along it. Places, dates or steps stand where the light touches the sand.',
          'A word scratched into wet sand with a stick, as wide as the view, every stroke glowing as if it had just been drawn.',
        ],
        colors: { ground: '#06161b', words: '#e9f6f6', mark: '#62d4ea' },
      },
      {
        id: 'house-curtain', name: 'House curtain',
        feel: 'Crimson velvet, footlights and a full house holding its breath. Pictures of folds, gilt and dust over the boards. Grand, hot, about to begin.',
        scenes: [
          'A crimson curtain fills the view from top to bottom, lit from below, with the name woven so large into it that every fold bends a letter.',
          'The curtain has risen knee-high. In the strip of light beneath it stand the shoes of everyone taking part, with a name under each pair.',
        ],
        colors: { ground: '#22080c', words: '#ffebe2', mark: '#ff9675' },
      },
      {
        id: 'one-burner', name: 'One burner',
        feel: 'A dark kitchen at six in the morning, one ring lit, frost outside. Pictures of iron, enamel and small blue flames. Plain, sleepy, practical.',
        scenes: [
          'A row of blue flames from one side of the view to the other. Each stands for a day, a step or a price, and burns as high as its number.',
          'One burner from straight above in a black kitchen: a ring of blue teeth, and inside it the figure that answers the question.',
        ],
        colors: { ground: '#15110f', words: '#f3eee9', mark: '#8db6ff' },
      },
      {
        id: 'sun-on-plaster', name: 'Sun on plaster',
        feel: 'A bare white room, linen at an open window and the sea somewhere below. Pictures of chalky walls, shadows and a cane chair. Cool, rested, nothing to do yet.',
        scenes: [
          'The sun throws the shape of a tall window on a bare wall, as large as the view, and each pane of light holds one fact.',
          'A paper number stands on the sill. Its shadow falls across floor and wall, as tall as the room, and the small words lie in the sun around it.',
        ],
        colors: { ground: '#d9dee0', words: '#1b2730', mark: '#1c5a86' },
      },
      {
        id: 'frozen-falls', name: 'Frozen falls',
        feel: 'A waterfall stopped by the cold, with climbers\' lamps behind it and the ice green as bottles. Pictures of ropes, breath and steel points. Sheer, still, a little frightening.',
        scenes: [
          'A frozen waterfall as tall as the view, with one lamp being hauled up behind it. The ice glows as far as the work has got, and every height has its name.',
          'A dark frozen lake, with light rising through one crack from the near bank to the far one. The stages of a job stand along it.',
        ],
        colors: { ground: '#0d1f1b', words: '#edf6ee', mark: '#b9e58a' },
      },
      {
        id: 'barn-boards', name: 'Barn boards',
        feel: 'Hay dust, old planks and a low sun that finds every gap. Pictures of rope, boots and swallows. Dry, golden, drowsy in the afternoon.',
        scenes: [
          'A wall of black planks so near that nothing else is seen, with the sun in every gap. Each bright gap is one line of text.',
          'One strip of sun lies across a floor with the hours chalked on the boards. It has reached the hour that matters and lights what belongs to it.',
        ],
        colors: { ground: '#1c120a', words: '#fbeedb', mark: '#f4c263' },
      },
    ],
  },
  {
    styleId: 'zen-minimalism',
    example: {
      subject: 'a tea house with three teas, a steeping time set on the rim of a bowl and a table booking',
      parts: ['tea', 'bowl', 'steep', 'steeping', 'brew', 'infusion', 'leaf', 'cup', 'pour', 'tasting', 'seating', 'guest'],
    },
    look: {
      essence: 'Stillness: almost nothing there, and what is there is real, worn and quietly lit.',
      color: 'Natural tones that lie close together, and one small strong colour that startles. The mood says which season it is.',
      type: 'Instrument Serif at regular weight, narrow and tight at -0.055em; Noto Serif KR or JP for Korean and Japanese. Sometype Mono, small, beside it.',
      surface: 'Matt and dry, plaster, paper, stone or bare wood, with light changing slowly across it.',
      shape: 'Hairlines and bare edges, a little uneven, as if drawn or torn by hand.',
      space: 'Mostly empty, and the emptiness has weight: a small mark far out in it holds the rest.',
      motion: 'Slow and slight, like daylight crossing a wall.',
      imagery: 'Weather, shadow and worn material, seen plainly. Often only the trace of a thing: its shadow, its print, the place where it stood.',
      techniques: [
        'Natural light: a 127deg gradient of the ground, from 4% darker to 2% lighter and back, with noise at about 4%.',
        'Shadow of something out of sight: a dark shade of the ground at 12-18%, blurred 18-30px, lying across it.',
        'Brushed or torn edge: an SVG path roughened by feTurbulence and feDisplacementMap at a scale of 3-6.',
        'Leading: serif text at 1.95, mono 13-16px at 1.75, hairlines of 1px at 34%.',
      ],
    },
    moods: [
      {
        id: 'raked-gravel', name: 'Raked gravel',
        feel: 'Pale stone, moss and a damp wooden rake before anyone is up. Pictures of worn edges and furrows in cool, even light. Composed, fresh, every mark meant.',
        scenes: [
          'Gravel from edge to edge, so near that every grain shows. The raked furrows run straight, swing round one dark stone, and in one place they spell the words.',
          'Thirty pebbles in uneven rows, one for each day. The days already taken are wet and dark, the free ones dry and pale, with a date under each.',
        ],
        colors: { ground: '#e5e8e1', words: '#242a27', mark: '#3f6b34' },
      },
      {
        id: 'cicada-noon', name: 'Cicada noon',
        feel: 'A shuttered room in August, with a din of insects outside. Pictures of straw, damp glass and dark boards warm to the foot. Drowsy, loud, bright at the cracks.',
        scenes: [
          'Sun through a bamboo blind lays thin stripes across a dark floor. Each stripe is one line of text, and the one being read is the brightest.',
          'A paper fan opened as wide as the view, one choice on every fold. It closes fold by fold until only the chosen one is left.',
        ],
        colors: { ground: '#2a2015', words: '#faf0da', mark: '#e9bf5e' },
      },
      {
        id: 'slate-after-rain', name: 'Slate after rain',
        feel: 'Lichen, moss and dripping eaves, with the smell of earth. Pictures of wet stone drying in patches. Cool, washed, unhurried.',
        scenes: [
          'Words brushed in plain water on slate, from edge to edge. The first ones are already drying away, and the one that counts is still dark and wet.',
          'Drops from the eaves have worn a row of hollows into one long stone. Each is as deep as its amount, and water stands in the ones that are full.',
        ],
        colors: { ground: '#cdd6d7', words: '#162024', mark: '#5a4a08' },
      },
      {
        id: 'last-persimmons', name: 'Last persimmons',
        feel: 'A cold white sky, bare twigs and the last ripe colour of the year. Pictures of skin, stalk and frost. Thin air, clear light, a little wistful.',
        scenes: [
          'A bare branch reaches across an empty sky with a few persimmons left on it. Each is a choice with its name on a paper tag, and the ripest hangs lowest.',
          'One long peel, cut without a break, winds down the whole height of the view, and the text runs along it from first word to last.',
        ],
        colors: { ground: '#e8edf1', words: '#272a31', mark: '#ad4206' },
      },
      {
        id: 'indigo-vat', name: 'Indigo vat',
        feel: 'A dye shed at the end of the day: blue to the elbows, dripping cloth, river air. Pictures of thread, knots and stained hands. Deep, patient, a little cold.',
        scenes: [
          'One length of cloth hangs down the whole view, nearly white at one end and almost black at the other. Every dip has left a line, and each line is a step done.',
          'Old blue cloth covers everything, sewn into squares with white running stitch. Each square holds a word or a figure, and a patch in red thread shows what has changed.',
        ],
        colors: { ground: '#13213e', words: '#edf2f4', mark: '#f2a08a' },
      },
      {
        id: 'empty-bathhouse', name: 'Empty bathhouse',
        feel: 'Steam, small pale tiles and a basin that clacks like a shot. Pictures of wet wood, folded towels and one high window. Warm, echoing, faintly funny.',
        scenes: [
          'Steam hides almost everything. A hand has wiped one long clear streak through it, and the words are what can be seen there.',
          'A wall of small wooden name tags on hooks. Face up means in, open or ready; turned over means away.',
        ],
        colors: { ground: '#d9ece7', words: '#15312f', mark: '#a8321f' },
      },
    ],
  },
  {
    styleId: 'mono-type',
    example: {
      subject: 'a collection of moths drawn in letters, with a tool that resets one in the visitor\'s own characters',
      parts: ['moth', 'butterfly', 'wing', 'luna', 'atlas', 'fauna', 'specimen', 'latin name', 'type foundry', 'typeset'],
    },
    look: {
      essence: 'Everything is typed: one plain face, two tones and the steady beat of equal letters. Crowded, they make a picture.',
      color: 'A ground, an ink and every step between them. The mood says what is typed on and with what.',
      type: 'DM Mono 400, from tiny to giant, pulled in to -0.117em at 0.82 line height when it is huge. Inter 16px/1.7 for long paragraphs.',
      surface: 'Flat. Crowded characters such as # and M are the strongest tone, a lone dot the faintest.',
      shape: 'Everything falls on a grid one character wide.',
      space: 'Wide empty ground against dense patches of characters.',
      motion: 'Characters swap in their cells in a single frame.',
      imagery: 'Pictures, charts and marks set in characters, or a photograph in the same two tones.',
      techniques: [
        'Tone to type: sample a one-tone image on a fixed grid, about 234 cells wide or 156 on a phone, and give each letter an opacity that follows the tone.',
        'Or choose the character by tone from a ramp of about 10, faint to strong: . : + * i o e N M #',
        'Draw it on a canvas or in a pre with line-height 1 and ligatures off, and keep the same words as real text for search and screen readers.',
      ],
    },
    moods: [
      {
        id: 'typed-letter', name: 'Typed letter',
        feel: 'Bond paper, a blue-black ribbon, an e that always jumps. Pictures made from the letter\'s own words. Personal, upright, written at a kitchen table.',
        scenes: [
          'A hand as tall as the view, built from the words of the letter. Where the fingers close the words crowd together, and there they can be read.',
          'One letter so near that it fills everything, with the weave of the ribbon in it, and the whole message is typed small down its stem.',
        ],
        colors: { ground: '#f1f4f5', words: '#18213f' },
      },
      {
        id: 'jazz-cellar', name: 'Jazz cellar',
        feel: 'Low ceiling, brushed drum, a programme typed by the owner. Pictures of players made from the sounds they play. Warm dark, loose, after hours.',
        scenes: [
          'A trumpet player as tall as the view, built from the letters of what the trumpet says, and the evening can be read in the folds of the coat.',
          'A piano keyboard of typed bars from edge to edge, the black keys packed with #, and every white key is one thing on offer, named along its length.',
        ],
        colors: { ground: '#17110d', words: '#f6e6c6' },
      },
      {
        id: 'birch-wood', name: 'Birch wood',
        feel: 'Snow light, silence and thin dark trunks. Everything drawn with l, I and an exclamation mark. Pictures of bark, tracks and breath. Spare, cold, attentive.',
        scenes: [
          'A wood of upright strokes, l and I and !, from edge to edge and many rows deep, and here and there between the trunks a whole word is standing.',
          'A year as twelve bands of type, crowded with marks in June and nearly blank in January, so the busy months are seen before they are read.',
        ],
        colors: { ground: '#e2e8ec', words: '#1a2126' },
      },
      {
        id: 'telegram', name: 'Telegram, urgent',
        feel: 'Capitals on pasted strips, a buff yellow form, a boy on a bicycle. Pictures are few and rough. Blunt, breathless, no adjectives.',
        scenes: [
          'Strips of capitals are pasted one under another over the whole form, a little crooked, STOP after each, and the last is still wet with glue.',
          'A message charged by the word: every word in its own ruled box with its cost beneath it, and the sum typed after the last.',
        ],
        colors: { ground: '#f0d987', words: '#261d10' },
      },
      {
        id: 'site-office', name: 'Site office',
        feel: 'Blue copies on a trestle table, held down with mugs, the door banging. Pictures of stairs, beams and pipes in pale typed lines. Practical, windy, full of corrections.',
        scenes: [
          'A floor plan as large as the view, drawn with dashes, bars and plus signs. Each room has its name and its size typed in it, and each gap is a way in.',
          'A bridge of slashes and underscores crosses the view from both sides, every pier stands on a date, and the last gap in the middle is still open.',
        ],
        colors: { ground: '#143a78', words: '#eef4ff' },
      },
      {
        id: 'typed-poem', name: 'Poem on a white wall',
        feel: 'A gallery in 1963, white paint, a machine with a red half to its ribbon. Pictures in which a word does what it says. Playful, strict, meant to be said aloud.',
        scenes: [
          'Words as tall as the view that do what they mean: FALL tips over letter by letter, OPEN has a gap to look through, MORE runs off the edge.',
          'Lines of type leave one red word like spokes and run out to every edge, and each spoke is a sentence that begins with it.',
        ],
        colors: { ground: '#fbfbf9', words: '#17120f', mark: '#c81e1e' },
      },
    ],
  },
  {
    styleId: 'duotone-bold',
    example: {
      subject: 'a winter series of night running races with an entry form and results',
      parts: ['race', 'runner', 'running', '10K', 'bib', 'entry fee', 'places left', 'elevation', 'checkpoint', 'finish time', 'winner', 'club', 'stride'],
    },
    look: {
      essence: 'Two inks and nothing between them, one dark and one hot, printed hard over photographs and huge narrow capitals.',
      color: 'A dark ink and a bright one, equals: either can be the ground. The mood brings the pair.',
      type: 'Anton capitals (load it as well), leaning, for short loud lines. Big Shoulders Display 900, upright and tall. Golos Text 17px/1.55 for sentences.',
      surface: 'Solid, opaque ink. In-between tones exist only inside a photograph.',
      shape: 'Square-cut blocks of colour, some with a lean to them.',
      space: 'Blunt: big things stacked close, then plain ground.',
      motion: 'One fast flood of colour, 160ms.',
      imagery: 'Photographs in hard light with deep shadow, cropped so that the subject pushes out of the frame, printed in the two inks.',
      techniques: [
        'Duotone: greyscale, raise contrast about 30%, then map its dark end to the dark ink and its light end to the bright one with an SVG feComponentTransfer.',
        'Lean: skew(-10deg) on large capitals and -8deg on smaller ones, at 0.92 line height.',
        'Words on a photograph: the ground at about 70% behind them, fading out over 55% of the picture from whichever side they are on.',
      ],
    },
    moods: [
      {
        id: 'monsoon', name: 'Monsoon',
        feel: 'Dark green and marigold, water up to the kerb, horns and laughing. Pictures of umbrellas, wheels and bare feet in the wet. Drenched, impatient, alive.',
        scenes: [
          'A street in hard rain from straight above: umbrellas from edge to edge, all tilted one way, with one name, time or price on each.',
          'Flood water in solid ink stands as high as the amount it shows, and a line of huge capitals wades in it to the waist.',
        ],
        colors: { ground: '#0c2c28', words: '#edf7ea', mark: '#ffc043' },
      },
      {
        id: 'rodeo', name: 'Rodeo',
        feel: 'Mustard dust, leather and a loudspeaker at midday. Pictures of hooves, hats and ropes in mid-air. Reckless, sunburnt, eight seconds long.',
        scenes: [
          'A horse at the top of its jump, so near that only the arc of its back fits, and the claim rides that arc from end to end.',
          'One numeral as tall as the view counts up to eight and leans further over with every second it stays on.',
        ],
        colors: { ground: '#f2b632', words: '#2b1006', mark: '#7c2208' },
      },
      {
        id: 'roller-rink', name: 'Roller rink',
        feel: 'Hot pink and plum, polished boards, the smell of popcorn. Pictures of wheels, knees and swinging hair. Giddy, show-off, hold my hand.',
        scenes: [
          'The rink from above, with the words going round it as the skaters do, bunched on the bends and stretched on the straights.',
          'One skater caught nine times across the view as if by a strobe, each time a little further on, with one step of the story at each.',
        ],
        colors: { ground: '#ff9dbd', words: '#2b0822', mark: '#78104f' },
      },
      {
        id: 'lifeboat-call', name: 'Lifeboat call',
        feel: 'Petrol-dark sea and cold green light, boots pulled on in the doorway. Pictures of spray, ropes and oilskins in hard lamplight. Urgent, sure, all together.',
        scenes: [
          'A slipway drops from one corner to the opposite one, and the headline goes down it, its letters wider and wider towards the water.',
          'The call board for one night: each alarm a tall time and four words, and the one still out at sea flooded in the bright ink.',
        ],
        colors: { ground: '#08303b', words: '#ecf8f3', mark: '#74e0bf' },
      },
      {
        id: 'fencing-hall', name: 'Fencing hall',
        feel: 'Ink black and raspberry on white: cloth, steel mesh, pale boards. Pictures of lunges, masks and a blade bent almost double. Quick, polite, merciless.',
        scenes: [
          'One blade from edge to edge, bent like a bow. The facts stand along it, and the thing to do is at the point.',
          'Two masks face to face, each as large as half the view, and in the gap between them the one difference that decides.',
        ],
        colors: { ground: '#f0f1ee', words: '#191b20', mark: '#b3134f' },
      },
      {
        id: 'break-time', name: 'Break time',
        feel: 'Sky blue and deep indigo, a bell and forty children through one door. Pictures of jumps, scuffed shoes and flying coats. Loud, free, ten minutes only.',
        scenes: [
          'Hopscotch chalked from your feet to the far wall. Every square is one step with its number, and one shoe hangs in the air above the next.',
          'One shouted word starts tiny in a corner and grows letter by letter until the last one no longer fits.',
        ],
        colors: { ground: '#a8dcf4', words: '#1a1552', mark: '#3b27a8' },
      },
    ],
  },
  {
    styleId: 'mesh-gradient',
    example: {
      subject: 'a colour clock whose time of day changes the sky from afterglow to nightfall and saves it as a wallpaper',
      parts: ['colour clock', 'dusk', 'sunset', 'afterglow', 'nightfall', 'blue hour', 'apricot', 'light atlas', 'wallpaper', 'chromatic time', 'dayform', 'time of day'],
    },
    look: {
      essence: 'Hot, saturated colours melting into each other like a sky, with thin, calm type in front of them.',
      color: 'var(--mix-1), var(--mix-2) and the accent run together on the ground, and the places where they meet are the best part.',
      type: 'Inter 340, enormous and very tight; Inter 400 for reading; DM Mono for small labels and counts.',
      surface: 'Blurred pools of colour under film grain, smooth or broken up by glass, water or haze.',
      shape: 'No outline of its own: soft edges, now and then cut hard like a photographic print.',
      space: 'One big thing and a lot of colour, or plain ground with wide gaps.',
      motion: 'Colour drifts and turns slowly, or answers the hand; it changes as one body.',
      imagery: 'Light itself more than things: skies, lamps through fog, colour on a wall.',
      techniques: [
        'Field: 8-12 rotated, overlapping radial-gradient ovals in var(--mix-1), var(--mix-2), the accent and one near-white core; a canvas if they have to change.',
        'Grain: a noise tile at 25% in overlay blend on the colour, none on plain areas.',
        'Large thin type: weight 340, line-height 0.97, -0.106em, where the field is closest to the ground.',
      ],
    },
    moods: [
      {
        id: 'office-door', name: 'Someone is in',
        feel: 'Ribbed glass, tobacco brown and a desk lamp still on, around 1947. Pictures of hats, blinds and shapes crossing a lit room. Dry, watchful, not yet closed.',
        scenes: [
          'An office door of ribbed glass fills the view, the name and the hours painted on it in thin letters, and a lit room moves behind them in upright slices.',
          'A ribbed pane as wide as the view has one clear strip in it. All that passes behind is stripes of colour until it reaches the strip, and there it can be read.',
        ],
        colors: { ground: '#191410', words: '#f8efe2', mark: '#f2b45c' },
        vars: { '--mix-1': '#b5432a', '--mix-2': '#4f7a5c' },
      },
      {
        id: 'bath-house', name: 'Bath house',
        feel: 'White tiles, steam and skin going pink. Pictures of brass taps, wet wood and folded towels. Clean, slow, half asleep.',
        scenes: [
          'A wall of ribbed shower glass, cool at one end, hot at the other. One enormous thin number slides along it to wherever a hand pulls it.',
          'Numbered hooks run round a white room full of steam. A coloured towel means taken, and a bare hook is free to choose.',
        ],
        colors: { ground: '#eef3f1', words: '#17282c', mark: '#a83a1c' },
        vars: { '--mix-1': '#ff9466', '--mix-2': '#6cc3d1' },
      },
      {
        id: 'jukebox', name: 'Jukebox',
        feel: 'Cherry, tangerine and chrome in a diner after school, 1956. Pictures of coins, straws and bubbling tubes. Loud, sweet, your turn to choose.',
        scenes: [
          'The lit front of a jukebox from edge to edge: ribbed glass round a rack of typed cards, each with a letter, a number and one choice.',
          'Two keys go down. A letter and a number as tall as the view light up, and all the colour swings to what was chosen.',
        ],
        colors: { ground: '#200912', words: '#fff0e6', mark: '#ffb02e' },
        vars: { '--mix-1': '#e8243c', '--mix-2': '#12a594' },
      },
      {
        id: 'grow-tunnel', name: 'Grow tunnel',
        feel: 'Pink lamps in a plastic tunnel, snow on the field outside. Pictures of wet leaves, hoses and fogged panels. Humid, strange, growing all night.',
        scenes: [
          'A long plastic tunnel glows in a black field. Each bay has its own colour, from just sown to ready, its name and date over the door.',
          'Leaves press against ribbed plastic, so near that they are only stripes. The day, the count and what to do next are written on it in marker pen.',
        ],
        colors: { ground: '#150f1a', words: '#f7ecf5', mark: '#ff86d0' },
        vars: { '--mix-1': '#c22a9b', '--mix-2': '#5fae3a' },
      },
      {
        id: 'dye-yard', name: 'Dye yard',
        feel: 'Wet silk in madder, marigold and pink, hung out in white sun. Pictures of stained hands, vats and pleats. Hot, barefoot, generous with colour.',
        scenes: [
          'Vats from straight above, round pools of hot colour from edge to edge. Each is something in the making, its name chalked on the rim.',
          'One pleated cloth, held shut, shows a stripe of every colour. Pulled open to both edges of the view, it is the whole name.',
        ],
        colors: { ground: '#f8f1f4', words: '#33102e', mark: '#a81560' },
        vars: { '--mix-1': '#f0902c', '--mix-2': '#e0457f' },
      },
      {
        id: 'storm-desk', name: 'Storm desk',
        feel: 'A wall of screens before dawn, coffee, three phones. Pictures of radar, coastlines and wet roofs. Alert, technical, far from the wind.',
        scenes: [
          'A coast from above under one slow patch of heat, cool at its rim, near white at its heart. Towns in thin type light up as it reaches them.',
          'The eye of the storm, as wide as the view: calm bare ground in the middle, where the words are, and all the heat turning round it.',
        ],
        colors: { ground: '#0d2024', words: '#eaf4f0', mark: '#f6d04a' },
        vars: { '--mix-1': '#2f9e63', '--mix-2': '#e2502b' },
      },
    ],
    variables: { '--mix-1': '#494ceb', '--mix-2': '#fe5e83' },
  },
  {
    styleId: 'framer-motion',
    example: {
      subject: 'a motion studio that shows three animated works on an editing timeline',
      parts: ['timeline', 'keyframe', 'fps', 'needle', 'playhead', 'ruler', 'timer', 'delay', 'stagger', 'crop corner', 'transport', 'play', 'rewind', 'scrub', 'studio', 'piece', 'brief', 'animation'],
    },
    look: {
      essence: 'Movement is the material: things turn, open and change place with real weight, and even a still frame looks about to move.',
      color: 'Open air and one lively hue, the accent. Things keep their own colours.',
      type: 'Inter at 570, set close at -0.05em, from quiet captions to enormous words. DM Mono for live figures.',
      surface: 'Flat ground; what moves is polished, reflecting and solid.',
      shape: 'Clean solid forms that hold up from every side, 4px corners on small parts.',
      space: 'One thing at a time, with open ground for its whole movement.',
      motion: 'Everything has mass: it starts late, settles without a wobble, and can be stopped or turned back at any point.',
      imagery: 'Things caught halfway: opening, falling, folding, coming apart, before and after.',
      techniques: [
        'Weight: a critically damped spring (stiffness 300, damping 35), or input mapped to pose one to one.',
        'Related parts follow about 120ms apart. Under reduced motion the end pose is simply there.',
        'Moved items: View Transitions or FLIP on transform only, 150-250ms.',
        'Polish: from a dark shade of the accent to a 2px, nearly white highlight that shifts as the thing turns.',
      ],
    },
    moods: [
      {
        id: 'diving-tower', name: 'Diving tower',
        feel: 'An open-air pool at seven on an August evening, the concrete still warm. Pictures of bodies in the air and long light. Bold, sunburnt, one breath before.',
        scenes: [
          'One dive in nine poses, all in the air at once from the top of the tower to the water. Follow it down, and the splash throws up the words.',
          'Seen from under water: a diver breaks through the bright surface, and the trail of bubbles slowly straightens into a line of words.',
        ],
        colors: { ground: '#ffbfa3', words: '#30131a', mark: '#8f1240' },
      },
      {
        id: 'marble-run', name: 'Marble run',
        feel: 'A rainy afternoon with wooden ramps all over the carpet. Pictures of steel balls, bells and small hands. Clattering, clever, once more from the top.',
        scenes: [
          'A steel ball runs down through one giant word, along the top of a letter, round inside the next and out at the last. Each letter tips as it passes.',
          'Standing tiles curl away across the whole view, one step on each. They fall exactly as far as you have come and stand up again when you go back.',
        ],
        colors: { ground: '#c6ecd6', words: '#10302a', mark: '#a81a40' },
      },
      {
        id: 'kite-weather', name: 'Kite weather',
        feel: 'A hill, a hard wind and string burning the fingers. Pictures of taut cloth, running legs and very clear air. Boisterous, light, hats coming off.',
        scenes: [
          'A kite pulls right across the sky, and the lines of text are its tail: each one swings after the one before it.',
          'Long grass from edge to edge, bending as the wind goes over. The words lie on the ground and show wherever the grass bows.',
        ],
        colors: { ground: '#cbe4f7', words: '#10263b', mark: '#a81d1d' },
      },
      {
        id: 'arrivals-hall', name: 'Arrivals hall',
        feel: 'Marble echo, clatter overhead and people looking up with flowers. Pictures of cases, hugs and clocks. Restless, big-hearted, any minute now.',
        scenes: [
          'Two tall doors slide apart and shut again, and each time somebody else stands behind them holding up a card with one thing you wait for.',
          'Things come round on a belt that curves in at one side and out at the other. The one in front of you slows down and turns its label to you.',
        ],
        colors: { ground: '#0f2c26', words: '#f3f2e5', mark: '#f5cf62' },
      },
      {
        id: 'heavy-sea', name: 'Heavy sea',
        feel: 'A varnished cabin in a gale, everything creaking. Pictures of swinging lamps, charts and coffee climbing the side of a mug. Queasy, thrilling, holding on.',
        scenes: [
          'The whole cabin leans as you move, walls, bunk and window together, while the lamp, the water in a glass and every word stay level.',
          'Each item is a loose thing on a table that tips with your hand. They slide to the low side and settle there in order, the heaviest first.',
        ],
        colors: { ground: '#2b1610', words: '#fbeadb', mark: '#ffb765' },
      },
      {
        id: 'morning-ice', name: 'Morning ice',
        feel: 'An empty rink at six, breath in the air and pipes humming under the floor. Pictures of blades, spray and long curved cuts. Crisp, alone, wonderfully fast.',
        scenes: [
          'One skate cuts a line across the whole sheet of ice, and the line is the name, written in a single go as far as you follow it.',
          'The ice machine drives over in wide strips. Behind it the old marks are gone, and the next thing to read lies fresh under a film of water.',
        ],
        colors: { ground: '#e3eff3', words: '#122a35', mark: '#a81264' },
      },
    ],
  },
  {
    styleId: 'claymorphism',
    example: {
      subject: 'a children\'s vegetable patch where scrolling pulls a smiling carrot out of the soil',
      parts: ['carrot', 'radish', 'turnip', 'vegetable', 'veggie', 'soil', 'planted', 'replant', 'ladybird', 'bee', 'mushroom', 'scroll to pull'],
    },
    look: {
      essence: 'A small world modelled by hand in matt clay: fat shapes, thumb marks and soft light, all of it asking to be pressed.',
      color: 'Modelling clay straight from the packet: three or four strong solid colours against each other, the accent and var(--clay) among them, and the ground is one of them.',
      type: 'Titan One, as if each letter were a lump of clay; it has no Korean or Japanese, so load Bagel Fat One or Mochiy Pop One as well; Inter 540-640 for sentences and controls, tracked tight.',
      surface: 'Matt and really modelled in 3D: light rolls over every bulge, dent and thumb mark, and things throw soft shadows on the clay they stand on.',
      shape: 'Thick and rounded, 34px corners or rounder, slightly lumpy.',
      space: 'One small world, seen close: huge letters and things stand together on the same clay ground and fill the view, with a few crumbs and tools around them.',
      motion: 'Soft and heavy: a piece sinks under a press, squashes a little and comes back in 0.23s.',
      imagery: 'A real 3D render of things modelled as if for a miniature film set, with a face where a joke is welcome.',
      techniques: [
        'The picture is a true 3D render, never flat SVG or CSS shapes: from an image generator if there is one, else one frame of three.js, saved as a wide and a tall WebP and placed as an image, because a page opened as a file runs no module scripts. Camera at 24 degrees, low and close: letters half as tall as the view, things two thirds of that, and look at the frame until nothing is lost.',
        'Clay: MeshPhysicalMaterial with roughness .62, sheen .5, clearcoat .12, and 3D noise that bends the normals a little, lumps at frequency 2 and grain at 34. RoomEnvironment at .4, one warm DirectionalLight at 3 with wide soft shadows, NeutralToneMapping.',
        'Words are clay too: glyph outlines (opentype.js; curl on a Google Fonts css2 link with &text= gives a small TTF) into ExtrudeGeometry, bevelThickness 9% of the letter height, bevelSize 5%, bevelOffset -3.5%, 18 segments; mergeVertices, then new normals. Each letter has its own colour and a turn of 2-8 degrees.',
        'Things from fat rounded profiles: LatheGeometry for cups and bowls, TubeGeometry for handles and smiles, squashed spheres for eyes, cheeks and crumbs, corners rounded by 15% or more.',
        'Small controls: inset 1px 4px 6px of a lighter tone, inset -2px -6px 8px of a darker one, and 0 4px 0 var(--ledge).',
      ],
    },
    moods: [
      {
        id: 'brickyard', name: 'Brickyard',
        feel: 'Wet red earth, straw and noon heat, with stacks drying under pale blue nets. Pictures of palms and moulds. Heavy, sweaty, cheerful work.',
        scenes: [
          'A wall of handmade bricks from edge to edge, no two quite alike, with one offer, price or name pressed into each. The newest are still dark and wet.',
          'A giant word built of stacked bricks, taller than the view, with ladders leaning on it and the facts chalked on its lowest rows.',
        ],
        colors: { ground: '#6f2a1c', words: '#fdeee0', mark: '#a8d8e0' },
        vars: { '--clay': '#e39a66', '--ledge': '#5f97a3' },
      },
      {
        id: 'first-ledger', name: 'First ledger',
        feel: 'A counting house four thousand years ago: dry tablets, reed marks, lapis beads, a strip of sun. Pictures of thumbs and tiny signs. Orderly, patient, older than paper.',
        scenes: [
          'One clay tablet as large as the view, ruled by finger into rows. Every entry is pressed in with a reed, and its amount is a row of round dents.',
          'A hollow clay ball cracks open like an egg, and the counters sealed inside roll across the whole view, each marked with what it stands for.',
        ],
        colors: { ground: '#d8c49c', words: '#35230f', mark: '#1c478a' },
        vars: { '--clay': '#bb8450', '--ledge': '#12305f' },
      },
      {
        id: 'under-the-bed', name: 'Under the bed',
        feel: 'Plum dark, sour green and pink gums: monsters made by somebody who is fond of them. Pictures of warts, claws and lost socks. Rude, cosy, giggling.',
        scenes: [
          'A mouth wide open from edge to edge. Each fat tooth is something to choose, and the few words to know lie on the tongue.',
          'A long fat monster lies curled round the whole view with its tail in its mouth, and all there is to read lies guarded in the ring.',
        ],
        colors: { ground: '#2b1233', words: '#fbeaf0', mark: '#a9dc52' },
        vars: { '--clay': '#f07f9c', '--ledge': '#6c9426' },
      },
      {
        id: 'between-frames', name: 'Between two frames',
        feel: 'An animation studio late at night: deep blue backdrop, hot lamps, wire and tape. Pictures of hands reaching into tiny rooms. Patient, playful, slightly mad.',
        scenes: [
          'A hand, larger than everything else, reaches into the tiny room and sets the last letter of the name in its place.',
          'The tiny set with everything around it showing: lamps like towers, a horizon painted on a board, and the name built as scenery in the middle.',
        ],
        colors: { ground: '#18285a', words: '#f8f0dd', mark: '#ffbe55' },
        vars: { '--clay': '#ee7660', '--ledge': '#b5791c' },
      },
      {
        id: 'rush-hour', name: 'Rush hour',
        feel: 'Concrete, wet paint and horns on a grey morning, with everything on wheels. Pictures of bumpers, cones and fat tyres. Loud, impatient, good-natured.',
        scenes: [
          'A jam of fat clay lorries, bumper to bumper from edge to edge, each with one thing to offer on its back and its name on the door.',
          'A roundabout from straight above, as wide as the view. Every road out of it is signposted to one place or task.',
        ],
        colors: { ground: '#d3d6d3', words: '#1e2226', mark: '#a9231a' },
        vars: { '--clay': '#efb02e', '--ledge': '#6f120c' },
      },
      {
        id: 'slow-giants', name: 'Slow giants',
        feel: 'Elephant grey, dry grass and late afternoon heat. Pictures of hide, eyelashes and big careful feet. Patient, heavy, kind, in no hurry at all.',
        scenes: [
          'The flank of one huge animal fills everything, creased and thumb-marked, and the words are drawn in the dust on it with a finger.',
          'Heavy animals walk trunk to tail across the whole view, and each carries one step, date or load on its back. The last is still small.',
        ],
        colors: { ground: '#b8b0b1', words: '#211a20', mark: '#74193f' },
        vars: { '--clay': '#d39a4e', '--ledge': '#4a0d27' },
      },
    ],
    variables: { '--clay': '#ff6e25', '--ledge': '#154927' },
  },
  {
    styleId: 'neumorphism',
    example: {
      subject: 'a world clock with a dial that sets the hour and a list of seven cities',
      parts: ['clock', 'city', 'cities', 'time zone', 'UTC', 'dawn', 'noon', 'dusk', 'midnight', 'local time'],
    },
    look: {
      essence: 'One sheet of a single material, raised here and pressed in there, drawn by light and shade alone.',
      color: 'Everything has the colour of the ground, with a small inlay of the accent. The mood brings the material: pale or dark, warm or cold.',
      type: 'Inter, thin (310) when very large, 400-540 for the rest; DM Mono for units.',
      surface: 'Satin and opaque, lit from one side: a raised shape is bright there and shaded opposite, a pressed one the reverse, inside.',
      shape: 'Moulded and seamless: 30px corners, soft ridges, hollows.',
      space: 'Wide and quiet, with clear ground for the shadows.',
      motion: 'Things sink and rise as part of the sheet, easing over 200-500ms.',
      imagery: 'Relief in the same material: a face, a hand, a landscape or a word pressed out of the ground.',
      techniques: [
        'Raised: 6px 7px 15px var(--shade), -6px -6px 15px var(--light), inset 1px 1.5px 2px var(--rim), inset -1.5px -1.5px 2px var(--turn).',
        'Pressed: inset 3px 4px 8px var(--shade), inset -3px -4px 8px var(--light). A deep hollow has the first one twice.',
        'Curved face: linear-gradient(145deg) from the ground with 10% white to the ground with 8% black.',
        'Relief from a picture: a blurred greyscale height map through feDiffuseLighting at a surfaceScale of 3-6.',
      ],
    },
    moods: [
      {
        id: 'cast-room', name: 'Cast room',
        feel: 'A museum store of plaster noses and folds under a north window. Pictures of seams and chalky fingers. Learned, hushed, slightly ghostly.',
        scenes: [
          'A frieze runs from edge to edge, its figures standing a hand\'s width out of the wall. Each group is one part of the story, named in the band below.',
          'A mould opened in two halves. What is hollow on one side stands out on the other, words and all: before and after, yours and ours.',
        ],
        colors: { ground: '#d9d5cb', words: '#2b2824', mark: '#1f5a47' },
        vars: { '--light': '#fffdf6e6', '--shade': '#8e867580', '--rim': '#fffefa', '--turn': '#a59c8a70' },
      },
      {
        id: 'by-touch', name: 'By touch',
        feel: 'A room with the lights off, read with the fingertips: dots, ridges, smooth places. Pictures show only what a low lamp catches. Intent, private, very close.',
        scenes: [
          'Raised dots as big as coins cover the whole view, and those that stand highest join up into one giant word.',
          'A map made for fingers. Ridges run from where your hand rests to everything that can be reached, and each ends in a raised name.',
        ],
        colors: { ground: '#1c2130', words: '#e9ecf4', mark: '#f2b48c' },
        vars: { '--light': '#3f4a6680', '--shade': '#04060ccc', '--rim': '#5a6687', '--turn': '#0a0d1680' },
      },
      {
        id: 'salt-flat', name: 'Salt flat',
        feel: 'White crust with a blush of pink, heat haze, nothing for miles. Pictures of crystals, rakes and squinting faces. Vast, blinding, silent.',
        scenes: [
          'Salt crust in six-sided plates from edge to edge, each with a raised rim and one offer or one fact in its hollow.',
          'Rows of raked salt cones as far as one can see, each as tall as the amount it stands for, with the figure pressed in at its foot.',
        ],
        colors: { ground: '#f0dfdc', words: '#3a2029', mark: '#a1264f' },
        vars: { '--light': '#fffafaf2', '--shade': '#c2979880', '--rim': '#fffbfb', '--turn': '#cba7a470' },
      },
      {
        id: 'bar-of-soap', name: 'Bar of soap',
        feel: 'Wet enamel, steam and a green bar worn thin by hands. Pictures of suds, knuckles and drips. Fresh, slippery, faintly comic.',
        scenes: [
          'A bar of soap larger than the view, its name pressed in as deep as a finger and already half washed away.',
          'The same bar seven times across the view, from brand new to a sliver. Each is a day, a stage, or how much is left.',
        ],
        colors: { ground: '#c3dccb', words: '#14332a', mark: '#1c3f93' },
        vars: { '--light': '#f3fff6d9', '--shade': '#7d9f8b80', '--rim': '#f7fff9', '--turn': '#8bab9770' },
      },
      {
        id: 'last-square', name: 'Last square',
        feel: 'Dark chocolate, crumpled blue foil and a snap in a quiet kitchen. Pictures of broken edges and thumbprints. Rich, greedy, hard to share.',
        scenes: [
          'A slab of chocolate as large as the view. Every square has one offer on it, and a corner is already snapped off.',
          'Foil pressed so tightly over everything that the words beneath show as ridges, until one corner is peeled back.',
        ],
        colors: { ground: '#38211a', words: '#f9eadd', mark: '#8ccbe8' },
        vars: { '--light': '#6b473a80', '--shade': '#110703b3', '--rim': '#8d6250', '--turn': '#1c0e0980' },
      },
      {
        id: 'bakelite', name: 'Bakelite, 1936',
        feel: 'Oxblood plastic worn to satin, a green tuning eye and voices from far away. Pictures of fingertips, cords and radio cloth. Formal, clicking, lamplit.',
        scenes: [
          'A telephone dial as wide as the view, its finger holes sunk deep. Every hole is a choice, and the whole ring turns when one is taken.',
          'Raised ribs like the front of a loudspeaker run from edge to edge, and as the voice speaks the words push out of them.',
        ],
        colors: { ground: '#47161a', words: '#fbe8dc', mark: '#a9dd8c' },
        vars: { '--light': '#86393c80', '--shade': '#170305b3', '--rim': '#a85a58', '--turn': '#25080a80' },
      },
    ],
    variables: { '--light': '#ffffffdf', '--shade': '#94a0b273', '--rim': '#fff', '--turn': '#9aa5ad70' },
  },
  {
    styleId: 'soft-pastel',
    example: {
      subject: 'a gelato bar where the visitor stacks three scoops on a cone and keeps a ticket of it',
      parts: ['gelato', 'ice cream', 'cone', 'scoop', 'waffle', 'flavour', 'strawberry', 'pistachio', 'vanilla', 'cherry', 'cherries'],
    },
    look: {
      essence: 'A cheerful poster in chalky colours: broad flat shapes, chunky letters with a thick edge, nothing sharp anywhere.',
      color: 'Chalky fields, the ground and var(--second), with var(--edge) round things like the border of a sticker, and an ink that has a hue in it too.',
      type: 'Titan One, its letters turned and nudged by hand (it has no Korean or Japanese, so load Bagel Fat One or Mochiy Pop One as well); Inter 690-800 for headings, 400-530 for reading, all tracked tight.',
      surface: 'Flat and dry like poster paint or chalk.',
      shape: 'Ovals, clouds, wavy edges and 20px corners.',
      space: 'Big and simple: a few large round things with plain colour between them.',
      motion: 'Things drop in, overshoot and settle in 460ms at a slight tilt.',
      imagery: 'Real things photographed close and cut out on flat colour, or soft drawings with few lines.',
      techniques: [
        'Sticker letters: six small text-shadows in var(--edge) around them, then a 0.09em drop in a darker accent; letters turned between -5deg and 12deg.',
        'Wavy edge: an SVG path or a radial-gradient mask with waves 60-120px long.',
        'Chalk: feTurbulence at a baseFrequency near 0.9, at 6-8% over the flat colour.',
        'Bounce: cubic-bezier(0.25, 1.35, 0.4, 1) over 460ms; with reduced motion pieces appear in place.',
      ],
    },
    moods: [
      {
        id: 'out-of-season', name: 'Out of season',
        feel: 'A seaside resort in November: salt-bleached paint, rust, rain and one café still open. Pictures of gulls and wet deckchairs. Wistful, dry-humoured, windy.',
        scenes: [
          'Beach huts shoulder to shoulder from edge to edge, each in its own faded stripes with one offer painted on the door. Two are boarded up until spring.',
          'A pier walks out across the whole view on thin legs, and every date, stop or price has its own kiosk on it.',
        ],
        colors: { ground: '#c3d5cc', words: '#1c3640', mark: '#963311' },
        vars: { '--second': '#e8c6a4', '--edge': '#fbf8ee' },
      },
      {
        id: 'after-school', name: 'After school',
        feel: 'Coloured chalk on a dark green board, dust in the last sun, chairs on the tables. Pictures cut out and held by magnets. Clear, bright, a bit cheeky.',
        scenes: [
          'One enormous sum in fat chalk from edge to edge, and under every number in it a short note says what it is.',
          'Yesterday\'s words wiped to a pale cloud over the whole board, and today\'s written across it, large and fresh.',
        ],
        colors: { ground: '#1d3b33', words: '#f7f2e3', mark: '#ffd683' },
        vars: { '--second': '#f0a3b2', '--edge': '#f1ead6' },
      },
      {
        id: 'masked-bout', name: 'Masked bout',
        feel: 'Satin capes, popcorn and a bell: wrestling posters on a hot street. Pictures of masks, boots and raised fists. Boastful, sweaty, hilarious.',
        scenes: [
          'Two giant names crash into each other in the middle of the view, one from either side, tilted, with a burst where they meet.',
          'Rows of wrestling masks from edge to edge, each a loud face of its own, and across each forehead a name and one boast.',
        ],
        colors: { ground: '#f5c976', words: '#4a0f33', mark: '#98124c' },
        vars: { '--second': '#7fcdc8', '--edge': '#fff6e2' },
      },
      {
        id: 'bathroom-cabinet', name: 'Bathroom cabinet',
        feel: 'Chalky tablets, folded leaflets and lilac boxes from the nineteen-fifties. Pictures of droppers, plasters and cotton wool. Clean, careful, oddly comforting.',
        scenes: [
          'A sheet of chalky tablets as large as the view, one for each day or step. Those already taken have left torn foil.',
          'A leaflet unfolded until it covers everything, its creases making small numbered panels, each with one question and its answer.',
        ],
        colors: { ground: '#d9d3ec', words: '#2a2049', mark: '#0f5a42' },
        vars: { '--second': '#bcdfd0', '--edge': '#fdfbff' },
      },
      {
        id: 'fair-after-dark', name: 'Fair after dark',
        feel: 'Sugar-coloured bulbs in a navy night, diesel, frost and loud organ music. Pictures of painted horses, prizes and cold hands. Giddy, tender, a little shabby.',
        scenes: [
          'A big wheel so large that only its lower half fits. Every gondola is something to choose, and the lowest one hangs open in front of you.',
          'Toffee apples from edge to edge, each with its own shine, and the paper flag on every stick names one thing to have.',
        ],
        colors: { ground: '#14264a', words: '#fff0e3', mark: '#ffadc4' },
        vars: { '--second': '#8fd6c9', '--edge': '#fff7ea' },
      },
      {
        id: 'hair-salon', name: 'Hair salon',
        feel: 'Salmon walls, strip lights and tea under the dryers on a Saturday morning. Pictures of curlers, combs and glossy magazines. Noisy, sociable, deadly serious.',
        scenes: [
          'Dryer hoods as big as planets from edge to edge, and under each of them somebody calls out one piece of news.',
          'One head of hair fills the view, wound on fat rollers, and round every roller goes a strip of paper with a name or a time.',
        ],
        colors: { ground: '#f3b8a4', words: '#4b1526', mark: '#33309a' },
        vars: { '--second': '#a9d8c4', '--edge': '#fff5ea' },
      },
    ],
    variables: { '--second': '#fff1ad', '--edge': '#fff8e4' },
  },
  {
    styleId: 'notion-style',
    example: {
      subject: 'a letterpress printer\'s notes on two-colour fruit crate labels',
      parts: ['letterpress', 'proof sheet', 'plate', 'crate', 'fruit', 'orange', 'paper stock', 'register', 'printer', 'printed'],
    },
    look: {
      essence: 'A clean page you can think on: plain type, close even lines, and colour that comes only from what people put there.',
      color: 'One ground, one ink and quiet shades between, with a calm accent. The mood picks the page.',
      type: 'The reader\'s own system face (ui-sans-serif, Segoe UI) for everything, slightly tight. Large at weight 750 and plain; text 16-18px, labels 13-14px in muted ink.',
      surface: 'Flat paper with almost no boxes. Indentation, a hairline or a faint fill shows what belongs together.',
      shape: 'Corners of 3-5px, 10px on something that floats.',
      space: 'Close and even, on 4px steps with rows of 32-40px and a narrow measure for text.',
      motion: 'Barely noticed: a fill appears in 120ms, a fold opens.',
      imagery: 'Real photographs, screens and pieces of work, shown generously. Simple line glyphs.',
      techniques: [
        'Lines and fills, all of the text colour: 1px hairlines at 12%, the current row at 8%, 5% under the pointer.',
        'Tags: 4px corners, the text colour on a 14% tint.',
        'Setting: large at 750, -0.051em and 1.22; text at 1.76, at most 42em wide.',
        'Floating: the ground lifted a little, 0 18px 80px of black at 22%.',
      ],
    },
    moods: [
      {
        id: 'moving-day', name: 'Moving day',
        feel: 'Bare rooms, cardboard, tape and a kettle on the floor. Pictures of things half wrapped, in light without curtains. Excited, echoing, everything still possible.',
        scenes: [
          'An empty room with a slip of paper wherever something will stand. What has arrived is there in full colour, and the slips still lying there show what is missing.',
          'A door frame as tall as the view, with pencil marks up its edge. Each mark has a date and a few words, and the newest is the highest.',
        ],
        colors: { ground: '#eef1ef', words: '#252a28', mark: '#0f7350' },
      },
      {
        id: 'night-before-the-exam', name: 'Night before the exam',
        feel: 'Two in the morning, one lamp, cold noodles and a marker running dry. Pictures of bent corners and inky thumbs. Tired, silly, suddenly clear.',
        scenes: [
          'A page crowded with small notes from edge to edge. A marker has gone over a few of the words, and those alone make the sentence a visitor needs.',
          'One question as large as the view, on a sheet whose lower edge is folded up. The fold opens under the hand, and the answer was inside it.',
        ],
        colors: { ground: '#25242b', words: '#eeecf0', mark: '#ffa6cf' },
      },
      {
        id: 'aquarium-after-hours', name: 'Aquarium after hours',
        feel: 'Dark halls, humming pumps and blue light moving on the floor. Pictures of scales, fins and eyes in unlikely colours. Slow, weightless, wide-eyed.',
        scenes: [
          'One bright fish swims straight through a page of plain text. The lines open to let it pass and close again behind it.',
          'A hundred small fish face the same way, one for each entry. The one that has turned round is the one that needs a look.',
        ],
        colors: { ground: '#08262f', words: '#e6f3f3', mark: '#ffab8a' },
      },
      {
        id: 'lab-book', name: 'Lab book',
        feel: 'Squared paper, cold daylight, rubber gloves and a pencil on a string. Pictures of glass, crystals and stains. Curious, strict, ready to be wrong.',
        scenes: [
          'A long table of readings, and at the end of every line the paper strip that was dipped for it. The run of colours tells how things went before a figure is read.',
          'The result in pencil, as large as the view and circled twice, with all the sums that led to it still crowded small around it.',
        ],
        colors: { ground: '#e6e9f5', words: '#20253a', mark: '#7d1f86' },
      },
      {
        id: 'fridge-door', name: 'Fridge door',
        feel: 'A family kitchen at breakfast: enamel, toast, shouting and one lost shoe. Pictures of children\'s drawings and jammy fingers. Loud, loving, up to date.',
        scenes: [
          'The door of an old fridge fills the view: a list, a week, a drawing and a bill, each under a bright magnet. The biggest magnet sits on what comes next.',
          'Plastic letters in every colour spell one short message right across the enamel, a little crooked, with the spare ones pushed to the edge.',
        ],
        colors: { ground: '#faeaa0', words: '#2a2718', mark: '#b0231c' },
      },
      {
        id: 'letter-begun-again', name: 'Letter begun again',
        feel: 'Rain on a café window, blue-black ink and a saucer of pencil shavings. Pictures of hands, blots and envelopes. Hesitant, tender, meaning every word.',
        scenes: [
          'The same first line written nine times down the whole view, each a little better and a little darker than the one above. The ninth is right.',
          'One sheet, crumpled and smoothed out again, larger than the view. Every crease shows, and the text runs on across them.',
        ],
        colors: { ground: '#f3e6ea', words: '#1f2440', mark: '#8a2350' },
      },
    ],
  },
  {
    styleId: 'retro-pixel',
    example: {
      subject: 'a dive through a pixel coral reef, with sea creatures to find and a fish to draw',
      parts: ['fish', 'reef', 'coral', 'dive', 'diving', 'jellyfish', 'seaweed', 'bubble', 'sea', 'ocean', 'underwater', 'depth meter', 'field notes', 'journal', 'sprite lab'],
    },
    look: {
      essence: 'The world of a 16-bit game: bright things and places drawn square by square, shown large enough to count the pixels.',
      color: 'Few flat colours, each in three or four steps from light to shade. The mood says which world it is.',
      type: 'Pixel letters, drawn and not typed, for a name or one short word. Inter at 820, very tight, for titles, and at 400 for text. DM Mono for figures.',
      surface: 'Flat squares of colour. Shade comes in steps or as a dither.',
      shape: 'Stair-stepped curves and dark outlines, in one pixel size.',
      space: 'Teeming with small detail in one place, calm in another.',
      motion: 'Frames, not glides: two to four drawn poses, moves in whole pixels.',
      imagery: 'Pixel art made for this product, true to the real shape of its things, people and places.',
      techniques: [
        'Draw small on a canvas and enlarge by a whole number, 4x to 8x, with image-rendering: pixelated.',
        'Block letters: cells of 6 x 8 pixels, the accent with 60% white above and the plain accent below, a darker lowest row and a dark outline.',
        'Dither: mix the ground and the ground with 10% of the text colour in a checker, a repeating-conic-gradient with stops at 25% and 50% and background-size 8px.',
        'Sprites: steps(2) to steps(4) on background-position, standing still under reduced motion.',
      ],
    },
    moods: [
      {
        id: 'arcade-noon', name: 'Arcade at noon',
        feel: 'Sun through a dusty shop window, a loud carpet, coins warm from a pocket. Pictures of joysticks, trainers and melting ice creams. Lazy, bright, one more go.',
        scenes: [
          'The carpet of the place from edge to edge, planets and zigzags in stepped squares, and every ticket, token and lost glove on it is something to press.',
          'The score table and nothing else: ten names and ten long numbers in fat stepped figures, with a tiny crown on the best.',
        ],
        colors: { ground: '#ffe79a', words: '#38124f', mark: '#b3175a' },
      },
      {
        id: 'potting-shed', name: 'Potting shed',
        feel: 'Wet soil, string, a watering can and a dog that wants to help. Pictures of sprouts, boots and tomatoes in fresh greens. Cheerful, patient, up early.',
        scenes: [
          'Flowerpots on planks from edge to edge, each a job, an order or a week, from bare soil to full bloom, so what needs water is seen at once.',
          'Stepped letters as tall as the view have become a trellis: beans climb them, a cat sleeps on one, and each fruit on the way is there to be picked.',
        ],
        colors: { ground: '#dcf0b4', words: '#1d3211', mark: '#a32f16' },
      },
      {
        id: 'snow-day', name: 'Snow day',
        feel: 'School is shut. Long blue shadows, wool hats, smoke from every chimney. Pictures of sledges, snowballs and red noses. Muffled, giddy, free.',
        scenes: [
          'A small figure has dug the words out of deep snow, square by square, and leans on the shovel in the last letter.',
          'A sledge track swings from side to side down a hill as high as the view, with a flag at every turn for a step, a date or a price.',
        ],
        colors: { ground: '#e4f0fb', words: '#1a2350', mark: '#c0263c' },
      },
      {
        id: 'castle-cellar', name: 'Castle cellar',
        feel: 'Slate walls, torches, iron doors and something asleep behind one of them. Pictures of keys, potions, rats and loot. Brave, silly, a bit too dark.',
        scenes: [
          'Six heavy doors in one long stone wall, a door for each thing a visitor may want. One stands open and throws its light over the floor.',
          'The bag turned out: every item in its own square slot from edge to edge, with its count in the corner, and dashed squares for what is missing.',
        ],
        colors: { ground: '#1b1a26', words: '#f7ead2', mark: '#ffb43c' },
      },
      {
        id: 'dig-site', name: 'Dig site',
        feel: 'Red earth, brushes, string and a hot wind. Pictures of pots, bones, beetles and old coins with a turquoise crust. Curious, sunburnt, careful.',
        scenes: [
          'The ground cut open from grass to bedrock. The newest things lie near the grass, the oldest far below, and each one found has its date.',
          'A stone tablet wider than the view: its first lines are brushed clean and can be read, and the rest is still under sand.',
        ],
        colors: { ground: '#3a1f14', words: '#ffeacb', mark: '#5fdcc8' },
      },
      {
        id: 'cloud-islands', name: 'Cloud islands',
        feel: 'Pink morning, washing lines, small people with large umbrellas. Pictures of ladders, kites and tiny front gardens. Airy, kind, slightly absurd.',
        scenes: [
          'Islands float at different heights, joined by rope bridges. Each is one place to go, and the near ones are big enough to see who lives there.',
          'An airship too long for the view, the name in stepped letters on its side, and a rope ladder hanging from it with one fact on every rung.',
        ],
        colors: { ground: '#ffd9e6', words: '#3a1c5c', mark: '#0a5f6b' },
      },
    ],
  },
  {
    styleId: 'y2k-retro',
    example: {
      subject: 'a Windows 98 welcome desktop over a windmill meadow, with a paint program below it',
      parts: ['windmill', 'meadow', 'mill', 'sunset', 'starlight', 'paint program', 'pencil', 'eraser', 'recycle bin', 'welcome window', 'my computer', 'my documents'],
    },
    look: {
      essence: 'A 1990s office computer, taken seriously: grey-day plastic with bevelled edges, small plain type, and one gloriously sunny picture.',
      color: 'One plastic in three shades, var(--desk) behind it, and the colours of the accent and the pictures at full blast. The mood picks the scheme.',
      type: 'Tahoma at 13px, 15-16px for reading and on phones. Arial bold, very tight, when it has to be big. Fixedsys or Courier New for plain notes.',
      surface: 'Moulded plastic made of lines: a raised part is pale on one side and dark on the other, a sunken part the reverse.',
      shape: 'Rectangles with 2px bevels and etched lines.',
      space: 'Tight inside, 3-10px round each thing, with bare flat colour between.',
      motion: 'Instant: things change within one frame.',
      imagery: 'Pixel icons of 16-36px, and big sunny pictures enlarged without smoothing.',
      techniques: [
        'Raised: box-shadow inset -1px -1px black, inset 1px 1px white, inset -2px -2px var(--shade), inset 2px 2px var(--lit). Sunken: light and dark traded.',
        'Bar of colour: the accent running to the accent with 15% of the ground, under ground-coloured words.',
        'Lifted: one hard drop, 4px 4px 0 of black at 35%.',
        'Etched text: the text colour at 50% with a 1px 1px var(--lit) text-shadow.',
      ],
    },
    moods: [
      {
        id: 'monday-office', name: 'Monday office',
        feel: 'Rain on a tall window, a mug ring, slate blue plastic under strip light. Pictures of lifts, lanyards and paper trays. Brisk, dry, gets it done.',
        scenes: [
          'Nine windows tiled edge to edge with no desk to be seen, each a job and its state, and the one in use has its bar lit.',
          'A single dialog grown until its one plain question fills the view and its two keys are as big as doors.',
        ],
        colors: { ground: '#c6ccd7', words: '#11151c', mark: '#28477c' },
        vars: { '--desk': '#4f6478', '--shade': '#7f8797', '--lit': '#e3e7ee' },
      },
      {
        id: 'family-computer', name: 'The family computer',
        feel: 'A corner of the dining room, crumbs between the keys. Putty plastic, a pale sky behind. Clip art of cakes, dogs and trophies. Warm, clumsy, proud of itself.',
        scenes: [
          'A birthday banner from the printer sags across the view, five sheets taped together, one fat word on it and the holes still along its edges.',
          'Forty icons in a crooked grid, each a small picture of something real with its name under it, and one that somebody has dragged into the middle.',
        ],
        colors: { ground: '#ddd6c6', words: '#29211a', mark: '#1d558f' },
        vars: { '--desk': '#8cc0e6', '--shade': '#958d7c', '--lit': '#f1ede2' },
      },
      {
        id: 'encyclopedia-disc', name: 'Encyclopedia on a disc',
        feel: 'A narrator, a globe that turns in four frames, bottle green and burgundy. Pictures of volcanoes, temples and beetles. Learned, eager, easily led astray.',
        scenes: [
          'A family tree of topics, opened until its dotted lines run through the whole view, with a small picture at every joint.',
          'One long entry in a well as wide as the view, and small windows opened on top of every word that somebody wanted explained.',
        ],
        colors: { ground: '#ced8cc', words: '#14201a', mark: '#7b1e3a' },
        vars: { '--desk': '#1f4a3a', '--shade': '#86937f', '--lit': '#eaf0e8' },
      },
      {
        id: 'guest-house', name: 'Guest house',
        feel: 'Thick carpet, a brass bell, lilies, rose and plum plastic. Pictures of trolleys, stairs and folded towels. Gracious, unhurried, good with names.',
        scenes: [
          'A house without its front wall. Every room is a window with a small pixel scene in it, and its title bar says what goes on there.',
          'A bill as large as the view, line under line in sunken fields, and the total pressed out of the plastic in figures as tall as a hand.',
        ],
        colors: { ground: '#dfced6', words: '#2b1622', mark: '#7a2457' },
        vars: { '--desk': '#4b2540', '--shade': '#978489', '--lit': '#f3e8ed' },
      },
      {
        id: 'night-support', name: 'Night support',
        feel: 'Charcoal plastic, one lamp, a headset and cold noodles. Pictures of cables, stairwells and vending machines. Calm, wry, has seen it all.',
        scenes: [
          'The same small warning opened forty times, each a step down and across from the last, until they make a staircase; the one on top has the answer.',
          'A trough as long as the view, two thirds full of blocks, and every block is one thing finished, with its name and its time cut into it.',
        ],
        colors: { ground: '#2c2f36', words: '#f0efe9', mark: '#8fd0c0' },
        vars: { '--desk': '#121418', '--shade': '#17191d', '--lit': '#565b66' },
      },
      {
        id: 'snack-bar', name: 'Snack bar',
        feel: 'Mustard, ketchup, a queue and a radio: the scheme nobody dared to pick twice. Pictures of chips, paper hats and wasps. Loud, greasy, cheerful.',
        scenes: [
          'Keys from edge to edge, as on a till, each big enough for a fist and each with a picture, a name and a price.',
          'One raised key so near that its bevel runs round the whole view, with the single thing to do pressed into it in tight capitals.',
        ],
        colors: { ground: '#ffcf33', words: '#2b0d06', mark: '#a31212' },
        vars: { '--desk': '#c9201b', '--shade': '#a87c0c', '--lit': '#ffe58f' },
      },
    ],
    variables: { '--desk': '#008080', '--shade': '#808080', '--lit': '#dfdfdf' },
  },
  {
    styleId: 'risograph-print',
    example: {
      subject: 'a two-colour print studio and its botanical flower poster, with a lab for mixing ink pairs',
      parts: ['flower', 'petal', 'botanical', 'cosmos', 'stem', 'leaf', 'print studio', 'ink lab', 'ink pair', 'poster', 'series note', 'millimetre', 'mm'],
    },
    look: {
      essence: 'Two bright inks printed one after the other on rough paper and not quite lined up, with a third dark colour where they cross.',
      color: 'Light paper, var(--ink-1) and var(--ink-2), laid on thick. The mood brings the pair.',
      type: 'Shrikhand, a fat, rounded, slanting face, for a few big words at -0.06em. DM Mono 15-16px/1.5 for the rest.',
      surface: 'Speckled, slightly see-through ink. Tone comes from halftone dots and hatching.',
      shape: 'Big, loose drawn shapes with a wobble, on square-cut paper.',
      space: 'Cheerful and uneven: one crowded print, often too big for its sheet, and open paper around it.',
      motion: 'A layer jumps, lands or lifts off in a single frame.',
      imagery: 'Bold drawings split over two inks. A photograph is broken into dots in one ink and backed by a flat shape in the other.',
      techniques: [
        'Two inks: two SVG groups filled var(--ink-1) and var(--ink-2) with mix-blend-mode multiply on the paper, about 3px apart.',
        'Halftone: radial-gradient dots of 1-2px on a 5px tile, used as a mask, with the two inks at different angles such as 15 and 75 degrees.',
        'Speckle: an feTurbulence mask that lets 10-15% of the paper show through the ink, away from reading text.',
      ],
    },
    moods: [
      {
        id: 'street-zine', name: 'Street zine',
        feel: 'Tomato red and cobalt on newsprint, stapled and handed out. Cut-out photographs in coarse dots, big slanted words that bump into them. Loud, funny, in a hurry.',
        scenes: [
          'Cut-out photographs in coarse dots, stuck over each other at angles, with one slanted word running behind the first and in front of the next.',
          'Everything is a sticker, a stamp or a strip of tape, and the headline has been cut up and pasted back crooked.',
        ],
        colors: { ground: '#f4efe3', words: '#2b1c33' },
        vars: { '--ink-1': '#f0503a', '--ink-2': '#2f6fd0' },
      },
      {
        id: 'summer-fair', name: 'Summer fair',
        feel: 'Marigold and violet on warm white: bunting, fruit, brass bands, long evenings. Round, fat shapes piled on each other. Sunny, generous, everyone is invited.',
        scenes: [
          'Fat fruit, suns and flags piled up until they touch every edge, with the words sitting inside the biggest shapes.',
          'Strings of bunting swinging across the whole sheet, one letter or one date on each flag.',
        ],
        colors: { ground: '#fdf6e4', words: '#452a14' },
        vars: { '--ink-1': '#f7b21a', '--ink-2': '#7a5cc4' },
      },
      {
        id: 'picture-book', name: 'Picture book',
        feel: 'Soft coral and leafy green on cream. Animals, houses and hills cut with scissors, with wobbly edges and tiny details to find. Gentle, warm, read aloud.',
        scenes: [
          'One wide drawn scene of a hill, houses and small creatures, where everything you can do is a thing in the picture.',
          'One big animal cut from five shapes, holding the words in its arms, with tiny details hidden around it.',
        ],
        colors: { ground: '#fbf3e2', words: '#33331c' },
        vars: { '--ink-1': '#ff7f66', '--ink-2': '#4fa36c' },
      },
      {
        id: 'night-market', name: 'Night market',
        feel: 'Fluorescent orange and ultramarine on pale lilac paper. Steam, lanterns, stacked signs and prices, all overlapping. Hot, crowded, after dark.',
        scenes: [
          'A wall of overlapping signs in every size, each with a name and a price, darkest where the inks cross.',
          'Steam rising in dots over the whole sheet, with the big word showing where a lantern burns through it.',
        ],
        colors: { ground: '#efeaf2', words: '#2b1a28' },
        vars: { '--ink-1': '#ff6a2b', '--ink-2': '#3b4fd8' },
      },
      {
        id: 'field-notes', name: 'Field notes',
        feel: 'Ochre and pine green on oatmeal paper. Maps, birds and hills in hatching, with typed labels and arrows in the margin. Curious, patient, outdoors.',
        scenes: [
          'A hand-drawn map in hatching with a dotted walk through it, and a typed label at every stop.',
          'One specimen drawn very large, with thin pointer lines that each end in a typed fact.',
        ],
        colors: { ground: '#f0ead8', words: '#222d16' },
        vars: { '--ink-1': '#cf8f2e', '--ink-2': '#2f7a55' },
      },
      {
        id: 'club-flyer', name: 'Club flyer',
        feel: 'Acid lime and hot magenta on cold white, badly out of line on purpose, on paper you find stuck to your shoe. Sweaty, cheap, impossible to ignore.',
        scenes: [
          'One huge word repeated, line under line, until it turns into a pattern, with the facts punched out of it.',
          'A face or a thing blown up into dots as big as coins, with the date printed straight across it.',
        ],
        colors: { ground: '#f4f3ee', words: '#3a1230' },
        vars: { '--ink-1': '#c3e02f', '--ink-2': '#e2389b' },
      },
    ],
    variables: { '--ink-1': '#ff4494', '--ink-2': '#008a99' },
  },
  {
    styleId: 'paper-cut',
    example: {
      subject: 'an illustrated fable about a fox that runs through a night forest to find the fallen moon',
      parts: ['fox', 'moon', 'forest', 'tree', 'hill', 'star', 'dawn', 'fable', 'storybook', 'bedtime', 'workshop'],
    },
    look: {
      essence: 'Everything looks cut from coloured paper and laid down in sheets: quiet, handmade, a little theatrical.',
      color: 'Flat papers from var(--far) to var(--near), pale to deep, and one hot sheet, the accent.',
      type: 'Cormorant Garamond, large and tight, where a phrase may turn italic; Inter for what is read or pressed.',
      surface: 'Flat colour with a fine paper grain, lit from one side.',
      shape: 'Clean cut edges: straight, curved, or slightly uneven like scissors.',
      space: 'Calm and deep, with overlaps rather than gaps showing what is in front.',
      motion: 'Paper being handled: a sheet slides, lifts or folds a short way.',
      imagery: 'Cut silhouettes in a few flat colours. A photograph is one more sheet with a cut edge.',
      techniques: [
        'One shadow per sheet, all in one direction: feDropShadow about 2px by 10px on large sheets, 2px 4px 5px on small ones.',
        'Distance: var(--far) for the farthest sheet, var(--near) for the closest and 2-4 color-mix steps between them.',
        'Grain: an feTurbulence layer at about 30% over the papers, away from body text.',
        'Uneven cut: a clip-path polygon whose corners are off by 1-3px, or a tilt of 1-3 degrees on small pieces.',
      ],
    },
    moods: [
      {
        id: 'canyon-dusk', name: 'Canyon at dusk',
        feel: 'Lilac, plum and the last pink on the rim. Pictures of ledges, swifts and a thread of river. Vast, dry, unhurried.',
        scenes: [
          'Rock in layers from top to bottom of the view, every layer one sheet of paper with its entry written along the edge, the oldest at the bottom.',
          'Straight down into the gorge: ring inside ring of cut sheets, each deeper and darker, and the words at the bottom where the river is.',
        ],
        colors: { ground: '#e9dcf0', words: '#33163f', mark: '#8a2a6b' },
        vars: { '--far': '#f8eef7', '--near': '#4a2259' },
      },
      {
        id: 'toy-theatre', name: 'Toy theatre',
        feel: 'Aubergine velvet, gilt card and candle ends in jars. Pictures of swans, storms and castles on sticks. Grand, squeaky, made at the kitchen table.',
        scenes: [
          'Three painted flats slide in from the sides, each with a slice of the title on it, and when they stop the whole name can be read.',
          'A row of flat puppets on sticks along the whole stage, each cut in profile with its name below, and the one that is wanted steps forward.',
        ],
        colors: { ground: '#3a1029', words: '#fdebdc', mark: '#ffb75a' },
        vars: { '--far': '#eda0a4', '--near': '#22071a' },
      },
      {
        id: 'window-lace', name: 'Window lace',
        feel: 'One red sheet, small scissors and a whole winter evening. Pictures of fish, peonies and birds made of holes. Lucky, intricate, seen from the street.',
        scenes: [
          'A folded sheet is cut once and opened: one shape eight times in a ring as wide as the view, and what counts in the middle.',
          'A whole sentence cut in one piece, each letter hanging from the next by a thin bridge of paper, with snow light behind it all.',
        ],
        colors: { ground: '#a2131f', words: '#fff0dc', mark: '#ffd488' },
        vars: { '--far': '#ffcbb9', '--near': '#6b0a14' },
      },
      {
        id: 'card-model', name: 'White card model',
        feel: 'Everything the same white card, so that only shadows draw. Pictures of stairs, roofs and tiny people with no faces. Cool, clever, not yet real.',
        scenes: [
          'A single white sheet, cut and folded so that stairs rise out of it across the whole view, with one step of the plan on each tread.',
          'A numeral as large as the view is pushed up out of the white sheet and seen only by its shadow, with the small words inside its curve.',
        ],
        colors: { ground: '#eeedea', words: '#26292f', mark: '#2850b8' },
        vars: { '--far': '#fbfaf8', '--near': '#c9c7c1' },
      },
      {
        id: 'kitchen-garden', name: 'Kitchen garden',
        feel: 'Pale green, wet soil and beetroot, boots by the door. Pictures of pods, worms and watering cans in fat cut shapes. Cheerful, muddy, worth the wait.',
        scenes: [
          'The ground sliced open: a row of names as leaves above the soil, and below each its root, as long as there is more to tell.',
          'One pea pod from edge to edge, split along its seam, with a row of round peas inside and one choice on each.',
        ],
        colors: { ground: '#e2efca', words: '#22340f', mark: '#9c1f58' },
        vars: { '--far': '#f8f9e0', '--near': '#4a331f' },
      },
      {
        id: 'high-sea', name: 'High sea',
        feel: 'Slate green, foam and a red lamp. Pictures of gulls, masts and a whale only half in view. Rough, brave, told with big gestures.',
        scenes: [
          'One wave, higher than the view, hangs just before it breaks, and the words stand in the hollow beneath it, where a small boat would be.',
          'A lighthouse beam is a wedge cut clean out of the dark front sheet. It swings across the view, and whatever it uncovers can be read.',
        ],
        colors: { ground: '#d9ebe6', words: '#0d3538', mark: '#b02a1c' },
        vars: { '--far': '#f6fbf8', '--near': '#17565b' },
      },
    ],
    variables: { '--far': '#ffe3a1', '--near': '#0a293a' },
  },
  {
    styleId: 'macos-liquid-glass',
    example: {
      subject: 'a component library for macOS 27 that shows its own docks, sheets and glass settings',
      parts: ['component', 'component library', 'artboard', 'design system', 'Finder', 'Spotlight', 'accent colour', 'opacity slider', 'layer style', 'swatch'],
    },
    look: {
      essence: 'A native Mac app at its best: clear floating glass that bends a bright picture behind it, over calm, readable content.',
      color: 'A vivid picture seen through glass, quiet solid ground, plain ink and the accent.',
      type: 'The system face, SF Pro where present, at native sizes: 13px controls, 26px bold titles, 15-17px for reading. SF Mono for codes.',
      surface: 'Glass that is translucent and saturated, with a bright hairline rim, beside matt opaque panels.',
      shape: '12px corners on large surfaces, 6-8px on small ones, capsules for what floats.',
      space: 'Compact like a desktop tool: 24-28px rows, 44px on touch, 12px gutters.',
      motion: 'Things rise 8px and fade in over 180ms; a mark slides from choice to choice.',
      imagery: 'Soft folds of bright colour or a real photograph, seen through glass. System symbols as small marks.',
      techniques: [
        'Floating glass: white at 18-42% (8-16% on a dark ground) with backdrop-filter blur(28px) saturate(200%).',
        'Rim: inset 0 0.5px 0 white at 90% (30% on a dark ground) and a 1px outline of var(--shade) at 8%.',
        'Lift: 0 32px 80px var(--shade) at 16%, 0 6px 18px at 8%.',
        'Bending: an SVG feDisplacementMap of 12-20px on the outer 10px of a capsule, flat in the middle.',
        'prefers-reduced-transparency turns every glass layer into a 100% solid panel.',
      ],
    },
    moods: [
      {
        id: 'morning-desk', name: 'Morning desk',
        feel: 'Pale wood, first coffee, sun through a blind. Pictures of paper, keys and a thirsty plant. Fresh, tidy, an hour before the phone rings.',
        scenes: [
          'A desk from straight above, larger than the view: a letter, a calendar, photographs, a bill, each a solid sheet, and one glass tool across them all.',
          'Today is one long sheet of paper, morning to evening. Plans lie on it in blocks, and a thin glass bar stands at now.',
        ],
        colors: { ground: '#edeae3', words: '#24211b', mark: '#2b6a3f' },
        vars: { '--shade': '#3a2f1c' },
      },
      {
        id: 'pool-at-noon', name: 'Pool at noon',
        feel: 'Turquoise water, white tiles and lines of sun on the bottom. Pictures of ladders, towels and bare feet. Bright, weightless, on holiday.',
        scenes: [
          'One huge number of clear glass lies on the bottom of a pool as wide as the view, bending every line of tile and sun that crosses it.',
          'The water\'s surface cuts the view in two. What is done stands sharp and dry above it, what is still to come wavers in the blue below.',
        ],
        colors: { ground: '#dff3f7', words: '#07303d', mark: '#00657a' },
        vars: { '--shade': '#0a4a5c' },
      },
      {
        id: 'attic-rain', name: 'Attic in the rain',
        feel: 'Slate blue, wool and rain on the roof at four o\'clock. Pictures of drops, a lamp and a cat asleep. Muffled, private, in no hurry.',
        scenes: [
          'Raindrops cover a skylight from edge to edge. Each holds a tiny upside-down picture of one thing to open, the newest largest.',
          'A dim attic with one tall bright skylight. What is left to do is written on the pane, and a finished line runs down it like a drop.',
        ],
        colors: { ground: '#1a2129', words: '#eaf0f4', mark: '#8fc4ea' },
        vars: { '--shade': '#05080c' },
      },
      {
        id: 'small-plane', name: 'Small plane',
        feel: 'A propeller plane, shell-pink sand, lime-coloured reefs. Pictures of wings, boats and shadows on water. Light-hearted, far from the office.',
        scenes: [
          'An island from the air in bright water, with glass pins on the places that matter, each opening into a solid slip of details.',
          'A plane window so near that its frame is the edge of the view, with height, hour and next stop in clear figures on the pane.',
        ],
        colors: { ground: '#fbe9e6', words: '#3a1a24', mark: '#b0264f' },
        vars: { '--shade': '#5a2035' },
      },
      {
        id: 'sound-desk', name: 'Sound desk',
        feel: 'Warm charcoal, cables and one orange lamp after midnight. Pictures of dials, headphones and cold tea. Absorbed, precise, time forgotten.',
        scenes: [
          'Two records as tall as the view, last month and this one, cut with a groove for every day. Slide one over the other and see where they part.',
          'The year is one long sound wave, tall in loud weeks, thin in quiet ones. A pane of glass slides along it and opens the week it rests on.',
        ],
        colors: { ground: '#1b1a1d', words: '#f2eff0', mark: '#ff9f43' },
        vars: { '--shade': '#08060a' },
      },
      {
        id: 'cut-oranges', name: 'Cut oranges',
        feel: 'Cut fruit, a checked cloth and sun straight on the table. Pictures of peel, juice and shiny spoons. Zesty, awake, a bit messy.',
        scenes: [
          'Thin slices of orange, lime and grapefruit, lit through, cover the view. Each is a plan, with a segment filled for every part done.',
          'One short word in clear orange jelly, as wide as the table, the checks of the cloth bent inside it. It wobbles when touched.',
        ],
        colors: { ground: '#fdf0bf', words: '#2f2a0c', mark: '#3f6212' },
        vars: { '--shade': '#6b4a08' },
      },
    ],
    variables: { '--shade': '#14285a' },
  },
];

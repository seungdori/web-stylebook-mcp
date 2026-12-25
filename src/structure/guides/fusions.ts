import type { StyleGuideDef } from '../types.js';

// Each look says how the fusion appears: its material, light, type and motion, and several ways to use them. It never says what
// goes where, and it names nothing from the website's example page; validateStyleGuides rejects both.
export const FUSION_GUIDES: readonly StyleGuideDef[] = [
  {
    styleId: 'fusion-neon-swiss',
    example: {
      subject: 'a city\'s six night bus lines with their stops and times',
      parts: ['bus', 'night bus', 'terminus', 'timetable', 'departure', 'rider', 'station', 'interchange', 'Central Square', 'transit', 'N1', 'N6'],
    },
    look: {
      essence: 'Swiss order lit by neon: heavy type on one hard edge, and pure coloured light cutting through plain ground.',
      color: 'Plain ground and saturated light, the accent, var(--neon-2) and var(--neon-3), as clean as tube colours.',
      type: 'Inter 720, very large and tight, ragged right. Few sizes, with big jumps between them. DM Mono for times and amounts.',
      surface: 'Flat ground, and light as solid colour with a pale core and a soft edge. On a pale ground it is flat paint.',
      shape: 'Straight bars, exact angles and clean arcs of even width.',
      space: 'Mathematical: one shared edge, even steps, and large areas of plain ground.',
      motion: 'Exact and eased, whole shapes at a time, in about 240ms.',
      imagery: 'Drawings made of coloured light. Photographs are plain rectangles.',
      techniques: [
        'Light on a dark ground: strokes of one colour at 5, 2.8 and 1.45 times the width and 3-12% alpha, and a half-width white stroke at 18%.',
        'Even arcs: SVG strokes that share a centre, each as wide as the 12-20px gap to the next.',
        'Dot screen: 1px dots every 6px in the text colour at about 8%.',
      ],
    },
    moods: [
      {
        id: 'tube-bender', name: 'Tube bender',
        feel: 'Gas flames, chalk and glass that hums when the current comes on. Pictures of scorched tables, gloves and wire. Skilled, stubborn, hot to the touch.',
        scenes: [
          'A letter drawn full size in chalk fills the view, with three glass tubes bent to follow it: two are lit, the third is about to be.',
          'Straight tubes stand side by side across the whole view, each cut as long as its number, with its name at the foot.',
        ],
        colors: { ground: '#14110f', words: '#f6f1ea', mark: '#ff9a62' },
        vars: { '--neon-2': '#7fd6f2', '--neon-3': '#f3e27a' },
      },
      {
        id: 'school-gym', name: 'School gym',
        feel: 'Varnished boards, rubber soles and a whistle. Pictures of ropes, benches and tape. Echoing, fair, everyone gets a turn.',
        scenes: [
          'A wooden floor with the painted lines of three games crossing from edge to edge. Each colour is a game, with its words inside its lines.',
          'Wall bars fill the view from top to bottom. Every bar carries one line of a list, with coloured tape round the ones in use.',
        ],
        colors: { ground: '#ecdcbc', words: '#221b12', mark: '#0f55a0' },
        vars: { '--neon-2': '#c4271f', '--neon-3': '#187244' },
      },
      {
        id: 'floodlit-track', name: 'Floodlit track',
        feel: 'Floodlights on brick red, cold air, breath. Pictures of spikes, chalked numbers and empty stands. Trained, honest, measured in hundredths.',
        scenes: [
          'Hurdles seen head on, one behind another, as wide as the view. Each crossbar carries one line, and the next one to clear is lit.',
          'A finish photograph as wide as the view, where sideways is time. Every name has one thin line at its exact moment.',
        ],
        colors: { ground: '#2a0f0e', words: '#fdeee8', mark: '#ffd166' },
        vars: { '--neon-2': '#7ee0b8', '--neon-3': '#8ab8ff' },
      },
      {
        id: 'airfield-apron', name: 'Airfield apron',
        feel: 'Pale concrete the size of a town, kerosene, a flat white morning. Pictures of wheels, windsocks and ear defenders. Open, orderly, room to turn.',
        scenes: [
          'Painted lines sweep over bare concrete from above, part one by one and end at numbered stands. Follow one colour to what you came for.',
          'A windsock as long as the view streams out level, striped in colour, with one fact on every stripe.',
        ],
        colors: { ground: '#d8dcda', words: '#14191b', mark: '#0a5a7a' },
        vars: { '--neon-2': '#e0a100', '--neon-3': '#c22f2a' },
      },
      {
        id: 'weaving-shed', name: 'Weaving shed',
        feel: 'Indigo yarn, wooden shuttles, a din like hail on a tin roof. Pictures of bobbins, quick hands and piled cloth. Rhythmic, tireless, exact.',
        scenes: [
          'Hundreds of grey threads run straight across the view, three coloured ones among them. Follow one through every step it takes part in.',
          'A roll of striped cloth lies open from edge to edge. Each stripe is a day, as wide as its hours, in the colour of what they went on.',
        ],
        colors: { ground: '#161a36', words: '#eef0fa', mark: '#ffc46b' },
        vars: { '--neon-2': '#f28fb0', '--neon-3': '#8fe0d0' },
      },
      {
        id: 'concert-hall', name: 'Concert hall',
        feel: 'Green plush, black coats and the second before the first note. Pictures of bows, brass and turning pages. Formal, alert, beautifully in time.',
        scenes: [
          'Five level bands of light cross the view like a stave. Each note is an event, placed by its hour, high or low by how much it counts.',
          'The bands swing together into one symbol as tall as the view, hold for a breath, then lie flat as the rules under a list.',
        ],
        colors: { ground: '#0e1f19', words: '#f2f3e8', mark: '#e9cf7a' },
        vars: { '--neon-2': '#f08c7a', '--neon-3': '#9cc3f0' },
      },
    ],
    variables: { '--neon-2': '#ffd328', '--neon-3': '#ff447a' },
  },
  {
    styleId: 'fusion-product-swiss',
    example: {
      subject: 'a steel storage sideboard in three colours and three widths, with doors to place',
      parts: ['furniture', 'sideboard', 'cabinet', 'shelf', 'shelves', 'door', 'latch', 'drawer', 'vent', 'finish', 'vermilion', 'ultramarine', 'storage', 'compartment', 'planner', 'assemble'],
    },
    look: {
      essence: 'Exact and generous: things in clean light at true scale, with plain facts set next to them, as in a well-made catalogue.',
      color: 'A plain even ground, ink, and the real hue of the thing itself.',
      type: 'Inter at about 635, very large, -0.087em, 0.93 line height. DM Mono for sizes and counts.',
      surface: 'The ground is flat and even, so the gloss, folds and seams of real things are the richness.',
      shape: 'Square cuts and 1.5px ink rules.',
      space: 'Open and exact, on shared baselines, with plain ground between.',
      motion: 'Calm and direct: one version gives way to the next in 240ms while all else holds still.',
      imagery: 'Crisp photographs or renders in neutral light, and plain line drawings with true proportions.',
      techniques: [
        'Cut-out: mix-blend-mode multiply on a light ground, a masked edge on a dark one, so that the photograph keeps its own shadow and CSS adds 0.',
        'Measured line: 1px in the text colour with 8px end ticks and the value in DM Mono 12-14px.',
        'Line drawing: 2.5px strokes, faces in two shades of the ground.',
      ],
    },
    moods: [
      {
        id: 'model-kit', name: 'Model kit',
        feel: 'A bedroom floor on a wet Sunday: glue, bright plastic and tiny numbers. Pictures of small parts and one lost wheel. Keen, fiddly, proud at the end.',
        scenes: [
          'Everything is still on its plastic frame, flat, numbered and spread from edge to edge. Each part is something included, ready to be snapped off.',
          'One folded sheet of numbered drawings with a line of text under each. The thing grows by one part in every drawing, always seen from the same corner.',
        ],
        colors: { ground: '#f8d22a', words: '#1b1a12', mark: '#9c1c0c' },
      },
      {
        id: 'airfield-dusk', name: 'Airfield at dusk',
        feel: 'Cold asphalt, kerosene and thick painted lines, with the lamps just on. Pictures from straight above and very far away. Vast, exact, windy.',
        scenes: [
          'One number painted on the tarmac, seen from above and wider than the view. A person standing on it shows how large it really is.',
          'Every version stands in its own painted bay, all at one scale, seen from above. A dashed outline keeps the place of the one still to come.',
        ],
        colors: { ground: '#24292d', words: '#f4f5f0', mark: '#ff9447' },
      },
      {
        id: 'dry-dock', name: 'Dry dock',
        feel: 'Red lead, ladders and winter fog round something too big to see whole. Pictures of plates, chains and tiny people. Colossal, cold, built to last.',
        scenes: [
          'A hull so near that it is only a wall of colour. The new coat reaches halfway: the old facts stand on the bare plates, the new ones on the fresh paint.',
          'A block the size of a house hangs over the gap it was made for, exactly the same shape, with its name, weight and hour painted on its side.',
        ],
        colors: { ground: '#7c2118', words: '#fff4ec', mark: '#b9dfec' },
      },
      {
        id: 'cutting-room', name: 'Cutting room',
        feel: 'Dark wool, chalk, heavy shears and steam from an iron. Pictures of seams, pins and cloth over an arm. Sure-handed, sparing, made to fit.',
        scenes: [
          'The whole pattern chalked out flat on dark cloth from edge to edge, every part with its name and an arrow, fitted so close that nothing is wasted.',
          'The same outline in seven sizes, one inside another like ripples. The chosen size is a thick line, with its measurements and price running along it.',
        ],
        colors: { ground: '#1b2546', words: '#f3f1ea', mark: '#f2d264' },
      },
      {
        id: 'colour-counter', name: 'Colour counter',
        feel: 'White light, rows of tins and thumbs with six colours on them. Pictures of drips, brushes and freshly painted corners. Cheerful, decisive, hard to leave.',
        scenes: [
          'A colour card as large as the view: forty flat squares in strict order, each with a name and a number, and the one you touch slides halfway out.',
          'Three tins, each before the patch of wall it will cover, all to one scale. The facts are painted on the patches, and the largest runs out of the view.',
        ],
        colors: { ground: '#f1f2f6', words: '#16171d', mark: '#b4126e' },
      },
      {
        id: 'market-at-seven', name: 'Market at seven',
        feel: 'Awnings, wet stone and shouting before the town is up. Pictures of skins, crusts and brown paper bags. Ripe, honest, sold by weight.',
        scenes: [
          'One long loaf lies across the whole view, cut into slices as thick as their share: so much is material, so much is work, so much is post.',
          'The same sum of money laid out as heaps, all seen from one height: a small one, a larger one, a very large one. Each heap is what one plan gives.',
        ],
        colors: { ground: '#dbeac0', words: '#1d2a14', mark: '#9c1f3d' },
      },
    ],
  },
  {
    styleId: 'fusion-bento-noir',
    example: {
      subject: 'an eight-seat counter restaurant with tonight\'s seven dishes and two seatings',
      parts: ['restaurant', 'dish', 'dinner', 'chef', 'seat', 'seating', 'sitting', 'party size', 'tonight', 'reservation', 'Kuro'],
    },
    look: {
      essence: 'Dark lacquer and a few bright seams: matt blackness, divided with great care, and something precious where it opens.',
      color: 'Darkness with a hue in it and pale words, a precious bright colour and a warmer one, var(--warm).',
      type: 'Shippori Mincho 600, with lining figures and a little air between letters. Hanken Grotesk for sentences and labels.',
      surface: 'Matt lacquer that soaks light up, so whatever is laid into it shines.',
      shape: 'Square cut, with 1px lines and the outermost edge eased by 5px.',
      space: 'Quiet, with wide margins; parts are sized by how much they matter.',
      motion: 'Almost still: something slides once, smoke climbs, colours change within 160ms.',
      imagery: 'Real things lit low so that the far side sinks into black, and pictures inlaid in thin metal or shell.',
      techniques: [
        'Seams: a grid with a 1px gap over the accent at 40-50% opacity, each part filled with the ground.',
        'Lacquer: a 152deg gradient from the accent at 10% to nothing, and one wide shade under it, 0 46px 90px -52px of var(--warm) at 36%.',
        'Photograph: a mask that goes from clear to solid over 41% of the picture, from whichever side is dark, so that it has no edge there.',
        'Inlay: SVG shapes in a gradient of three pale tints of the accent, with a 1px dark line round them.',
      ],
    },
    moods: [
      {
        id: 'new-year-box', name: 'New Year box',
        feel: 'Vermilion on black with bright flakes, everything wrapped and tied. Pictures of plenty: shine, steam, folded paper, many hands. Festive, generous, once a year.',
        scenes: [
          'The open box from straight above and larger than the view. Every compartment is packed with one thing a visitor came for, and some hold only a word or a figure.',
          'The lid half slid away: a huge name runs across it, breaks where the lid ends and goes on in vermilion on what lies inside.',
        ],
        colors: { ground: '#140907', words: '#f7ecdf', mark: '#f0614a' },
        vars: { '--warm': '#f2c14e' },
      },
      {
        id: 'mended-bowl', name: 'Mended bowl',
        feel: 'Broken ware put together again with bright metal, and prouder for it. Pictures of cracks and fingertips. Patient, honest, worn by use.',
        scenes: [
          'One black surface so near that only its cracks show, running bright across everything, and each shard between them carries one line or one offer.',
          'A giant word in three broken pieces, joined by bright seams, with a date or a fact written small along each.',
        ],
        colors: { ground: '#0e0d0b', words: '#f3eee2', mark: '#ecc65a' },
        vars: { '--warm': '#e0704a' },
      },
      {
        id: 'tea-hut', name: 'Tea hut',
        feel: 'Moss, clay walls and old dark wood, with daylight coming through paper. Pictures of steam, a ladle, rain on leaves. Bare, slow, close to the ground.',
        scenes: [
          'A low dark room seen from the floor: one tall strip of daylight falls between two screens, and everything there is to read hangs in it.',
          'Long paper strips hang side by side at different heights, one choice brushed on each, and the one being read swings forward into the light.',
        ],
        colors: { ground: '#0c0f0a', words: '#eef0e2', mark: '#b3c983' },
        vars: { '--warm': '#e39a66' },
      },
      {
        id: 'jewel-drawer', name: 'Jewel drawer',
        feel: 'Midnight-blue velvet, silver and the small sound of a drawer. Pictures of clasps and facets, much larger than life. Private, cool, a little vain.',
        scenes: [
          'Shallow drawers pulled out one above another like steps, each lined in velvet, its name engraved on the front edge and its contents catching the light.',
          'An enormous empty tray of velvet with one tiny bright thing in the middle, and the only words on a card pinned next to it.',
        ],
        colors: { ground: '#0a0d18', words: '#e9edf7', mark: '#c2cfee' },
        vars: { '--warm': '#f092a8' },
      },
      {
        id: 'shell-inlay', name: 'Shell inlay',
        feel: 'Thin pieces of sea shell set into black: teal, pink and green that change as you move. Pictures of waves, birds and moons made of tiny shards. Dreamy, rare, alive.',
        scenes: [
          'Flecks of shell lie thinly over the whole lid and crowd together into the letters of one large name, changing colour as the pointer moves.',
          'A landscape inlaid from edge to edge in shell: waves, reeds and a moon that holds the date, and every boat is a way in.',
        ],
        colors: { ground: '#070d0f', words: '#e8f3f1', mark: '#86dccb' },
        vars: { '--warm': '#f3a9cc' },
      },
      {
        id: 'incense', name: 'Incense',
        feel: 'Plum dark, ash and one thread of smoke. Pictures of embers and folded cloth. Inward, ceremonial, time you can watch.',
        scenes: [
          'A thread of smoke climbs the whole height of the dark, and short lines of text sit in its bends like knots on a string.',
          'One stick of incense lies across the whole view as a clock: ash where the hours are gone, a glowing point at now, and what is to come written on the rest.',
        ],
        colors: { ground: '#110b12', words: '#f1e8f0', mark: '#d2a3dc' },
        vars: { '--warm': '#ff8f6b' },
      },
    ],
    variables: { '--warm': '#c47a52' },
  },
  {
    styleId: 'fusion-editorial-terminal',
    example: {
      subject: 'a mountain climb told as a photographic essay with a route map and altitudes',
      parts: ['mountain', 'ridge', 'summit', 'altitude', 'wind', 'UTC', 'climb', 'climber', 'expedition', 'relief', 'snow', 'compass', 'camp', 'journal', 'field report'],
    },
    look: {
      essence: 'A black-and-white photo essay with typed notes: hard light, grain, a quiet serif, and one small coloured mark.',
      color: 'Near-black, pale words and the greys of one film, with a single strong colour used like a pencil.',
      type: 'Three voices: Instrument Serif, large and very tight, roman or italic; Inter with open leading; DM Mono, small.',
      surface: 'Grainy silver photographs and flat dark ground.',
      shape: 'Square pictures, hairlines, small round marks.',
      space: 'Slow and long: one picture or one thought at a time, and dark on every side.',
      motion: 'Hard cuts and slow fades, as in a slide lecture.',
      imagery: 'Documentary photographs with weather, faces and visible grain, all in black and white.',
      techniques: [
        'Photograph: grayscale(1) contrast(1.15) with feTurbulence grain at 8-12% in overlay.',
        'Calm part for type: the ground at 88% fading to transparent over about 60% of the picture, from wherever it is darkest.',
        'One coloured thing: a masked copy of a part of the picture, tinted in the accent at 80%.',
        'Setting: Instrument Serif at line height 0.93 and -0.068em; reading text in Inter at 1.7-1.9.',
      ],
    },
    moods: [
      {
        id: 'night-shift', name: 'Night shift',
        feel: 'Bakers, nurses, drivers: the people up at four. Pictures by tube light and street lamp, with steam and tired hands. Awake, kind, matter-of-fact.',
        scenes: [
          'A dark block of flats seen from across the street and filling the view. A few windows are lit, and each is one line of the story with its time.',
          'A clock time in quiet serif as tall as the view, and in its shadow one sentence about what was going on just then.',
        ],
        colors: { ground: '#0b0c0b', words: '#f7f3e6', mark: '#ffc94a' },
      },
      {
        id: 'tide-watch', name: 'Tide watch',
        feel: 'Grey sea, wet sand and long exposure. Pictures from one fixed spot, hour after hour. Salty, patient, nothing is wasted.',
        scenes: [
          'Water from edge to edge with hardly a horizon, one small coloured point far out on it, and a typed line that says what it is and when it passed.',
          'A whole day drawn as one tide curve over a photograph of wet sand, with each entry standing at its own height of water.',
        ],
        colors: { ground: '#080d11', words: '#ecf1f1', mark: '#5fd2ea' },
      },
      {
        id: 'archive-box', name: 'Archive box',
        feel: 'Brown folders, string, fingerprints on old prints. Pictures of papers laid out on a table and of the backs of photographs. Careful, nosy, moved.',
        scenes: [
          'A box of papers emptied across the whole table and seen from above, each sheet overlapping the next, with a typed tab sticking out of every one.',
          'Somebody\'s handwriting enlarged until three words fill the view, and the rest of the story typed between the lines.',
        ],
        colors: { ground: '#100d0a', words: '#f5ebd8', mark: '#ee6a52' },
      },
      {
        id: 'field-station', name: 'Field station',
        feel: 'A hut, a notebook and the same view every morning. Pictures of bark, tracks, nests and instruments left out in the rain. Attentive, solitary, hopeful.',
        scenes: [
          'The same spot photographed at the same hour on thirty days, a wall of small grey pictures from edge to edge, and one of them in colour.',
          'The ground from straight above in hairlines, one track wandering across all of it, and a typed remark wherever somebody stopped.',
        ],
        colors: { ground: '#090f0b', words: '#eef4e9', mark: '#9fe66a' },
      },
      {
        id: 'last-edition', name: 'Last edition',
        feel: 'Ink, paper dust and a phone that keeps ringing. Pictures of presses, crumpled proofs and people running. Urgent, witty, minutes to go.',
        scenes: [
          'A page as it goes to press: one enormous serif line runs over and through a single picture, and coloured correction marks show what was changed at 23:40.',
          'Short typed messages cover the whole view like a wall, and one has grown into huge serif because it is the one that matters.',
        ],
        colors: { ground: '#0c0c0f', words: '#f3f1ef', mark: '#ff6bb0' },
      },
      {
        id: 'train-window', name: 'Train window',
        feel: 'Fields going by, a cup, a sleeve on the sill. Pictures smeared by speed with one thing sharp in each. Restless, thoughtful, between two places.',
        scenes: [
          'The view from a moving train pulled into long grey bands, one thing sharp in the middle of it, and a sentence that keeps pace with that thing.',
          'One rail line from edge to edge with a small picture hanging from each stop, as far apart as the hours between them really were.',
        ],
        colors: { ground: '#0d0b12', words: '#f3eff6', mark: '#bda4ff' },
      },
    ],
  },
  {
    styleId: 'fusion-holo-glass',
    example: {
      subject: 'an online exhibit of one glowing jellyfish shown in three moods of the sea',
      parts: ['jellyfish', 'creature', 'tentacle', 'filament', 'coral bell', 'pelagic', 'exhibit', 'field notes', 'next work', 'blue currents'],
    },
    look: {
      essence: 'Light from inside: things that glow and shimmer in the dark, and clear polished glass that bends them.',
      color: 'Darkness with var(--tint) in it, pale words, and the accent as light rather than paint.',
      type: 'Instrument Serif at one very large size, tight and pale; Inter 530 for sentences and controls; DM Mono for counts.',
      surface: 'Thin see-through layers that burn brighter along their edges and where they overlap, next to smooth glass.',
      shape: 'Grown, flowing outlines for what shines, clean curves for glass.',
      space: 'Dark and nearly empty, with something luminous far bigger than the words around it.',
      motion: 'Slow and weightless, a sway or a pulse; controls answer in 180ms.',
      imagery: 'Backlit photographs that come out of the dark, scans, or drawings made of light.',
      techniques: [
        'Glowing layers: SVG shapes and radial-gradients in screen blend at 10-30% opacity, each with a brighter 1px edge; threads are 0.5-1.5px strokes.',
        'Dark tint: two wide radial-gradients of var(--tint), at 90% and 40%, with the ground at 40% laid under words.',
        'Glass: a 155deg gradient of white from 19% through 6% to 17%, blur(24px) saturate(155%), a 1px white edge at 30%, 0 20px 50px of black at 26%.',
        'Bending: the picture behind at scale 1.2-1.8 inside the glass, with a conic-gradient of white, the accent and var(--tint) masked to the outer 10%.',
      ],
    },
    moods: [
      {
        id: 'glow-worm-cave', name: 'Glow-worm cave',
        feel: 'Black water, dripping rock and a roof of tiny blue-green lights. Pictures of boats and hanging threads. Whispered, underground, endless.',
        scenes: [
          'The roof of a cave, thick with points of light. The brightest draw one short name, and the rest are everyone behind it.',
          'An underground river as one glowing line from where it sinks to where it surfaces, with steps along it and a round glass on the one reached now.',
        ],
        colors: { ground: '#06141a', words: '#ecf8f5', mark: '#6fe3c1' },
        vars: { '--tint': '#0c4a55' },
      },
      {
        id: 'candling-shed', name: 'Candling shed',
        feel: 'Eggs held to a lamp in a dark shed, shells glowing like skin. Pictures of veins, straw and cupped hands. Tender, careful, something is alive in there.',
        scenes: [
          'Trays of eggs over a lamp, from edge to edge, each lit right through. Something different takes shape in each, its name pencilled on the shell.',
          'One shell larger than the view, glowing. A crack runs from side to side, light comes out, and the first line of text is in it.',
        ],
        colors: { ground: '#1c0d07', words: '#ffefdf', mark: '#ffb573' },
        vars: { '--tint': '#7a2f10' },
      },
      {
        id: 'night-wood', name: 'Night wood',
        feel: 'Rotting logs, moss and caps that give off a cold green light. Pictures of gills, roots and spores in the air. Damp, secret, busy in the dark.',
        scenes: [
          'Fine bright threads run from root to root under the forest floor, thickest where most passes. Every knot is a person, a place or a part.',
          'A fallen log crosses the view with glowing caps along it, from pinhead to dinner plate. The smallest has only begun, the largest is ready.',
        ],
        colors: { ground: '#0c140b', words: '#eef5e4', mark: '#a9e06c' },
        vars: { '--tint': '#2c4a12' },
      },
      {
        id: 'opal-seam', name: 'Opal seam',
        feel: 'Dry heat, rust-coloured rock, splinters of green and pink fire. Pictures of dust, picks and a wet stone in a palm. Lucky, stubborn, miles from anyone.',
        scenes: [
          'A dull rock face an arm\'s length away, split by one seam of burning colour, and the words run along the seam.',
          'A milky stone as big as the view, flakes of fire deep inside. Each flake is a fact, and turning it brings another to the surface.',
        ],
        colors: { ground: '#1f1013', words: '#f8ecec', mark: '#ff9fc4' },
        vars: { '--tint': '#1f5a5a' },
      },
      {
        id: 'valve-room', name: 'Valve room',
        feel: 'Hot dust, Bakelite and a hum you feel in your teeth, 1951. Pictures of glass bulbs, copper wire and shirtsleeves. Clever, warm, slightly dangerous.',
        scenes: [
          'Racks of glass valves from edge to edge, each with an orange heart and an engraved name. Glowing means running, and a dark one wants looking at.',
          'A numeral as tall as the view, bent from glowing wire inside a glass tube, with the unlit ones behind it like ghosts.',
        ],
        colors: { ground: '#0c1211', words: '#f3f1e8', mark: '#ff8f5c' },
        vars: { '--tint': '#5a1f14' },
      },
      {
        id: 'ice-library', name: 'Ice library',
        feel: 'Thirty below, steel shelves, ice older than any city. Pictures of gloves, frost and trapped air. Clean, silent, very far back in time.',
        scenes: [
          'A steel lid as big as the view, white with frost. A warm palm has cleared one patch, and the words are in it.',
          'Bubbles trapped in ice, so near that they are as big as planets. Each holds one small line, and the largest holds the date.',
        ],
        colors: { ground: '#101922', words: '#f1f7fa', mark: '#c0dcf5' },
        vars: { '--tint': '#27506e' },
      },
    ],
    variables: { '--tint': '#4f338f' },
    allow: {
      'gradient-blob-hero': 'This look is light in the dark: soft radial fields tint the darkness around one luminous thing and tell one state from another, while words stay on a dark wash.',
    },
  },
  {
    styleId: 'fusion-kinetic-brutal',
    example: {
      subject: 'one singer\'s concert in Porto with its set list and tickets',
      parts: ['concert', 'singer', 'performer', 'song', 'setlist', 'set list', 'sleeve', 'disc', 'album', 'tour', 'gig', 'ticket', 'seat', 'barcode', 'signature', 'Porto', 'running order'],
    },
    look: {
      essence: 'Loud coloured paper, thick ink and giant words knocked off level, like posters pasted up at night.',
      color: 'One coloured paper and one spot ink that fight each other, with var(--slab) and var(--second) as spare sheets.',
      type: 'Inter at 820-900, often italic, packed to -0.08em, for what is shouted; 560 at 1.24 line height for what is read. DM Mono for codes and amounts.',
      surface: 'Opaque paper, solid ink and photographs with hard scissor edges, pasted over one another.',
      shape: 'Heavy square slabs with 2-3px outlines, some of them crooked.',
      space: 'Crowded on purpose, big things running past their edges, with one level slab for reading.',
      motion: 'Things shove: a word slides sideways or a sheet slaps down in 220ms.',
      imagery: 'People and things cut from their background in contrasty, grainy monochrome, larger than the space they are given.',
      techniques: [
        'Slant: rotate(-5deg) with skewX(-9deg) on heavy capitals at 0.9 line height; slabs turn 2-6 degrees.',
        'Cut-out: a transparent image with grayscale(1) contrast(1.2).',
        'Slap: 220ms ease-out from 0.55 opacity and a short sideways shift; under reduced motion, a cut.',
      ],
    },
    moods: [
      {
        id: 'strongman', name: 'Strongman',
        feel: 'Butter-yellow paper and royal blue ink, chalk, sawdust, a striped vest. Pictures of necks, grips and iron balls. Proud, daft, red in the face.',
        scenes: [
          'A cut-out lifter holds one giant word overhead like a barbell, and it sags at both ends where the small facts hang.',
          'One slab has just dropped in from above, and every line of type under it is bent by the weight.',
        ],
        colors: { ground: '#ffe07a', words: '#16131c', mark: '#2438b8' },
        vars: { '--slab': '#fffaf0', '--second': '#ffc4a3' },
      },
      {
        id: 'tug-of-war', name: 'Tug of war',
        feel: 'Apricot paper and bottle-green ink, mud, rope and two villages. Pictures of heels, teeth and burnt palms. Stubborn, sweaty, best of three.',
        scenes: [
          'A rope pulled tight from edge to edge with cut-out fists at both ends. Words hang from it, and the knot slides to whichever side is chosen.',
          'Cut-out legs with their heels dug in, all leaning the same way, haul one huge word into view from beyond the edge.',
        ],
        colors: { ground: '#f9c3a6', words: '#1a1512', mark: '#0d5a3c' },
        vars: { '--slab': '#fff6ec', '--second': '#cfe3b4' },
      },
      {
        id: 'parade-of-giants', name: 'Parade of giants',
        feel: 'Orange paper and violet ink, drums, papier-mâché and tired feet. Pictures of painted eyes, crowns and children on shoulders. Rowdy, towering, the whole town.',
        scenes: [
          'Papier-mâché heads too large for the view shoulder past one another, and the name is printed straight across their foreheads.',
          'Loaded carts climb the view in one long line, each with a single matter riding on it and somebody pushing from behind.',
        ],
        colors: { ground: '#ffab4d', words: '#1a1016', mark: '#5219a0' },
        vars: { '--slab': '#fff5e3', '--second': '#f4c7e8' },
      },
      {
        id: 'snowplough', name: 'Snowplough',
        feel: 'Ice-mint paper and raspberry ink, four in the morning, engine roar. Pictures of blades, headlamps and buried cars. Unstoppable, cold, strangely cheerful.',
        scenes: [
          'A blade as wide as the view shoves last week\'s bills into a heap, and the clean strip it leaves behind holds what is new.',
          'Two thick tyre tracks climb from corner to corner, and a fact is pressed into the tread every few yards.',
        ],
        colors: { ground: '#c9f0e4', words: '#101b1c', mark: '#a5123f' },
        vars: { '--slab': '#f7fdfb', '--second': '#f7d774' },
      },
      {
        id: 'scrapyard', name: 'Scrapyard',
        feel: 'Oxide-brown paper and verdigris ink under floodlights. Pictures of springs, doors and hub caps torn from their places. Brutal, thrifty, full of treasure.',
        scenes: [
          'A crane magnet hangs in the middle with the whole headline stuck to it at all angles, and the letters fall into line when it lets go.',
          'Crumpled sheet metal from edge to edge, with bills pasted into its dents, each one tilted the way its dent tilts.',
        ],
        colors: { ground: '#3b1812', words: '#ffeede', mark: '#8fdcc9' },
        vars: { '--slab': '#230c08', '--second': '#17383a' },
      },
      {
        id: 'village-show', name: 'Village show',
        feel: 'Leaf-green paper and beetroot ink, a tent, a judge with a tape measure. Pictures of marrows, hens and enormous onions. Earnest, comic, obsessed with size.',
        scenes: [
          'A marrow so heavy that it fills the view and bends the table, its weight printed uphill across it in figures as thick as planks.',
          'One long table of entries from edge to edge, each on a card with its name and size, and a rosette slapped crooked on the best.',
        ],
        colors: { ground: '#cfe6a6', words: '#171c10', mark: '#8a1550' },
        vars: { '--slab': '#fbfdf0', '--second': '#ffcdb0' },
      },
    ],
    variables: { '--slab': '#f8f6ec', '--second': '#ffd0dc' },
  },
  {
    styleId: 'fusion-cyber-console',
    example: {
      subject: 'a digital loom where an 8 × 8 punch card sets the pattern of a draped woven cloth',
      parts: ['loom', 'cloth', 'fabric', 'textile', 'woven', 'weave', 'weaving', 'reweave', 'warp', 'weft', 'thread', 'yarn', 'jacquard', 'herringbone', 'punch card', 'swatch'],
    },
    look: {
      essence: 'Two electric colours in small hard squares, thousands of them, until they turn into a surface. Computed, flat, exact.',
      color: 'var(--cell-1) against var(--cell-2), an equal pair that vibrates where it meets, with the accent as a third spark.',
      type: 'Martian Mono for everything: 14px and tight for work, weight 650 when large. Its wide square letters look cut from the same grid.',
      surface: 'Pure flat colour with a fine rib in it; lit from one side, the ribs give a large surface volume.',
      shape: 'Squares, 1px lines, hard corners.',
      space: 'Two extremes: tiny packed cells, and one enormous shape with empty ground round it.',
      motion: 'Changes are complete at once.',
      imagery: 'Computed pictures in two colours, generated from real settings or data. A photograph is reduced to the same cells.',
      techniques: [
        'Cell: flat colour under a repeating-linear-gradient(90deg) of black at 20% for 1px, then clear to 4px, turned to 0deg in the other colour.',
        'Relief: shade the cells by an angle or a height from about 35% to 110% brightness, on canvas or WebGL.',
        'Empty ground: 1px lines of the text colour at 5%, every 65px.',
      ],
    },
    moods: [
      {
        id: 'paper-tape', name: 'Paper tape',
        feel: 'Pale pink tape spooling into a basket, machine oil, a punch that chatters. Early, stubborn, good at sums.',
        scenes: [
          'One tape so near that its holes are windows, dark through some and lit through others, and what they spell is typed along the edge.',
          'A tape runs in loops over the whole view, back and forth, and every stretch where the holes crowd together is a busy day with its date.',
        ],
        colors: { ground: '#f8e0e0', words: '#33161c', mark: '#9c1746' },
        vars: { '--cell-1': '#4a2a33', '--cell-2': '#d8697e' },
      },
      {
        id: 'card-stunt', name: 'Card stunt',
        feel: 'Noon in a stadium, drums, mown grass, everybody in on it. Pictures of crowds seen from the far stand. Roaring, sunny, all together.',
        scenes: [
          'Thousands of people hold up square cards that spell one word across the view, and half of them have just turned theirs to start the next.',
          'A pitch mown into two shades of square, seen from high above, and every step of the plan is a player standing on the square it belongs to.',
        ],
        colors: { ground: '#103a24', words: '#f3f8ea', mark: '#ffd84a' },
        vars: { '--cell-1': '#f04a3a', '--cell-2': '#f4f1e2' },
      },
      {
        id: 'swimming-bath', name: 'Swimming bath',
        feel: 'Echo, chlorine, light trembling on the ceiling, seven in the morning. Pictures of tiles, wet feet and a big plain clock. Fresh, old-fashioned, bracing.',
        scenes: [
          'The tiled floor of a pool from edge to edge, seen through still water, with the words laid in the tiles and bent where the floor slopes away.',
          'The water line cuts the view in two: above it hard square tiles and a word, below it the same word broken into wobbling squares.',
        ],
        colors: { ground: '#dcf2f0', words: '#0c2e36', mark: '#a92a1e' },
        vars: { '--cell-1': '#197e8a', '--cell-2': '#ee8f70' },
      },
      {
        id: 'sunday-crossword', name: 'Sunday crossword',
        feel: 'Newsprint, coffee, a blue pen because you are sure. Smug, quiet, nothing else to do today.',
        scenes: [
          'A crossword as large as the view with its answers in. Every word across or down is something on offer, and they share their letters.',
          'A number puzzle half solved, squares filled or left blank as the figures at the edge say, and what it is a picture of has just become clear.',
        ],
        colors: { ground: '#eae8e1', words: '#141414', mark: '#1a4a9c' },
        vars: { '--cell-1': '#1c1b1a', '--cell-2': '#aaa492' },
      },
      {
        id: 'container-yard', name: 'Container yard',
        feel: 'Rain in floodlight, steel boxes in two colours of paint. Pictures from the crane driver\'s seat. Heavy, orderly, open all night.',
        scenes: [
          'The yard from the crane: hundreds of boxes from edge to edge, one colour full and one empty, and the one you asked for hangs above the rest.',
          'Boxes stacked along a quay, as many as each day brought, and the tallest pile has its number painted down its whole side.',
        ],
        colors: { ground: '#0f1a20', words: '#e8eff1', mark: '#ffcb45' },
        vars: { '--cell-1': '#dd5a35', '--cell-2': '#86cdd4' },
      },
      {
        id: 'dance-floor', name: 'Dance floor',
        feel: 'Squares that light under your shoes, mirrors, warm air, a song everybody knows. Pictures of legs, sequins and long reflections. Giddy, generous, past midnight.',
        scenes: [
          'A floor of lit squares runs from your feet to the far wall, and each pair of shoes on it stands on a name, a time or a price.',
          'A curtain of small square mirrors hangs over the whole view in deep folds, throwing two colours, and the date is read where the colours part.',
        ],
        colors: { ground: '#190b20', words: '#faeefc', mark: '#ffe58a' },
        vars: { '--cell-1': '#ff9560', '--cell-2': '#4a6cf5' },
      },
    ],
    variables: { '--cell-1': '#2df0ff', '--cell-2': '#ff2db1' },
  },
  {
    styleId: 'fusion-grain-mono',
    example: {
      subject: 'a mail-order photo lab that develops and scans film',
      parts: ['film lab', 'photo lab', 'roll', 'scan', 'negative', 'darkroom', 'developing', 'envelope', 'contact sheet', 'postage', 'working day', 'film stock', 'Leeds', 'turnaround'],
    },
    look: {
      essence: 'Grainy film and an old typewriter: pictures taken in whatever light there was, with plain typed words.',
      color: 'Film-dark or bleached, with colour that has aged: var(--second), var(--paper) and the accent.',
      type: 'Courier Prime 17px/1.55, 700 for titles. DM Mono, tiny and spaced out. Archivo Black, leaning 10 degrees, for a single name. Load these two as well.',
      surface: 'Matt ground, coarse grain in the pictures, scratches and light leaks.',
      shape: 'Straight strips and sheets, 1-2px lines, pictures with a 3px corner.',
      space: 'Pictures sit wide in the dark; typed lines stay short, under 62 characters.',
      motion: 'Frame by frame, in hard cuts.',
      imagery: 'Real photographs in available light, at dusk, in rain or indoors, or blown up until the grain can be counted.',
      techniques: [
        'Grain: feTurbulence at a baseFrequency of 0.8-0.9, greyscale, in overlay at 8-12%, inside pictures only.',
        'Light leak: a radial-gradient of var(--second) from 70% to clear in screen blend, entering from one edge.',
        'Typed sheet: var(--paper) with text in the ground colour, letters shifted by up to 0.6px so that they sit unevenly.',
      ],
    },
    moods: [
      {
        id: 'last-bus', name: 'Last bus home',
        feel: 'Sodium light, wet asphalt and green tube light indoors. Pictures through misted glass, of strangers. Tired, tender, on the way somewhere.',
        scenes: [
          'A whole journey on one long strip that runs off both sides of the view, one stop in each frame, with the typed times along its edge.',
          'A rain-streaked window, a town in heavy grain behind it, and a ticket stuck to the glass with everything you need typed on it.',
        ],
        colors: { ground: '#0d110e', words: '#f0eedd', mark: '#ff9a4d' },
        vars: { '--second': '#b9d97f', '--paper': '#e5e4d2' },
      },
      {
        id: 'holiday-prints', name: 'Holiday prints',
        feel: 'Faded colour, light leaks, sand in the case. Pictures a little crooked, of tables, towels and squinting friends. Warm, careless, missed already.',
        scenes: [
          'A light leak burns across the whole frame and eats half the picture, and the words are typed into the burnt part.',
          'A shoebox tipped out: prints over each other at every angle, some face down with a typed note on the back.',
        ],
        colors: { ground: '#17100f', words: '#fceee2', mark: '#ff8474' },
        vars: { '--second': '#ffd36e', '--paper': '#f7e6d0' },
      },
      {
        id: 'case-file', name: 'Case file',
        feel: 'Hard flash, black and white, one red thread. Pictures of doorways, plates, hands and things left behind. Suspicious, precise, up too late.',
        scenes: [
          'A case wall from edge to edge: pictures, slips and typed notes pinned up, and one thread leads from question to answer.',
          'One blurred thing caught by the flash and blown up until it is almost only grain, with a typed line across it saying what it is.',
        ],
        colors: { ground: '#0d0d0e', words: '#efeeea', mark: '#f5574a' },
        vars: { '--second': '#cfd0ca', '--paper': '#dedcd4' },
      },
      {
        id: 'newsreel', name: 'Newsreel',
        feel: 'Steel blue, scratches and a confident voice. Pictures of crowds, cranes, openings and arrivals. Official, breathless, hot off the projector.',
        scenes: [
          'The leader before a film: a circle, a cross and one huge numeral swept by a turning hand, and then the first line of news in its place.',
          'One typed headline as large as the frame, scratches running down it, and the next one half in sight below.',
        ],
        colors: { ground: '#0a0f14', words: '#e9eff2', mark: '#ffdc58' },
        vars: { '--second': '#93bfe0', '--paper': '#e2e8e9' },
      },
      {
        id: 'infrared', name: 'Infrared',
        feel: 'Leaves gone hot pink under a black noon sky. Pictures of ordinary places that the film saw differently. Uneasy, gorgeous, from another planet.',
        scenes: [
          'A wide view where everything alive is hot pink and the rest is nearly black, with a typed label on each living thing that can be chosen.',
          'Two strips of one view, as the eye saw it and as the film did, slide past each other until their frames meet.',
        ],
        colors: { ground: '#120b11', words: '#f6eaf0', mark: '#ff6fae' },
        vars: { '--second': '#98e0d0', '--paper': '#f0e1e8' },
      },
      {
        id: 'home-movie', name: 'Home movie',
        feel: 'Flicker, wool and lamplight, a little too fast. Pictures of birthdays, dogs and someone waving. Clumsy, loving, everybody talks over it.',
        scenes: [
          'A projector beam crosses a dark living room and lands crooked on a wall, a door and a lampshade; the title bends over all three.',
          'A title card made on the kitchen table: cut-out letters on cloth, not quite straight, with the whole message in one frame.',
        ],
        colors: { ground: '#130f09', words: '#f8edd5', mark: '#f4bb4c' },
        vars: { '--second': '#ea8a5c', '--paper': '#f3e7c9' },
      },
    ],
    variables: { '--second': '#efa856', '--paper': '#ede7d8' },
  },
  {
    styleId: 'fusion-clay-aurora',
    example: {
      subject: 'a pottery studio that sells a four-week mug course, with glazes, a class timetable and a kiln week',
      parts: ['mug', 'pottery', 'potter', 'kiln', 'firing', 'class timetable', 'glaze test', 'throwing', 'mud room', 'january class'],
    },
    look: {
      essence: 'Glossy colour over clay: wet shine, colours that pool and run, handmade shapes in one hard light.',
      color: 'Glazes as strong as wet paint, the accent and var(--glaze), with coloured shadows in var(--shade).',
      type: 'Fredoka throughout: 600 and a little widened when large, with a letter or two tipped a few degrees; 400 for reading. It has no Korean or Japanese, so load Jua or M PLUS Rounded 1c as well.',
      surface: 'Thick glossy glaze: a sharp streak of light, colour that thins at rims and gathers at the base, bare clay beside it.',
      shape: 'Almost regular: no two corners quite alike, edges slightly wavy, about 22px.',
      space: 'One big glazed piece that takes up most of the view, or a few that nearly do, on open ground with long shadows.',
      motion: 'Small and tactile: something tips, lifts or is pushed in 80-180ms.',
      imagery: 'A real 3D render or a photograph of handmade things in low, hard light.',
      techniques: [
        'Glazed things are true 3D renders, never flat SVG or CSS shapes: from an image generator if there is one, else one frame of three.js, saved as a wide and a tall WebP and placed as an image, because a page opened as a file runs no module scripts. LatheGeometry or bevelled glyph outlines, MeshPhysicalMaterial, roughness .22, clearcoat 1, clearcoatRoughness .04, one hard DirectionalLight, low, and a white window-shaped panel at 7 in the environment, seen as a bright shape in the glaze.',
        'Small clay controls: inset 0 1.5px 0 of var(--gloss) at 90%, inset -5px -8px 14px of var(--shade) at 15%, 0 14px 22px -10px of var(--shade) at 45%.',
        'Two glazes in vertex colours: bare clay below 10% of the height, one glaze above it, the second from 55% up, both edges pushed up and down by noise so that the colour seems to have run.',
        'Uneven corners: border-radius 55px 22px 62px 28px on large surfaces, with a tilt of 1-3deg.',
      ],
    },
    moods: [
      {
        id: 'lemon-yard', name: 'Lemon yard',
        feel: 'A yellow courtyard at three in the afternoon: shutters down, tiles too hot for bare feet. Pictures of lemons, fans and sharp shade. Drowsy, blazing, silent.',
        scenes: [
          'One glazed lemon as large as the view, shining wet, and its long hard shadow runs off to one side with the words lying in it.',
          'A glazed cat stretched from edge to edge, fast asleep, and the lines of text run along its stripes.',
        ],
        colors: { ground: '#f6d06a', words: '#38123a', mark: '#5a2391' },
        vars: { '--glaze': '#3aa7a0', '--shade': '#7a3f7d', '--gloss': '#fff9e3' },
      },
      {
        id: 'roof-in-the-rain', name: 'Roof in the rain',
        feel: 'Jade glaze, moss, red beams and water running off an old temple roof. Pictures of dragons and worn steps. Cool, old, washed clean.',
        scenes: [
          'Rows of round roof tiles seen end on, with rain running between them. Each end is stamped with a face and a name.',
          'A stack of bowls as tall as the view, seen from the side so that only rims show, and each rim carries one line of the list.',
        ],
        colors: { ground: '#c3d6c2', words: '#14302a', mark: '#a0261a' },
        vars: { '--glaze': '#5fb0a0', '--shade': '#3c675d', '--gloss': '#f4fff4' },
      },
      {
        id: 'tiled-stairwell', name: 'Tiled stairwell',
        feel: 'Cobalt brushwork on white tiles, cool stone and a hot street outside. Pictures of banisters, ships and chipped corners. Airy, echoing, proud.',
        scenes: [
          'A staircase straight ahead, as wide as the view. Every riser is a row of painted tiles with one step of the story on it.',
          'One painted picture spread over a whole wall of tiles, ships, weather and all, and here and there a tile holds words instead.',
        ],
        colors: { ground: '#e8eff2', words: '#10224a', mark: '#1b4bb0' },
        vars: { '--glaze': '#e8a325', '--shade': '#3c5a92', '--gloss': '#fbfeff' },
      },
      {
        id: 'broken-tile-park', name: 'Park of broken tiles',
        feel: 'A turquoise morning, sea wind and curves covered in smashed plates, about 1910. Pictures of lizards, palms and domes. Exuberant, sunlit, slightly crazy.',
        scenes: [
          'One long bench of broken tile winds through the whole view like a snake, and at each bend is a place to stop and a few words.',
          'A roof crowded with twisted glazed chimneys, each a figure of its own and a way in, with its name on a tile at the foot.',
        ],
        colors: { ground: '#a9dcdc', words: '#27123f', mark: '#8e1557' },
        vars: { '--glaze': '#f3bf2b', '--shade': '#3a4796', '--gloss': '#f4ffff' },
      },
      {
        id: 'night-dive', name: 'Night dive',
        feel: 'Ink-violet water, a torch beam and colours that show only where it falls. Pictures of suckers, fins and wet glints. Weightless, wide-eyed, a bit nervous.',
        scenes: [
          'An octopus as large as the view. Each of its eight arms curls round one thing it has to offer.',
          'Hundreds of small glazed fish swim one way across the view, and a single bright one swims against them with the news on its side.',
        ],
        colors: { ground: '#1c1440', words: '#f1ebff', mark: '#ff9d8f' },
        vars: { '--glaze': '#3fd0bf', '--shade': '#06031a', '--gloss': '#6a5fb0' },
      },
      {
        id: 'fire-on-ice', name: 'Fire on the ice',
        feel: 'Green light pouring down over dark ice, and pieces still glowing from the heat. Pictures of frost, gloves and running colour. Hushed, electric, freezing.',
        scenes: [
          'Glaze pours over the upper edge and runs down the whole view in thick drips. Each drip is as long as the amount or the wait it stands for.',
          'A number as tall as the view, just lifted out of the glaze: shining as far as the work has come, bare clay from there on.',
        ],
        colors: { ground: '#0a2630', words: '#ecfaf3', mark: '#86e8b4' },
        vars: { '--glaze': '#e57fc0', '--shade': '#020c12', '--gloss': '#3f7f7b' },
      },
    ],
    variables: { '--glaze': '#ffec70', '--shade': '#342880', '--gloss': '#ffffff' },
  },
  {
    styleId: 'fusion-floppy-exe',
    example: {
      subject: 'a 3½-inch floppy disk with a readme and three lighthouse pictures, browsed on a 1998 desktop',
      parts: ['floppy', 'diskette', 'disk', 'drive', 'volume label', 'lighthouse', 'readme', 'coast', 'dusk', 'chkdsk', 'dir', 'bmp', 'fat12', 'kb'],
    },
    look: {
      essence: 'Two old machines at once: dull plastic you point at, and a dark tube with glowing letters that answers.',
      color: 'One plastic, its darker shade and the accent, against var(--tube) with letters in var(--glow).',
      type: 'Tahoma, small and plain, on the plastic. DM Mono on the dark tube. Anything large is built from pixels.',
      surface: 'Dull plastic beside dark glass, whose fine lines and letters bleed a little light.',
      shape: 'Square, with thin raised or pressed edges.',
      space: 'Plastic parts are packed tight; the tube is a few short lines and a lot of waiting darkness.',
      motion: 'Switches, not transitions. Answers print line by line.',
      imagery: 'Large pixel drawings in full colour, or characters and lines alone.',
      techniques: [
        'Glow: text-shadow 0 0 6px at 38% of var(--glow).',
        'Scan lines: a repeating-linear-gradient of black at 20% for 1px, then clear to 3px, with pointer-events: none.',
        'Plastic: 1px inset edges, white at 70% and black at 45%, that trade places when pressed, and a hard 3px 3px 0 of black at 30%.',
        'Printed answers: names padded to one width, values aligned right, DM Mono at line-height 1.45.',
      ],
    },
    moods: [
      {
        id: 'computer-lesson', name: 'Computer lesson',
        feel: 'Putty-coloured machines, honey-coloured letters, a teacher who is learning too. Pictures of turtles, satchels and wall maps. Noisy, hopeful, two to a chair.',
        scenes: [
          'A small turtle has drawn a picture over the whole dark screen in one unbroken line, and the typed order for each turn stands at its corner.',
          'Thirty screens in rows, seen from the back of the room, every one showing a different answer to the same question.',
        ],
        colors: { ground: '#d8d2c2', words: '#26221a', mark: '#2c5a2c' },
        vars: { '--tube': '#130c04', '--glow': '#ffbe5c' },
      },
      {
        id: 'late-radio', name: 'Late radio',
        feel: 'A studio after midnight: foam walls, aubergine plastic, a voice that is nearly a whisper. Pictures of headphones and one cup. Intimate, smooth, a bit lonely.',
        scenes: [
          'The running order in glowing lines from edge to edge, each with its time, its name and its length. What is on air is bright, what is over has gone dim.',
          'A bank of plastic sliders fills the view, one for each choice, and a slot of dark glass between them says in a sentence what they add up to.',
        ],
        colors: { ground: '#3a2a3f', words: '#f6e9f3', mark: '#ffa3bd' },
        vars: { '--tube': '#120814', '--glow': '#ff9ad5' },
      },
      {
        id: 'video-shop', name: 'Video shop on Friday',
        feel: 'Blue carpet, buzzing light, a queue with snacks. Pictures of monsters, car chases and couples in the rain. Chatty, impatient, nearly the weekend.',
        scenes: [
          'Shelves of pixel boxes from edge to edge. Point at one, and the strip of dark glass under its shelf says who has it and until when.',
          'A picture held on pause, torn across by a band of snow, and the words are printed in the tear as if the tape had said them.',
        ],
        colors: { ground: '#c4cfe2', words: '#121b30', mark: '#971d50' },
        vars: { '--tube': '#070b18', '--glow': '#e6eeff' },
      },
      {
        id: 'fortune-machine', name: 'Fortune machine',
        feel: 'A booth at a fair, red enamel, a slot worn shiny. Pictures of hands, stars, a crescent and a cat. Sly, theatrical, costs a coin.',
        scenes: [
          'A dark glass as large as the view with a pair of pixel hands laid on it, and the glowing answer comes up between the fingers.',
          'A key has just gone down and a paper slip as wide as the view is halfway out of its slot, with one sentence typed on it for you alone.',
        ],
        colors: { ground: '#5c0f1a', words: '#ffeede', mark: '#ffcf5c' },
        vars: { '--tube': '#14060a', '--glow': '#ffdf9e' },
      },
      {
        id: 'test-bench', name: 'Test bench',
        feel: 'Pale mint enamel, daylight, labels in two languages. Pictures of flasks, weights and gloved hands. Methodical, bright, checked twice.',
        scenes: [
          'Plastic instruments stand side by side from one edge to the other, each with one knob, one small dark window and one glowing reading in it.',
          'A sheet of method as wide as the view, step after numbered step, and set into each step a slit of dark glass with what the last run gave.',
        ],
        colors: { ground: '#cfe0d6', words: '#12241c', mark: '#125a66' },
        vars: { '--tube': '#04100f', '--glow': '#8ff0f5' },
      },
      {
        id: 'message-board', name: 'Message board at two',
        feel: 'A bedroom, lavender plastic, a modem singing, strangers who know your nickname. Pictures built from block characters. Secret, funny, hard to leave.',
        scenes: [
          'The sign over the door, built from glowing block characters, fills the tube from rim to rim, and one short line says how many are inside.',
          'One long message from a stranger covers the dark glass, and the plastic round it has three fat keys, each with a different reply.',
        ],
        colors: { ground: '#cbc7da', words: '#1c1830', mark: '#4a35a0' },
        vars: { '--tube': '#0b0916', '--glow': '#dcec86' },
      },
    ],
    variables: { '--tube': '#060a08', '--glow': '#6dff94' },
  },
  {
    styleId: 'fusion-noir-metal',
    example: {
      subject: 'a reel-to-reel tape player and its three albums',
      parts: ['tape', 'audio', 'reel', 'deck', 'transport', 'play', 'player', 'playing', 'waveform', 'needle', 'meter', 'counter', 'sleeve', 'album', 'track title', 'track name', 'genre', 'listening', 'sound', 'mute', 'volume', 'seek'],
    },
    look: {
      essence: 'Dark metal near enough to touch: machined, engraved, lit hard from one side. Expensive, silent, precise.',
      color: 'Darkness and bare metal, woken up by a strong colour that comes from somewhere real, var(--light): a flame, a lens, a lamp.',
      type: 'Inter set tight, large and mid-weight; DM Mono, small, for measured values and codes.',
      surface: 'Brushed, polished, scorched or enamelled, all lit from the same side. The light falls off into black.',
      shape: 'Machined edges, bevels and thin rules.',
      space: 'Close and heavy: one machined part, larger than the view and cut off by its edges, comes out of black.',
      motion: 'Heavy and damped: things turn, slide or light up slowly and stop without bouncing.',
      imagery: 'A real 3D render or a photograph so near that metal becomes ground to stand on: turned rings, a bevel, bolts, a seam, and one thing made of another material resting on it.',
      techniques: [
        'The picture is a true 3D render, never flat SVG or CSS shapes: from an image generator if there is one, else one frame of three.js, saved as a wide and a tall WebP and placed as an image, because a page opened as a file runs no module scripts. Camera at 30 degrees, low over the metal, the part 120% of the view or wider.',
        'Turned metal: LatheGeometry with 300 segments and MeshPhysicalMaterial, metalness 1, roughness .3-.5, anisotropy .9; a canvas of 2048 random grey lines is both bumpMap and roughnessMap. Polished grooves .06 wide part the rings, with 6-8 real bolts.',
        'Metal shows only what it reflects: an environment of 3-4 bright strips on black (planes of MeshBasicMaterial, colour times 5-9, through PMREMGenerator.fromScene), one in var(--light); two SpotLights from behind, one of them in var(--light); a weak RectAreaLight near the camera, so that whatever stands on the metal has a lit front. ACESFilmicToneMapping.',
        'Words stay plain bone or white, large and flat, on the black beside the metal; codes and scales may be engraved on it as a 2px light and a 2px dark edge.',
        'Hot metal, where something burns: noise through a colour table from black over deep red and orange to near white, and the same shape blurred 26px behind it.',
      ],
    },
    moods: [
      {
        id: 'deep-water', name: 'Deep water',
        feel: 'An instrument at 300 metres: blue-black, cold steel and the green glow of what must be read. Pictures through water and thick glass. Silent, pressurised, sure.',
        scenes: [
          'A depth gauge so near that it runs off every side: glowing numerals as tall as a hand, and each fact printed where its number falls.',
          'A weighted rope drops through the whole view with a tag tied on at every mark. The top ones catch the lamp, the deep ones only glow.',
        ],
        colors: { ground: '#060d12', words: '#e6f0f1', mark: '#4cc3d9' },
        vars: { '--light': '#5fe6b5' },
      },
      {
        id: 'forge', name: 'Forge',
        feel: 'Black iron and metal still red from the fire, sparks, soot and oil. Pictures of blows, scale and heat fading along an edge. Strong, slow, made by hand.',
        scenes: [
          'Letters stamped into glowing iron, almost white in the strokes and cooling to black at the edges as you watch.',
          'One blow caught in mid-air: sparks cross the whole view, and the words glow where they land.',
        ],
        colors: { ground: '#0f0a09', words: '#f4ebe5', mark: '#f0523f' },
        vars: { '--light': '#ff8a66' },
      },
      {
        id: 'clean-room', name: 'Clean room',
        feel: 'Stainless steel under flat white light, so clean it is almost blue. Pictures of tolerances, gloves and reflections without a speck. Exact, calm, scientific.',
        scenes: [
          'Every part laid out in exact rows on a steel tray, seen from straight above, with its measurement engraved beside it.',
          'One flawless sheet of polished steel from edge to edge: a line of tiny engraved words, and a reflection sliding under them.',
        ],
        colors: { ground: '#101417', words: '#f6f9fb', mark: '#8cc8ff' },
        vars: { '--light': '#e6f5ff' },
      },
      {
        id: 'backstage', name: 'Backstage',
        feel: 'Black lacquer, chrome and a violet beam through haze before the doors open. Pictures of edges, cables and one bright circle. Glamorous, electric, waiting.',
        scenes: [
          'A beam through haze from behind, and a giant word standing in it as a black silhouette.',
          'Stacked black cases with stencilled names and chrome corners, and a lamp lit on the one that is live.',
        ],
        colors: { ground: '#0d0912', words: '#f3eef8', mark: '#c084ff' },
        vars: { '--light': '#ff8fd6' },
      },
      {
        id: 'vault', name: 'Vault',
        feel: 'Gunmetal, heavy hinges and brushed brass, with the green of banknotes. Pictures of engraving, numbers and thick doors. Guarded, solid, old money.',
        scenes: [
          'A round door as large as the view, its rings engraved with the name and the numbers, standing a hand\'s width open so that what is offered shows in the gap.',
          'A banknote as large as the view: fine woven lines from edge to edge, the name curved across it like a sum, and the facts where a note has its number and its signature.',
        ],
        colors: { ground: '#0b0e0c', words: '#eef0e7', mark: '#94c973' },
        vars: { '--light': '#d9c481' },
      },
      {
        id: 'desert-titanium', name: 'Desert titanium',
        feel: 'Warm grey titanium, dust and a low sun that rakes over every scratch. Pictures of worn edges, sand and long shadows. Rugged, dry, far from anyone.',
        scenes: [
          'One scratched edge as a horizon with a low sun behind it, and the words lie along the shadow that runs all the way to you.',
          'Words sandblasted into grey metal and half filled with dust, readable only because the light comes in so low.',
        ],
        colors: { ground: '#15120f', words: '#f2ece3', mark: '#e2ae84' },
        vars: { '--light': '#ffd3a3' },
      },
    ],
    variables: { '--light': '#ffb456' },
  },
  {
    styleId: 'fusion-strict-console',
    example: {
      subject: 'an airport departures board that takes a passenger from a flight to its gate and boarding pass',
      parts: ['airport', 'departure', 'flight', 'gate', 'boarding', 'passenger', 'concourse', 'plane', 'cabin', 'airline', 'souvenir', 'walking time', 'luggage'],
    },
    look: {
      essence: 'Public information, painted and exact: heavy capitals on matt enamel, made to be read by everyone from far off.',
      color: 'Flat paint in two tones and one more tin, the accent. The mood mixes them.',
      type: 'Anton in capitals, large, evenly spaced. Inter, firm and tight, for sentences. DM Mono for codes, units and times.',
      surface: 'Matt painted metal with weight: seams, bolts, an edge where the paint is thick.',
      shape: 'Strict rows and equal parts, 3px corners, blunt arrows and pictograms.',
      space: 'Even and counted, with big plain areas that let one line carry.',
      motion: 'Mechanical: a part turns or drops and stops dead, in under 170ms.',
      imagery: 'Plans and pictograms in flat paint, like public signs. Photographs are wide, plain and of the real place.',
      techniques: [
        'Enamel: the ground with 16% of the text colour above and 8% below, a 1px pale upper edge and a solid dark lower edge of 6-10px.',
        'Painted line: 15px of the accent with a dashed core in the ground colour.',
        'Wear: an feTurbulence mask that chips 2-4% off painted edges, away from small text.',
      ],
    },
    moods: [
      {
        id: 'railway-hall', name: 'Railway hall',
        feel: 'A vaulted hall in morning light, bottle-green iron, pigeons. Pictures of clocks, porters and steam. Grand, punctual, moving on.',
        scenes: [
          'One enamel sign as large as the view, bolted to green tiles: the name in white capitals, and a line under it for each thing a visitor needs to know.',
          'The station clock is wider than the view. Its hand jumps a minute at a time, and what is due stands at the rim where the hand will be.',
        ],
        colors: { ground: '#12251d', words: '#f1efe0', mark: '#ff9a62' },
      },
      {
        id: 'bingo-afternoon', name: 'Bingo afternoon',
        feel: 'Thursday at two, pink lamps, tea in thick cups. Pictures of laughing faces, numbered balls and lucky trolls. Chatty, superstitious, kind.',
        scenes: [
          'Ninety numbers on ninety flaps from edge to edge. The ones called have turned over, and each turned one shows what it won.',
          'A cage of numbered balls, larger than the view, tumbles and stops. One ball has rolled out, and its number is turning up on two tall flaps.',
        ],
        colors: { ground: '#fbdce6', words: '#3a0f2a', mark: '#ab124c' },
      },
      {
        id: 'village-match', name: 'Village match',
        feel: 'White painted boards, long grass, a tea urn. Pictures of boots, hats and a slow afternoon. Fair, sleepy, keenly watched.',
        scenes: [
          'A scoring hut as wide as the view with number plates hung in its openings: total, left, last. A hand from behind is just changing one.',
          'Eleven names in playing order, painted large one under another, each with a plate for how it went and a bare hook for those still to come.',
        ],
        colors: { ground: '#eef1e6', words: '#15281b', mark: '#1f6236' },
      },
      {
        id: 'picture-house', name: 'Picture house',
        feel: 'A small cinema after rain, a lit sign, never enough of the letter E. Pictures of queues, posters and wet shoes. Showy, hard up, loved.',
        scenes: [
          'The sign over the door fills the view: three rails of heavy capitals, a 7 standing on its head for an L, and all there is to say in so many letters.',
          'Two people carry one capital letter across the street, taller than they are, with the whole programme painted small down its side.',
        ],
        colors: { ground: '#fdf9ea', words: '#1a1613', mark: '#b9161d' },
      },
      {
        id: 'bedside-clock', name: 'Bedside clock, 1972',
        feel: 'Orange plastic, a wool blanket, the soft clack of a minute going. Pictures of lamps, slippers and radios. Cosy, round, faintly bossy.',
        scenes: [
          'Two flaps as tall as the view, and one is halfway down: its upper half already says the new thing while the lower half still says the old.',
          'Seven clocks on one long shelf, a clock for each day, all stopped at the hour that counts, with the reason on a strip beneath.',
        ],
        colors: { ground: '#f7922a', words: '#280e04', mark: '#5a1204' },
      },
      {
        id: 'ferry-landing', name: 'Ferry landing',
        feel: 'Four in the morning, slate-blue steel, ropes, lorries with their lamps on. Pictures of bollards, gulls and wet capes. Brisk, salty, nobody is late twice.',
        scenes: [
          'Painted lanes run from your feet to the ship, a heavy number at the start of each, and whatever is waiting stands in its lane.',
          'Headlamps in one long queue, seen from the ship at night. Each pair is one that waits, with its number and its hour on the road before it.',
        ],
        colors: { ground: '#1d2a3f', words: '#f0f3f6', mark: '#ff8f7a' },
      },
    ],
  },
  {
    styleId: 'fusion-quiet-manifesto',
    example: {
      subject: 'a furniture study of the angle between two chairs at one round table',
      parts: ['chair', 'seat', 'seating', 'furniture', 'sitter', 'cup', 'studio', 'caliper', 'millimetre', 'round table'],
    },
    look: {
      essence: 'A calm argument on paper: one plain sentence in a large serif, fine drawn lines, and room to think.',
      color: 'One paper, one ink and faint lines between the two, with a single strong mark.',
      type: 'Georgia at regular weight, large, at -0.045em, for full sentences rather than slogans. Inter 16px/1.65 for reading. DM Mono, small, for what is measured.',
      surface: 'Flat drafting paper with lines in two or three weights and light hatching.',
      shape: 'Compass and ruler: arcs, axes, dashes, small pins, or a line drawn slowly by hand.',
      space: 'Very wide margins. The empty part is kept open because it says something.',
      motion: 'Unhurried: a line is drawn, or a drawing follows the hand exactly.',
      imagery: 'Fine line drawings with true detail in them. A photograph is there as evidence.',
      techniques: [
        'Line weights in SVG: 1px of the text colour at 28% for construction, 1px solid for outlines, 2px of the accent for what counts, dashes of 3 5.',
        'Drawn by hand: stroke-dashoffset from the full length to 0 over 1.2s; with reduced motion the line is simply there.',
        'Hatching: 1px lines of the accent at 45 degrees on a 4px tile, at about 40%.',
      ],
    },
    moods: [
      {
        id: 'river-survey', name: 'River survey',
        feel: 'Two banks, cold water and brass instruments on three legs. Pictures of reeds, flags and far hills in thin line. Open, level-headed, out in the wind.',
        scenes: [
          'An arch is drawn out from each bank and stops short of the middle. The sentence hangs in the gap, exactly as long as the gap is wide.',
          'Two ruled lines start from two hilltops and meet at a spot where nobody has stood yet, and the name is written there.',
        ],
        colors: { ground: '#e5edef', words: '#1b2a31', mark: '#a83008' },
      },
      {
        id: 'evening-lecture', name: 'Evening lecture',
        feel: 'Chalk on dark green slate, damp coats and rain at the high windows. Pictures are quick diagrams, rubbed out and drawn better. Keen, argued, past nine.',
        scenes: [
          'A board from edge to edge with the whole argument in chalk. Each line follows from the one above, and the last is underlined twice.',
          'One line down the middle of the board. What was promised stands on one side, what was done on the other, and a chalk stroke joins each pair that agrees.',
        ],
        colors: { ground: '#1b2e27', words: '#f1f1e7', mark: '#f7b7a3' },
      },
      {
        id: 'dance-lesson', name: 'Dance lesson',
        feel: 'A waxed floor, a gramophone and two people counting under their breath. Pictures of feet, hems and hands not yet touching. Flushed, shy, in step by the end.',
        scenes: [
          'Numbered footprints of two dancers, one pair solid and one only outlined, turn round each other across the whole floor, with a few words at every step.',
          'Two hands larger than the view, drawn in one fine line and almost touching. The only sentence stands in the light between the fingertips.',
        ],
        colors: { ground: '#f6dce0', words: '#351722', mark: '#8d0f45' },
      },
      {
        id: 'long-distance', name: 'Long distance',
        feel: 'A call at a bad hour, with a lamp here and sunshine there. Pictures of two windows, a map, a hand on a phone. Tender, sleepless, counting hours.',
        scenes: [
          'A map of the world with the edge of night curving across it. One place lies on each side, a thread joins them, and the hours between are written on it.',
          'One short word as large as the view, pulled apart in the middle. The gap has a measure on it and closes as the two halves are brought together.',
        ],
        colors: { ground: '#161c3b', words: '#eff0fa', mark: '#ffa3ad' },
      },
      {
        id: 'high-wire', name: 'High wire',
        feel: 'A town square in 1890, the band gone quiet, every face turned up. Pictures in fine line: rope, slippers, a long pole. Breathless, showy, perfectly balanced.',
        scenes: [
          'A rope from edge to edge and a small figure on it with a very long pole. Each end of the pole carries one side of the question.',
          'The crowd from straight above, hundreds of small hats parted in two. Each half stands for one answer, and the path between them carries the sentence.',
        ],
        colors: { ground: '#f3dc8e', words: '#2a1c0f', mark: '#951a2c' },
      },
      {
        id: 'orchard-plan', name: 'Orchard plan',
        feel: 'Young trees, string and pegs on a mild grey day. Pictures of buds, grafts and ladders, drawn from above. Far-sighted, gentle, in no hurry.',
        scenes: [
          'Two small trees from above, each with the wide dashed circle it will fill in twenty years. Where the circles cross is what has to be settled now.',
          'An apple cut in half, as large as the view, drawn in one thin line. The halves are almost alike, and the sentence names the difference.',
        ],
        colors: { ground: '#dfe9d3', words: '#1f2a1b', mark: '#7c2259' },
      },
    ],
  },
  {
    styleId: 'fusion-pure-noir',
    example: {
      subject: 'a ballet in two acts, its performance dates and its seat map',
      parts: ['ballet', 'dancer', 'skirt', 'pleated', 'silk', 'act', 'programme', 'performance', 'seat', 'theatre', 'venue', 'invitation', 'running time'],
    },
    look: {
      essence: 'Light on black and nothing else. The dark part of a picture is the page itself, and only what the light touches exists.',
      color: 'True black, one kind of light and the greys it makes. The mood says what the light is.',
      type: 'Cormorant Garamond at weight 300, enormous and very tight, so thin that it glimmers, roman or italic. Inter, small and light, for sentences.',
      surface: 'None at all: pictures melt into black on every side.',
      shape: 'The curves come from what is lit: a fold, smoke, a wave, a face.',
      space: 'More than half of everything is empty black.',
      motion: 'Slow as breathing: something comes up out of black as if a light were raised.',
      imagery: 'Photographs in the tint of one light against true black: things that flow, glow through or have a soft texture.',
      techniques: [
        'Melt: grayscale(1), a wash of the light in color blend, blacks pulled down to the ground, mix-blend-mode: screen, and a mask on each side that goes from clear to solid over about 26% of the picture.',
        'Lettering: Cormorant Garamond 300, line height .96-.99, -0.075em at the largest and -0.0375em at heading size.',
        'Greys are the text colour mixed into the ground in steps of about 20%, so they keep the tint.',
        'Coming up: opacity 0 to 1 and brightness .3 to 1 over 1.2-1.8s ease-out; with reduced motion the picture is simply there.',
      ],
    },
    moods: [
      {
        id: 'moonlight', name: 'Moonlight',
        feel: 'Blue-silver light on salt, snow and skin. Pictures of dunes, water and pale hair under a full moon. Cool, wide awake, very still.',
        scenes: [
          'A moon so large that only the lower curve of it fits, every crater to be seen, and the words lie in the black beneath it.',
          'A path of small lit things winding through black from near to far, each with a few words at its side, the nearest the largest.',
        ],
        colors: { ground: '#04060b', words: '#e8eef8', mark: '#a9c6f7' },
      },
      {
        id: 'candle', name: 'Candle',
        feel: 'One flame in a house without power. Pictures of faces, hands, bread and fruit, warm on one side and gone on the other. Near, human, hushed.',
        scenes: [
          'One small flame low in the middle of the dark, and words all round it: white close to the flame, and amber where its light gives out.',
          'Hands or things in a ring, each lit only on the side that faces the centre, where one sentence stands.',
        ],
        colors: { ground: '#090403', words: '#fbeedd', mark: '#f4a95c' },
      },
      {
        id: 'smoke', name: 'Smoke',
        feel: 'White breath on black, never twice the same. Pictures of smoke, milk in water, veils, drifting powder. Weightless, slow, impossible to hold.',
        scenes: [
          'White smoke rolls over the whole view, and the words are the black places it has not reached.',
          'One letter made of smoke, as tall as everything, drifts apart and gathers into the next letter of the name.',
        ],
        colors: { ground: '#060607', words: '#f4f4f2', mark: '#d6d4e0' },
      },
      {
        id: 'x-ray', name: 'X-ray',
        feel: 'The inside of things in cold blue-white: petals, shells, shoes, engines, all see-through. Curious, exact, a little eerie.',
        scenes: [
          'Many things lie over each other as on one large plate, see-through and brightest where they cross, with a small name and number at the edge of each.',
          'One thing stretched from end to end of the view with its inside showing, and each line of text stands at the part it explains.',
        ],
        colors: { ground: '#03090b', words: '#e6f6fa', mark: '#7ddff0' },
      },
      {
        id: 'eclipse', name: 'Eclipse',
        feel: 'A burning ring round nothing, rose and white. Pictures of rims, halos, the edge of an iris. Rare, solemn, everyone looks up.',
        scenes: [
          'A black disc wider than the view hides the light, and only its burning rim is seen. The words stand inside the disc, in the dark.',
          'The same disc in every phase from full to black, in rows across the whole view, and each one is a day, a step or a price.',
        ],
        colors: { ground: '#070408', words: '#f7eef4', mark: '#f59ab8' },
      },
      {
        id: 'night-garden', name: 'Night garden',
        feel: 'A torch held out in front of you: leaves, moths and wet bark in pale green light. Pictures of what is out there after dark. Hushed, secret, growing.',
        scenes: [
          'Leaves crowd in from all sides, lit by a torch, and the one clearing they leave is where the words are.',
          'One leaf so near that its veins are roads, with a name or a time at every fork.',
        ],
        colors: { ground: '#040804', words: '#edf5e7', mark: '#a5da7c' },
      },
    ],
  },
  {
    styleId: 'fusion-soft-inflate',
    example: {
      subject: 'an inflatable travel pillow that packs into a roll, sold in three sizes and three covers',
      parts: ['pillow', 'fabric', 'alpine', 'gold loop', 'unroll', 'unrolled', 'breath', 'washing instructions', 'brushed cover', 'bag dialog', 'snow peak'],
    },
    look: {
      essence: 'Things pumped full of air: plump, creased at the seams, light enough to float, giving way when pressed.',
      color: 'One strong skin in the accent with var(--seam), its darker tone, and plain air or water around it. The mood brings the weather.',
      type: 'Inter, 800 and very tight for headings, 530 for reading. The largest letters are balloons in Bagel Fat One, or Mochiy Pop One in Japanese (load it as well).',
      surface: 'Stretched skin: a broad, soft highlight, seams, short creases that pull in at the stitches.',
      shape: 'Swollen outlines that bulge between seams, and full pills (99px).',
      space: 'Light and airy, or so big that it pushes against every edge.',
      motion: 'Springy: a press leaves a dent that fills out again in about 0.6s. Things swell or lose air instead of fading.',
      imagery: 'A real 3D render of anything at all blown up like a balloon, in one clear light and a lot of air: weather, water, a great hall.',
      techniques: [
        'Blown-up things are true 3D renders, never flat SVG or CSS shapes: from an image generator if there is one, else one frame of three.js, saved as a wide and a tall WebP and placed as an image, because a page opened as a file runs no module scripts. MeshPhysicalMaterial, roughness .3, clearcoat 1, clearcoatRoughness .12; RoomEnvironment at .75, one DirectionalLight at 2.4 with soft shadows, NeutralToneMapping.',
        'Small plump controls: inset 0 3px 4px of white at 60%, inset 0 -3px 4px var(--bounce), 0 3px var(--seam), 0 13px 28px -8px var(--drop).',
        'Seams: pull the vertices in along each seam, radius times .86 + .16 * abs(sin(angle * seams / 2)) ** .45, 10-14 seams round a ring. Letters are balloons too: glyph outlines (opentype.js on a TTF) into ExtrudeGeometry, bevelThickness 16% of their height, bevelSize 5%, bevelOffset -3.5%, 18 segments, vertices merged.',
        'Dent: scale(1.05, 0.9) from the pressed point, back over 0.58s on cubic-bezier(0.21, 1.42, 0.33, 1). Reduced motion changes the shading only.',
        'Floating shadow: an ellipse in var(--drop) blurred 24-40px, well below the thing.',
      ],
    },
    moods: [
      {
        id: 'parade-morning', name: 'Parade morning',
        feel: 'Giant figures on ropes between grey buildings, brass bands warming up. Pictures of gloves, confetti and looming bellies. Huge, silly, thrilling.',
        scenes: [
          'A balloon as big as a house fills the street from wall to wall. Ropes run down on all sides, and each ends at one fact.',
          'Five in the morning: a heap of limp cloth in the road takes in air, and a word as tall as the houses stands up.',
        ],
        colors: { ground: '#dfe0e6', words: '#23182c', mark: '#ad1230' },
        vars: { '--seam': '#6f0a1e', '--bounce': '#ff8f8f80', '--drop': '#3a2a4a40' },
      },
      {
        id: 'airship-shed', name: 'Airship shed',
        feel: 'Silver skins and echoes in a hall so big that it has its own weather, about 1929. Pictures of ribs, ropes and tiny mechanics. Grand, hushed, daring.',
        scenes: [
          'The side of an airship glides past so near that only sewn panels show, and the name needs the whole length of it.',
          'The ship cut open from nose to tail. Each gas cell between two ribs is a chapter, a room or a plan, as large as its share.',
        ],
        colors: { ground: '#24292c', words: '#f1ede3', mark: '#e0b884' },
        vars: { '--seam': '#8f6b3c', '--bounce': '#f4dcb066', '--drop': '#00000080' },
      },
      {
        id: 'life-raft', name: 'Life raft',
        feel: 'Black-green swell and one orange thing that stays up. Pictures of knots, torches and wet hands. Rough outside, safe inside.',
        scenes: [
          'An orange raft on dark water from straight above, as wide as the view, and in each pocket one thing you need.',
          'A wave as tall as the view with one small raft on its crest, and the way up its back is marked step by step.',
        ],
        colors: { ground: '#0b2c34', words: '#fdf2e4', mark: '#ff9c57' },
        vars: { '--seam': '#b4521a', '--bounce': '#ffd08a70', '--drop': '#00080c80' },
      },
      {
        id: 'cold-platform', name: 'Cold platform',
        feel: 'Quilted coats in moss and pink on a platform at minus ten. Pictures of collars, mittens and steaming paper cups. Padded, muffled, neighbourly.',
        scenes: [
          'The back of a quilted coat fills everything. Every plump band between two seams is one line of the list.',
          'A zip as long as the view, open as far as you have come, with the next words showing on the bright lining.',
        ],
        colors: { ground: '#27331f', words: '#f3f1e1', mark: '#f6a9c3' },
        vars: { '--seam': '#a85474', '--bounce': '#ffd9e670', '--drop': '#0a100680' },
      },
      {
        id: 'public-pool', name: 'Public pool',
        feel: 'Chlorine, whistles and orange armbands on the hottest day of the year. Pictures of ladders and sunburnt knees. Shrill, splashing, carefree.',
        scenes: [
          'A rubber ring from above, so big that it touches every edge. Its hole is clear water, and that is where the few words float.',
          'Closing time: every toy lies flat and wrinkled on the tiles, and the one still full is what can be had now.',
        ],
        colors: { ground: '#98d9d3', words: '#062f38', mark: '#983006' },
        vars: { '--seam': '#651d02', '--bounce': '#ffc09080', '--drop': '#0a4a5540' },
      },
      {
        id: 'moon-camp', name: 'Moon camp',
        feel: 'White domes on grey dust under a black nothing. Pictures of valves, visors and tyre tracks. Silent, careful, very far from home.',
        scenes: [
          'Padded domes joined by soft tunnels fill the view from above. Each is a room to enter, with its name on the roof.',
          'Padded lockers from edge to edge, each straining at its straps with what is inside, and its name on a stitched tag.',
        ],
        colors: { ground: '#c6c2bd', words: '#1c1a22', mark: '#1d3f9c' },
        vars: { '--seam': '#122a6e', '--bounce': '#b9ccff80', '--drop': '#1c1a2260' },
      },
    ],
    variables: { '--seam': '#c99123', '--bounce': '#f7b03690', '--drop': '#102f5240' },
  },
  {
    styleId: 'fusion-studio-pixel',
    example: {
      subject: 'a design studio that shows its client projects as job tickets on a board, with weeks and prices',
      parts: ['ticket', 'job ticket', 'client', 'agency', 'studio', 'brief', 'quote', 'bakery', 'packaging', 'logo', 'won sign', 'review week', 'project track'],
    },
    look: {
      essence: 'Paper and pixels on a busy wall: flat coloured sheets, thick lines, wide heavy words and blocky figures.',
      color: 'Plain ground, dark var(--line), and flat paper colours that belong together: var(--paper-1), var(--paper-2), var(--paper-3) and the accent.',
      type: 'Readex Pro, a wide sans, at 700 for titles and 300 for text. Jersey 10, a pixel face, large, for figures and now and then a short word.',
      surface: 'Uncoated paper in flat colour, sometimes faintly squared, held by translucent tape.',
      shape: 'Straight cuts, 2px lines, things hung 1 to 4 degrees off level.',
      space: 'Open ground around tight groups. Type is either very large or ordinary.',
      motion: 'Like picking a note off a wall: a short lift that straightens it, 140ms.',
      imagery: 'Real photographs in thick paper frames, and small pictures in coarse one-colour pixels.',
      techniques: [
        'Paper edge: 2px solid var(--line) over a hard offset in the same colour, 5px 5px 0 to 14px 14px 0 by size.',
        'Tape: a 58 x 20px strip of the ground at 80% with faint 1px stripes every 8px.',
        'Squared paper: two 1px linear-gradients of var(--line) at 5-7%, repeating every 38px.',
        'Pixel figures: Jersey 10 at 2.6rem or more with line-height .8; below 1.25rem its steps turn to noise.',
      ],
    },
    moods: [
      {
        id: 'weather-room', name: 'Weather room',
        feel: 'Pale blue, isobars, last night\'s forecast still up. Pictures of clouds, boots and a soaked dog. Brisk, hopeful, sometimes wrong.',
        scenes: [
          'A map in squares as coarse as floor tiles fills the wall, and a taped slip on every place gives its name and one pixel figure.',
          'Seven tall strips of squared paper, one for each day, coloured in from the bottom as high as its figure.',
        ],
        colors: { ground: '#dcebf4', words: '#101c2b', mark: '#a8261c' },
        vars: { '--line': '#101c2b', '--paper-1': '#ffd45c', '--paper-2': '#f5a58e', '--paper-3': '#8fc3e8' },
      },
      {
        id: 'classroom-may', name: 'Classroom in May',
        feel: 'Butter yellow, poster paint, windows open on a field. Pictures of glue, snails and proud faces. Busy, kind, spelling optional.',
        scenes: [
          'A chart the whole class can read: names along one side, days along the top, and a coloured square stuck in for everything done.',
          'Twenty sheets of squared paper, each coloured in by somebody else, are taped together into one giant pixel word.',
        ],
        colors: { ground: '#ffe493', words: '#2a1c08', mark: '#a8251a' },
        vars: { '--line': '#2a1c08', '--paper-1': '#f79a7c', '--paper-2': '#8cc9a1', '--paper-3': '#9db8ee' },
      },
      {
        id: 'knitting-circle', name: 'Knitting circle',
        feel: 'Rose wool, tea and eight people talking at once. Pictures of elbows, needles and half a jumper. Cosy, sharp-tongued, counting aloud.',
        scenes: [
          'A knitting chart on squared paper covers the view. Its picture grows row by row, and a taped arrow marks the row in hand.',
          'A blanket of knitted squares from edge to edge, each with its own pixel sign and name, the newest still on the needles.',
        ],
        colors: { ground: '#f7dbe0', words: '#3a0f24', mark: '#a0195a' },
        vars: { '--line': '#3a0f24', '--paper-1': '#f3b04f', '--paper-2': '#7fbfae', '--paper-3': '#c79be0' },
      },
      {
        id: 'moving-day', name: 'Moving day',
        feel: 'Brown board, coloured tape and sandwiches on the floor. Pictures of lamps in blankets and pale patches on walls. Hopeful, sweaty, where is the kettle.',
        scenes: [
          'One cardboard box cut open and laid flat until it covers the view, every flap a part of the whole, named in marker.',
          'Pale patches on a bare wall where the pictures hung, and in each a coloured slip with a name and one pixel figure.',
        ],
        colors: { ground: '#dcb98c', words: '#25160a', mark: '#8a1d14' },
        vars: { '--line': '#25160a', '--paper-1': '#f6d365', '--paper-2': '#8fc7d9', '--paper-3': '#f2a08a' },
      },
      {
        id: 'bingo-hall', name: 'Bingo hall',
        feel: 'Mint walls, fat felt pens and a caller with a cold. Pictures of lucky charms, glasses and raised arms. Hushed, then everybody shouts.',
        scenes: [
          'The number just called, in pixels as big as paving stones, drops a moment later to its place among all the others.',
          'One card as large as the view, five squares by five. Each is something to do or choose, and a fat dab of colour covers what is done.',
        ],
        colors: { ground: '#cdeedd', words: '#0e2a21', mark: '#a81a55' },
        vars: { '--line': '#0e2a21', '--paper-1': '#ffcf5a', '--paper-2': '#f59fb8', '--paper-3': '#8db4ee' },
      },
      {
        id: 'arcade-closing', name: 'Arcade at closing',
        feel: 'Deep violet carpet, warm screens, the last coins counted. Pictures of buttons worn smooth and faces lit from below. Tired, proud, one more go.',
        scenes: [
          'The last machine still on is the whole view: one line blinks in pixels as big as fists, and slips with the facts are taped round the glass.',
          'A stream of coins drops down the whole view, square by square, and piles up along the bottom as high as the amount it stands for.',
        ],
        colors: { ground: '#21143d', words: '#f7efff', mark: '#ffa7c9' },
        vars: { '--line': '#c9b5ff', '--paper-1': '#7a2f8f', '--paper-2': '#1f5f8a', '--paper-3': '#a33a52' },
      },
    ],
    variables: { '--line': '#080604', '--paper-1': '#f2aca1', '--paper-2': '#739ed0', '--paper-3': '#36a3a5' },
  },
];

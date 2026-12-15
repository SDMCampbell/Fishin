// All the game's content: weapons, moves, items and the things you drag out of the lake.
// Swear words are never written out: a run of # marks a bleeped word ("####ing").
import type { ArmKind } from '../ui/scene';

export type AtkType = 'blunt' | 'sharp' | 'hot';
export type EnemyType = 'crunchy' | 'squishy' | 'slimy';
export type StatusKind = 'soaked' | 'blind' | 'stun' | 'burn' | 'bleed' | 'guard' | 'pumped' | 'tangled' | 'charmed' | 'brace';

export const TYPE_INFO: Record<AtkType | EnemyType, { label: string; icon: string; color: string }> = {
  blunt: { label: 'Blunt', icon: 'type-blunt', color: '#e0934a' },
  sharp: { label: 'Sharp', icon: 'type-sharp', color: '#9fb6c9' },
  hot: { label: 'Hot', icon: 'type-hot', color: '#ff8a5c' },
  crunchy: { label: 'Crunchy', icon: 'type-crunchy', color: '#dcbe89' },
  squishy: { label: 'Squishy', icon: 'type-squishy', color: '#d9737a' },
  slimy: { label: 'Slimy', icon: 'type-slimy', color: '#8fbf5a' },
};

/** Attack type vs. enemy type. Blunt cracks shells, Sharp pops squishies, Hot dries out slime. */
export const CHART: Record<AtkType, Record<EnemyType, number>> = {
  blunt: { crunchy: 2, squishy: 0.5, slimy: 1 },
  sharp: { crunchy: 0.5, squishy: 2, slimy: 1 },
  hot: { crunchy: 1, squishy: 1, slimy: 2 },
};

export type Move = {
  id: string; name: string; type: AtkType; power: number; acc: number; nerve: number;
  hits?: number; anim: 'jab' | 'haymaker' | 'swing' | 'shoot' | 'toss';
  status?: { kind: StatusKind; chance: number; turns: number };
  heavy?: boolean; desc: string;
};

export const MOVES: Record<string, Move> = {
  jab: { id: 'jab', name: 'Knuckle Sandwich', type: 'blunt', power: 4, acc: 0.95, nerve: 0, anim: 'jab', desc: 'A quick, reliable jab.' },
  haymaker: { id: 'haymaker', name: 'Haymaker', type: 'blunt', power: 10, acc: 0.8, nerve: 1, anim: 'haymaker', heavy: true, desc: 'Wind up and really mean it.' },
  bonk: { id: 'bonk', name: 'Bottle Bonk', type: 'blunt', power: 6, acc: 0.92, nerve: 0, anim: 'jab', desc: 'Clonk. Still drinkable.' },
  smash: { id: 'smash', name: 'Bar Fight', type: 'sharp', power: 11, acc: 0.85, nerve: 1, anim: 'haymaker', heavy: true, desc: 'Smash the bottle. Use the pointy end.' },
  brass: { id: 'brass', name: 'Brass Tacks', type: 'blunt', power: 9, acc: 0.92, nerve: 0, anim: 'jab', desc: 'Like a jab, but jewelry.' },
  onetwo: { id: 'onetwo', name: 'Old One-Two', type: 'blunt', power: 8, acc: 0.88, nerve: 1, hits: 2, anim: 'haymaker', heavy: true, desc: 'Two hits. Very old. Very two.' },
  batter: { id: 'batter', name: 'Batter Up', type: 'blunt', power: 12, acc: 0.88, nerve: 0, anim: 'swing', desc: 'Swing for the bleachers.' },
  nails: { id: 'nails', name: 'Nail Ballad', type: 'sharp', power: 19, acc: 0.85, nerve: 2, anim: 'swing', heavy: true, status: { kind: 'bleed', chance: 0.6, turns: 3 }, desc: 'The bat has nails in it. Causes bleeding.' },
  gut: { id: 'gut', name: 'Gut Hook', type: 'sharp', power: 13, acc: 0.9, nerve: 0, anim: 'swing', desc: 'It is a fish hook. On a sword.' },
  reelem: { id: 'reelem', name: "Reel 'Em In", type: 'sharp', power: 20, acc: 0.85, nerve: 2, anim: 'swing', heavy: true, status: { kind: 'stun', chance: 0.5, turns: 1 }, desc: 'Hook it, yank it. May stun.' },
  flare: { id: 'flare', name: 'Flare Shot', type: 'hot', power: 15, acc: 0.85, nerve: 0, anim: 'shoot', desc: 'Signals for help. To its face.' },
  signal: { id: 'signal', name: 'Signal Fire', type: 'hot', power: 18, acc: 0.85, nerve: 2, anim: 'shoot', heavy: true, status: { kind: 'burn', chance: 1, turns: 3 }, desc: 'Sets it on fire for 3 turns.' },
  fuse: { id: 'fuse', name: 'Short Fuse', type: 'hot', power: 14, acc: 0.95, nerve: 0, anim: 'toss', desc: 'Lit stick, quick toss.' },
  boom: { id: 'boom', name: 'Lake Clearer', type: 'hot', power: 34, acc: 0.8, nerve: 3, anim: 'toss', heavy: true, desc: 'The whole bundle. Cover your ears.' },
  // available to everyone who has cigs
  flick: { id: 'flick', name: 'Butt Flick', type: 'hot', power: 6, acc: 0.9, nerve: 1, anim: 'jab', desc: 'Flick a lit cig at it. Slimy things hate it.' },
};

export type Weapon = { id: string; name: string; arm: ArmKind; moves: string[]; blurb: string; rank: number };
export const WEAPONS: Record<string, Weapon> = {
  fists: { id: 'fists', name: 'Bare Fists', arm: 'fist', moves: ['jab', 'haymaker'], blurb: 'The classics.', rank: 0 },
  bottle: { id: 'bottle', name: 'Beer Bottle', arm: 'beer', moves: ['bonk', 'smash'], blurb: 'A blunt tool with a sharp ending.', rank: 1 },
  knuckles: { id: 'knuckles', name: 'Brass Knuckles', arm: 'knuckles', moves: ['brass', 'onetwo'], blurb: 'Punches that cost money.', rank: 2 },
  bat: { id: 'bat', name: 'Nail Bat', arm: 'bat', moves: ['batter', 'nails'], blurb: 'Big swings, bleeding.', rank: 3 },
  hooksword: { id: 'hooksword', name: 'Hook Sword', arm: 'hooksword', moves: ['gut', 'reelem'], blurb: 'Sharp. Barbed. Questionable.', rank: 4 },
  flaregun: { id: 'flaregun', name: 'Flare Gun', arm: 'flaregun', moves: ['flare', 'signal'], blurb: 'Hot hot hot.', rank: 5 },
  dynamite: { id: 'dynamite', name: 'Dynamite', arm: 'dynamite', moves: ['fuse', 'boom'], blurb: 'Fishing, the old-fashioned way.', rank: 6 },
};

export type ItemId = 'beer' | 'cig' | 'worm' | 'clams';
export const ITEMS: Record<ItemId, { name: string; icon: string; giftValue: number; desc: string }> = {
  beer: { name: 'Beer', icon: 'beer', giftValue: 0.75, desc: '+10 Guts, +25 Buzz. Buzz adds power but ruins your aim.' },
  cig: { name: 'Cig', icon: 'cigs', giftValue: 0.6, desc: '+2 Nerve for special moves. Costs 2 Guts.' },
  worm: { name: 'Worm', icon: 'lure-glow', giftValue: 0.35, desc: 'From the bait bucket. Infinite. Nobody wants it.' },
  clams: { name: '5 Clams', icon: 'clam', giftValue: 0.65, desc: 'Money. Everyone likes money. Mostly.' },
};

export type EnemyMove = {
  name: string; weight?: number;
  power?: number; acc?: number; hits?: number;
  heal?: number; buff?: StatusKind; debuff?: StatusKind; debuffTurns?: number;
  stealClams?: number; drainNerve?: number; sulk?: boolean;
  line?: string;
};

export type Lines = { intro: string[]; attack: string[]; hurt: string[]; talk: string[]; calm: string[]; angry: string[]; lose: string[]; win: string[] };

export type EnemyDef = {
  key: string; name: string; title: string; type: EnemyType; tier: 0 | 1 | 2 | 3;
  hp: number; def: number; moves: EnemyMove[]; voice: number; clams: [number, number];
  likes: ItemId[]; hates: ItemId[]; lines: Lines; swears?: boolean; boss?: boolean;
};

export const ENEMIES: Record<string, EnemyDef> = {
  // ---- tier 0: junk ------------------------------------------------------
  boot: {
    key: 'boot', name: 'Old Boot', title: 'Size 13, Bad Attitude', type: 'crunchy', tier: 0, hp: 14, def: 0, voice: 95, clams: [3, 5],
    likes: ['cig'], hates: ['worm'],
    moves: [
      { name: 'Sole Slap', power: 3, acc: 0.9 },
      { name: 'Lace Whip', power: 2, acc: 1, weight: 0.8 },
      { name: 'Big Stomp', power: 6, acc: 0.65, weight: 0.6, line: 'STOMP TIME.' },
    ],
    lines: {
      intro: ['I was ON somebody once. I had a PURPOSE.', 'You woke me up. I was soaking.'],
      attack: ['Taste the tread!', 'Kick, kick, kick.'], hurt: ['My insole!', 'Ow, my tongue.'],
      talk: ['You want to TALK? Walk a mile in me first.', 'Nobody ever asks the boot.'],
      calm: ['...Fine. Put me back. Toes first.'], angry: ['A WORM? I am FOOTWEAR.'],
      lose: ['I am... unlaced.'], win: ['Booted.'],
    },
  },
  sponge: {
    key: 'sponge', name: 'Scrubs', title: 'Kitchen Sponge, Retired', type: 'squishy', tier: 0, hp: 16, def: 0, voice: 160, clams: [3, 5],
    likes: ['beer'], hates: ['cig'],
    moves: [
      { name: 'Dishwater Spray', power: 2, acc: 0.95, debuff: 'soaked', debuffTurns: 2, line: 'Rinse cycle!' },
      { name: 'Soggy Squeeze', power: 3, acc: 0.9 },
      { name: 'Reabsorb', heal: 4, weight: 0.5, line: 'Slurrrp.' },
    ],
    lines: {
      intro: ['Six months in a sink. SIX. MONTHS.', 'I have seen lasagna pans you would not believe.'],
      attack: ['Scrub scrub!', 'Feel the grit!'], hurt: ['Squelch!', 'My pores!'],
      talk: ['You can talk. I just soak it in.', 'Nobody wrings me out emotionally.'],
      calm: ['That was... absorbent of you. Bye.'], angry: ['I am FLAMMABLE, you lunatic.'],
      lose: ['Wrung... out...'], win: ['Squeaky clean.'],
    },
  },
  starfish: {
    key: 'starfish', name: 'Five-Point Frank', title: 'Small-Time Tough', type: 'crunchy', tier: 0, hp: 18, def: 0, voice: 120, clams: [4, 7],
    likes: ['clams'], hates: ['worm'],
    moves: [
      { name: 'Spiky Hug', power: 4, acc: 0.9 },
      { name: 'Five-Finger Discount', power: 2, acc: 0.95, stealClams: 3, line: 'This is mine now.' },
      { name: 'Regrow', heal: 5, weight: 0.5, line: 'Grows back. Ha.' },
    ],
    lines: {
      intro: ['You want a piece? I got five.', 'Nobody hooks Frank. NOBODY.'],
      attack: ['Five-point palm!', 'Starfish uppercut!'], hurt: ['That was my good arm!', 'Okay that one stung.'],
      talk: ['You talkin\' to ME?', 'Make it quick, I got a reef to run.'],
      calm: ['Heh. You alright, kid. Beat it.'], angry: ['A worm? Do I look hungry? I eat CLAMS.'],
      lose: ['Tell my arms I love them.'], win: ['Five for five.'],
    },
  },
  tincan: {
    key: 'tincan', name: 'Rusty', title: 'Recyclable, Refuses', type: 'crunchy', tier: 0, hp: 15, def: 1, voice: 140, clams: [3, 6],
    likes: ['beer'], hates: [],
    moves: [
      { name: 'Rust Bite', power: 3, acc: 0.9 },
      { name: 'Lid Flip', power: 6, acc: 0.7, line: 'Flip off!' },
    ],
    lines: {
      intro: ['Best before 1987. Still here.', 'I contained BEANS. Respect.'],
      attack: ['Tetanus, coming up!', 'Clank!'], hurt: ['Dented!', 'My label!'],
      talk: ['Talk is cheap. I was cheap. Once.'], calm: ['Alright. Recycle me gently.'],
      angry: ['You think this is a GAME?'], lose: ['Crushed it. Literally.'], win: ['Canned.'],
    },
  },
  sock: {
    key: 'sock', name: 'Wet Sock', title: 'Lost in the Wash', type: 'slimy', tier: 0, hp: 13, def: 0, voice: 180, clams: [3, 5],
    likes: ['worm'], hates: ['beer'],
    moves: [
      { name: 'Stink Cloud', power: 1, acc: 1, debuff: 'blind', debuffTurns: 2, line: 'Smell THAT.' },
      { name: 'Wet Slap', power: 4, acc: 0.9 },
    ],
    lines: {
      intro: ['Where is my PARTNER? We were a PAIR.', 'I have been wet for eleven years.'],
      attack: ['Squish slap!', 'Feel the damp!'], hurt: ['My heel!', 'You unravelled me!'],
      talk: ['Have you seen another sock? Striped? Lonely?'], calm: ['A worm! It fits in my toe hole. Thank you.'],
      angry: ['Beer? Do you know what beer does to cotton?'], lose: ['Finally... dry...'], win: ['Damp.'],
    },
  },
  // ---- tier 1: fish people -----------------------------------------------
  catfish: {
    key: 'catfish', name: 'Big Mudflap', title: 'Long-Haul Catfish', type: 'slimy', tier: 1, hp: 34, def: 1, voice: 85, clams: [8, 12], swears: true,
    likes: ['beer'], hates: ['worm'],
    moves: [
      { name: 'Whisker Lash', power: 6, acc: 0.9 },
      { name: 'Belly Bump', power: 9, acc: 0.75, line: 'Eighteen wheels of ######!' },
      { name: 'Spit Chaw', power: 4, acc: 0.95, debuff: 'blind', debuffTurns: 2, line: 'Ptoo!' },
    ],
    lines: {
      intro: ['What the ##### is THIS? I was on my ##### lunch break!', 'Oh you ######. You absolute #####-nugget.'],
      attack: ['Eat ####, bait boy!', 'Ten-four, ######!', 'Breaker breaker, you\'re ####ing DONE!'],
      hurt: ['Son of a #####!', '####! My whiskers!', 'Oh, ##### me sideways!'],
      talk: ['Talk? I\'ll ####ing talk. You first, ######.', 'I got a ##### schedule, pal.'],
      calm: ['...####. A cold one. Alright. You\'re alright, ######.'], angry: ['A WORM? Are you ####ing KIDDING me?'],
      lose: ['Tell my ####ing truck... I loved her...'], win: ['Ten-four, ######.'],
    },
  },
  crab: {
    key: 'crab', name: 'Knuckles McPinch', title: 'Undercard Crustacean', type: 'crunchy', tier: 1, hp: 36, def: 2, voice: 130, clams: [8, 12], swears: true,
    likes: ['clams'], hates: ['beer'],
    moves: [
      { name: 'One-Two Pinch', power: 4, hits: 2, acc: 0.9 },
      { name: 'Claw Haymaker', power: 10, acc: 0.7, line: 'Lights OUT, ######!' },
      { name: 'Guard Up', buff: 'guard', weight: 0.6, line: 'Can\'t touch this ####.' },
    ],
    lines: {
      intro: ['Ding ding, ######. Round one.', 'I went eleven rounds with a lobster. ELEVEN.'],
      attack: ['Jab jab PINCH!', 'Float like a ####ing butterfly!'], hurt: ['Ow! My ####ing shell!', 'Cheap shot, ######!'],
      talk: ['You want to talk, talk to my ####ing manager.', 'I don\'t do interviews mid-fight.'],
      calm: ['Clams? Now we\'re talkin\'. Split decision. Get outta here.'], angry: ['I\'m in TRAINING, ######!'],
      lose: ['No mas... no ####ing mas...'], win: ['And the winner is... ME.'],
    },
  },
  blobfish: {
    key: 'blobfish', name: 'Dr. Blob', title: 'Life Coach (Unlicensed)', type: 'squishy', tier: 1, hp: 32, def: 1, voice: 100, clams: [8, 13], swears: true,
    likes: ['cig'], hates: ['clams'],
    moves: [
      { name: 'Passive-Aggressive Lecture', power: 5, acc: 1, debuff: 'soaked', debuffTurns: 2, line: 'I\'m not mad. I\'m DISAPPOINTED.' },
      { name: 'Jiggle Slam', power: 7, acc: 0.85 },
      { name: 'Self-Care Day', heal: 7, weight: 0.4, line: 'I\'m putting myself first.' },
    ],
    lines: {
      intro: ['Let\'s unpack why you felt the need to HOOK me.', 'This is a safe space, you little ####.'],
      attack: ['This is for your growth!', 'Breathe in... ####ing OUT!'], hurt: ['That was a boundary!', 'Ow. I\'m noting this.'],
      talk: ['How does punching me make you FEEL?', 'I hear you. I just don\'t ####ing care.'],
      calm: ['A cigarette. Very unhealthy. Thank you. Session over.'], angry: ['Money? I\'m beyond money, you materialistic ####.'],
      lose: ['I need... to sit with this...'], win: ['Progress, not perfection.'],
    },
  },
  carp: {
    key: 'carp', name: 'Carl from Accounting', title: 'Dead Inside', type: 'slimy', tier: 1, hp: 34, def: 1, voice: 110, clams: [9, 13], swears: true,
    likes: ['beer'], hates: ['cig'],
    moves: [
      { name: 'Reply All', power: 6, acc: 0.95 },
      { name: 'Mug Toss', power: 9, acc: 0.8, line: 'It says NO on it. Read the ####ing mug.' },
      { name: 'Circle Back', power: 3, acc: 1, drainNerve: 1, line: 'Let\'s circle back. Forever.' },
    ],
    lines: {
      intro: ['I was on a ####ing Zoom call.', 'Per my last email, ####.'],
      attack: ['Synergize THIS!', 'Quarterly ######!'], hurt: ['I\'m filing a ####ing complaint.', 'That\'s going in the report.'],
      talk: ['Can this be an email?', 'I have eleven minutes of lunch left, ######.'],
      calm: ['Beer. On a Tuesday. Rebellious. Fine. I\'m clocking out.'], angry: ['Smoking? In the OFFICE?'],
      lose: ['Finally... PTO...'], win: ['Let\'s take this offline.'],
    },
  },
  // ---- tier 2: mutants ---------------------------------------------------
  roy: {
    key: 'roy', name: 'Radioactive Roy', title: 'Glows in the Dark', type: 'slimy', tier: 2, hp: 56, def: 2, voice: 75, clams: [14, 20], swears: true,
    likes: ['worm'], hates: ['cig'],
    moves: [
      { name: 'Toxic Drool', power: 7, acc: 0.9, debuff: 'burn', debuffTurns: 2, line: 'Have some GLOW, ####!' },
      { name: 'Extra-Arm Slap', power: 11, acc: 0.85 },
      { name: 'Glow Up', heal: 10, weight: 0.5, line: 'Feel that? That\'s half-life, baby.' },
    ],
    lines: {
      intro: ['I used to be a ####ing TROUT. Look at me now.', 'Three eyes, ######. All of \'em hate you.'],
      attack: ['Fission punch!', 'Glowing ####storm!'], hurt: ['My extra arm!', '####! That was my good eye! ...One of them.'],
      talk: ['I can see you with ALL my ####ing eyes.'], calm: ['A worm... a normal worm... I remember those.'],
      angry: ['Fire near ME? Are you ####ing INSANE?'], lose: ['Going... critical...'], win: ['Decay, ######.'],
    },
  },
  prawn: {
    key: 'prawn', name: 'Mega Prawn', title: 'Never Skips Claw Day', type: 'crunchy', tier: 2, hp: 62, def: 3, voice: 125, clams: [15, 21], swears: true,
    likes: ['clams'], hates: ['worm'],
    moves: [
      { name: 'Club Punch', power: 13, acc: 0.75, line: 'Fastest punch in the ####ing sea!' },
      { name: 'Rainbow Combo', power: 5, hits: 3, acc: 0.85 },
      { name: 'Flex', buff: 'pumped', weight: 0.6, line: 'Look at THESE ####ing guns.' },
    ],
    lines: {
      intro: ['Bro. BRO. You interrupted my ####ing set.', 'I can punch through glass, ######.'],
      attack: ['Shrimp this!', 'Get ####ing SHELLED!'], hurt: ['Not the abs!', 'That\'s a ####ing foul!'],
      talk: ['Talk while I lift, bro.'], calm: ['Clams? For supplements? Respect, bro. Respect.'],
      angry: ['A WORM? I\'m on a ####ing DIET.'], lose: ['Skipped... leg day...'], win: ['Gains.'],
    },
  },
  kraken: {
    key: 'kraken', name: 'Kraken Jr.', title: 'Grounded, Again', type: 'squishy', tier: 2, hp: 58, def: 2, voice: 150, clams: [15, 21], swears: true,
    likes: ['cig'], hates: ['clams'],
    moves: [
      { name: 'Tentacle Flurry', power: 4, hits: 3, acc: 0.85 },
      { name: 'Ink Spray', power: 3, acc: 1, debuff: 'blind', debuffTurns: 2, line: 'Ugh, WHATEVER.' },
      { name: 'Sulk', sulk: true, weight: 0.4, line: 'This is so ####ing unfair.' },
    ],
    lines: {
      intro: ['Oh my GOD, Mom said I couldn\'t leave the trench.', 'Literally the worst ####ing day.'],
      attack: ['Tentacles, ######!', 'You\'re so ####ing cringe!'], hurt: ['I\'m telling DAD!', 'OW. ####. Ow.'],
      talk: ['You wouldn\'t ####ing understand.'], calm: ['A cig? Don\'t tell my dad. ...You\'re actually kind of cool.'],
      angry: ['Money? I\'m not a ####ing CHILD.'], lose: ['I\'m... grounded... forever...'], win: ['Whatever.'],
    },
  },
  shark: {
    key: 'shark', name: 'Chad', title: 'Swole Shark', type: 'crunchy', tier: 2, hp: 58, def: 3, voice: 90, clams: [16, 22], swears: true,
    likes: ['beer'], hates: ['cig'],
    moves: [
      { name: 'Protein Slam', power: 12, acc: 0.85 },
      { name: 'Bro Hug', power: 8, acc: 0.95, debuff: 'tangled', debuffTurns: 1, line: 'Bring it IN, ######.' },
      { name: 'Shaker Break', heal: 12, weight: 0.5, line: 'Gotta hit my macros.' },
    ],
    lines: {
      intro: ['Bro. Do you even ####ing lift?', 'Chad. Just Chad. Like a ####ing legend.'],
      attack: ['Gains incoming!', 'Chomp, ######!'], hurt: ['My ####ing pump!', 'Bro, not the face!'],
      talk: ['Talk to my ####ing trainer.'], calm: ['A cold one? After a workout? Bro. BRO. We\'re cool.'],
      angry: ['Smoking? Do you WANT to ####ing die?'], lose: ['Tell my ####ing gym... I tried...'], win: ['Gains secured.'],
    },
  },
  // ---- the boss ------------------------------------------------------------
  earl: {
    key: 'earl', name: 'One-Eyed Earl', title: 'King of the Lake', type: 'squishy', tier: 3, hp: 130, def: 3, voice: 70, clams: [60, 60], swears: true, boss: true,
    likes: ['beer'], hates: ['worm'],
    moves: [
      { name: 'Fist of the Deep', power: 13, acc: 0.85 },
      { name: 'Lure Hypnosis', power: 4, acc: 0.9, debuff: 'stun', debuffTurns: 1, line: 'Look at the ####ing light...' },
      { name: 'One-Eyed Glare', power: 6, acc: 1, debuff: 'blind', debuffTurns: 2, line: 'I see you, ######.' },
      { name: 'Belly Flop', power: 20, acc: 0.65, weight: 0.7, line: 'BELLY. FLOP. ######!' },
    ],
    lines: {
      intro: ['Thirty years I been king of this ####ing lake.', 'You punched my BOYS. Now you punch ME, ######.'],
      attack: ['Earl SMASH!', 'One eye! Two ####ing fists!'], hurt: ['MY EYE! ...The OTHER eye!', 'You little ####!'],
      talk: ['Talk? I ate the last guy who talked.', 'Make it ####ing count.'],
      calm: ['...A beer. For Earl. Nobody ever brings Earl a beer.'], angry: ['A WORM? I AM THE ####ING FISH.'],
      lose: ['The lake... is yours... ######...'], win: ['Back in the ####ing water.'],
    },
  },
};

export const JUNK = ['boot', 'sponge', 'starfish', 'tincan', 'sock'];
export const FISHFOLK = ['catfish', 'crab', 'blobfish', 'carp'];
export const MUTANTS = ['roy', 'prawn', 'kraken', 'shark'];

export type LureDef = { id: string; name: string; icon: string; casts: number; desc: string };
export const LURES: Record<string, LureDef> = {
  spoon: { id: 'spoon', name: 'Shiny Spoon', icon: 'lure-spoon', casts: 3, desc: '+60% clams from the next 3 catches.' },
  stink: { id: 'stink', name: 'Stink Bait', icon: 'lure-stink', casts: 3, desc: 'Next 3 catches are 20% beefier, but you pick from 4 reward cards.' },
  glow: { id: 'glow', name: 'Glow Worm', icon: 'lure-glow', casts: 3, desc: 'Next 3 catches come up dizzy and lose their first turn.' },
  hot: { id: 'hot', name: 'Ghost Pepper Jig', icon: 'lure-hot', casts: 2, desc: 'Next 2 catches come up on fire (burn for 3 turns).' },
};

export type InstrumentDef = { id: 'washboard' | 'jug' | 'harmonica' | 'fiddle'; name: string; icon: string; desc: string };
export const INSTRUMENTS: InstrumentDef[] = [
  { id: 'washboard', name: 'Washboard', icon: 'washboard', desc: 'Adds a scratchy backbeat. Banjo hit ring +15%.' },
  { id: 'jug', name: 'Moonshine Jug', icon: 'jug', desc: 'Adds a jug bass. Every perfect note heals 1 Guts.' },
  { id: 'harmonica', name: 'Harmonica', icon: 'harmonica', desc: 'Adds harmonica chords. Every 4 perfect notes give 1 Nerve.' },
  { id: 'fiddle', name: 'Fiddle', icon: 'fiddle', desc: 'Adds a fiddle line. Perfect reels hurt fish twice as much.' },
];

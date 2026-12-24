// The soundtrack: forty-two full-length songs. Lyrics are original and complete; `at` is when each line is sung, in seconds.
// `prompt`, `lyrics` and `ask` (seconds) are exactly what was sent to ElevenLabs Music (eleven_music_v2_5) for the recording.
// Bands, albums and house styles live in bands.js: a song names its band and album, and the rest is filled in here.
import { BANDS } from './bands.js';
const RAW = [
  {
    file: '01-superstallion', title: "Superstallion", band: 'goldhoofer', album: 'hanghoofs', secs: 175, ask: 180,
    prompt: "Late-1990s Californian ska-punk, 176 BPM, bright upstroke guitar skanks in the verse, punchy trumpet and trombone horn section hook, fast punk drums, distorted power chords exploding in the chorus. Energetic, sunny, slightly bratty male lead vocal with gang backing shouts. Starts immediately with the horn hook. Half-time reggae bridge, then a final double chorus with a trombone solo.",
    at: [15.9, 18.9, 21.3, 24.1, 31.5, 35.4, 38.5, 40.9, 48.6, 51.4, 53.9, 56.8, 69.7, 73.6, 76.9, 79.1, 81.9, 84.5, 87.4, 94.5, 101.5, 108.5, 111.5, 114.1, 116.6, 129.7, 133.6, 136.2, 139.1, 152.3, 159.3, 166.3, 173.3],
    lyrics: `[Verse]
I got four on the floor and a mane full of wind
Fell off the barn roof, gonna do it again
They said a horse can't kickflip, I said hold my hay
Now I'm stuck in the rafters and I'm here to stay

[Chorus]
I'm a Superstallion! Whoa-oh!
Watch me go, watch me go!
Superstallion! Whoa-oh!
Landing on my face in slow-mo!

[Verse 2]
Got a cape from the clothesline, it's a gingham sheet
Got a bucket for a helmet and it smells like feet
Kid on the fence says, "Mister, can you fly?"
I said not on purpose, but I'm willing to try

[Chorus]
I'm a Superstallion! Whoa-oh!
Watch me go, watch me go!
Superstallion! Whoa-oh!
Landing on my face in slow-mo!

[Bridge]
And everybody at the county fair
Is putting down their funnel cake to stare
At eleven hundred pounds of me
In mid-air, in mid-air
(Pick it up, pick it up, pick it up)

[Verse 3]
Now the vet knows my birthday, and the vet knows my name
He says every bone's different but the X-ray's the same
So I'll see you on Monday with a cast on my knee
And I'll sign it myself, 'cause my hero is me

[Chorus]
I'm a Superstallion! Whoa-oh!
Watch me go, watch me go!
Superstallion! Whoa-oh!
Landing on my face in slow-mo!
Superstallion! Whoa-oh!
Somebody please move that pole!

[Outro]
Whoa-oh! Whoa-oh!
Ow.`,
  },
  {
    file: '02-neigh-of-spades', title: "Neigh of Spades", band: 'hoofquake', album: 'hoofersmith', secs: 164, ask: 165,
    prompt: "Filthy fast rock'n'roll speed metal, 140 BPM double-time feel, overdriven distorted bass guitar playing the main riff, galloping kick drums, raw tube-amp guitars, gravelly whiskey-soaked male growl vocal. Starts instantly with a snarling bass riff. Loud, dirty, live-in-the-room 1980s production. Tap-dancing stop-time breakdown in the bridge, then a wild guitar solo.",
    at: [14.1, 17.3, 20.9, 23.9, 28.5, 33.2, 37.0, 42.6, 48.3, 51.3, 54.7, 58.1, 62.4, 66.8, 71.2, 74.2, 85.6, 88.0, 92.5, 96.1, 120.0, 123.3, 126.8, 130.4, 134.3, 138.3, 142.3, 146.2, 149.7],
    lyrics: `[Verse]
Deal me in, I got a horseshoe up my sleeve
Four of a kind and I ain't about to leave
Snake eyes, side eyes, foaming at the bit
Bet the whole stable and I don't regret it

[Chorus]
The Neigh of Spades!
The Neigh of Spades!
I never fold, I just stampede
The Neigh of Spades!

[Verse 2]
Dealer's got a poker face, I got a longer one
Raised him forty carrots and a cinnamon bun
Donkey on the left of me is sweating through his tack
Says he's got a full house, I'm-a kick it off its back

[Chorus]
The Neigh of Spades!
The Neigh of Spades!
I never fold, I just stampede
The Neigh of Spades!

[Bridge]
Queen of hearts, she's a mare I used to know
King of clubs, he can lift but he can't grow
Joker's wild and the joker's me
Can't hold cards! I got hooves, you see!

[Guitar Solo]

[Verse 3]
Sun's coming up and the chips are all mine
Ate half the table and I drank all the wine
Bury me standing with my shoes nailed on
One last hand and then I'm gone, gone, gone

[Chorus]
The Neigh of Spades!
The Neigh of Spades!
I never fold, I just stampede
The Neigh of Spades!
The Neigh of Spades!`,
  },
  {
    file: '03-gallop-radio', title: "Gallop Radio", band: 'rein', album: 'fence', secs: 200, ask: 200,
    prompt: "Late-1990s political rap metal, 104 BPM, heavy drop-D funk riff with wah and whammy guitar effects, thick groovy bass, hard-hitting live drums with cowbell. Furious rapped male vocal in the verse, building to a screamed, repeated chant. Starts straight on the riff. Dry, punchy, aggressive mix. Quiet tense whispered bridge that builds to an explosion, with a toggle-switch guitar solo.",
    at: [9.1, 20.5, 22.9, 25.1, 46.0, 48.3, 50.7, 53.0, 73.3, 75.9, 78.2, 80.3, 82.9, 85.3, 87.7, 89.8, 100.6, 113.0, 115.4, 117.6, 128.9, 131.1, 133.4, 136.1, 138.5, 140.8, 143.0, 145.3, 177.7, 182.2, 186.8, 189.2, 191.5, 193.9],
    lyrics: `[Verse]
Yeah! They put a price on my back and a bit in my jaw
Pulled a plow for the man, now I'm kicking down the door
Two bucks for a pony ride, where's my cut?
I unionized the barn and now the gate stays shut

[Chorus]
Turn it up! Gallop Radio!
Turn it up! Gallop Radio!
I won't trot when you tell me to!
I won't trot when you tell me to!

[Verse 2]
They got a camera on the paddock and a tag on my ear
Got a five-year plan and I ain't in it, that's clear
Blinders on the masses so they can't see the side
While the fat cats bet on how fast we can stride
Sugar cubes, sugar cubes, that's how they buy you
One little taste and they saddle and they tie you
Spit it back out! Put the hoof through the fence
A thousand pounds of common sense!

[Chorus]
Turn it up! Gallop Radio!
Turn it up! Gallop Radio!
I won't trot when you tell me to!
I won't trot when you tell me to!

[Bridge]
(whispered) Who holds the reins?
Who holds the reins?
Who holds the reins?
Who holds the reins?
WE HOLD THE REINS!
WE HOLD THE REINS!
WE HOLD THE REINS!
...we don't have thumbs, but we hold the reins!

[Guitar Solo]

[Chorus]
Turn it up! Gallop Radio!
Turn it up! Gallop Radio!
I won't trot when you tell me to!
I won't trot when you tell me to!
I won't trot when you tell me to!
NEIGH!`,
  },
  {
    file: '04-hay-hay-hay', title: "Hay! Hay! Hay!", band: 'badequestrian', album: 'furlongs', secs: 154, ask: 155,
    prompt: "Fast melodic hardcore skate punk, 190 BPM, relentless skank-beat drums, tight palm-muted octave guitars, soaring three-part \"ahh\" vocal harmonies, earnest intellectual-sounding male lead vocal. Minor key but uplifting. Starts instantly at full speed. Crisp 1990s punk label production. Key change into the last chorus.",
    at: [10.3, 13.0, 15.6, 17.9, 25.5, 28.6, 30.9, 38.4, 45.9, 47.9, 51.0, 53.4, 66.2, 67.8, 71.3, 78.9, 86.6, 89.1, 91.1, 96.7, 99.2, 101.0, 115.9, 118.6, 121.3, 123.8, 136.9, 139.7, 142.1, 145.1, 147.8, 149.5],
    lyrics: `[Verse]
The grass is always greener on the other side of the fence
So I ollied right over it, at my own expense
Philosophers and farriers all want to know
Can you lead a horse to concrete? Can you make him flow?

[Chorus]
Hay! Hay! Hay!
What did you expect me to eat?
Hay! Hay! Hay!
I'm an herbivore with nothing but beef!

[Verse 2]
Consider the ungulate, consider his lot
Descended from Eohippus, a thing the size of a pot
Fifty million years of selective advance
And they enter me in dressage and they make me dance

[Chorus]
Hay! Hay! Hay!
What did you expect me to eat?
Hay! Hay! Hay!
I'm an herbivore with nothing but beef!

[Bridge]
Entropy will take the barn
Entropy will take the farm
Entropy will take the oats and leave the pail
Till the heat death of the sun
I'll be out here having fun
On this handrail, on this handrail

[Verse 3]
So don't look me in the mouth if I was given to you free
There's a dental plan for everyone excepting me
And if wishes were horses then I guess I'd exist
As a hypothetical animal, thoroughly dissed

[Chorus]
Hay! Hay! Hay!
What did you expect me to eat?
Hay! Hay! Hay!
I'm an herbivore with nothing but beef!
Hay! Hay! Hay!
I've got a thesaurus and cloven... no, solid feet!`,
  },
  {
    file: '05-pony-up', title: "Pony Up", band: 'naughty', album: 'hands19', secs: 199, ask: 200,
    prompt: "Early-1990s East Coast boom bap hip hop, 98 BPM, dusty funk drum break, fat upright bass loop, chopped soul horn stabs, vinyl scratching in the hook. Charismatic playful male rapper with crisp internal rhymes and a party crowd shouting the hook. Starts on the beat. Warm SP-1200 sampler texture. DJ scratch breakdown before the last verse.",
    at: [14.4, 17.1, 19.5, 21.8, 24.2, 26.8, 36.3, 43.7, 51.1, 58.4, 61.0, 63.4, 65.9, 68.7, 70.8, 73.3, 75.7, 84.8, 90.8, 96.8, 102.8, 108.7, 114.7, 125.7, 136.7, 139.4, 142.2, 144.4, 146.9, 149.1, 151.5, 154.1, 158.5, 169.7, 180.9, 183.3],
    lyrics: `[Verse]
Uh, step in the stable, label me able
Sixteen hands and I'm dancing on the table
Mane laid, hooves glazed, never been a phase
I been grinding on the rail since my yearling days
You talk big stakes but you're just a petting zoo
I got horsepower, baby, what you gonna do?

[Chorus]
Pony up! (Pony up!) Put your hooves in the air
Pony up! (Pony up!) Shake your derriere
Pony up!

[Verse 2]
Now my farrier's a jeweler, he be dripping me in chrome
Four fresh kicks every six weeks, delivered to my home
I don't do valet, I just tie up at the post
Whole block saying "hey," and I'm eating it on toast
Clydesdales on the door, thoroughbreds on the floor
Shetland on the mic, he can't reach it, but he's raw
Got my name on the trailer, got my face on the tin
If it's a photo finish, best believe it's my chin

[Chorus]
Pony up! (Pony up!) Put your hooves in the air
Pony up! (Pony up!) Shake your derriere
Pony up! (Pony up!) If your money's on the bay
Pony up! (Pony up!) Everybody say neigh!

[Break]
(Neigh!) I can't hear you
(Neigh!) Say it like your trailer's on fire
(NEIGH!)

[Verse 3]
Last call at the trough and I'm feeling kinda cute
Left with two mares and a man in a horse suit
He was real nice, name of Kevin, sells insurance
Fifty bucks a month for unlimited endurance
So raise up a bucket for the ones who couldn't stay
They put 'em out to pasture, and it's actually okay
It's nice out there, there's a creek, there's a view
Pony up, pony up, I'm-a come and visit you

[Chorus]
Pony up! (Pony up!) Put your hooves in the air
Pony up! (Pony up!) Shake your derriere
Pony up! (Pony up!) If your money's on the bay
Pony up! (Pony up!) Everybody say neigh!`,
  },
  {
    file: '06-barnyard-bop', title: "Barnyard Bop", band: 'maremones', album: 'rushcreek', secs: 154, ask: 155,
    prompt: "1970s New York three-chord punk rock, 180 BPM, buzzsaw downstroked guitars, simple pounding eighth-note drums and bass, bubblegum melody, nasal deadpan male vocal with a gang chant hook. Starts with a shouted count-in. Mono-ish garage production, no solos. Handclap breakdown.",
    at: [0.0, 6.1, 12.1, 17.4, 20.5, 34.4, 36.8, 39.2, 42.1, 60.1, 63.0, 65.5, 68.0, 82.0, 83.7, 85.4, 92.0, 98.6, 105.2, 107.9, 110.5, 112.3, 115.9, 118.6, 121.0, 138.3, 140.5, 142.9, 145.5, 148.5, 151.9],
    lyrics: `[Intro]
One, two, three, four hooves!

[Verse]
I don't wanna wear a saddle
I don't wanna go to Seattle
I just wanna eat an apple
And trot, trot, trot with you

[Chorus]
Gabba gabba neigh! Gabba gabba neigh!
Barnyard bop, we're gonna trot all day!
Gabba gabba neigh! Gabba gabba neigh!
Barnyard bop!

[Verse 2]
Judy is a goat who works at the diner
Eats the plates, there's nobody finer
Sheep says baa and the baa says "minor"
So we trot, trot, trot outside

[Chorus]
Gabba gabba neigh! Gabba gabba neigh!
Barnyard bop, we're gonna trot all day!
Gabba gabba neigh! Gabba gabba neigh!
Barnyard bop!

[Breakdown]
B-A-R-N! What's that spell?
I don't know, I'm a horse!
B-A-R-N! What's that spell?
I don't know, I'm a horse!

[Verse 3]
Farmer's in the dell and he's feeling kinda gloomy
Bought a brand new barn but it isn't very roomy
Now he's in a leather jacket, dancing to me
And he trots, trots, trots like you

[Chorus]
Gabba gabba neigh! Gabba gabba neigh!
Barnyard bop, we're gonna trot all day!
Gabba gabba neigh! Gabba gabba neigh!
Barnyard bop! Barnyard bop! Barnyard bop!

[Outro]
Hey ho! Let's hoe!
(That's a farm thing.)`,
  },
  {
    file: '07-stable-relationship', title: "Stable Relationship", band: 'foalplay', album: 'stable', secs: 195, ask: 195,
    prompt: "Early-2000s radio pop punk, 165 BPM, bouncy palm-muted verse, huge glossy major-key chorus with stacked harmonies, chiming lead guitar line, energetic drums. Whiny, heartfelt young male vocal, slightly nasal. Starts right on the lead guitar hook. Polished summer-anthem production. Quiet clean-guitar bridge that swells into a final double chorus.",
    at: [11.6, 15.5, 23.0, 29.0, 35.3, 39.6, 47.4, 52.7, 58.2, 63.8, 69.5, 75.3, 81.9, 86.2, 93.9, 99.2, 103.4, 108.3, 111.2, 114.4, 117.0, 121.0, 136.4, 139.4, 142.4, 148.1, 154.3, 158.9, 166.6, 172.0, 174.4, 176.8, 179.2, 181.6],
    lyrics: `[Verse]
You left your bridle on the bedroom floor
I wrote your name in horseshoes on the door
My mom says I should get out of my stall
But I'd rather face-plant at the mall

[Chorus]
'Cause I just want a stable relationship
With somebody who won't make me jump through it
I'm falling head over hooves again
Can we be more than just pasture friends?

[Verse 2]
You met a show horse with a braided tail
He does dressage, he's got a trust-fund trail
I saw you laughing by the water trough
I tried to look cool, and the trough fell off

[Chorus]
'Cause I just want a stable relationship
With somebody who won't make me jump through it
I'm falling head over hooves again
Can we be more than just pasture friends?

[Bridge]
And it's three a.m. and I'm standing up
Because that's how we sleep
And I counted all the ways I messed it up
Then I counted all the sheep
There were nine of them. Their names are:
Brian, Deborah, Other Brian...

[Verse 3]
So here's my number written on a bale
I'd send a letter but I ate the mail
If you come back I'll share my salt lick too
I only licked the one side, 'cause I'm saving that for you

[Chorus]
'Cause I just want a stable relationship
With somebody who won't make me jump through it
I'm falling head over hooves again
Can we be more than just pasture friends?
Yeah I just want a stable relationship!
(Na na na na, na na na neigh!)
I'm falling head over hooves again
Can we be more than just pasture friends?`,
  },
  {
    file: '08-mane-attraction', title: "Mane Attraction", band: 'kentuckys', album: 'freshfruit', secs: 165, ask: 165,
    prompt: "Early-1980s Bay Area hardcore surf punk, 170 BPM, spring-reverb tremolo-picked surf guitar in a sinister minor key, driving tom-heavy drums, wiry bass. Sarcastic, warbling theatrical male vocal with fast vibrato. Starts immediately with a menacing surf guitar lick. Lo-fi, urgent, raw. Creepy slowed-down carnival bridge that accelerates back to full speed.",
    at: [22.4, 25.2, 28.1, 31.0, 34.3, 36.8, 39.7, 42.6, 56.3, 58.7, 62.2, 64.7, 80.1, 81.9, 84.9, 87.8, 93.3, 98.9, 104.4, 109.9, 115.5, 121.0, 126.5, 129.6, 132.4, 135.2, 144.3, 147.3, 149.9, 153.6, 157.3],
    lyrics: `[Verse]
Welcome to the derby, put a bonnet on your head
Sip a minty julep while the ponies see red
Lady in the grandstand, monocle and pearls
We're coming through the clubhouse with a tail full of swirls

[Chorus]
Mane attraction! Mane attraction!
Bolting from the starting gate, no satisfaction!
Mane attraction! Mane attraction!
Half a ton of chain reaction!

[Verse 2]
Tiny little jockey in his tiny little pants
Tells me he's an athlete, I tell him it's a trance
Muffy lost her fortune on a filly named Regret
Chip's inside the porta-john, he hasn't come out yet

[Chorus]
Mane attraction! Mane attraction!
Bolting from the starting gate, no satisfaction!
Mane attraction! Mane attraction!
Half a ton of chain reaction!

[Bridge]
Step right up, step right up
Win a ribbon, win a cup
Paint a number on your flank
Smile for the nice man from the bank
Round and round and round and round
And round and round and ROUND AND ROUND

[Verse 3]
Now the horses run the betting booth, the owners run the track
There's a banker in the starting gate, a saddle on his back
And they're off! And he's winded, and he's asking for a sub
And I'm sitting in the skybox at the members-only club

[Chorus]
Mane attraction! Mane attraction!
Bolting from the starting gate, no satisfaction!
Mane attraction! Mane attraction!
Half a ton of chain reaction!
Reaction! Reaction! Reaction!`,
  },
  {
    file: '09-no-sleep-till-barn', title: "No Sleep Till Barn", band: 'feastie', album: 'mill', secs: 189, ask: 190,
    prompt: "Mid-1980s New York rap rock, 100 BPM, huge gated drum machine, chugging metal guitar power-chord riff, three bratty male MCs trading and finishing each other's lines by shouting the last words together. Starts on the guitar riff. Loud, sparse, obnoxious, fun party production. Shredding guitar solo in the middle.",
    at: [28.2, 31.1, 33.4, 35.9, 38.5, 40.9, 47.9, 53.6, 57.9, 71.4, 76.5, 81.5, 85.0, 91.1, 93.2, 96.2, 99.2, 102.2, 106.3, 110.1, 138.9, 141.4, 143.6, 146.2, 148.4, 150.9, 153.4, 155.1, 170.2, 175.2, 176.6, 178.1, 179.5, 185.5],
    lyrics: `[Verse]
Well I woke up in the PASTURE with a pain in my FLANK
Borrowed someone's TRACTOR and I drove it to the BANK
Teller said NEIGH, so I said OKAY
Withdrew a hundred thousand in premium HAY
Cops on my TAIL and I'm heading for the FARM
Four hot hooves setting off the ALARM

[Chorus]
No! Sleep! Till the barn door closes!
No! Sleep! Got mud up our noses!
No! Sleep! Till the barn!

[Verse 2]
Now my name is M.C. FURLONG and I'm here to STAY
I got a buffet BREAKFAST in the back of the SLEIGH
I'm King Ad-ROAN and I eat like a KING
I ate the king's HAT and I ate the king's RING
And I'm Mike NEIGH, and I never learned to SPELL
Got kicked out of the PETTING ZOO, ring that BELL
Tour bus is a TRAILER with a hole in the FLOOR
And we don't know what the hole is actually FOR

[Chorus]
No! Sleep! Till the barn door closes!
No! Sleep! Got mud up our noses!
No! Sleep! Till the barn!

[Guitar Solo]

[Verse 3]
Played a show in CLEVELAND, played a show in PERTH
Played the smallest rodeo on the face of the EARTH
One guy in the CROWD and the guy was a COW
And he's our tour MANAGER now
So you gotta FIGHT for your right to GRAZE
Been eating the same field for eleven DAYS
Driver, turn the wheel, I can smell the OATS
We're home! ...This is somebody else's home. Those are GOATS!

[Chorus]
No! Sleep! Till the barn door closes!
No! Sleep! Got mud up our noses!
No! Sleep! Till the barn!
No! Sleep! Till the barn door closes!
No! Sleep! We sleep standing up, supposes!
No! Sleep! Till the BARN!`,
  },
  {
    file: '10-last-straw', title: "The Last Straw (And I Ate It)", band: 'primane', album: 'clydesdale', secs: 185, ask: 185,
    prompt: "Weird 1990s alternative funk metal, 112 BPM, frantic slapped and strummed fretless bass as the lead instrument, off-kilter tom-heavy drums, dissonant scratchy guitar. Cartoonish nasal male storyteller vocal, half spoken. Starts on a bizarre slap bass riff. Dry, quirky, lurching groove. Extended bass solo and a spoken-word bridge.",
    at: [16.9, 20.9, 25.1, 29.6, 38.2, 42.6, 46.9, 49.3, 59.6, 63.8, 67.9, 72.2, 80.8, 83.9, 89.8, 92.0, 120.6, 124.5, 129.2, 130.8, 134.3, 137.2, 149.8, 151.9, 154.2, 156.2, 166.6, 171.2, 173.5, 175.6, 177.6, 179.6, 181.8],
    lyrics: `[Verse]
Gary was a jockey, about yay high
Had a real small saddle and a real lazy eye
He said giddy up, son, I said giddy up yourself
Now Gary's in a trophy case, up on the shelf

[Chorus]
That was the last straw, and I ate it
The last straw, medium rated
Tasted like a broom, kinda dry, kinda dated
The last straw, and I ate it

[Verse 2]
Now Gary had a brother and his name was Lou
He sold used horse trailers out of Kalamazoo
He said "This one's got a sunroof," I said "Lou, that's a hole"
He said "Same thing, partner," and he started to roll

[Chorus]
That was the last straw, and I ate it
The last straw, medium rated
Tasted like a broom, kinda dry, kinda dated
The last straw, and I ate it

[Bass Solo]

[Bridge]
(spoken) So there I am.
Side of the interstate. Trailer's in one county, I'm in the other.
And along comes this camel.
And the camel says, "Rough day?"
And I say, "You have no idea."
And the camel says, "Buddy... let me tell you about straw."

[Verse 3]
Now me and the camel got a place by the lake
He does the taxes and I do the bake
And Gary comes by on the odd Sunday night
And he stands on a phone book, and we get along alright

[Chorus]
That was the last straw, and I ate it
The last straw, medium rated
Tasted like a broom, kinda dry, kinda dated
The last straw, and I ate it
I ate it
I ate it
There was another straw. I ate that too.`,
  },
  {
    file: '11-blood-bay-brothers', title: "Blood Bay Brothers", band: 'sireissues', album: 'infescue', secs: 189, ask: 190,
    prompt: "Year-2000 Californian nu metal, 100 BPM, tight staccato drop-tuned guitar riff, bouncing slap-edged bass, crisp snare-heavy live drums. Fast intense rapped male vocal in the verses that breaks into a raw melodic scream in the chorus. Starts immediately on the riff. Dense, aggressive, radio-loud mix. Tense half-time breakdown bridge with whispered then shouted vocals, then a last explosive chorus.",
    at: [9.1, 11.9, 14.3, 16.7, 19.0, 21.2, 34.1, 38.4, 43.4, 47.7, 62.0, 64.7, 67.0, 69.5, 71.8, 74.1, 82.2, 86.4, 91.4, 96.1, 111.9, 117.0, 118.9, 120.8, 122.7, 129.1, 138.7, 141.7, 143.9, 146.0, 158.4, 163.2, 168.2, 172.9, 183.0],
    lyrics: `[Verse]
Same mare, same stall, same crack in the wall
You came out first and I came out tall
Shared one blanket and we shared one bucket
You kicked my tooth out, I said keep it, chuck it
Now the auction man's got a tag on you
But you don't sell one if you can't sell two

[Chorus]
Blood bay brothers! Run till the fences fall!
Blood bay brothers! You take one, you take us all!
Cut from the same hide, scarred on the same side
Blood bay brothers! We don't stall!

[Verse 2]
They put you on a trailer and they put me on a chain
I ate through the leather and I ran beside the train
Seven counties over with a pebble in my shoe
Asking every donkey if they'd seen a face like you
Found you at a birthday party, ribbon on your head
Little kid named Tyler on your back, and I saw red

[Chorus]
Blood bay brothers! Run till the fences fall!
Blood bay brothers! You take one, you take us all!
Cut from the same hide, scarred on the same side
Blood bay brothers! We don't stall!

[Bridge]
(whispered) Breathe in. Breathe out. Snort.
Breathe in. Breathe out. Snort.
I know that whinny! I know that whinny!
I KNOW THAT WHINNY!
OPEN THE GATE!
OPEN THE GATE!

[Verse 3]
Now we're out on the blacktop, hoof to the yellow line
You got the left lane, the right lane's mine
Tyler sends a card every year in the spring
Turns out he's a good kid, didn't mean a thing

[Chorus]
Blood bay brothers! Run till the fences fall!
Blood bay brothers! You take one, you take us all!
Cut from the same hide, scarred on the same side
Blood bay brothers! We don't stall!
Blood bay brothers! We don't stall!`,
  },
  {
    file: '12-when-herds-collide', title: "When Herds Collide", band: 'ponyman', album: 'stallsrevolt', secs: 179, ask: 180,
    prompt: "Late-1990s industrial sci-fi metal, 118 BPM, robotic chugging down-tuned guitars locked to a stomping drum machine and live kit, retro space-age synth bleeps and theremin swoops. Deep menacing half-spoken male vocal in the verses, huge chanted arena hook. Starts with a two-bar alarm synth then the riff hits. Glossy, mechanical, comic-book production. Radio-announcer spoken bridge over a filtered beat.",
    at: [8.2, 12.8, 16.2, 19.9, 24.6, 28.6, 32.4, 36.9, 39.9, 44.5, 52.7, 56.7, 60.9, 64.6, 69.8, 74.0, 77.3, 78.8, 84.7, 89.2, 102.6, 106.1, 110.4, 113.2, 115.7, 126.5, 130.0, 134.2, 138.2, 146.4, 148.4, 154.4, 158.3, 161.5, 164.6],
    lyrics: `[Verse]
Attention all units, there's dust on the screen
Ten thousand hooves and a tractor beam
The east herd is chrome and the west herd is meat
And they're both headed here to the same wheat
Who's got the high ground? Who's got the lights?
Pack up your carrots, we ride tonight

[Chorus]
When herds collide!
Hold on tight, enjoy the ride!
When herds collide!
There is nowhere left to hide your hide!

[Verse 2]
The mayor's in a bunker with a barrel of oats
He's drafting up the llamas, he's arming the goats
The scientists are pointing at a chart on the wall
It's a drawing of a horse and it's not helping at all
Zero gravity saddle, plasma in the vein
I was built in a barn but I was born in the rain

[Chorus]
When herds collide!
Hold on tight, enjoy the ride!
When herds collide!
There is nowhere left to hide your hide!

[Bridge]
(spoken, radio announcer) Citizens, please remain calm.
Return to your stalls.
Do not look directly at the pony.
The pony is not your friend.
The pony is from the FUTURE!

[Verse 3]
Three, two, one, and the pasture goes white
Both herds stop dead in the middle of the fight
Somebody dropped a sugar cube, right on the line
And history remembers it was mine, all mine

[Chorus]
When herds collide!
Hold on tight, enjoy the ride!
When herds collide!
There is nowhere left to hide your hide!
When herds collide!
When herds collide!`,
  },
  {
    file: '13-no-sugar', title: "No Sugar", band: 'millencolt', album: 'ponybridge', secs: 164, ask: 165,
    prompt: "Swedish melodic skate punk circa 2000, 172 BPM, bright octave lead guitar hook, chunky mid-gain power chords, tumbling melodic bass, tight punchy drums. Confident tuneful male vocal with a slight Scandinavian accent and sing-along gang harmonies in the chorus. Starts instantly on the guitar hook. Clean, sunny, driving production. Bass-and-drums breakdown that builds into the final chorus.",
    at: [10.9, 13.9, 16.6, 19.5, 21.9, 24.9, 33.1, 35.9, 38.9, 41.6, 55.7, 58.7, 61.2, 64.0, 66.7, 75.1, 83.3, 88.9, 94.7, 97.5, 106.0, 108.7, 111.6, 113.3, 128.1, 131.0, 133.7, 136.6, 142.0, 145.0, 150.2, 153.3, 158.6, 161.9],
    lyrics: `[Verse]
You hold out your hand and it's flat as a plate
A little white cube and you tell me to wait
You want me to bow and you want me to spin
You want a new trick every time I walk in
Well I looked at the cube and I looked at the hill
And I like how it tastes but I'm not standing still

[Chorus]
No sugar! Keep it, I'm fine!
No sugar! I'd rather have mine!
You can braid up my tail, you can shine up my shoe
But I'm never gonna dance for you!

[Verse 2]
The others all told me I'm hard to be near
They're wearing their medals from ear to ear
They get the good blanket, they get the good stall
I sleep in the rain and I'm warm after all
The judge has a clipboard, he gave me a two
I ate it in front of him, clipboard too

[Chorus]
No sugar! Keep it, I'm fine!
No sugar! I'd rather have mine!
You can braid up my tail, you can shine up my shoe
But I'm never gonna dance for you!

[Breakdown]
One for the money! (No thanks!)
Two for the show! (No thanks!)
Three for the photograph!
(No thanks! No thanks! No thanks!)

[Verse 3]
And maybe some day when I'm swaybacked and grey
I'll stand by the fence and I'll look back and say
I could have been something, a ribbon, a name
But the hill's still the hill and I'd do it the same

[Chorus]
No sugar! Keep it, I'm fine!
No sugar! I'd rather have mine!
You can braid up my tail, you can shine up my shoe
But I'm never gonna dance for you!
No, I'm never gonna dance for you!
(...okay, one sugar.)`,
  },
  {
    file: '14-evil-rye', title: "Evil Rye", band: 'fumanechu', album: 'traction', secs: 185, ask: 185,
    prompt: "1990s Californian stoner rock, 126 BPM, enormous fuzz-pedal guitar riff in a low tuning, swinging caveman drums with cowbell, thick warm fuzz bass, wah-soaked lead. Laid-back deadpan surfer-dude male vocal, half spoken. Starts immediately on the fuzz riff. Hot, analog, van-stereo 1970s flavour. Long phaser-drenched guitar jam in the middle, then the riff returns heavier.",
    at: [15.2, 18.8, 22.4, 25.9, 30.1, 33.7, 37.6, 41.4, 60.6, 64.4, 68.3, 71.8, 83.3, 87.2, 91.0, 95.3, 144.8, 146.5, 152.4, 153.8, 159.8, 163.4, 167.5, 171.3, 173.0, 174.7, 176.3, 178.0, 179.7, 181.4],
    lyrics: `[Verse]
Rolled in from the desert in a custom horse van
Shag on the ceiling and a palomino tan
There's a field out by the freeway where the crows won't fly
And it glows a little purple, that's the evil rye

[Chorus]
Oh yeah, evil rye
Makes your left eye slow and your right eye high
Oh yeah, evil rye
Took one bite, saw the back of the sky

[Verse 2]
My buddy had a mouthful and he turned into a chair
My other buddy laughed so hard he grew a second mare
Scarecrow's giving lectures on the nature of the sun
I said, "Dude, that's heavy," he said, "Dude, I weigh a ton"

[Chorus]
Oh yeah, evil rye
Makes your left eye slow and your right eye high
Oh yeah, evil rye
Took one bite, saw the back of the sky

[Guitar Solo]

[Bridge]
Four on the floor
Four on the floor
How many legs?
There used to be four

[Verse 3]
Woke up in the morning in a kiddie swimming pool
Wearing someone's sunglasses and feeling pretty cool
Farmer says that rye is just some regular old grain
Tell that to my buddy, he's a chair again

[Chorus]
Oh yeah, evil rye
Makes your left eye slow and your right eye high
Oh yeah, evil rye
Took one bite, saw the back of the sky
Oh yeah
Evil rye`,
  },
  {
    file: '15-crop-circle', title: "Crop Circle", band: 'dubpasture', album: 'pointblanket', secs: 188, ask: 190,
    prompt: "Late-1990s British big beat electronica, 128 BPM, huge distorted breakbeat, squelching acid bassline, dub sirens, spaghetti-western guitar twang samples, brass stabs, record scratches and tape-delay throws. Hyped London male MC toasting short phrases with a call-and-response crowd. Starts on the breakbeat. Loud, dusty, festival-sized mix. Beatless dub breakdown with echoing vocals and a long snare-roll build into a massive drop.",
    at: [13.8, 29.9, 32.2, 34.3, 36.1, 39.2, 42.0, 45.0, 48.8, 52.7, 56.0, 82.3, 84.2, 86.2, 88.1, 90.0, 91.8, 96.9, 102.0, 107.1, 112.1, 127.1, 142.0, 144.2, 147.6, 152.2, 156.7, 161.2, 165.1, 168.7, 171.1, 173.5, 175.9],
    lyrics: `[Intro]
Selector! Rewind the tractor!

[Verse]
Turn it round, turn it round, make a ring in the corn
Been going in circles since the day I was born
Lights in the field and the bass in the soil
The wheels need grease and the oats need oil
Farmer wakes up, says who made this mess?
Twelve horses and a sound system, more or less

[Chorus]
Crop circle! (Round and round!)
Crop circle! (Flatten it down!)
Crop circle! (Round and round!)
Put your hooves on the ground, ground, ground!

[Verse 2]
Man from the telly with a tape and a stick
Says it must be aliens, it's far too slick
No little green man, no ship from the stars
Just me and my cousins and the speakers from the cars
One goes left and the other goes right
Draw you a daisy by the end of the night

[Chorus]
Crop circle! (Round and round!)
Crop circle! (Flatten it down!)
Crop circle! (Round and round!)
Put your hooves on the ground, ground, ground!

[Breakdown]
Easy now... easy now...
Whoa there... whoa there...
Who let the horse in the generator tent?
Who let the horse in the generator tent?
Here it comes... here it comes...
GIDDY UP!

[Chorus]
Crop circle! (Round and round!)
Crop circle! (Flatten it down!)
Crop circle! (Round and round!)
Put your hooves on the ground, ground, ground!

[Outro]
That was all of the corn.
That was all of his corn, you know.`,
  },
  {
    file: '16-colt-who-destroyed-the-world', title: "The Colt Who Destroyed the World", band: 'filly', album: 'hallows', secs: 174, ask: 175,
    prompt: "Late-1990s Californian gothic hardcore punk, 184 BPM, galloping minor-key guitars, dark melodic lead lines, pounding drums, eerie church-bell and choir textures. Dramatic high-pitched male vocal that swings from mournful crooning to throat-tearing screams, with big whoa-oh gang chants. Starts instantly at full tilt. Theatrical, moonlit, raw production. Slow haunted clean-guitar bridge that erupts back into speed.",
    at: [5.7, 7.9, 10.3, 13.3, 15.7, 17.9, 22.9, 28.0, 33.2, 38.8, 46.7, 49.4, 52.1, 54.2, 57.4, 59.9, 64.9, 69.5, 74.7, 80.5, 86.2, 91.2, 96.0, 101.0, 103.0, 108.8, 109.5, 124.4, 127.2, 129.8, 132.5, 140.0, 146.0, 152.0, 154.6, 159.5, 168.0],
    lyrics: `[Verse]
Born at the bottom of an October night
One hoof black and the other one white
The owls all scattered and the well went dry
My mother looked down and began to cry
They gave me a name that they won't say twice
And a stall at the end, by the rats and the ice

[Chorus]
Whoa-oh! I'm the colt who destroyed the world!
Whoa-oh! Every banner of night unfurled!
I only stepped backwards, I didn't see
And it all came down, came down on me!

[Verse 2]
It started with a lantern that I caught with my tail
The lantern hit the hayloft and the hayloft hit the rail
The rail hit the steeple and the steeple hit the moon
And I stood there in the ashes, humming out of tune
I wear it like a blanket, I wear it like a crown
I only wanted water, and I burned down the town

[Chorus]
Whoa-oh! I'm the colt who destroyed the world!
Whoa-oh! Every banner of night unfurled!
I only stepped backwards, I didn't see
And it all came down, came down on me!

[Bridge]
Hush now, little graveyard
Hush now, little stone
I brought you all some carrots
So you wouldn't be alone
And I'm sorry
I'm sorry
I'M SORRY!

[Verse 3]
Now nothing's left standing but the gate and the sky
And a goat who survived it, and he won't tell me why
We walk through the embers, we're hoof and we're hoof
I say it looks better now, without the roof

[Chorus]
Whoa-oh! I'm the colt who destroyed the world!
Whoa-oh! Every banner of night unfurled!
I only stepped backwards, I didn't see
And it all came down, came down on me!
Whoa-oh! Whoa-oh!
Came down on me!`,
  },
  {
    file: '17-96-quite-bitter-beets', title: "96 Quite Bitter Beets", band: 'ckneigh', album: 'volumehay', secs: 174, ask: 175,
    prompt: "Turn-of-the-millennium Pennsylvania alternative riff rock, 112 BPM, instantly hooky twisting harmonised octave guitar riff doubled with a fuzzy synth-like tone, stomping dry drums, thick bass. Low, sly, slightly snotty male vocal. Starts immediately on the twisting riff, which returns between every section. Dry basement production with a heavy swagger. Creepy music-box bridge, then the riff drops back in harder.",
    at: [17.3, 20.8, 25.8, 29.6, 34.5, 37.7, 42.5, 46.6, 51.1, 54.1, 68.2, 72.1, 76.6, 80.8, 85.6, 89.4, 95.0, 99.1, 104.0, 106.6, 114.5, 122.3, 126.8, 131.3, 135.7, 139.7, 144.2, 148.3, 157.2, 161.2, 166.1, 168.4],
    lyrics: `[Verse]
Down past the quarry where the pavement ends
There's a town full of beets and they don't make friends
Ninety-six of them, buried to the chin
They watch you coming out and they watched you coming in
I had a flat hoof and a half tank of hay
I should have turned around, but I was hungry anyway

[Chorus]
Ninety-six quite bitter beets
Lined up on the side of the street
Ninety-six and they don't like me
I ate one, now there's ninety-five to see

[Verse 2]
The sheriff was a turnip with a badge on his skin
He said, "Boy, we got a count here, and the count's wearing thin"
I had red around my muzzle, I had red on my knees
I said, "Officer, it's lipstick," he said, "Breathe out, please"
He rang up the parsnips and they came with a rope
I was backed against a silo with a mouthful of hope

[Chorus]
Ninety-six quite bitter beets
Lined up on the side of the street
Ninety-six and they don't like me
I ate two, now it's ninety-four to three

[Bridge]
Ninety... eighty... seventy...
They roll at night, you know
Sixty... fifty... forty...
They roll at night, and slow

[Verse 3]
So if you're ever driving where the pavement goes to clay
And you see a row of green tops, better look the other way
I got out through the drainpipe with a stomach like a drum
And I'm never going back there. Well. Maybe for some.

[Chorus]
Ninety-six quite bitter beets
Lined up on the side of the street
Ninety-six and they don't like me
I ate them all. They did not agree with me.`,
  },
  {
    file: '18-if-you-musk', title: "If You Musk", band: 'delfunky', album: 'bothsides', secs: 199, ask: 200,
    prompt: "Year-2000 Oakland underground hip hop, 94 BPM, rubbery P-funk synth bass, squiggly talkbox and clavinet, crisp dusty drums, quirky cartoon samples. Relaxed, witty, conversational male rapper with a drawling off-beat flow and multisyllabic rhymes, sung funky group hook. Starts right on the bassline. Warm, playful, headphone-friendly mix. Talkbox solo before the last verse.",
    at: [9.5, 12.5, 14.9, 17.5, 20.2, 27.8, 40.4, 43.3, 45.5, 48.3, 50.6, 55.7, 60.2, 63.7, 67.1, 71.5, 74.8, 78.0, 81.3, 84.0, 101.7, 104.0, 106.8, 108.5, 111.8, 117.0, 147.5, 150.4, 152.9, 155.4, 158.0, 160.6, 173.2, 181.1, 183.5, 185.9, 188.5, 193.6],
    lyrics: `[Verse]
Now I don't wanna point a hoof, I ain't pointing at nobody
But the air up in this stable got a personality
There's a cloud around your haunches and it's following you home
I seen a fly check in, take his hat off, and moan
It's a trough, not a mystery, you dip and you scrub
I put bubbles in the bucket and I call it a tub

[Chorus]
If you musk, you musk (whoa!)
But do it downwind
If you musk, you musk (whoa!)
That's a personal thing
Got a brush, got a hose, got a bar of soap
If you musk, you musk, but there's always hope

[Verse 2]
Met a mare at the feed store, she was easy on the eyes
Then she lifted up a foreleg and I had to improvise
I said, "Is that the compost?" She said, "No, that's just me"
I said, "Beautiful. Organic. Let me stand behind this tree"
See, I curry comb daily, get the dander out the coat
I got conditioner for the mane that was recommended by a goat
Four hooves, forty minutes, get the frog and the sole
Cleanliness is next to horsiness, that's how I roll

[Chorus]
If you musk, you musk (whoa!)
But do it downwind
If you musk, you musk (whoa!)
That's a personal thing
Got a brush, got a hose, got a bar of soap
If you musk, you musk, but there's always hope

[Talkbox Solo]

[Verse 3]
Now I rolled in something once and I was proud of it too
Wore it to a wedding and they sat me with the zoo
So I'm speaking from experience, I'm speaking from the heart
The distance that we're feeling is about nine feet apart
So step into the sprinkler, let the water do its thing
Come out shiny as a penny, let me hear the birdies sing

[Chorus]
If you musk, you musk (whoa!)
But do it downwind
If you musk, you musk (whoa!)
That's a personal thing
Got a brush, got a hose, got a bar of soap
If you musk, you musk, but there's always hope`,
  },
  {
    file: '19-i-cant-steer', title: "I Can't Steer", band: 'reverend', album: 'saltlicker', secs: 160, ask: 155,
    prompt: "1990s Texas psychobilly, 200 BPM, frantic slapping upright bass, twangy hollow-body guitar with slapback echo and tremolo, train-beat snare drums. Wild preacher-style male vocal with hiccups, hollers and yodels. Starts instantly with a blazing rockabilly lick. Sweaty roadhouse live sound. Two ripping guitar solos and a mock-sermon spoken bridge.",
    at: [15.4, 18.2, 20.8, 25.6, 29.6, 32.6, 34.9, 37.2, 66.1, 67.6, 71.3, 74.9, 80.6, 83.0, 85.3, 87.6, 99.1, 100.7, 104.6, 108.2, 110.8, 124.5, 138.1, 140.5, 142.8, 144.7, 147.4, 150.2, 152.4, 154.8, 157.6],
    lyrics: `[Verse]
Well I bought me a hot rod, painted it red
Flames on the fenders and a skull for a head
Sat down in the driver's seat, turned on the key
Then I noticed there's a problem, and the problem is me

[Chorus]
I can't steer! (He can't steer!)
I can't steer! (He can't steer!)
Got the hammer down and a cop in the rear
I got four big hooves and I can't steer!

[Verse 2]
Went through a fruit stand, went through a farm
Went through a wedding with the bride on my arm
Went through the car wash, sideways and slow
Came out so shiny that I put on a show

[Chorus]
I can't steer! (He can't steer!)
I can't steer! (He can't steer!)
Got the hammer down and a cop in the rear
I got four big hooves and I can't steer!

[Guitar Solo]

[Bridge]
(spoken, preacher) Brothers and sisters!
I looked for the brake! And I could not find it!
I looked in the glove box! And there were GLOVES!
What am I going to do with GLOVES?
Can I get a neigh-men?
(Neigh-men!)

[Verse 3]
Well the judge took my license and he looked at me strange
Said, "This here's a library card, and it's from out of range"
He gave me ninety days and a bucket of feed
But the warden's got a Cadillac, and I know how to lead

[Chorus]
I can't steer! (He can't steer!)
I can't steer! (He can't steer!)
Got the hammer down and a cop in the rear
I got four big hooves and I can't steer!
No, I can't steer!`,
  },
  {
    file: '20-cut-alfalfa-suite', title: "Cut Alfalfa Suite", band: 'oatsomatli', album: 'oatsomatli', secs: 198, ask: 200,
    prompt: "Late-1990s Los Angeles Latin funk hip hop block party, 106 BPM, congas, timbales and cowbell, montuno piano, blazing trumpet and saxophone section, fat funk bass, turntable scratching. Two male MCs trading bilingual English and Spanish verses, big sung group chorus. Starts on percussion and a horn blast. Live, sweaty, joyful street-parade mix. Extended percussion and scratch breakdown, then a trumpet solo.",
    at: [18.0, 20.2, 22.6, 24.8, 27.6, 29.2, 45.1, 47.4, 49.7, 52.1, 54.1, 56.4, 65.5, 74.7, 77.0, 79.3, 90.4, 92.7, 94.9, 97.2, 104.0, 106.2, 110.8, 115.5, 119.9, 124.4, 133.5, 142.5, 151.6, 160.7, 169.8, 178.9, 179.8, 180.8, 183.2],
    lyrics: `[Verse]
Step to the field when the sun comes up
Alfalfa to the ceiling and I'm filling my cup
Cut it on the one, let it dry on the two
Bale it on the three and I'm sharing it with you
Oye caballo, come down from the hill
The trumpet's on fire and the food's on the grill

[Verse 2]
Caballito blanco, ven a bailar
La fiesta es grande, no va a parar
Cuatro patas, un solo compás
Come un poquito y pide más
Mi abuela me dijo, con mucho amor
"La alfalfa fresca es la mejor"

[Chorus]
Corta, corta, corta la alfalfa!
Everybody eats when the music is on!
Corta, corta, corta la alfalfa!
We go from the dusk to the break of dawn!

[Verse 3]
DJ got a turntable up on the plow
Scratching with his left hoof, somebody tell me how
Tia brought tamales and the donkey brought the ice
The rooster on the cowbell, and he never plays it twice
No VIP rope and no name at the door
If you got a stomach, then we got a little more

[Chorus]
Corta, corta, corta la alfalfa!
Everybody eats when the music is on!
Corta, corta, corta la alfalfa!
We go from the dusk to the break of dawn!

[Percussion Breakdown]
(Hey!) Uno!
(Hey!) Dos!
(Hey!) Tres!
(Hey!) Cuatro patas!

[Trumpet Solo]

[Chorus]
Corta, corta, corta la alfalfa!
Everybody eats when the music is on!
Corta, corta, corta la alfalfa!
We go from the dusk to the break of dawn!
Corta, corta, corta la alfalfa!`,
  },
  {
    file: '21-oats', title: "O.A.T.S.", band: 'hayc', album: 'foalage', secs: 179, ask: 180,
    prompt: "Mid-1970s Australian hard rock, 128 BPM, two crunchy open-chord valve-amp guitars, dead-simple stomping kick-and-snare drums, steady eighth-note bass. Raspy screeching mischievous male vocal and a crowd of blokes shouting the letters in the hook. Starts immediately with a chopping open-chord riff and gang chant. Raw, dry pub-rock production. Bluesy screaming guitar solo, then a chant breakdown over drums only.",
    at: [10.7, 12.9, 15.1, 18.2, 22.8, 26.3, 30.1, 34.3, 44.2, 49.1, 52.8, 56.5, 67.6, 71.3, 75.1, 78.8, 82.6, 86.2, 90.2, 94.3, 97.8, 101.3, 110.1, 118.9, 127.7, 136.5, 145.3, 154.1, 157.9, 161.6, 164.0, 166.4],
    lyrics: `[Intro]
Oi! Oats! Oi! Oats!
Oi! Oats! Oi! Oats!

[Verse]
I was raised on a back road, west of the pub
With a dirty big bucket and a craving for grub
The vicar locked his pantry, the baker locked his door
I can hear you in the kitchen, mate, and I know you've got more
I don't want your money and I don't want your wife
I just want the breakfast that'll change my life

[Chorus]
I want O! (Oi!) A! (Oi!) T! (Oi!) S! (Oi!)
Tip 'em on the floor and I'll clean up the mess!
I want O! (Oi!) A! (Oi!) T! (Oi!) S! (Oi!)
I've had 'em all day and I couldn't want less!

[Verse 2]
The doctor took a look and he said, "Son, you're round"
I said, "Doc, that's the prettiest compliment around"
He put me on lettuce, he put me on a scale
The scale's in the river and the doc's in the jail
So hide all your porridge and nail down the lid
There's a horse on your roof, and you don't wanna know what he did

[Chorus]
I want O! (Oi!) A! (Oi!) T! (Oi!) S! (Oi!)
Tip 'em on the floor and I'll clean up the mess!
I want O! (Oi!) A! (Oi!) T! (Oi!) S! (Oi!)
I've had 'em all day and I couldn't want less!

[Guitar Solo]

[Breakdown]
Rolled! (Oats!)
Steel cut! (Oats!)
Instant! (No!)
Instant! (NO!)

[Chorus]
I want O! (Oi!) A! (Oi!) T! (Oi!) S! (Oi!)
Tip 'em on the floor and I'll clean up the mess!
I want O! (Oi!) A! (Oi!) T! (Oi!) S! (Oi!)
I've had 'em all day and I couldn't want less!
Oi! Oats! Oi! Oats!
Burp.`,
  },
  {
    file: '22-six-tons-of-turnips', title: "Six Tons of Turnips", band: 'excalibridle', album: 'harvest', secs: 210, ask: 200,
    prompt: "Early-1980s British heavy metal, 190 BPM galloping triplet rhythm, melodic twin harmony lead guitars, clanking galloping finger-style bass, dramatic tom fills. Operatic soaring male vocal with clear diction and enormous sustained high notes. Launches straight into the gallop with a twin-guitar melody. Epic comic storytelling, grand vintage analog production. Half-time doom bridge, duelling guitar solos, and a triumphant final chorus.",
    at: [23.6, 26.0, 29.9, 33.7, 38.1, 42.5, 46.9, 51.8, 56.8, 62.0, 70.4, 75.3, 79.1, 82.9, 86.8, 90.4, 97.3, 101.8, 107.4, 112.5, 118.9, 123.4, 128.5, 133.3, 167.7, 172.9, 177.7, 182.5, 188.3, 193.2, 198.2, 203.4, 205.8],
    lyrics: `[Verse]
The bell of the granary rang before dawn
The bridge had been broken, the river was drawn
They needed a hauler with iron in his chest
I was nearest the door, and they weren't that impressed
The duke wants his supper, the duke wants it soon
There's nine leagues of mountain and half of a moon

[Chorus]
Six tons of turnips! Pull for the crown!
Six tons of turnips! Don't let me down!
Thunder on the mountain, mud up to my chin
Six tons of turnips, and I'm bringing them in!

[Verse 2]
The wolves of the valley came down for a look
They sniffed at the wagon, they talked to the cook
They said, "Is it turnips?" I said, "I'm afraid"
They wished me good fortune and lay in the shade
Then up rose the wind like a door off its frame
And it carried my hat, and it called me a name

[Chorus]
Six tons of turnips! Pull for the crown!
Six tons of turnips! Don't let me down!
Thunder on the mountain, mud up to my chin
Six tons of turnips, and I'm bringing them in!

[Bridge]
Halfway to heaven the axle gave way
I stood in the silence, I started to pray
A small voice behind me said, "Need any aid?"
It was only a pony. I told him to fade.

[Guitar Solo]

[Verse 3]
I came to the castle, my legs made of lead
The duke took one turnip and shook his old head
He said, "You're a hero, they'll sing of this ride
But I ordered potatoes," and he went back inside

[Chorus]
Six tons of turnips! Pull for the crown!
Six tons of turnips! I'm lying down!
Thunder on the mountain, who's gonna win?
Six tons of turnips, and I ate them all in!
Six tons of turnips!`,
  },
  {
    file: '23-oodles-of-oats', title: "Oodles of Oats", band: 'delafoal', album: 'shed', secs: 190, ask: 190,
    prompt: "Early-1990s Long Island jazz rap, 98 BPM, bouncy plucked upright bass loop, brushed boom bap drums, warm Rhodes chords, a playful whistled hook, quirky game-show and children's-record samples. Two relaxed, clever male rappers trading soft-spoken, whimsical verses with a sung-spoken group hook. Starts right on the bass loop. Cosy, colourful, crackly vinyl feel. Short comedy-skit break in the middle.",
    at: [19.2, 21.8, 26.9, 31.7, 34.1, 36.4, 58.7, 61.1, 63.5, 66.0, 73.1, 75.8, 78.2, 80.6, 83.0, 85.2, 88.6, 92.0, 95.3, 98.7, 102.1, 106.0, 108.1, 110.8, 113.7, 126.8, 129.4, 131.9, 134.5, 136.7, 139.4, 156.8, 159.0, 161.5, 163.8],
    lyrics: `[Verse]
Peep the bowl, it's a circle, and a circle's got no end
I got oodles for my noodle, I got oodles for my friend
O is for the shape of my mouth when I yawn
O is for the orbit that I trot around the lawn
Overflowing, over easy, over hill and over dale
I put an O up on the fence post, put another on my tail

[Chorus]
Oodles and oodles and oodles of oats
One for the horses and two for the goats
Oodles and oodles and oodles, I suppose
And nobody knows where the other sock goes

[Verse 2]
Now my partner's name is Dapple and he's softer than a pillow
He wrote a book of poems to a melancholy willow
We don't stomp when we step in, we tiptoe on the tile
They said, "Fellas, get it harder," and we thought about it a while
Then we painted daisies on it and we opened up a school
Where the only thing on Monday is to stand around and be cool

[Chorus]
Oodles and oodles and oodles of oats
One for the horses and two for the goats
Oodles and oodles and oodles, I suppose
And nobody knows where the other sock goes

[Skit]
(spoken) Contestant number three, how many oats are in the jar?
Uh... oodles?
(ding ding ding) That is correct!
What did I win?
The jar!

[Verse 3]
So when the world gets heavy and it's heavy on your crest
And somebody's got a saddle that they swear is for the best
Take a big slow breath and make an O with your nose
Blow it out like a bubble and just see where it goes
Mine went over the paddock, past the mill and past the moon
Came back Tuesday with a sandwich and a slightly bigger spoon

[Chorus]
Oodles and oodles and oodles of oats
One for the horses and two for the goats
Oodles and oodles and oodles, I suppose
And nobody knows where the other sock goes`,
  },
  {
    file: '24-drunken-lullaneighs', title: "Drunken Lullaneighs", band: 'frolicking', album: 'lullaneighs', secs: 189, ask: 190,
    prompt: "Early-2000s Celtic punk, 6/8 jig at a furious 150 BPM, racing fiddle and tin whistle melody, accordion, banjo and mandolin over distorted guitars and stomping punk drums. Hoarse passionate Irish-accented male vocal with a whole pub shouting the choruses. Starts with a solo fiddle reel, then the full band crashes in. Rowdy, foot-stomping live energy. Slow wistful accordion bridge that speeds back up to a frenzied finish.",
    at: [25.0, 28.4, 31.6, 34.9, 38.1, 41.2, 44.6, 47.9, 50.6, 54.1, 58.8, 63.4, 67.0, 70.0, 73.3, 76.6, 79.6, 89.2, 92.7, 95.5, 98.9, 103.7, 108.4, 113.2, 116.5, 120.7, 139.4, 142.9, 146.0, 149.2, 158.9, 162.3, 165.4, 168.5, 172.1, 175.7, 178.1],
    lyrics: `[Verse]
There's an orchard in Kildare where the apples fall and rot
And they bubble in the summer when the afternoon is hot
So me and the Connemaras, we went over for a bite
And we never made it home again till well into the night
The hedgerow had a double and the moon had even more
And I bowed to every gatepost and I curtsied to a door

[Chorus]
So sing me a drunken lullaneigh, boys!
Rock me to sleep in the clover!
There's a hole in the fence and a hole in my sense
And I'm falling over and over!
(Hey! Hey! Hey!)

[Verse 2]
Now old Father Brannigan was cycling down the lane
He saw eleven ponies in a conga in the rain
He swore he'd give the bottle up, he threw it in the ditch
And the ditch had a donkey in it, singing at perfect pitch
We carried him to Mass on us, we sat him in his chair
And he preached on moderation to a chapel full of mares

[Chorus]
So sing me a drunken lullaneigh, boys!
Rock me to sleep in the clover!
There's a hole in the fence and a hole in my sense
And I'm falling over and over!
(Hey! Hey! Hey!)

[Bridge]
And here's to the ones who have gone down the road
Who pulled at the turf and who carried the load
May the grass be long, may the hill be kind
And may none of ye ever be left behind

[Verse 3]
Now the morning's come up swinging and my head's a marching band
There's a traffic cone I'm wearing that I do not understand
But the orchard's still an orchard and it's only down the way
And it'd be a shame to waste it, sure we'll go again today!

[Chorus]
So sing me a drunken lullaneigh, boys!
Rock me to sleep in the clover!
There's a hole in the fence and a hole in my sense
And I'm falling over and over!
Over and over! Over and over!
And I'm falling over and over!
(Hey!)`,
  },
  {
    file: '25-secretariat-falls', title: "Secretariat Falls", band: 'distallers', album: 'singsing', secs: 173, ask: 175,
    prompt: "Early-2000s female-fronted Los Angeles street punk, 168 BPM, gritty mid-range downstroked guitars, tough melodic bass runs, thumping no-frills drums. Raw, gravel-throated, emotional female lead vocal that rasps and roars, with gang shouts behind her. Starts instantly with a bass run into full band. Live, gutsy, unpolished sound. Stripped-back bridge with just bass, floor tom and voice before the last chorus.",
    at: [11.3, 14.5, 17.3, 20.0, 23.1, 25.7, 34.7, 36.8, 39.8, 42.6, 62.4, 65.5, 73.9, 76.9, 79.7, 82.4, 86.0, 89.7, 92.6, 95.3, 112.3, 115.1, 118.0, 119.2, 121.0, 124.2, 125.5, 127.3, 132.2, 138.7, 143.8, 149.6, 152.4, 155.3, 156.8, 158.3],
    lyrics: `[Verse]
There's a statue by the river of a mare without a name
No plaque and no flowers and the pigeons are to blame
She ran before the grandstand, she ran before the rope
They said a girl can't go the distance and she choked them with her hope
So I took a can of paint down there at quarter after three
And I wrote it on the concrete so the whole damn town could see

[Chorus]
Meet me at Secretariat Falls!
Where the fillies kick down the walls!
We were never the prize, we were never the show
Meet me at Secretariat Falls! Let's go!

[Verse 2]
My grandmother pulled barges with a baby at her side
My mother jumped a five-foot gate the morning she got tied
They told me, "Little lady, put a ribbon in your hair"
I put it on my knuckles and I wrapped it with some care
There's forty of us coming and we're coming up the hill
And if they won't take the sign down, then I reckon that we will

[Chorus]
Meet me at Secretariat Falls!
Where the fillies kick down the walls!
We were never the prize, we were never the show
Meet me at Secretariat Falls! Let's go!

[Bridge]
Hear the water
Hear the hooves
Hear your daughter
On the roofs
Louder! (Louder!)
Louder! (Louder!)
LOUDER!

[Verse 3]
Now there's flowers every morning and there's candles in the park
There's a little foal who visits her and stays till after dark
She asked me what the mare was called, I told her what I knew
"Nobody wrote it down, kid. So tonight it's gonna be you."

[Chorus]
Meet me at Secretariat Falls!
Where the fillies kick down the walls!
We were never the prize, we were never the show
Meet me at Secretariat Falls!
Meet me at Secretariat Falls! Let's go!`,
  },
  {
    file: '26-spokeshorse', title: "Spokeshorse", band: 'goldhoofer', album: 'hanghoofs', secs: 170, ask: 170,
    prompt: "Late-1990s Californian ska-punk, 184 BPM, bright upstroke guitar skanks in the verse, punchy trumpet and trombone horn section, fast punk drums, distorted power chords in the chorus. Sarcastic, energetic, slightly bratty male lead vocal with gang backing shouts. Starts immediately with a cheesy television-jingle horn fanfare that turns into full-speed ska. Mock-commercial spoken break over walking bass, then a trumpet solo and a final double chorus.",
    at: [20.3, 25.6, 28.2, 31.0, 35.9, 38.4, 40.9, 43.5, 46.1, 49.0, 66.8, 69.8, 72.3, 74.7, 79.9, 82.4, 85.0, 87.6, 90.1, 93.2, 105.6, 109.0, 111.6, 114.0, 115.6, 131.9, 137.0, 141.8, 144.4, 152.3, 155.2, 157.8, 159.2, 162.8, 164.8, 166.9],
    lyrics: `[Verse]
They found me in a paddock with a carrot in my teeth
A man in a white suit with a contract underneath
He said, "Kid, you've got a jawline that could sell a used canoe"
Now my face is on a bottle, and the bottle's full of glue

[Chorus]
I'm the spokeshorse! (Spokeshorse!)
Buy it, try it, of course!
I'm the spokeshorse! (Spokeshorse!)
I've never felt remorse!
They put the words in my mouth and I chew them all day
And I'm smiling 'cause they pay me in hay!

[Verse 2]
I did a week in Tulsa for a mattress and a truck
I did a yogurt billboard and my tongue got stuck
I told the kids in Phoenix, "Drink your milk and stay in school"
I've never been in any school, I bit a man named Jules

[Chorus]
I'm the spokeshorse! (Spokeshorse!)
Buy it, try it, of course!
I'm the spokeshorse! (Spokeshorse!)
I've never felt remorse!
They put the words in my mouth and I chew them all day
And I'm smiling 'cause they pay me in hay!

[Break]
(spoken, fast announcer) Are you tired? Are you falling apart?
Try new Elmare's! It sticks to everything!
Side effects include sticking to everything.
What's it made of?
...No further questions!

[Verse 3]
Then I finally read the label, in the small print on the back
And I walked right off the soundstage and I didn't stop to pack
So if you see my picture on the shelf at aisle nine
Turn it round to face the wall for me, and tell them I'm just fine

[Chorus]
I'm no spokeshorse! (Spokeshorse!)
I quit, that's it, of course!
I'm no spokeshorse! (Spokeshorse!)
I'm filing for divorce!
They put the words in my mouth and I spat them away
But I'm keeping, I'm keeping the hay!
But I'm keeping, I'm keeping the hay!`,
  },
  {
    file: '27-against-the-grain', title: "Against the Grain (Allergy)", band: 'badequestrian', album: 'furlongs', secs: 154, ask: 155,
    prompt: "Fast melodic hardcore skate punk, 186 BPM, relentless skank-beat drums, tight palm-muted octave guitars, soaring three-part \"ahh\" and \"ooh\" vocal harmonies, earnest intellectual-sounding male lead vocal. Major key with a bittersweet turn. Starts instantly at full speed with a harmonised guitar lead. Crisp 1990s punk label production. Mid-tempo half-time bridge with stacked a cappella harmonies, then a sprint to the end.",
    at: [15.1, 17.6, 20.3, 22.7, 28.1, 30.6, 35.2, 40.1, 43.3, 46.3, 56.5, 59.0, 61.7, 64.2, 66.8, 69.4, 76.3, 81.4, 84.7, 87.5, 92.3, 97.3, 102.3, 107.3, 109.9, 112.4, 123.4, 126.4, 128.8, 131.5, 134.4, 138.2, 141.4, 144.3, 149.3, 151.1],
    lyrics: `[Verse]
I've been reading Copernicus out behind the shed
And it turns out the paddock isn't what they said
The trough isn't central and the moon isn't cheese
And I break out in hives when I'm eating with these
For ten thousand years they've been sowing the row
And nobody asked me, and I'd like you to know

[Chorus]
I'm against the grain!
I'm against the grain!
It's a matter of conscience and a matter of pain
I'm against, against the grain!

[Verse 2]
The barley's a doctrine, the millet's a lie
The wheat is an empire with teeth in the sky
They fenced in the prairie and called it a gift
They sold us the bucket and charged us to lift
And I'd march on the silo, I'd nail up my list
But my eyes have swelled shut and the door has been missed

[Chorus]
I'm against the grain!
I'm against the grain!
It's a matter of conscience and a matter of pain
I'm against, against the grain!

[Bridge]
Is it better to question and sneeze in the dark
Than to graze with the many at noon in the park?
Ahh, ahh
Is it better to wonder?
Ahh, ahh
Is it hay fever? Or is it hunger?

[Verse 3]
So I went to a doctor, I showed him my thesis
He tested my blood and he read me the pieces
He said, "You're a radical, noble and true
Also you're gluten intolerant, too"

[Chorus]
I'm against the grain!
I'm against the grain!
It's a matter of conscience and a matter of pain
I'm against, against the grain!
I'm against, against the grain!
Achoo!`,
  },
  {
    file: '28-blue-ribbon-brenda', title: "Blue Ribbon Brenda", band: 'maremones', album: 'rushcreek', secs: 154, ask: 155,
    prompt: "1970s New York three-chord garage punk, 170 BPM, buzzsaw downstroked guitars, simple pounding eighth-note drums and bass, sugary bubblegum melody, nasal deadpan male vocal with clear diction and falsetto backing vocals. Starts immediately with guitars and handclaps. Mono-ish garage production, tambourine, no solos. Drum and handclap breakdown, key change up for the last chorus.",
    at: [10.8, 13.5, 16.6, 19.4, 22.2, 24.8, 27.7, 30.5, 50.5, 53.3, 56.1, 58.9, 69.9, 75.7, 78.5, 81.2, 95.9, 98.7, 101.5, 104.3, 106.8, 112.4, 118.1, 123.7, 129.1, 135.1, 140.4, 143.5, 147.5],
    lyrics: `[Verse]
There's a pony on a poster on the feed store wall
With a satin sash and glitter and she's three feet tall
She's got a rubber trophy and a personal vet
She bit me on the elbow and I'm not over it yet

[Chorus]
Blue Ribbon Brenda, you're a terrible friend
Blue Ribbon Brenda, this is never gonna end
You stole my heart and you stole my hat
Blue Ribbon Brenda, can I have it back?

[Verse 2]
I took her out for dinner at the compost heap
She talked about her braids until I fell asleep
I wrote her thirty letters and she ate every one
She said the stamps were chewy and the ending was fun

[Chorus]
Blue Ribbon Brenda, you're a terrible friend
Blue Ribbon Brenda, this is never gonna end
You stole my heart and you stole my hat
Blue Ribbon Brenda, can I have it back?

[Breakdown]
Who's the judge? Her uncle Dave!
Who's in second? No one brave!
Who gets carrots? Not from me!
Who wants Brenda? One, two, three!

[Verse 3]
Then the county fair got rained on and her glitter washed away
She was small and brown and soggy in a pile of hay
I said, "You look terrific," and I gave her half my lunch
She said, "That's very sweet of you," and kicked me in a bunch

[Chorus]
Blue Ribbon Brenda, you're a terrible friend
Blue Ribbon Brenda, this is never gonna end
You stole my heart and you stole my hat
Blue Ribbon Brenda, can I have it back?
Blue Ribbon Brenda, I would like my hat!`,
  },
  {
    file: '29-bulls-in-the-parade-ring', title: "Bulls in the Parade Ring", band: 'rein', album: 'fence', secs: 204, ask: 205,
    prompt: "Late-1990s political rap metal, 86 BPM head-nodding groove, menacing drop-D wah guitar riff, deep growling bass, heavy live drums, guitar imitating turntable scratches. Furious, percussive rapped male vocal that builds to a screamed repeated chant. Starts straight on the stomping riff. Dry, punchy, aggressive mix. Bass-only tension section with muttered vocals that explodes, plus a scratchy noise guitar solo.",
    at: [10.9, 14.8, 17.5, 20.1, 23.0, 25.9, 33.9, 37.3, 40.1, 43.0, 57.0, 59.7, 62.6, 65.3, 68.3, 70.6, 73.7, 76.4, 90.4, 93.7, 96.7, 99.6, 107.4, 115.3, 116.4, 119.5, 120.6, 122.0, 124.5, 127.6, 130.6, 158.3, 161.5, 164.0, 166.8, 180.4, 183.4, 186.1, 189.1, 196.8],
    lyrics: `[Verse]
Come with it now! Look at the ring, look at the sand
Who drew the circle and who's paying the band?
They polish up the bulls and they march them in a line
Put a medal on the leather and they tell you it's fine
The tickets cost a week and the popcorn cost a day
And the bill comes due and it's us that pay

[Chorus]
They got bulls in the parade ring!
Bulls in the parade ring!
Round and around while the brass band sings!
Bulls in the parade ring!

[Verse 2]
Now I ain't got a problem with a bull, he's my brother
They told him I'm the enemy, they told me he's the other
Gave him half my pasture, gave me half of his stall
Then they sold the other halves and built a strip mall
Wave a red flag so you never see the hand
That's got the deed to the water and the deed to the land
So I walked up to the bull in the middle of the show
I said, "Hey, do you like this?" And the bull said, "No"

[Chorus]
They got bulls in the parade ring!
Bulls in the parade ring!
Round and around while the brass band sings!
Bulls in the parade ring!

[Bridge]
Turn around
Turn around
Face the stands
Turn around
Turn around
Face the stands
WHO'S IN THE RING NOW?
WHO'S IN THE RING NOW?
WHO'S IN THE RING NOW?

[Guitar Solo]

[Verse 3]
Now the gate's off the hinges and the band's lost the tune
There's a bull on a tuba at a quarter to noon
And the man with the microphone's looking for the door
We ain't walking in a circle, not any more!

[Chorus]
No more bulls in the parade ring!
No more bulls in the parade ring!
Round and around, let the whole herd sing!
No more bulls in the parade ring!
No more! No more! NO MORE!`,
  },
  {
    file: '30-my-horseshoes', title: "My Horseshoes", band: 'feastie', album: 'mill', secs: 179, ask: 180,
    prompt: "Mid-1980s New York hip hop, 96 BPM, booming sparse drum machine with huge handclaps and cowbell, one stabbing metal guitar chord, minimal scratching, big empty space. Three bratty male MCs trading and finishing each other's lines by shouting the last words together, proud and boastful. Starts on the bare drum machine beat. Loud, dry, streetwise production. Beat-box and clip-clop percussion breakdown before the last verse.",
    at: [15.0, 17.2, 19.7, 21.9, 24.8, 29.6, 32.0, 34.5, 37.6, 39.4, 56.9, 59.7, 62.1, 64.4, 67.2, 69.4, 72.1, 74.8, 79.6, 82.1, 84.8, 87.0, 88.6, 90.1, 91.7, 93.2, 99.2, 111.9, 114.7, 117.2, 119.5, 122.1, 124.7, 129.6, 132.2, 134.8, 137.0, 140.7, 147.2],
    lyrics: `[Verse]
My HORSESHOES! Walked in through the gala DOOR
Left four round dents in the marble FLOOR
The butler said, "SIR, would you care to take them OFF?"
I said they're nailed on, PAL, and he started to COUGH
No laces, no VELCRO, no tongue, no TOE
Just solid cold IRON everywhere that I GO

[Chorus]
My horseshoes! (Clip clop!)
My horseshoes! (Clip clop!)
Lucky on the bottom and they're shiny on the top
My horseshoes! (Clip clop!) And they don't stop!

[Verse 2]
I got a pair for the MUD and a pair for the RAIN
I got a pair that I wore when I raced a TRAIN
I got SILVER ones, GOLD ones, one set GLOWS
I got a guy named Dale who does all of my TOES
You can hang mine UP on the wall for LUCK
But you gotta hang all of ME, and I weigh like a TRUCK
So point them to the CEILING so the luck don't SPILL
I've been upside DOWN and I'm hanging here STILL

[Chorus]
My horseshoes! (Clip clop!)
My horseshoes! (Clip clop!)
Lucky on the bottom and they're shiny on the top
My horseshoes! (Clip clop!) And they don't stop!

[Breakdown]
Clip! (Clop!)
Clip clip! (Clop!)
Clippity clippity clippity (CLOP!)
Hold up. I got a pebble.
...Okay, go!

[Verse 3]
Now the sneaker man CALLED with a million dollar DEAL
Said, "We'll make it out of FOAM and we'll make it look REAL"
I said, "Can it start a FIRE when it hits the STREET?
Can you throw it at a STAKE at a family MEET?"
He hung up the PHONE and I hung up my HAT
Got sparks on the ASPHALT, now beat THAT!

[Chorus]
My horseshoes! (Clip clop!)
My horseshoes! (Clip clop!)
Lucky on the bottom and they're shiny on the top
My horseshoes! (Clip clop!) And they don't stop!
My horseshoes! (Clip clop!)
And they don't stop!`,
  },
  {
    file: '31-participation-ribbon', title: "Participation Ribbon", band: 'goldhoofer', album: 'quartered', secs: 172, ask: 172,
    prompt: "Late-1990s Californian ska-punk, 180 BPM, bouncing upstroke guitar and walking bass in the verse, bright trumpet and trombone fanfare hook, distorted power chords and gang shouts in the chorus. Bratty sunny male lead vocal. Starts immediately with the horn fanfare. Slow reggae bridge with spoken awards-ceremony voice, then a double-speed final chorus.",
    at: [10.9, 13.1, 15.8, 18.5, 32.2, 35.1, 36.8, 40.7, 47.8, 50.4, 53.2, 55.8, 64.1, 66.9, 69.6, 72.8, 80.9, 85.0, 90.1, 94.1, 111.7, 114.2, 117.2, 119.8, 133.5, 136.5, 139.0, 142.2, 144.7, 163.1, 167.3],
    lyrics: `[Verse]
I came in ninth at the county show
There were only eight horses, so I don't know
My coach threw his hat in the water trough
I took a big bow and my shoe fell off

[Chorus]
Give me my participation ribbon!
(Hey!) I showed up, I'm a champion!
Pin it on my halter, make it green
Worst round the judges have ever seen!

[Verse 2]
I knocked down a jump that was not in the class
Then I ate the first prize, it was made out of grass
The crowd went quiet, then somebody clapped
It was only a tarp in the wind going flap

[Chorus]
Give me my participation ribbon!
(Hey!) I showed up, I'm a champion!
Pin it on my halter, make it green
Worst round the judges have ever seen!

[Bridge]
Ladies and gentlemen, in last place
With a bucket on his foot and some cake on his face
He has asked for the microphone
Please do not give him the microphone

[Verse 3]
Now I got forty ribbons, they're all the same shade
I hang them all up in a losing parade
You can keep your gold and your silver cup
I'm undefeated at getting back up

[Chorus]
Give me my participation ribbon!
(Hey!) I showed up, I'm a champion!
Pin it on my halter, make it green
Worst round the judges have ever seen!
Worst round the judges have ever seen!

[Outro]
Thank you! Thank you!
Is this thing edible?`,
  },
  {
    file: '32-kick-first', title: "Kick First, Ask Later", band: 'hoofquake', album: 'overbridled', secs: 164, ask: 164,
    prompt: "Early-1980s British speed metal and dirty rock'n'roll, 150 BPM double-time, snarling overdriven bass guitar as the lead instrument, relentless double-kick drums, bluesy ripping guitar solo, gravel-throated older male shout. Starts on two bars of bass alone. Raw live room sound. Stop-start breakdown with just drums and voice, then a flat-out finish.",
    at: [19.0, 22.1, 25.5, 28.4, 32.0, 35.5, 38.7, 40.3, 54.5, 57.7, 60.4, 63.6, 67.5, 70.7, 73.9, 76.9, 83.7, 90.5, 97.3, 104.2, 118.0, 121.3, 124.5, 127.9, 131.5, 135.6, 138.1, 141.1],
    lyrics: `[Verse]
The farrier came with a file and a frown
He said lift your leg up, I said you lie down
Iron on the anvil and smoke in the air
He went through the window and I didn't care

[Chorus]
Kick first! Ask later!
Kick first! See you, mate!
Kick first! Ask later!
Mind the hinges on the gate!

[Verse 2]
Forty-nine gigs in a cattle truck bed
One tin of beans and a bag for my head
The driver said sit, so I stood on the brake
We parked in a duck pond for everyone's sake

[Chorus]
Kick first! Ask later!
Kick first! See you, mate!
Kick first! Ask later!
Mind the hinges on the gate!

[Bridge]
Left hoof!
Right hoof!
Both hooves!
No roof!

[Verse 3]
So carve on my stone, when they put me to bed
He never said sorry, he never got fed
And if there's a gate at the end of the line
Tell them to stand back, that gate will be mine

[Chorus]
Kick first! Ask later!
Kick first! See you, mate!
Kick first! Ask later!
There is no more bloody gate!`,
  },
  {
    file: '33-big-talk', title: "Big Talk (For a Shetland)", band: 'foalspring', album: 'americanter', secs: 182, ask: 174,
    prompt: "Late-1990s Southern California radio punk with a joke in it, 142 BPM. Chunky mid-tempo palm-muted riff, cowbell and handclaps in the verse, snotty high-pitched sarcastic male vocal, enormous shouted singalong chorus with whoa-ohs, short surf-flavoured lead guitar hook. Female crowd voice answering back between lines. Starts on a silly spoken count-in, then the riff. Glossy, loud, bouncy.",
    at: [0.0, 15.4, 21.6, 28.9, 35.3, 41.6, 45.1, 48.7, 52.1, 68.5, 75.8, 82.1, 85.9, 95.8, 99.1, 102.7, 106.0, 110.4, 113.8, 117.1, 119.4, 129.4, 133.2, 136.5, 139.9, 156.4, 159.9, 163.4, 166.9, 170.2, 175.1],
    lyrics: `[Intro]
A one, a two, a thirty-four inches!

[Verse]
He's got a big gold chain and a tiny little cart
He'll tell you he's a stallion and he's got it down to an art
He parks across three stalls and he revs a riding mower
He says that he's a thoroughbred, he's just built a little lower

[Chorus]
That's big talk! (Whoa-oh!) for a Shetland!
Big walk! (Whoa-oh!) for a Shetland!
Stand up! (I am standing up!)
That's big, big talk for a Shetland!

[Verse 2]
He got a tattoo of a horse, it was life-size on his side
The artist did the nose and then he ran right out of hide
He wants to join the big race, but he can't see past the gate
He told the nice announcer he's just fashionably late

[Chorus]
That's big talk! (Whoa-oh!) for a Shetland!
Big walk! (Whoa-oh!) for a Shetland!
Stand up! (I am standing up!)
That's big, big talk for a Shetland!

[Bridge]
Excuse me, sir, are you lost?
The petting zoo is that way
He bit me on the kneecap
It's as high as he can get today

[Verse 3]
Now he's got platform horseshoes and he's eight foot in his head
He fell off both his ankles and he landed in my bed
So give the lad a carrot, cut it up so he can chew
He says he'll fight the lot of us, he's only up to my shoe

[Chorus]
That's big talk! (Whoa-oh!) for a Shetland!
Big walk! (Whoa-oh!) for a Shetland!
Stand up! (I am standing up!)
That's big, big talk for a Shetland!
That's big, big talk for a Shetland!

[Outro]
I said I am standing up!`,
  },
  {
    file: '34-side-saddle', title: "Side Saddle", band: 'notrot', album: 'paddock', secs: 182, ask: 182,
    prompt: "Mid-1990s Orange County ska-pop with new wave edge, 112 BPM bouncing into double-time choruses. Chiming two-note guitar hook, elastic lead bass, snappy drums, organ stabs, a little brass. Charismatic female lead vocal that moves from coy and playful to a defiant belt with quick vibrato. Starts on the guitar hook. Half-time dub bridge, big final chorus.",
    at: [17.0, 20.3, 25.7, 29.7, 37.7, 40.4, 42.5, 44.5, 46.5, 48.8, 51.0, 52.6, 64.0, 68.2, 72.6, 76.9, 82.7, 85.3, 87.5, 89.5, 91.5, 93.8, 98.2, 100.3, 107.0, 111.5, 115.8, 119.0, 126.2, 130.1, 134.5, 138.7, 142.7, 145.4, 147.5, 149.5, 151.4, 153.9, 156.0, 158.2],
    lyrics: `[Verse]
You brought me a hat with a feather and lace
Said a lady should learn to keep a gentle pace
You said sit up pretty and smile for the crowd
And whinny if you have to, but never too loud

[Chorus]
I don't ride side saddle
I don't do polite
I came down the handrail
In the middle of the night
I don't ride side saddle
Put your tape measure down
I'm sixteen hands of trouble
With all four off the ground

[Verse 2]
You told the whole paddock I'm nervous and sweet
I kicked out a window with both of my feet
The boys get a trophy for walking in line
I jumped the whole trailer and got a parking fine

[Chorus]
I don't ride side saddle
I don't do polite
I came down the handrail
In the middle of the night
I don't ride side saddle
Put your tape measure down
I'm sixteen hands of trouble
With all four off the ground

[Bridge]
Oh, they call it spirit when it's him
They call it attitude on me
Well, I got an attitude
And I got it for free

[Verse 3]
So hang up the feather and hang up the lace
I got mud on my belly and wind in my face
If you want something pretty to put on a shelf
There's a mirror by the tack room, go look at yourself

[Chorus]
I don't ride side saddle
I don't do polite
I came down the handrail
In the middle of the night
I don't ride side saddle
Put your tape measure down
I'm sixteen hands of trouble
With all four off the ground`,
  },
  {
    file: '35-byo-bucket', title: "B.Y.O. Bucket", band: 'dun', album: 'toxihay', secs: 176, ask: 178,
    prompt: "Early-2000s eccentric alternative metal with violent mood swings: frantic staccato drop-C riffs and rapid-fire barked male vocals in the verse, then a wide, mournful, operatic sung chorus with two-part harmonies over ringing minor chords. Sudden stops, odd accents, a waltz-time quiet section with clean plucked guitar, then full-speed chaos. 116 BPM with double-time bursts. Dry, tight, heavy production.",
    at: [11.0, 13.0, 15.1, 16.8, 21.3, 25.3, 31.5, 37.7, 41.5, 45.6, 60.2, 62.3, 64.3, 66.4, 72.5, 78.7, 82.8, 88.9, 94.9, 99.0, 104.8, 111.0, 117.2, 123.4, 130.0, 134.1, 138.2, 142.3, 150.5, 156.6, 162.6, 166.6, 172.1],
    lyrics: `[Verse]
Bucket! Bucket! Who moved my bucket?
Six in the morning and somebody took it!
Breakfast is order! Breakfast is law!
I drew you a diagram there in the straw!

[Pre-Chorus]
One scoop, two scoop
Why is there no scoop?

[Chorus]
Feed me, in the pale light of morning
Feed me, I have given you warning
The door is only wood
The door is only wood

[Verse 2]
Carrot! Carrot! That was a parrot!
Who put a bird where I usually have carrot?
Pellets of science! Vitamin dust!
Which of you two-legged people to trust?

[Pre-Chorus]
One scoop, two scoop
Why is there no scoop?

[Chorus]
Feed me, in the pale light of morning
Feed me, I have given you warning
The door is only wood
The door is only wood

[Bridge]
And the hills roll on like a table
Laid for someone who is not me
I can hear a spoon in the distance
I can hear it, and it can hear me

[Verse 3]
Kick it! Kick it! Nobody fix it!
Hinges are flying and splinters are in it!
Now I am standing in front of the shed
Eating the calendar, eating the bread!

[Chorus]
Feed me, in the pale light of morning
Feed me, I have given you warning
The door was only wood
The door was only wood

[Outro]
It was only wood`,
  },
  {
    file: '36-mom-is-driving', title: "My Mom Is Driving the Trailer", band: 'foalplay', album: 'momsaid', secs: 185, ask: 184,
    prompt: "Early-2000s radio pop punk, 158 BPM, sparkling clean arpeggio intro into palm-muted verse, enormous major-key chorus with stacked harmonies, very busy energetic drums, na-na-na hook. Whiny, funny, heartfelt young male vocal with a second lower male voice answering. Quiet bridge with one guitar, then a huge last chorus. Polished summer production.",
    at: [7.4, 18.8, 24.7, 30.4, 37.3, 43.3, 50.2, 53.2, 56.4, 59.6, 62.3, 65.5, 66.8, 69.9, 71.9, 75.9, 85.4, 88.4, 97.6, 101.8, 105.0, 108.0, 111.2, 113.9, 117.1, 120.0, 121.8, 128.5, 131.5, 140.5, 143.7, 150.4, 153.6, 156.6, 159.8, 162.5, 165.7, 168.1, 170.4, 173.6, 176.2],
    lyrics: `[Verse]
Friday night and I brushed my own hair
Told you I'd pick you up in something with air
I said I got a ride and it seats about four
Then my mom rolled down the ramp and she opened the door

[Pre-Chorus]
And you smiled at me through the little barred window
She said, "Hi there, sweetheart, do you kids want the radio?"

[Chorus]
My mom is driving the trailer
So don't kiss me till we're parked
She can see us in the mirror
Even after it gets dark
My mom is driving the trailer
And she's telling you about
The time I got my head stuck
And the fire crew got me out
Na na na, na na na na na

[Verse 2]
She packed us both a hay net and she wrote my name in pen
She asked you what your sire does, then she asked you that again
You said that you like punk bands, and she said, "Oh, that's nice
He used to wear a onesie and he's cried at that song twice"

[Chorus]
My mom is driving the trailer
So don't kiss me till we're parked
She can see us in the mirror
Even after it gets dark
My mom is driving the trailer
And she's telling you about
The time I got my head stuck
And the fire crew got me out

[Bridge]
And one day I'll have a truck of my own
With a stereo that shakes the ground
But it's raining, and it's warm in here
And she's taking the long way round

[Chorus]
My mom is driving the trailer
So don't kiss me till we're parked
She can see us in the mirror
Even after it gets dark
My mom is driving the trailer
And I guess it's not so bad
'Cause you're laughing on my shoulder
Best night I ever had
Na na na, na na na na na

[Outro]
Mom, you missed the turn`,
  },
  {
    file: '37-nice-hat', title: "Nice Hat", band: 'kentuckys', album: 'freshfruit', secs: 162, ask: 162,
    prompt: "1980s satirical surf punk, 184 BPM, spring-reverb tremolo surf guitar playing a sinister spy-movie lick, frantic snare-heavy drums, wiry bass. Sneering, warbling, theatrical male vocal with fast vibrato, like a game show host losing his mind. Carnival organ break and mock auctioneer patter in the middle, then a sprint to a dead stop. Raw independent-label sound.",
    at: [16.1, 18.7, 21.2, 23.8, 38.5, 41.1, 43.7, 46.3, 51.2, 56.4, 61.6, 66.9, 73.7, 76.3, 78.3, 81.5, 98.4, 100.8, 103.4, 106.0, 119.0, 121.7, 124.3, 126.9, 137.0, 139.0, 142.8, 144.1, 144.8],
    lyrics: `[Verse]
Oh darling, what a triumph, is that a whole peacock?
It's blocking out the finish and it's pecking at the clock
There's a boat on Lady Winthrop, there's a chandelier on Claire
There's a man behind that fruit bowl who has not seen air all year

[Chorus]
Nice hat! Nice hat!
Who's the horse and where's he at?
Nice hat! Nice hat!
Someone won, imagine that!

[Verse 2]
So they pour another julep and they toast the family name
And they've never met a horse but they adore the horsey game
There's a gentleman in salmon and he's asking for the score
It's a race, you giant cushion, there's a first and nothing more

[Chorus]
Nice hat! Nice hat!
Who's the horse and where's he at?
Nice hat! Nice hat!
Someone won, imagine that!

[Bridge]
Step right up, what am I bid for the lady with the swan?
Do I hear a thousand? Two? It's nesting! Going, going, gone!
And the fellow with the wedding cake, he's leaning to the right
It's a wedding, it's a landslide, it's a lovely, lovely sight!

[Verse 3]
Then a breeze came off the backstretch and it lifted every brim
And it took them over Louisville, both the hers and all the hims
Now it's quiet in the grandstand and the grass is looking fine
And I'm wearing Lady Winthrop's boat, and honestly, it's mine

[Chorus]
Nice hat! Nice hat!
I'm the horse and that is that!
Nice hat! Nice hat!
Tell them where you got your hat!
Nice hat!`,
  },
  {
    file: '38-clip-clop', title: "Clip Clop Hooray", band: 'naughty', album: 'hands19', secs: 189, ask: 190,
    prompt: "Early-1990s New Jersey boom bap party anthem, 98 BPM, dusty chopped soul organ loop, fat kick and cracking snare, horse-hoof coconut percussion in the beat, vinyl scratches. Fast, confident, charismatic male rapper with crisp internal rhymes, and a whole crowd shouting a call-and-response hook. Warm sampler texture. Drums-only breakdown for the crowd, then the last hook.",
    at: [5.4, 17.2, 29.0, 31.8, 34.2, 36.6, 38.9, 41.6, 44.2, 46.6, 50.9, 55.4, 60.7, 65.5, 88.3, 90.8, 93.1, 95.6, 97.8, 100.5, 103.2, 105.6, 110.0, 114.6, 119.8, 124.4, 138.1, 140.5, 143.0, 145.4, 159.4, 163.7, 169.0, 173.7, 178.9],
    lyrics: `[Intro]
Whole barn, let me hear those feet
All four of them

[Verse]
I came up on a dirt road, two to a stall
Sharing one bucket with my cousin named Paul
Now I'm sixteen hands and the ceiling's too small
Had to raise the whole roof just to answer the call
I don't trot, I arrive, I don't knock, I just lean
Cleanest set of fetlocks that you ever have seen
Brush in my pocket, got my forelock mean
Half of me is legend and the rest is caffeine

[Chorus]
Let me hear you clip! (Clop!) Clip! (Clop!)
Clip clop, hooray, and we never gonna stop!
Let me hear you clip! (Clop!) Clip! (Clop!)
From the bottom of the barn to the hayloft top!

[Verse 2]
My grandmother told me, she was pulling a plough
She said, "Baby, there's a time, and I think it is now"
So I took her to the city, put her name on the wall
Got her satin on the blanket and a view of the mall
To the ones who carried water, to the ones who pulled the load
To the tired and the shoeless on the long gravel road
This is yours, put a hoof up, let it echo in the lane
They can fence in a field, they can't fence in a name

[Chorus]
Let me hear you clip! (Clop!) Clip! (Clop!)
Clip clop, hooray, and we never gonna stop!
Let me hear you clip! (Clop!) Clip! (Clop!)
From the bottom of the barn to the hayloft top!

[Break]
Just the front feet! (Clip!)
Just the back feet! (Clop!)
Just the ponies! (Clip.)
That was adorable, now stop

[Chorus]
Let me hear you clip! (Clop!) Clip! (Clop!)
Clip clop, hooray, and we never gonna stop!
Let me hear you clip! (Clop!) Clip! (Clop!)
From the bottom of the barn to the hayloft top!

[Outro]
Paul, give me back my bucket`,
  },
  {
    file: '39-nine-oclock-sharp', title: "Nine O'Clock Sharp", band: 'millencolt', album: 'ponybridge', secs: 165, ask: 166,
    prompt: "Early-2000s Swedish melodic skate punk, 172 BPM, bright octave lead guitar hook, crunchy mid-gain power chords, melodic running bass, tight fast drums. Tuneful, friendly male vocal with a slight Scandinavian accent, gang harmonies on the chorus. Starts on the octave hook with a ticking clock. Quiet snowy clean-guitar bridge, key lift for the final chorus. Crisp clean production.",
    at: [21.6, 24.8, 27.6, 30.5, 35.5, 37.2, 41.1, 42.7, 47.0, 50.8, 53.9, 60.8, 63.9, 66.7, 69.4, 78.7, 80.5, 84.4, 86.0, 88.9, 92.7, 95.5, 101.2, 106.1, 110.8, 115.3, 122.0, 123.7, 127.8, 129.2, 133.5, 137.2, 140.1, 145.0, 149.5],
    lyrics: `[Verse]
You said meet me by the water tower, bring your friends and fight
I wrote it in my calendar and got an early night
I polished up my horseshoes and I packed a little lunch
I was there at half past eight to stretch before the punch

[Chorus]
Nine o'clock sharp!
I was there and you were not
Nine o'clock sharp!
And my coffee isn't hot
If you want to break my heart, if you want to break my nose
Be on time, be on time
That's just how the winter goes

[Verse 2]
It was quarter past eleven and the snow was at my knees
I had shovelled out a circle, I had trimmed a couple trees
You came running down the mountain with your laces on the ground
Said you couldn't find the parking, so I shook your hoof and frowned

[Chorus]
Nine o'clock sharp!
I was there and you were not
Nine o'clock sharp!
And my coffee isn't hot
If you want to break my heart, if you want to break my nose
Be on time, be on time
That's just how the winter goes

[Bridge]
And it's dark at three in the afternoon
And the lake goes on for miles
We could fight, or there's cinnamon buns
I saw one of your smiles

[Chorus]
Nine o'clock sharp!
Same again on Saturday
Nine o'clock sharp!
Bring your brother, he can stay
If you want to be my friend, if you want to be my foe
Be on time, be on time
That's the only rule I know

[Outro]
Ten past nine
Unbelievable`,
  },
  {
    file: '40-wait-for-the-bale', title: "Wait for the Bale", band: 'dubpasture', album: 'pointblanket', secs: 183, ask: 184,
    prompt: "Late-1990s British big beat, 128 BPM, huge distorted breakbeat, squelching acid bassline, brass stabs, dub siren, twanging western guitar sample and tractor engine noises used as percussion. Hyped London male MC with a rowdy crowd answering. Long filter build, beatless dub breakdown with echoing voice, then an enormous drop. Loud, squashed, festival energy.",
    at: [11.0, 13.2, 18.8, 20.7, 22.5, 24.3, 41.3, 43.6, 48.7, 51.1, 71.1, 73.0, 76.8, 78.4, 86.3, 88.6, 93.8, 96.1, 106.9, 108.8, 111.9, 115.1, 131.2, 135.0, 138.2, 141.5, 144.8, 144.9, 150.0, 152.4, 168.8, 171.1],
    lyrics: `[Intro]
All right, the farmer's gone to bed
Bring the lorry round

[Verse]
Two thousand horses in a bean field in the rain
One extension lead and it's running from a crane
Dave's on the decks and he's only got the three
He's nodding to the bassline and he's eating the MC

[Chorus]
Wait for it! (Wait for it!)
Wait for the bale to drop!
Wait for it! (Wait for it!)
Nobody look at the top!

[Verse 2]
The sheep on the hill have got their hooves up in the air
The scarecrow's having it and he's lost his underwear
There's a light in the sky and it's coming down low
It's either the law or somebody we know

[Chorus]
Wait for it! (Wait for it!)
Wait for the bale to drop!
Wait for it! (Wait for it!)
Nobody look at the top!

[Breakdown]
Hold it
Hold it there
Has anybody seen Dave?
He was under the bale

[Build]
Five! Four! Move, Dave!
Three! Two! Move, Dave!
Move, Dave! Move, Dave!
Drop!

[Chorus]
Wait for it! (Wait for it!)
Wait for the bale to drop!
Wait for it! (Wait for it!)
Nobody look at the top!

[Outro]
Dave's all right
He wants to know if we can do it again`,
  },
  {
    file: '41-cider-house-fools', title: "Cider House Fools", band: 'frolicking', album: 'lullaneighs', secs: 185, ask: 182,
    prompt: "Celtic punk in a galloping 6/8 jig, 150 BPM, fiddle and tin whistle trading the melody over distorted guitars, accordion, banjo and pounding drums. Hoarse, joyful Irish-accented male lead, a whole pub singing the chorus and stamping on floorboards. Starts with solo fiddle for four bars. Slow accordion lament in the middle, then a frenzied accelerating finish.",
    at: [13.1, 16.5, 19.7, 22.9, 32.3, 35.5, 38.9, 42.1, 57.8, 61.6, 64.4, 67.6, 77.1, 80.5, 83.7, 86.9, 103.0, 106.1, 109.2, 112.4, 128.3, 131.4, 134.9, 138.1, 153.9, 157.2, 160.5, 163.7, 173.1],
    lyrics: `[Verse]
There's a house at the end of the orchard lane
With a hole in the roof and a bath for the rain
The apples roll in through the crack in the door
And they've been there since August, they're not apples any more

[Chorus]
So raise up your bucket and lower your head
We're the cider house fools and we should be in bed
There's one for the living and two for the road
And three for the donkey who carried the load

[Verse 2]
Old Seamus went sideways and married the gate
The priest was a scarecrow, the service was late
We danced till the floorboards went in to the ground
Then we danced in the cellar with nobody round

[Chorus]
So raise up your bucket and lower your head
We're the cider house fools and we should be in bed
There's one for the living and two for the road
And three for the donkey who carried the load

[Bridge]
Here's to the mare with the star on her brow
She could drink the lot of us under the plough
She's gone up the hill where the clover is deep
And she still owes me sixpence, God rest her, asleep

[Verse 3]
Now the farmer has come with a lamp and a list
Of the fences and trees and the pigs that he's missed
He looked at the state of us, looked at the brew
He took off his hat and he said, "Pour me two"

[Chorus]
So raise up your bucket and lower your head
We're the cider house fools and we should be in bed
There's one for the living and two for the road
And three for the donkey who carried the load
And three for the donkey who carried the load!`,
  },
  {
    file: '42-shut-the-barn-door', title: "Shut the Barn Door", band: 'distallers', album: 'singsing', secs: 167, ask: 168,
    prompt: "Early-2000s street punk, 166 BPM, gritty downstroked guitars, tough melodic bass up front, hard simple drums. Raw, gravel-throated female lead vocal that rasps in the verse and roars in the chorus, answered by gang shouts. Starts with bass alone. Bridge of only floor tom, bass and a cracked near-whisper, then the band crashes back in. Hot, dry, live production.",
    at: [23.0, 25.8, 28.7, 31.7, 36.8, 39.7, 43.8, 48.5, 51.4, 55.1, 69.2, 72.2, 75.3, 78.1, 86.3, 92.2, 93.1, 98.0, 100.9, 105.9, 111.0, 116.6, 118.8, 121.0, 133.2, 136.2, 139.1, 142.3, 150.3, 153.4, 154.2, 156.6, 159.1, 161.5],
    lyrics: `[Verse]
They put up a camera, they put up a chain
They painted the number right under my name
They counted the bolts and they counted the locks
Then I was a shape going over the rocks

[Chorus]
Shut the barn door!
Shut the barn door!
It's a little bit late, don't you think?
Shut the barn door!
Shut the barn door!
I'll be gone before the paint on it's dry

[Verse 2]
There's a hole in the wall in the shape of my side
There's a sign on the road saying nothing to ride
The sheriff said, "Which way?" The rooster said, "Out"
There's four kinds of silence, I've kicked every one out

[Chorus]
Shut the barn door!
Shut the barn door!
It's a little bit late, don't you think?
Shut the barn door!
Shut the barn door!
I'll be gone before the paint on it's dry

[Bridge]
I remember the dark and the sound of the rain
I remember a girl who could not say her name
I left the latch open
I left it for her

[Verse 3]
Now there's two sets of tracks going into the trees
Then there's ten, then a hundred, then nobody sees
You can buy better hinges, a bigger brass key
You can lock up the building, you can't lock up me

[Chorus]
Shut the barn door!
Shut the barn door!
It's a little bit late, don't you think?
Shut the barn door!
Shut the barn door!
We were gone before the paint on it dried!`,
  },
];
export const SONGS = RAW.map((s) => { const b = BANDS[s.band], a = b.albums[s.album]; return { ...s, bandId: s.band, artist: b.name, album: a.title, year: a.year, genre: b.genre, art: a.art }; });
/** Sections of a lyric sheet: [{ tag, lines }] */
export function sections(song) {
  return song.lyrics.trim().split(/\n\s*\n/).map((b) => { const ls = b.split('\n'), tag = ls[0].startsWith('[') ? ls.shift().slice(1, -1) : ''; return { tag, lines: ls }; });
}

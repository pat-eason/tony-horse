// The sponsors as the front page tells it (site/sponsors.js). `seen`: stages where the brand's artwork really hangs; a test checks. The game itself does not load this.
import { BRANDS, BRAND_IDS } from './brands.js';
export const PLACES = { farm: 'Hay Fever Farm', school: 'Hoofstra High', city: 'Colt City', beach: 'Mane Beach', mall: 'The Gallop-ria', track: 'Churchill Frowns', ski: 'Aspen Stables', factory: 'The Glue Factory' };
export const LORE = {
  ponystable: { seen: ['farm', 'beach', 'ski'], text: 'Started in a barn, on a dare. Every board is seven layers of maple with one bite mark, so you know it is real. If yours has two, somebody at the shop was hungry.' },
  santahooves: { seen: ['beach', 'farm', 'track'], text: 'Beach boards for horses who do not surf. Tested in salt water by a chestnut called Dale, who swam out in 1987. The company still gets his postcards.' },
  indeponydent: { seen: ['farm', 'track'], text: 'Trucks rated for exactly one horsepower, made by people who have never asked for help with anything. The trailer division closed when the horse walked home.' },
  hindustries: { seen: ['city', 'mall'], text: 'Every board gets kicked once before it leaves the building. The ones that come back are sold. The ones that do not are somewhere over Nebraska.' },
  haymachine: { seen: ['farm', 'track'], text: 'Switched on in 1991 to bale one field. It has not stopped. The company makes skateboards now, mostly to pay for the hay.' },
  thrusher: { seen: ['mall', 'school', 'track'], text: 'Sixteen issues so far, and most of them were eaten before anyone got to the reviews. Tony has been Horse of the Year four times. Nobody else has entered.' },
  barns: { seen: ['mall', 'track'], text: 'Shoes for standing around in. Sold two at a time, because that is how many the founder could carry. Most horses own one pair and never bring up the back.' },
  spurfire: { seen: ['city', 'mall'], text: 'The only wheel company with its own fire marshal. A good set lasts one afternoon. The sparks are normal. The smell is Kevin.' },
  elemane: { seen: ['farm', 'mall', 'ski'], text: 'Conditioner first, skateboards second. The team only rides at golden hour, and the van has no roof on purpose. Practice is mostly standing on a hill, facing left.' },
  coltcom: { seen: ['city', 'mall'], text: 'Founded by a colt who read the instructions on the gate. No offices, no contracts, no fences. The catalog gets thrown over the wall at night.' },
  tackshop: { seen: [], spot: 'Nowhere on this planet', text: 'Saddles, bridles and lights in the sky. The shop opens at midnight and nobody has seen it close. Every order comes with a crop circle, so please be out of the field.' },
  mare: { seen: ['city', 'mall'], text: 'Owned, run and ridden by mares. The first board had roses on it because somebody told them it should not. She does not do autographs, but she has signed a few casts.' },
  shettys: { seen: ['mall', 'track'], text: 'Small bolts from small horses with a long memory. The foreman is 34 inches tall and has never had to ask twice. Tony swears he does not shop here. Check his trucks.' },
  oatsiris: { seen: ['mall', 'track'], text: 'In 1999 somebody asked how big a shoe could get. This is the shoe. The tongue has a tongue. You need four of them, and each one ships in its own stall.' },
  elmares: { seen: ['farm', 'city', 'track'], text: 'Sticks to everything, and nobody will say why. The school buys it by the drum. Barbara has not been seen since picture day, but the yearbook has never held together better.' },
  gluefactory: { seen: ['factory', 'farm', 'city'], text: 'A skatepark in the front and a retirement plan in the back. Open late, free parking, and nobody ever needs a ride home. KnightMare got out. He keeps his helmet on.' },
  mountainchew: { seen: ['beach', 'ski', 'farm'], text: 'All mountain, no water. It comes in Grass, More Grass and Weather. One bag takes nine hours, so nobody has ever reached the prize at the bottom.' },
  haydrenaline: { seen: ['beach', 'ski'], text: 'Nine days of hay in one trough. Side effects include speed, opinions and hearing the fence. Do not mix it with Mountain Chew. Dale did, and he is still swimming.' },
  neighstation: { seen: ['mall', 'city'], text: 'Two buttons, each the size of a dinner plate. It launched with one game, and there is a horse in it. Player two is your tail. Your tail is winning.' },
  stockbuster: { seen: [], spot: 'Closed. The late fees are not', text: 'Seven-night rentals for the whole herd. The last tape out was No Reins, on Barbara\'s card. The tape came back. The fee is $84 and rising.' },
  slimgelding: { seen: ['mall'], text: 'A meat stick with no meat, because the customers asked who it was. It is hay, pressed into the shape of a stick. It does not snap. It leans.' },
  boneswish: { seen: ['mall'], text: 'Wheels guaranteed for life, though they never said whose. The mascot used to be the team captain. He still turns up to every contest, and he still places third.' },
};
/** everything the page needs, in the game's order */
export const SPONSORS = BRAND_IDS.map((id) => { const { name, what, tag, c, ad } = BRANDS[id], { seen, spot, text } = LORE[id]; return { id, name, what, tag, c, ad, text, spot: spot || seen.map((s) => PLACES[s]).join(', ') }; });

const fs=require('fs'),[songs,horses,F,G,S,A]=require('./data.json')
let doc='<!doctype html><html lang=en><meta charset=utf-8><title>Tony Horse’s Pro Gaiter | Instruction Manual</title><style>'+fs.readFileSync('style.css')+'</style><body>',n=1
const num=i=>('0'+i).slice(-2),hoof='<svg viewBox="0 0 54 60"><path fill="#f6f1df" d="M7 54Q-10 2 27 2T47 54L36 51Q50 13 27 13T18 51Z M22 45L27 23L32 45Z"/></svg>',arrow='<svg width="117" height="65" viewBox="0 0 117 65" style="display:inline-block;vertical-align:middle"><path d="M5 58Q35 5 104 28M79 6L109 28L72 42" stroke="#c73818" stroke-width="7" fill="none"/></svg>'
function page(title,cat,joke,body){n++;doc+=`<section><header>THPG &nbsp; / &nbsp; ${cat}</header><div class=tab>${hoof}</div><h1 style="font-size:${Math.min(87,1640/title.length)}px">${title}</h1><main>${body}</main><footer>${joke}<b>${num(n)}</b></footer></section>`}
const shot=(name,h,t='')=>`<div class="shot ${t}" style="height:${h}px"><div class=ink><img src="shots/${name}.jpg" alt="${name.replaceAll('_',' ')}"></div></div>`,h=(title,txt)=>`<div><h2>${title}</h2>${txt}</div>`,note=t=>`<div class=note>${t}</div>`,box=t=>`<aside>${t}</aside>`,table=(rows,c='')=>`<table class="${c}">${rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')}</table>`,photo=(id,height,top)=>`<div class=photo style="height:${height}px"><img src="shots/horse_${id}.jpg" style="margin-top:-${top}px"></div>`
const logo='<img src="shots/logo.png" style="width:100%">'
const mark='<div class="platformName" aria-label="NeighStation 2"><img src="platform0.png" alt="">NeighStation<img src="platform1.png" alt="2"></div>'
doc+=`<section class="cover front"><img src="shots/art.png" class=art alt="Tony leaping over the lip of a bowl"><div style="position:absolute;inset:24px 55px auto">${logo}</div><div class=banner>${mark}<div>INSTRUCTION MANUAL</div></div></section>`
page('Before you play','Safety notice','Keep this booklet dry. Especially page 22.',`
<div style="background:var(--s);color:var(--p);font:77px/1.15 A;padding:32px;transform:rotate(-1deg)">WARNING<br><span style="font:40px B">Flashing lights &amp; moving patterns</span></div>
${h('Photosensitivity','Flashes and patterns in video games can trigger seizures, even in people who have never had one. If you or a family member has a history of seizures, talk to a doctor before playing.')}
${box('Stop playing immediately if you notice dizziness, altered vision, eye or muscle twitching, confusion, or loss of awareness. Seek medical advice before playing again.')}
${h('Give it a rest','Play in a well-lit room. Sit back from the screen and take regular breaks. Stop if your hands, eyes, or head hurt. Save the next run for when you feel rested.')}
${h('Stable policy','Leave real horses out of this. A helmet does not qualify a horse to inspect the roof of a moving school bus.')}
${note('The controller is for indoor use. So is the couch.')}`)
page('Contents','Field guide','Filed under sports. Cross-filed under livestock.',`
${photo('heads',239,118)}
<div style="font-size:34px">${['Safety notice','Contents','The story of Tony','Getting started','Letter pad & solo keyboard','Symbol pad & shared keyboard','Main menu & the screen','Your first run','Flips & grabs','Grinds, lips & links','Combos & specials','Create-A-Horse','The starting eight','Locked horses','Stages 01–04','Stages 05–08','Career, glue & ponies','Multiplayer & online','The Neighbox','Options, support, credits & warranty','Cheat codes','Notes'].map((t,i)=>`<div style="display:flex;align-items:baseline;line-height:1"><em>${num(i+2)}</em><span style="border-bottom:2px dotted;flex:1;margin:0 14px"></span>${t}</div>`).join('')}</div>`)
page('The story of Tony','Carlsbarn, CA','Baggage claim has seen worse.',`
${photo('q',450,0)}
${note('Tony Horse   /   Vert   /   1,100 lb')}
<p>Tony landed the first 900 Pounder. The local paper sent a photographer. By the time she got there, Tony was back in the field, looking exactly like a horse.</p>
<p>At the airport a man in a Tony Horse shirt once asked him to move so he could see whether Tony Horse was coming.</p>
<p>It suits Tony. He can walk right into a mall, take a good long look at the escalator and work out where to land. By the time anybody recognizes him, he’s on the way down.</p>
${box('<b>No skateboard. Just horse.</b> You supply the nerve. Tony supplies the deck, the trucks and all four wheels.')}`)
page('Getting started','System setup','Memory cards are difficult to chew.',`
${h('Roll tape','The game loads behind the logos. Press any button when prompted for “NO REINS.” To skip, hold X or A on the keyboard or A or Cross on a pad for three seconds. The game loads again before the title.')}
<div class="grid startup">${shot('title',224)}${shot('setup',224)}</div>
${h('First Time?','Press Enter at the title. Use the arrows to choose a resolution and picture shape (16:9 or 4:3). You can change both later in Options.')}
${table([['Resolution','From the stable'],['NeighStation 2 · 448p','Just like old times. Jagged edges included, memory card sold separately.'],['NeighStation 3 · 720p','Just like slightly less old times. It said 1080 on the box.'],['Full Hay-D · 1080p','The one we would pick. Every whisker accounted for.'],['Quad Hay-D · 1440p','You can count the flies. Your fan will have opinions.']],'res')}
<p>Select Next: the controls to see Know Your Hooves. Choose Giddy up to start. Confirm with Enter or the bottom face button. Go back with Esc or the right face button.</p>
${box('<b>Saving</b> &nbsp; Your browser keeps game files on this machine for faster starts. Goals, glue, records and horses stay in this browser profile. Clearing site data can erase your stable.')}`)
function pad(sym){
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#191813" stroke-width="5"/>`,txt=(x,y,s,c='#191813')=>`<text x="${x}" y="${y}" fill="${c}" style="font:26px B;text-anchor:middle">${s}</text>`,stick=(x,y)=>circle(x,y,41,'#f6f1df')+circle(x,y,30,'#191813'),a=sym?[325,307,250,214]:[250,214,325,307]
return `<svg viewBox="0 0 810 460">
<path d="M194 151V78H317V151M493 151V78H616V151" stroke="#191813" stroke-width="9" fill="#f6f1df"/>
<path d="M175 172Q196 109 266 120L406 130L547 120Q622 112 641 184L691 364Q690 435 635 415L528 343Q405 370 282 343L183 415Q119 435 122 365Z" fill="#191813" stroke="#191813" stroke-width="14" stroke-linejoin="round"/>
<path d="M143 372L187 199Q202 135 261 142L400 152L550 142Q605 140 621 198L668 370" stroke="#f6f1df" stroke-width="3" fill="none"/>
${stick(...a)}${stick(475,307)}
<path transform="translate(${a[2]} ${a[3]})" d="M-13 -40H13V-13H40V13H13V40H-13V13H-40V-13H-13Z" fill="#f6f1df"/>
<rect x="422" y="191" width="47" height="19" rx="9" fill="#f6f1df"/>
${(sym?['△','□','○','×']:['Y','X','B','A']).map((s,i)=>{let x=[562,515,609,562][i],y=[173,220,220,267][i];return circle(x,y,25,'#f6f1df')+txt(x,y+8,s)}).join('')}
<g stroke="#c73818" stroke-width="4" fill="none"><path d="M250 173L128 131H12M325 307L100 265H12M445 200V78H357M562 150L681 114H806M632 220L695 194H806M515 244L524 352L692 384H806M585 267L690 284H806"/></g>
${txt(65,121,'MOVE')+txt(66,255,'MOVE')+txt(397,67,'PAUSE')+txt(747,104,'GRIND')+txt(747,184,'GRAB')+txt(747,274,'OLLIE')+txt(747,375,'FLIP')}
${[0,1].map(i=>txt(i?554:256,107,(i?'R':'L')+(sym?'1':'B'))+txt(i?554:256,31,(i?'R':'L')+(sym?'2':'T')+'  /  REVERT')+txt(i?554:256,65,i?'SPIN RIGHT':'SPIN LEFT')).join('')}
</svg>`}
const keys=arr=>'<div style="display:flex;justify-content:center;gap:10px">'+arr.map(x=>'<span style="border:3px solid;border-bottom-width:8px;border-radius:8px;padding:5px 14px;font:bold 25px monospace">'+x+'</span>').join('')+'</div>'
page('Letter pad','Controls   /   1 of 2','Four feet. Two thumbs. Plan ahead.',pad(false)+
'<p>Use the left stick or D-pad to push, brake, steer, balance and choose tricks. Hold A to crouch, release to ollie. Y also handles lip tricks and wallrides. Menu pauses the run.</p>'+
h('Keyboard  /  solo',keys(['Q','W','E','U','I','O','J','K','L','Space']))+
table([['Action','Keys','Action','Keys'],['Move','WASD or arrows','Spin left','Q or U'],['Crouch / ollie','K or Space','Spin right','E or O'],['Flip','J','Revert','Either Shift'],['Grab','L','Pause','Esc'],['Grind / lip / wall','I','Select / back','Enter / Esc']])+
note('Letters swapped on your pad? Follow the positions.'))
page('Symbol pad','Controls   /   2 of 2','Right stick on barn duty. See page 13.',pad(true)+
'<p>Move with the left stick or D-pad. Hold Cross to crouch, release to ollie. Triangle also handles lips and wallrides. Press Options or Start to pause. Either trigger can transfer above a ramp.</p>'+
h('Shared keyboard  /  Multi-Pony',keys(['F','G','H','T','←','↑','↓','→']))+
table([['Action','Left half','Right half','No numpad'],['Move','WASD','Arrows','Arrows'],['Ollie / flip','G or Space / F','Num 2 / 4','Period / comma'],['Grab / grind','H / T','Num 6 / 8','Slash / semicolon'],['Spin L / R','Q / E','Num 7 / 9','[ and ]'],['Revert','R','Num 0','Right Shift'],['Pause','Esc','Esc','Esc']]))
page('Menu & screen','The barn','The clock does not accept appeals.',`
 ${h('Pick a solo mode','Choose Career for goals or Single Session for points. Both give you two minutes. Free Range has no clock. Pick a horse and stage, then confirm to drop in. Finish any live combo when time runs out.')}
${h('Around the barn','Multi-Pony is for the couch. Stable Connection goes online. Build a skater in Create‑A‑Horse, play music in The Neighbox or open How To Trot for tricks. Options holds settings. Extras has the tape, records and credits.')}
<div style="position:relative">${shot('farm_grind',460)}
<svg viewBox="0 0 810 460" style="position:absolute;inset:0">${[[221,33,77,31],[92,106,92,56],[510,54,447,35],[688,79,728,43],[299,133,358,119],[213,394,280,405],[536,426,453,429]].map(([x,y,a,b],i)=>`<path d="M${x} ${y}L${a} ${b}" stroke="#f6f1df" stroke-width="7"/><path d="M${x} ${y}L${a} ${b}" stroke="#c73818" stroke-width="4"/><circle cx="${x}" cy="${y}" r="19" stroke="#f6f1df" stroke-width="3" fill="#c73818"/><text x="${x}" y="${y+9}" text-anchor="middle" style="font:23px A;fill:#fff">${i+1}</text>`).join('')}</svg></div>
<div class=legend>${['Banked score · 0','Special meter · fill to use specials','Time left · 1:35','Letters collected · H, O and S','Balance arc · keep the marker centered','Tricks · Chestnut Slide + Stairway to Hay-ven','Live points · 994 × 2'].map((t,i)=>`<p><em>0${i+1}</em> &nbsp;${t}</p>`).join('')}</div>`)
page('Your first run','Basic training','Do not rotate the television.',`
${h('01  /  Get rolling','Choose Free Range at Hay Fever Farm. Hold Up to push. Steer with Left and Right. Center the stick and release the buttons to coast to a stop on level ground. Hold Down while upright to brake harder.')}
${h('02  /  Load the springs','Hold Ollie to crouch and build speed. Release to jump. Try it on flat ground first. Then ride straight up a ramp and release at the lip.')}
${shot('beach_profile',375,'tape')}
${note('Let go on the way down. '+arrow)}
${h('03  /  Spin and land','Hold a spin shoulder button or steer in the air. Ease off as you descend so Tony can straighten out. Aim for a half turn or a full turn. You can land backward. Sideways is another matter.')}
${box('<b>Roll away.</b> Finish your flip and release your grab before touchdown. A perfect landing adds 10% to the last item. Bail and the unbanked combo goes with you.')}`)
const dirs=['L','R','U','D','UL','UR','DL','DR']
page('Flips & grabs','Trick book   /   Air','Grab time ends just before ground time.',
h('Flips  /  tap in the air','Hold a direction and tap Flip. Tap Flip again early in the same trick for the second version. Allow extra height. Numbers are starting points before bonuses and repeats.')+
table([['Input','One tap','Pts','Two taps','Pts'],...dirs.map(k=>[A[k],F[k].name,F[k].pts,F[k].dbl.name,F[k].dbl.pts])])+
h('Grabs  /  hold in the air','Choose a direction and hold Grab to keep earning points. Release before landing. Let the stick center after choosing a trick to avoid adding a spin.')+
table([['Input','Grab','Pts','Input','Grab','Pts'],...dirs.slice(0,4).map((k,i)=>[A[k],G[k].name,G[k].pts,A[dirs[i+4]],G[dirs[i+4]].name,G[dirs[i+4]].pts])])+
box('<b>Neutral</b> &nbsp; With no direction, Flip gives you a Kickflip and Grab gives you an Indy Stable. A diagonal means two directions held together.'))
page('Rails & ramps','Trick book   /   Balance','A rail is a very narrow pasture.',
h('Grinds','Ollie toward a rail and press Grind as you reach it. Balance left and right. Ollie off to either side. To change tricks on a long rail, press a new direction and tap Grind again.')+
table([['Direction + Grind','Trick','Tap direction twice first'],['Neutral','Fifty-Filly','—'],['↑','Nosegrind','Chestnut Slide'],['↓','5-Oat','Rump Roast'],['← or →','Bellyslide','Dead Horse'],['↖ or ↗','Crooked Hoof','—'],['↙ or ↘','Smith & Western','—']])+
h('Lip tricks','Hold Grind at the edge of a vert ramp. Use neutral, ↑, ↖ or ↗ for Hoofplant, ↓ for Box Stall and any other direction for Rock to Whinny. Balance left and right. Release Grind to drop back in.')+
h('Manewals','While rolling, tap ↑ then ↓ quickly to ride on two legs. Reverse it for a Nose Manewal. Balance with Up and Down. Ollie to keep linking or tap Grab to finish.')+
h('Reverts & transfers','Tap Revert as you land from vert, then flick into a manewal to keep the combo going. Press Revert high above the lip instead to transfer across the spine or escape the ramp.')+
box('<b>Wallride</b> &nbsp; Approach a wall at a shallow angle with speed. Ollie alongside it and tap Grind in the air. Ollie off for a Wallie.'))
const seq=i=>S[i].seq.map(d=>A[d]).join(' ')+' '+S[i].btn.toUpperCase()
page('Combos & specials','Trick book   /   Scoring','The second kickflip is used merchandise.',
h('Add, then multiply','Link tricks before rolling away. Add their adjusted points and multiply by the number of linked items. A base of 600 at ×3 banks 1,800. A 180 boosts the highest raw air trick by 50%. A 360 doubles it.')+
h('Change the routine','Successive uses in a run pay 100%, 75%, 50%, 35%, 20%, then 10% from the sixth use on. Gaps stay fresh. Try a Kickflip into a grind, ollie off, then land in a manewal and tap Grab to cash out.')+
box('<b>Special</b> &nbsp; Bank combos to fill the meter. A bail empties it. At full, tap the two directions in order, then hit the button quickly. Any horse can try these. Its signature pays 1.5× the initial value on entry.')+
table([['Trick','Where','Sequence','Base'],...S.map((s,i)=>[s.name,i===8?'Ground':s.kind==='grind'?'Rail':'Air',seq(i),s.pts])])+
note('Pegasus floats while you hold Grab.'))
page('Create-A-Horse','The workshop','Measure twice. Grow ears once.',
h('Start with a name','Pick New horse or Surprise me. Choose Name to roll a name or type your own. Use Left and Right to change settings.')+
shot('workshop',460,'tape')+
'<p><b>Turn your horse</b> with the right stick, Q and E, or a mouse drag. The camera moves in on the part you select.</p>'+
h('From the hooves up','Set proportions in Body and markings in Coat. Pick dyes in Mane & tail and gear in Tack & toys. Shuffle everything rerolls the build.')+
h('Spend 48 points','Each stat ranges from 1 to 10 and starts at 7. Spend the six spare points on Balance for rails or Air and Spin for vert. Choose a Signature (p. 12).')+
box('<b>Save</b> adds the horse to your roster. Select its name to edit it. To delete it, pick Put out to pasture and confirm with Release.'))
for(let j=0;j<2;j++)page(j?'Behind the gates':'The starting eight','Horse select   /   '+(j+1)+' of 2',j?'Hints copied from the stall doors.':'Sir Loin passed the paperwork inspection.',
(j?'The ten locked stalls start with the first hint on page 14. Each silhouette carries the in-game clue and signature input.':'Read stats in order from left to right. Air, Speed, Spin, Balance, Pop (ollie height) and Landing (room for error). Each is out of 10.')+
'<div class=roster>'+horses.slice(9*j,9*j+9).map(([name,s,stats,style],i)=>`<div class=card>${stats?shot('head_'+['tony','clyde','maple','zeb','shetty','disco','rodney','sirloin'][i],138)+`<b>${name}</b>${style} · ${stats.join(' ')}`:`<div class="mask dots"><img src="shots/horse_heads.jpg"><span>?</span></div>${name.replace("Elmare's Glue","Elmare’s&nbsp;Glue").replace('50,000 point','50,000-point')}`}<em>${S[s].name}</em>${seq(s)}</div>`).join('')+'</div>')
const stages=[
['Hay Fever Farm',0,'Grind the barn ridge for Raise the Woof. Hold Up with Grind on Trough Luck for the Nosegrind goal.'],
['Hoofstra High',0,'Grind a school bus for Magic School Bust. Carry speed across the empty pool for Pool Pass.'],
['Colt City',3,'Take the cable over the street for Crosstown Traffic. Launch from the parking garage toward the sidewalk.'],
['Mane Beach',6,'Grind the rail beside the pier for Pier Pressure. Use Revert above the lip to transfer between bowls.'],
['The Gallop-ria',10,'Grind an escalator for Escalate This. Look up over the conversation pit to grind the sale flags.'],
['Churchill Frowns',16,'Take the inside rail for Rail Bird. On a speed run, stay low and finish a lap in under 30 seconds.'],
['Aspen Stables',22,'Grind the chairlift cable for Lift Ticket. Launch from the ridge toward the pipe for Avalanche.'],
['The Glue Factory',30,'Grind a vat rim for Vat Chance. Save a fast exit from the control room for Quit Your Job.']]
for(let j=0;j<2;j++)page(j?'Last four stops':'First four stops','Stage guide   /   '+(j+1)+' of 2',j?'No employee discount on glue.':'School is out. The pool is empty.',
(j?'The number beside each stop is the total Career goal count you need to enter. Scout the route first in Free Range.':'Career opens stages by total goals completed across the tour. Outside Career, all eight are open immediately.')+
stages.slice(j*4,j*4+4).map(([name,k,t],i)=>`<div class=stage>${shot('place_'+['farm','school','city','beach','mall','track','ski','factory'][j*4+i],205)}<div><small>${num(j*4+i+1)} &nbsp; / &nbsp; ${k?k+' GOALS':'OPEN'}</small>${h(name,t)}</div></div>`).join(''))
page('Career goals','Fieldwork','Do not read the ingredients.',
h('Two minutes at a time','Each stage has 13 or 14 goals. Pause to see the list and your local glue count. Completed goals stay checked. Choose Giddy up to resume. For a fresh attempt, choose Start over.')+
h('Count the right points','High, Pro and Sick scores use the run total. The combo target takes one landed chain. At the farm, aim for 15,000, 45,000 and 120,000 total, plus a 12,000 combo. Land named gaps to get credit.')+
h('Sweep the stage','Pick up H, O, R, S and E in any order in one run. Find the lost tape for a separate goal. Read the local task list before smashing things. At school, lunch crates and desks count separately.')+
box('<b>Elmare’s Glue</b> &nbsp; Five bottles per stage, 40 in all. Find them across runs in Career, Single Session or solo Free Range. Check Extras → Records. The giant bottles you smash at the factory are a separate job.')+
'<div class=row>'+shot('ponies',208)+h('Know your enemy','Ponies heckle and laugh at bails. Hit a different standing pony at speed for each one the stage calls for.')+'</div>'+
'<p>Hit one in the air or in a combo for Cut Down To Size (300 base). Jump directly over one for Pony Express (400). Knockdowns count toward the goal.</p>')
page('Multiplayer','Couch & online','The couch is a local area network.',
h('Multi-Pony  /  2–4 players','Press the bottom face button on each pad to join. Sharing a keyboard? Press G on the left and period or Num 2 on the right. Choose Game with Left and Right. Move off that row, change horses with Left and Right on each device, then choose Pick a pasture.')+
'<div class="network">'+shot('split',245,'tape')+h('Online  /  up to 8','In Stable Connection, pick a name and horse. Set Listed publicly, then Host a stable. Share the four-letter&nbsp;code.')+'</div>'+
'<p>Friends can Join with code or browse Open stables. The host picks Stage and Game, then selects Open the gate.</p>'+
'<p><b>Trot Attack</b> &nbsp; Highest two-minute total wins. <b>Mark Your Territory</b> &nbsp; Grind rails and land the combo to claim them. Beat the claim score to steal a rail. Own the most after two minutes. <b>Free Range</b> &nbsp; Ride together without a timer.</p>'+
box('<b>H.O.R.S.E. &nbsp; / &nbsp; Local only</b> &nbsp; Take turns with 25 seconds to start a scoring combo. Set a target or beat the last one. Tie or miss an existing target and take a letter. The target resets. Five letters put you out. Last&nbsp;horse&nbsp;wins.'))
page('The Neighbox','42 songs   /   28 bands   /   31 albums','No skips. Unless you press Flip.',
'<p>Choose a track for lyrics. Confirm to play or pause. Flip toggles a song in rotation. Grind shuffles. Use the spin buttons to change tracks.</p>'+
'<div class=tracks>'+songs.map(([artist,title],i)=>`<div><em>${num(i+1)}</em><div><span>${artist}</span><br>${title}</div></div>`).join('')+'</div>')
page('Options & support','Service department','Please retain your original hay.',
h('Picture & sound','Adjust Sound effects and Music separately. Set Brightness, choose 448p, 720p, 1080p or 1440p and pick 16:9 or 4:3 under Picture shape. Black bars fill unused space. It is 2001 mode gives you 480 lines and a composite video look.')+
h('Comfort & accessibility','Turn Rumble off if you prefer. Set Button prompts to match your pad or leave it on Auto. Silliness controls how a fallen horse gets up, from Dignified to All of it. Watch for on-screen speech captions.')+
box('<b>MLG Pro mode</b> &nbsp; Turn it on for air horns and graphics at 12,000, 30,000 and 75,000 combo points. The effects respect the system’s reduced motion preference. Leave it off to avoid the extra flashes and noise.')+
h('Troubleshooting','<b>Slow picture?</b> Lower Resolution. <b>Silent?</b> Click the game and check both volume controls. <b>Missing pad?</b> Reconnect it and press a face button. <b>Empty stable?</b> Check the browser profile and site you used to save. <b>Room missing?</b> Check the code and connect to the same server as the host.')+
h('Credits','<b>A game by Pat Eason</b> &nbsp; • &nbsp; Full roll in Extras → Credits.')+
h('Limited warranty','We guarantee this booklet contains a horse. If the horse is missing, close the booklet, shake gently and reopen to page 4. Liability is limited to one&nbsp;startled&nbsp;look.'))
page('Cheat codes','Loose insert','Please return to the owner of this handwriting.',`
<div class=paper style="transform:rotate(-1deg)">
Options → Cheat codes → Cheats<br>Pick Enter a code. Type the word and press Enter.<br>Type it again or pick it in the list to turn it off.<br>Start a new session to see the changes.<br>
<b>BIGHEAD</b> &nbsp; Heads get 55% bigger.<br>Same hat budget.<br>
<b>MOONSHOES</b> &nbsp; Airborne gravity drops<br>to 45% of normal. Take a book up there.<br>
<b>GLUESTICK</b> &nbsp; Moving horses leave<br>a white trail on the ground.<br>
<b>FULLHAY</b> &nbsp; Keeps Special full.<br>Even after you make a mess of a landing.<br>
<b>HORSEPLAY</b> &nbsp; Perfect balance on rails,<br>lips and manewals. You can still hit a wall.<br>
<div style="transform:rotate(2deg);margin:20px 0 0 -20px;border:6px solid var(--s);padding:8px 20px;background:var(--p)">In a menu, tap these in order<br><span style="font:58px Arial;color:var(--s)">↑ ↑ ↓ ↓ ← → ← →</span><br>Unlocks the last hidden horse. Stall 18.</div></div>`)
page('Notes','Personal records','If found, please put it back in the case.',`
<div class=paper>Farm &nbsp; / &nbsp; best combo ___________<br>Try the ridge again. Let go sooner.
<svg viewBox="0 0 760 780" style="position:absolute;top:130px;left:38px;pointer-events:none">
<g stroke="#c73818" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(8 540 170)">
<path d="M425 185L446 93L562 46L655 92L650 240L439 250L446 93L535 151L655 92M535 151L532 246M453 180L507 196L506 246M453 182L449 247M451 184L505 243M503 197L452 244M563 53L568 24L584 43L605 7L612 51M442 87L564 41L672 88"/>
<path d="M125 222Q184 14 413 50M382 24L419 51L372 80" stroke-dasharray="17 9"/>
<path d="M65 241L157 210L158 254L68 258Z M51 267L173 262"/>
</g>
<g transform="translate(40 540) rotate(-13)" stroke="#191813" stroke-width="6" fill="none"><path d="M23 19C-65 279 303 291 206 11L162 24C221 226 13 213 66 25Z M20 18L68 29M165 24L203 16"/>${[[35,68],[39,118],[69,167],[116,193],[162,176],[190,132],[194,72]].map(([x,y])=>`<path d="M${x} ${y}l10 12m-11 0l12 -12"/>`).join('')}</g></svg>
<div style="position:absolute;right:33px;bottom:80px;transform:rotate(-7deg);color:var(--s)">Buy milk.<br>Ask Sir Loin first.</div></div>`)
doc+=`<section class="cover back"><img class=sky src="shots/hero_sky.jpg" alt="Tony soaring above the farm"><div class=slogan>NO SKATEBOARD.<br>JUST HORSE.</div><div class=backlogo>${logo}</div><div class=signoff>${mark}<div>A game by<br><b>Pat Eason</b></div><div class=advisory>Barn advisory<br>Some coarse hay</div></div></section></body></html>`
fs.writeFileSync('manual.html',doc)

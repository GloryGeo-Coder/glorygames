// The extra activities use paper, ordinary classroom objects or supplied
// observations. No account, free-text notebook or new score channel is needed.
(function(root){
  'use strict';
  const activities=[
    {
      title:'Build a paper bridge',kit:'Two equal sheets of paper, two books and a few identical folded paper weights.',
      steps:['Set two books a hand span apart on a table. Lay a flat sheet across the gap.',
        'Add paper weights one by one at the centre. Count how many stay up before the sheet bends to the table. Stop at ten.',
        'Fold the other sheet into a concertina with ridges running across the gap. Repeat with the same span and weights.'],
      labels:['Flat sheet','Folded sheet'],unit:'weights held',sample:[2,8],max:10,
      question:'How can you tell whether the folds made a difference?',
      choices:['Use a heavier load only on the folded sheet','Keep the span, paper and weights the same','Move the books closer for the second test'],correct:1,
      why:'Folds change the shape of the paper. Keeping everything else alike makes it easier to see the effect. If both held ten, you found a lower limit, not their maximum.',
      extend:'Design a model footbridge for a school route across a stream. Try shallower folds and draw where the deck bends first.'
    },{
      title:'Choose a roof for a market stall',kit:'A tray, two equal squares of plain paper and foil, two dry tissues and a spoon of cool water. Work away from electronics.',
      steps:['Lay each square over its own tissue on the tray. Keep the edges flat.',
        'Place five small drops in the middle of each square. Wait one minute.',
        'Lift both roofs carefully. Count the visible wet spots underneath. If spots merged, record one patch and note that limitation. Dry the tray.'],
      labels:['Under paper','Under foil'],unit:'wet patches',sample:[3,0],max:5,
      question:'Which extra observation would help compare roofs if wet spots merged?',
      choices:['Compare the total wet area on each tissue','Use different waiting times','Count only the dry corners'],correct:0,
      why:'A single large patch can contain more water than several small spots. Compare wet area over the same time. A dry tissue only tells you about this short test.',
      extend:'Design a stall for a Durban market during summer rain. What else would you test before choosing a roof?'
    },{
      title:'Does stirring change dissolving time?',kit:'Two clear plastic cups, equal amounts of cool water, two equal small pinches of sugar, a spoon and a timer. Do not taste the samples.',
      steps:['Put the cups on a tray away from devices. Keep the water volume and temperature alike.',
        'Add sugar to the first cup. Time how many seconds pass before no grains are visible, without stirring.',
        'Repeat in the second cup, stirring gently. Stop each trial at 120 seconds. Record 120 if grains remain and treat that time as a limit. Empty and rinse both cups.'],
      labels:['Still water','Stirred water'],unit:'seconds to clear or stop',sample:[94,21],max:120,
      question:'What does a shorter time to clear tell you?',
      choices:['The sugar disappeared from matter','The cup must hold more dissolved sugar','The grains dissolved faster in that trial'],correct:2,
      why:'Dissolved sugar is still present. Timing tests the rate. It cannot tell you the maximum amount that will dissolve. Two unfinished trials are inconclusive.',
      extend:'Repeat twice with fresh water. Does the order of the times stay the same?'
    },{
      title:'Separate colours on paper',kit:'A strip of white kitchen paper, two different washable felt pens and a shallow plastic cup of cool water. Protect the table and keep ink away from eyes and mouths.',
      steps:['Put two small ink dots side by side, about 3 cm from the bottom of the paper. Label the pens A and B.',
        'Stand the bottom edge in a little water. Keep both dots above the waterline.',
        'Watch the water rise. Remove the paper before the colours reach the top. Lay it flat and count distinct colour bands in each lane.'],
      labels:['Pen A','Pen B'],unit:'visible bands',sample:[1,3],max:20,
      question:'If you see a single band, what can you conclude?',
      choices:['The ink must contain one dye','This test resolved only one visible band','All dyes travelled different distances'],correct:1,
      why:'Some dyes move together or barely move in water. One band cannot prove purity. Several colours provide evidence of a mixture.',
      extend:'Draw the start line and water front. Which colours travelled furthest? Try a different washable pen on fresh paper.'
    },{
      title:'Model particles in equal volumes',kit:'Paper and a pencil. Each dot represents a particle with the same mass.',
      steps:['Draw two equal boxes to stand for equal volumes. Label them A and B.',
        'Scatter a few dots in A. Draw a second arrangement in B. Keep each dot the same mass.',
        'Count the dots in each box. Imagine lifting the two samples and compare their mass for the same volume.'],
      labels:['Box A','Box B'],unit:'equal-mass dots',sample:[6,12],max:100,min:1,
      question:'In this model, what makes one sample denser than another?',
      choices:['More equal-mass particles in the same volume','A brighter colour','A different order of the same dots'],correct:0,
      why:'Density compares mass with volume. Extra equal-mass dots add mass to the same volume. With equal counts the model densities match. Real particles can have different masses.',
      extend:'Double both the volume and the particle count. Explain why density stays the same.'
    },{
      title:'Balance a reaction with paper tiles',kit:'Six paper squares and a pencil. This is a model on paper only.',
      steps:['Mark four squares H and two O. Group them as two H₂ pairs and one O₂ pair.',
        'Count the separate groups before regrouping. Rearrange the tiles into H₂O groups without adding or removing any.',
        'Count the groups again. Check separately that all four H and both O tiles are still present.'],
      labels:['Before regrouping','After regrouping'],unit:'groups of tiles',sample:[3,2],max:6,min:1,
      question:'Which equation uses all the tiles and keeps the formula for water?',
      choices:['H₂ + O₂ → H₂O','2H₂ + O₂ → H₂O₂','2H₂ + O₂ → 2H₂O'],correct:2,
      why:'Three groups become two. Both sides contain four H atoms and two O atoms. Coefficients count groups. Changing the small numbers changes the substance.',
      extend:'Draw twice as many starting groups. Write the resulting equation and simplify its coefficients.'
    },{
      title:'Model dilution at a water station',kit:'Paper and a pencil. A dot represents one model unit of dissolved material.',
      steps:['Draw a 1 L container and a 2 L container. Mark equal half-litre sections.',
        'Place 12 dots evenly across the first container. Redraw the same 12 dots evenly across the second, as if water had been added.',
        'Count the dots in one half-litre section of each container. Compare equal sample volumes.'],
      labels:['From 1 L','From 2 L'],unit:'dots per half litre',sample:[6,3],max:12,
      question:'What happens when only the total solution volume doubles?',
      choices:['The amount of solute doubles','The concentration halves','The concentration stays fixed'],correct:1,
      why:'Concentration is amount divided by volume. The same 12 units occupy twice the volume. Equal half-litre samples now contain three units instead of six in this uniform model.',
      extend:'A Cape Town school models a 3 L refill station with the same 12 units. Predict the units per litre and check by drawing equal sections.'
    }
  ];
  const key='wga_science_field_v1';
  const compare=([a,b])=>a===b?1:a>b?0:2;
  function valid(a,n){return Number.isInteger(n)&&n>=(a.min||0)&&n<=a.max;}
  function clean(a,raw={}){
    raw=raw||{};
    const prediction=[0,1,2].includes(raw.prediction)?raw.prediction:null;
    const values=[0,1].map(i=>valid(a,raw.values?.[i])?raw.values[i]:null);
    const example=raw.example===true&&values.every((v,i)=>v===a.sample[i]);
    const recorded=prediction!==null&&values.every(v=>valid(a,v))&&raw.recorded===true;
    const answer=recorded&&[0,1,2].includes(raw.answer)?raw.answer:null;
    // A repeat can be in progress after a previous successful explanation.
    return {prediction,values,example,recorded,answer,pin:raw.pin===true||(recorded&&answer===a.correct)};
  }
  function load(store,grade){
    let raw;try{raw=JSON.parse(store?.getItem(key+'_'+grade)||'null');}catch{}
    return clean(activities[grade-4],raw);
  }
  function save(store,grade,entry){
    if(!store)return false;
    try{
      const value=clean(activities[grade-4],entry);
      value.pin ||= load(store,grade).pin;
      store.setItem(key+'_'+grade,JSON.stringify(value));return true;
    }catch{return false;}
  }
  function progress(A,profile,grade){
    let total=0;
    for(const m of A.missions){if(profile.completed[m.id]!==true)break;total++;}
    const path=A.missions.filter(m=>m.grade===grade).map(m=>{
      const index=A.missions.indexOf(m);
      return {m,index,earned:index<total,available:index<=total};
    });
    return {total,path,done:path.filter(r=>r.earned).length};
  }
  const api={activities,compare,valid,clean,load,save,progress};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ScienceField=api;
})(globalThis);

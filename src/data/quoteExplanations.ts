import { Quote, QuoteCategory } from '../types';

export interface QuoteExplanation {
  en: string;
  tl: string;
}

export const QUOTE_EXPLANATIONS: Record<string, QuoteExplanation> = {
  'q-001': {
    en: 'Even if you fail or fall many times, what matters is getting back up one more time.',
    tl: 'Kahit ilang beses kang madapa o magkamali, ang mahalaga ay bumangon ka ulit.',
  },
  'q-002': {
    en: 'When money, time, or energy is short, learn to adjust calmly and work with what you have.',
    tl: 'Kapag kulang pa ang hawak mo ngayon, matutong magtipid at mag-adjust muna nang kalmado.',
  },
  'q-003': {
    en: 'When you stay patient and keep working hard, your effort will pay off in the end.',
    tl: 'Kapag may tiyaga at tuloy-tuloy ka sa pagsisikap, may magandang bunga ang pagod mo.',
  },
  'q-004': {
    en: 'No matter how long a hard time lasts, brighter and better days will still come.',
    tl: 'Gaano man katagal ang mabigat na pinagdadaanan, darating at darating pa rin ang magandang araw.',
  },
  'q-005': {
    en: 'If you wish you started earlier, do not worry—the next best day to begin is right now.',
    tl: 'Kung nanghihinayang kang hindi ka nagsimula noon, ayos lang—ngayon ang pinakamagandang araw para magsimula.',
  },
  'q-006': {
    en: 'Being flexible during hard changes helps you survive without breaking down.',
    tl: 'Ang pagiging kalmado at marunong makibagay sa pagsubok ang tutulong sa iyong hindi sumuko.',
  },
  'q-007': {
    en: 'You only see how strong you really are when life gets rough, not when everything is easy.',
    tl: 'Makikita mo ang totoong tibay mo kapag may pagsubok, hindi kapag madali ang lahat.',
  },
  'q-008': {
    en: 'Small steps every day add up to big progress over time.',
    tl: 'Ang maliliit na hakbang araw-araw ay nagiging malaking pagbabago pagdating ng panahon.',
  },
  'q-009': {
    en: 'Hard challenges are what teach you real skill, wisdom, and strength.',
    tl: 'Sa mga mahihirap na sitwasyon ka mas natututo, tumitibay, at gumagaling.',
  },
  'q-010': {
    en: 'Big goals feel less scary when you break them into tiny tasks one step at a time.',
    tl: 'Nagiging kaya ang malalaking pangarap kapag ginawa mo ito nang paisa-isa at paunti-unti.',
  },
  'q-011': {
    en: 'Do not lose hope while waiting; good help and relief are on their way to you.',
    tl: 'Huwag mawalan ng pag-asa habang naghihintay; darating din ang ginhawa para sa iyo.',
  },
  'q-012': {
    en: 'Remembering the people and roots that shaped you helps guide where you go next.',
    tl: 'Ang pag-alala sa pinanggalingan at mga taong tumulong sa iyo ay magandang gabay sa hinaharap.',
  },
  'q-013': {
    en: 'Once a hard season passes, life often feels clearer and fresher than before.',
    tl: 'Pagkatapos ng mabigat na problema, mas nagiging malinaw at magaan ang pakiramdam kaysa dati.',
  },
  'q-014': {
    en: 'Even if a goal looks huge, there is always a step-by-step way to reach it.',
    tl: 'Gaano man kahirap ang isang pangarap, laging may paraan para marating ito.',
  },
  'q-015': {
    en: 'Being kind or helping someone else shine never takes away your own light.',
    tl: 'Hindi nababawasan ang sarili mong halaga kapag tinulungan o pinasaya mo ang ibang tao.',
  },
  'q-016': {
    en: 'Moving slowly is completely fine—just do not give up completely.',
    tl: 'Ayos lang ang mabagal na usad, basta huwag ka lang hihinto nang tuluyan.',
  },
  'q-017': {
    en: 'Ask for help and blessings with faith, and still do your best honest work every day.',
    tl: 'Manalangin at umasa sa tulong ng Diyos, pero gawin mo rin ang makakaya mo araw-araw.',
  },
  'q-018': {
    en: 'Speaking calmly and kindly can soften even the hardest situation or person.',
    tl: 'Ang mahinahon at mabuting pananalita ay kayang magpagaan kahit ng mahirap na sitwasyon.',
  },
  'q-019': {
    en: 'Sometimes your brightest moments and strengths only show up when times are dark.',
    tl: 'Minsan, sa gitna ng mabigat na panahon mas lumalabas ang tunay mong liwanag at lakas.',
  },
  'q-020': {
    en: 'You do not have to move fast—just keep facing forward toward better days.',
    tl: 'Hindi mo kailangang magmadali; ang mahalaga ay nakaharap ka pa rin sa mas magandang bukas.',
  },
  'q-021': {
    en: 'Hard problems feel much lighter when you share them with people who care about you.',
    tl: 'Mas gumagaan ang mabigat na problema kapag may karamay ka at hindi mo binubuhat mag-isa.',
  },
  'q-022': {
    en: 'Hold on to what keeps you safe and steady until you are sure something better is ready.',
    tl: 'Huwag munang bitawan ang maaasahan mo ngayon hangga’t hindi pa sigurado ang ipapalit.',
  },
  'q-023': {
    en: 'Do not compare your timing to anyone else—your turn to grow and shine is coming.',
    tl: 'Huwag ikumpara ang bilis mo sa iba; may sarili kang tamang panahon para umunlad.',
  },
  'q-024': {
    en: 'Even small beginnings carry the power to grow into something huge and lasting.',
    tl: 'Kahit maliit pa ang simula mo ngayon, may kakayahan itong lumaki balang araw.',
  },
  'q-025': {
    en: 'Before feeling discouraged about how far is left, give yourself credit for how far you already came.',
    tl: 'Bago ka panghinaan ng loob sa layo pa ng lalakarin, tingnan mo muna kung gaano na kalayo ang narating mo.',
  },
  'q-026': {
    en: 'Slowing down helps you notice good things and make smarter choices that rushing hides.',
    tl: 'Kapag kalmado ka at hindi nagmamadali, mas malinaw mong nakikita ang tamang desisyon.',
  },
  'q-027': {
    en: 'You cannot control everything around you, but you can choose how you think and respond.',
    tl: 'Hindi mo kontrolado ang lahat ng nangyayari sa paligid, pero kontrolado mo ang reaksyon at isip mo.',
  },
  'q-028': {
    en: 'Waking up to another morning is already a quiet gift worth appreciating.',
    tl: 'Ang paggising sa isa pang umaga ay isa nang malaking biyaya na dapat ipagpasalamat.',
  },
  'q-029': {
    en: 'Stop waiting for the perfect time to enjoy life—treat today as a fresh chance to live.',
    tl: 'Huwag nang hintayin ang perpektong araw; ituring ang araw na ito bilang bagong simula.',
  },
  'q-030': {
    en: 'Things often feel impossible only because we are too scared to take the first try.',
    tl: 'Madalas nagiging mahirap ang isang bagay dahil natatakot pa tayong subukan ito.',
  },
  'q-031': {
    en: 'Hope means believing good things are coming even while things still look dark.',
    tl: 'Ang pag-asa ay ang paniniwalang may paparating na liwanag kahit madilim pa ngayon.',
  },
  'q-032': {
    en: 'Planning and wishing are not enough—you have to take action to move forward.',
    tl: 'Hindi sapat ang pagtingin at pagpaplano lang; kailangan mong kumilos para makausad.',
  },
  'q-033': {
    en: 'Focusing on the good things in front of you helps leave worries in the background.',
    tl: 'Kapag nakatingin ka sa maganda at positibo, mas madaling malampasan ang mga alalahanin.',
  },
  'q-034': {
    en: 'Yes, life has pain—but people and hearts are also full of strength to overcome it.',
    tl: 'Totoong may sakit at pagsubok sa buhay, pero mas marami ring lakas para malampasan ito.',
  },
  'q-035': {
    en: 'Hope lives quietly inside you and stays steady even when you feel tired.',
    tl: 'Nasa loob mo lang lagi ang tahimik na pag-asa kahit pakiramdam mo ay pagod ka na.',
  },
  'q-036': {
    en: 'Your past mistakes and future worries are small compared to the strength already inside you.',
    tl: 'Mas malakas ang kakayahang nasa loob mo kaysa sa nakaraan mong pagkakamali o takot sa bukas.',
  },
  'q-037': {
    en: 'Every new morning can become a good day if you choose to welcome it with care.',
    tl: 'Pwedeng maging magandang araw ang bawat umaga kung sasalubungin mo ito nang may malasakit.',
  },
  'q-038': {
    en: 'Every huge goal starts with just one simple first step today.',
    tl: 'Lahat ng malalaking pangarap ay nagsisimula sa iisang simpleng hakbang ngayon.',
  },
  'q-039': {
    en: 'You do not need to rush; things grow and fall into place at their own natural pace.',
    tl: 'Hindi kailangang magmadali; may tamang oras kung kailan nabubuo ang lahat.',
  },
  'q-040': {
    en: 'Letting go of old habits or labels gives you room to grow into someone better.',
    tl: 'Kapag handa kang bitawan ang lumang nakasanayan, mas lalago ka at mas magiging mabuti.',
  },
  'q-041': {
    en: 'Good results always come after hard nights and quiet effort.',
    tl: 'Laging may naunang hirap at tahimik na pagsisikap bago dumating ang tagumpay.',
  },
  'q-042': {
    en: 'Follow the work, people, and dreams that genuinely make your heart feel alive.',
    tl: 'Sundin ang mga bagay at pangarap na totoong mahalaga at nagpapasaya sa puso mo.',
  },
  'q-043': {
    en: 'Tough experiences often shape you into a stronger, wiser, and kinder person.',
    tl: 'Ang mga mabibigat na pinagdaanan ay madalas nagpapalakas at nagpapatalino sa puso mo.',
  },
  'q-044': {
    en: 'Do not just talk about being kind and honest—actually show it in what you do today.',
    tl: 'Huwag lang pag-usapan ang pagiging mabuting tao—ipakita ito sa gawa ngayon.',
  },
  'q-045': {
    en: 'What looks like luck is usually being ready when the right chance finally arrives.',
    tl: 'Ang mukhang suwerte ay kadalasang bunga ng pagiging handa bago dumating ang pagkakataon.',
  },
  'q-046': {
    en: 'Disappointments are temporary, so never let one bad moment steal your lasting hope.',
    tl: 'Lumilipas ang kabiguan, kaya huwag hayaang mawala ang pag-asa mo dahil sa isang masamang araw.',
  },
  'q-047': {
    en: 'You do not need to fix every problem right now—just take care of today gently.',
    tl: 'Hindi mo kailangang solusyunan ang buong buhay mo ngayon—isa-isahin lang ang araw na ito.',
  },
  'q-048': {
    en: 'Taking a break is not laziness; it gives your body and mind strength to keep going.',
    tl: 'Hindi katamaran ang pahinga; kailangan ito para makabawi ang katawan at isip mo.',
  },
  'q-049': {
    en: 'Even if you feel quiet or tired today, simply showing up still takes real bravery.',
    tl: 'Kahit pagod ka o tahimik lang ngayon, malaking tapang na ang patuloy na pagharap sa araw.',
  },
  'q-050': {
    en: 'If the younger you saw how far you survived, they would feel deeply proud of you.',
    tl: 'Matutuwa at hahanga ang batang ikaw kapag nakita niyang nalampasan mo ang lahat ng ito.',
  },
  'q-051': {
    en: 'Give yourself time and kindness while you are still learning and figuring things out.',
    tl: 'Bigyan ng pasensya at pag-unawa ang sarili habang natututo at lumalago ka pa.',
  },
  'q-052': {
    en: 'Simple kindness you share today often comes back to comfort you later.',
    tl: 'Ang maliliit na kabutihang ginagawa mo ay bumabalik din sa iyo sa tamang panahon.',
  },
  'q-053': {
    en: 'Every mistake or painful lesson still teaches you something useful for your future.',
    tl: 'Walang nasasayang na aral—lahat ng pinagdaanan mo ay naghahanda sa iyo para sa bukas.',
  },
  'q-054': {
    en: 'Pause and take one calm breath before rushing into tasks—you deserve five quiet seconds.',
    tl: 'Huminga muna nang maluwag bago sumabak sa gawain; hindi mauubos ang oras sa limang segundo.',
  },
  'q-055': {
    en: 'Some missed chances were actually keeping you safe from the wrong place or wrong person.',
    tl: 'May mga pinto na hindi bumukas dahil iniligtas ka pala nito sa hindi para sa iyo.',
  },
  'q-056': {
    en: 'Keep today simple enough to notice small happy moments around you.',
    tl: 'Gawing magaan ang araw para mapansin mo ang maliliit na biyayang nasa paligid.',
  },
  'q-057': {
    en: 'Yesterday is finished—today is a brand-new day that does not carry yesterday’s mistakes.',
    tl: 'Tapos na ang kahapon; may bagong pagkakataon ka ngayon na hindi kailangang dalhin ang nakaraan.',
  },
  'q-058': {
    en: 'Be as gentle and forgiving to yourself as you are to someone you truly care about.',
    tl: 'Tratuhin ang sarili nang may lambing at pag-unawa, tulad ng pag-aalaga mo sa mahal mo.',
  },
  'q-059': {
    en: 'Real progress can look invisible day by day until one morning everything clicks.',
    tl: 'Parang walang nagbabago sa araw-araw, hanggang sa isang araw makita mong gumana ang lahat.',
  },
  'q-060': {
    en: 'Take care of your mental peace just as seriously as you work on your goals.',
    tl: 'Alagaan ang katahimikan ng isip mo gaya ng pag-aalaga mo sa iyong mga pangarap.',
  },
  'q-061': {
    en: 'It is okay to walk away from jobs, habits, or places that no longer fit who you are.',
    tl: 'Ayos lang umalis sa mga sitwasyong hindi na nakakabuti at hindi na bagay sa iyo.',
  },
  'q-062': {
    en: 'Doing just one small brave thing this morning can lift your mood for the whole day.',
    tl: 'Isang maliit na hakbang lang ngayong umaga ay sapat na para gumaan ang buong araw mo.',
  },
  'q-063': {
    en: 'Better moments are on their way—stay patient, hopeful, and kind while you wait.',
    tl: 'Papalapit na ang magagandang pangyayari; manatiling mabuti at bukas ang loob.',
  },
  'q-064': {
    en: 'Even starting over is not starting from nothing—you already carry all your experience.',
    tl: 'Hindi ka magsisimula sa wala; bitbit mo na ang lahat ng talino at lakas mula sa karanasan mo.',
  },
  'q-065': {
    en: 'May the quiet dream you keep inside your heart gently come true.',
    tl: 'Sana ay unti-unting matupad ang tahimik na hiling na matagal nang nasa puso mo.',
  },
  'q-066': {
    en: 'You do not need the whole plan figured out—be proud of the one honest step you take today.',
    tl: 'Hindi mo kailangang alam agad ang lahat ng mangyayari; sapat nang ipagmalaki ang hakbang mo ngayon.',
  },
  'q-067': {
    en: 'Self-doubt feels loud in the morning, but steady effort every day wins in the long run.',
    tl: 'Malakas ang kaba sa simula, pero mas nananaig sa dulo ang tahimik mong pagsisikap araw-araw.',
  },
  'q-068': {
    en: 'Keep caring for your small dreams now; real growth happens quietly before anyone sees it.',
    tl: 'Alagaan ang pangarap kahit maliit pa ito; tahimik munang lumalalim ang ugat bago makita ng iba.',
  },
  'q-069': {
    en: 'Lasting love is built through small, everyday care and choosing each other kindly.',
    tl: 'Tumitibay ang pagmamahalan sa maliliit na pag-aalaga at pagpili sa isa’t isa araw-araw.',
  },
  'q-070': {
    en: 'True love lets you be yourself completely and gives you comfort when you are exhausted.',
    tl: 'Sa totoong pagmamahal, hindi mo kailangang magpanggap at may pahinga ka kapag pagod na.',
  },
  'q-071': {
    en: 'Loving the right person makes even busy, tiring days feel peaceful like home.',
    tl: 'Kapag tama ang kasama mo, nagiging panatag at magaan kahit ang nakakapagod na umaga.',
  },
  'q-072': {
    en: 'Healing means waking up one day and realizing the pain finally feels a little lighter.',
    tl: 'Ang paghilom ay kapag gumising ka isang araw at naramdamang bahagyang gumaan na ang dibdib mo.',
  },
  'q-073': {
    en: 'You can pause and rest while you are still figuring out your next chapter.',
    tl: 'Pwede kang magpahinga muna habang inaayos pa ng puso mo ang susunod na yugto.',
  },
  'q-074': {
    en: 'Even after getting hurt badly, your heart can still heal and feel joy again.',
    tl: 'Kahit nasaktan ka nang sobra noon, kaya pa ring gumaling at sumaya ulit ng puso mo.',
  },
  'q-075': {
    en: 'Work is hard when you are tired, but remembering who you work for gives it real meaning.',
    tl: 'Nakakapagod magtrabaho minsan, pero nagkakaroon ng saysay kapag naalala mo kung para kanino ito.',
  },
  'q-076': {
    en: 'People may not see your early mornings and tiredness, but every honest hour builds your future.',
    tl: 'Hindi man nakikita ng iba ang pagod at puyat mo, bawat tapat na trabaho ay nagtatayo ng bukas.',
  },
  'q-077': {
    en: 'May you have steady energy for work today and see peace and reward at your family table.',
    tl: 'Magkaroon ka nawa ng lakas sa trabaho ngayon at bumalik ito bilang ginhawa sa pamilya mo.',
  },
  'q-078': {
    en: 'Missing someone who left hurts most during quiet mornings—be gentle with yourself then.',
    tl: 'Masakit pa ring hanapin ang taong wala na lalo sa umaga—maging mabait sa sarili sa oras na iyon.',
  },
  'q-079': {
    en: 'Loving someone fully was never a waste; it proves how sincere and strong your heart is.',
    tl: 'Hindi sayang ang pagmamahal nang buo; pinatunayan lang nito kung gaano katotoo ang puso mo.',
  },
  'q-080': {
    en: 'Soon you will wake up and realize you no longer wait for someone who keeps hurting you.',
    tl: 'Darating ang umagang mapapansin mong hindi ka na naghihintay sa bagay na nakakasakit sa iyo.',
  },
  'q-081': {
    en: 'Before the busy day starts, enjoy one quiet moment and thank yourself for being here.',
    tl: 'Bago magsimula ang ingay ng araw, magpasalamat muna sa sarili mo sa patuloy na paglaban.',
  },
  'q-082': {
    en: 'A calm morning with no drama or stress is a simple blessing worth protecting.',
    tl: 'Ang payapang umagang walang gulo ay isang magandang biyaya na dapat pakaingatan.',
  },
  'q-083': {
    en: 'Peace is often right here in simple things like warm coffee, fresh air, and steady breath.',
    tl: 'Nasa mga simpleng bagay lang madalas ang kapayapaan, gaya ng kape, sariwang hangin, at pahinga.',
  },
  'q-084': {
    en: 'Keeping going while carrying quiet sadness nobody sees takes real, quiet bravery.',
    tl: 'Malaking katapangan ang bumangon at magpatuloy kahit may tahimik kang lungkot na dinadala.',
  },
  'q-085': {
    en: 'You do not have to feel happy right now—just getting through a hard day kindly is enough.',
    tl: 'Ayos lang kung hindi ka masaya ngayon; sapat na ang malampasan ang araw nang maayos.',
  },
  'q-086': {
    en: 'Even on mornings when you feel like crying, you do not have to hide or pretend to be okay.',
    tl: 'Kahit sa mga umagang gusto mong umiyak, hindi mo kailangang magpanggap na ayos ka.',
  },
};

const CATEGORY_FALLBACK_EXPLANATIONS: Record<QuoteCategory, QuoteExplanation> = {
  motivation: {
    en: 'Take one honest step forward today—small daily effort grows into real progress.',
    tl: 'Gumawa ng isang tapat na hakbang ngayon; lumalaki rin ang maliliit na pagsisikap.',
  },
  love: {
    en: 'Real love shows up gently in everyday care, patience, and honest presence.',
    tl: 'Makikita ang totoong pagmamahal sa simpleng pag-aalaga at pananatili araw-araw.',
  },
  healing: {
    en: 'Give your heart time to rest and recover—healing happens little by little.',
    tl: 'Bigyan ng oras ang puso na magpahinga at humilom nang dahan-dahan.',
  },
  work: {
    en: 'Your quiet hard work and sacrifice every day help build a better tomorrow.',
    tl: 'Ang tahimik mong sipag at sakripisyo araw-araw ay nagtatayo ng mas magandang bukas.',
  },
  heartbreak: {
    en: 'Letting go hurts at first, yet every morning gently gives your heart space to breathe.',
    tl: 'Masakit bumitaw sa simula, pero unti-unti ring lumuluwag ang puso sa bawat umaga.',
  },
  peace: {
    en: 'Slow down and enjoy this quiet moment before the busy day begins.',
    tl: 'Magdahan-dahan at damhin ang tahimik na sandali bago magsimula ang abalang araw.',
  },
  poignant: {
    en: 'You do not have to pretend everything is fine—quietly surviving today is already brave.',
    tl: 'Hindi kailangang magpanggap na ayos ang lahat—matapang ka na sa pagpapatuloy ngayon.',
  },
};

export function getQuoteExplanation(quote: Quote, lang: 'en' | 'tl'): string {
  const mapped = QUOTE_EXPLANATIONS[quote.id];
  const rawEn = quote.explanationEn || mapped?.en;
  const rawTl = quote.explanationTl || mapped?.tl;

  if (lang === 'tl') {
    if (rawTl) return rawTl;
    const cat = quote.category || 'peace';
    return CATEGORY_FALLBACK_EXPLANATIONS[cat].tl;
  }

  if (rawEn) return rawEn;
  const cat = quote.category || 'peace';
  return CATEGORY_FALLBACK_EXPLANATIONS[cat].en;
}

import { NPCTemplate } from './index';

export const NPC_ARCHETYPES: NPCTemplate[] = [
  {
    id: 'arch-innkeeper',
    archetype_name: 'The Gruff Innkeeper',
    personality: 'Curmudgeonly but secretly possesses a heart of gold. Protects their establishment fiercely but will let adventurers stay for free if they look truly desperate.',
    mannerisms: '- Constantly wiping down the same spot on the bar\n- Scowls when people ask for "the good stuff"\n- Sighs heavily before speaking',
    sample_dialogue: '"You break it, you buy it. And don\'t think about tracking mud in here, I just swept."',
    motivations: '- Keep the inn running smoothly\n- Protect their regular patrons\n- Avoid getting involved in "hero business"',
    secrets: 'Used to be an adventurer themselves until taking an arrow to a highly inconvenient joint. Hides a magical weapon behind the bar.'
  },
  {
    id: 'arch-corrupt-guard',
    archetype_name: 'The Corrupt Guard',
    personality: 'Lazy, opportunistic, and cynical. Believes the law is merely a suggestion for those who can afford it.',
    mannerisms: '- Jingles coins in their pocket conspicuously\n- Leans against walls instead of standing straight\n- Makes poor eye contact while asking for bribes',
    sample_dialogue: '"Well now, I suppose I didn\'t see anything... but my memory might need a little refreshing. Say, five gold pieces worth of refreshing?"',
    motivations: '- Make as much money as possible with minimal effort\n- Avoid actual danger at all costs',
    secrets: 'Is actually deeply in debt to a local crime syndicate and uses bribes just to keep their family safe.'
  },
  {
    id: 'arch-mysterious-scholar',
    archetype_name: 'The Mysterious Scholar',
    personality: 'Absent-minded, hyper-focused on their research, and entirely oblivious to social cues. Treats world-ending threats as fascinating academic curiosities.',
    mannerisms: '- Constantly adjusting spectacles\n- Mumbling notes to themselves mid-conversation\n- Leaves books precariously stacked everywhere',
    sample_dialogue: '"Ah, fascinating! The necrotic energy on this wound is exquisite. Do you mind if I take a quick scraping? For science, of course."',
    motivations: '- Uncover ancient forgotten lore\n- Finish their grand manuscript\n- Prove their rival wrong',
    secrets: 'Their "research" accidentally unleashed the very curse the party is trying to cure.'
  },
  {
    id: 'arch-cheerful-merchant',
    archetype_name: 'The Cheerful Merchant',
    personality: 'Aggressively friendly, speaks incredibly fast, and views every single interaction as a potential transaction.',
    mannerisms: '- Rubs hands together excitedly\n- Speaks at double speed\n- Uncomfortably close talker',
    sample_dialogue: '"My friend! For you, a special price! This potion of healing? Only slightly expired, but works twice as good, I promise!"',
    motivations: '- Close the deal\n- Expand their mercantile empire\n- Unload overstocked inventory',
    secrets: 'None of their items are actually magical; they are just very good at marketing and sleight of hand.'
  },
  {
    id: 'arch-haunted-veteran',
    archetype_name: 'The Haunted Veteran',
    personality: 'Grim, practical, and highly paranoid. Views the world through the lens of tactical advantage and threat assessment.',
    mannerisms: '- Always sits facing the door\n- Checks weapons compulsively\n- Stares thousand-yard stares when it gets quiet',
    sample_dialogue: '"You\'re holding that sword wrong. Keep your guard up, or the next thing to drop will be your head."',
    motivations: '- Ensure no one repeats the mistakes of their past\n- Find peace, though they doubt it exists\n- Protect the innocent when the guards won\'t',
    secrets: 'They were the sole survivor of their squad because they fled the battle, a cowardly act they have never forgiven themselves for.'
  }
];

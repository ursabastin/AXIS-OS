import type { LearningModule } from "@/types/domain";

/**
 * Dedicated Stage 1 Narrative, Human Psychology & Genre-by-Genre Writing Track (S1-N1..S1-N3).
 * Unlocks in PARALLEL with Stage 1 Technical modules on Day 1 so story and engine mastery grow together.
 * Authored as genuine book-grade prose (zero lazy bullet-point shortcuts).
 */
export const STAGE1_NARRATIVE_MODULES: LearningModule[] = [
  {
    id: "S1-N1",
    stageId: "S1",
    track: "narrative",
    order: 101,
    chapterLabel: "Story Ch. 1",
    title: "Interactive Storytelling, Ludonarrative Harmony & Environmental Narrative",
    pillar: "Narrative & Worldbuilding",
    summary:
      "Learn why video games tell stories fundamentally differently than movies or novels — uniting player mechanics, spatial architecture, and environmental archaeology so the world speaks without exposition dumps.",
    lessons: [
      {
        id: "craft",
        kind: "narrative",
        label: "1. Story Craft",
        title: "Intro to Environmental Storytelling | Video Game Design",
        creator: "Game Design & Narrative",
        youtubeVideoId: "yrl1JD-LO78",
        startSec: 0,
        endSec: null,
        whyItMatters: "Teaches how to turn props, lighting, spatial ruins, and visual contrast into silent stories the player discovers rather than reads in boring lore walls.",
      },
      {
        id: "level-story",
        kind: "narrative",
        label: "2. Spatial Craft",
        title: "How Level Design Can Tell a Story",
        creator: "Game Maker's Toolkit / Level Narrative",
        youtubeVideoId: "RwlnCn2EB9o",
        startSec: 0,
        endSec: null,
        whyItMatters: "Shows how architecture, traversal friction, and level geometry carry emotional meaning directly through gameplay.",
      },
    ],
    masteryGuide: [
      {
        heading: "Why Games Are Not Movies With Playable Intermissions",
        prose: [
          "The most common mistake made by aspiring solo developers is writing a screenplay and stapling gameplay onto it. In film, the audience is a passive witness watching someone else make choices; in a game, the player IS the protagonist's hands, eyes, and moral hesitation. Whenever your cutscenes preach that a character is terrified and pacifistic while your gameplay rewards them with XP for gunning down forty guards, the brain registers a jarring fracture called Ludonarrative Dissonance — and emotional immersion snaps instantly.",
          "Great game writing achieves Ludonarrative Harmony: the core mechanic itself embodies the theme. If your story is about the crushing weight of grief, carrying a fragile object slowly across treacherous terrain communicates more truth in thirty seconds of gameplay than three pages of melodramatic voiceover. Before you write a single line of dialogue, ask: what verb does the player perform every ten seconds, and what human truth does that verb express?",
        ],
        calloutLabel: "The Rule of Playable Theme",
        calloutBody:
          "If you deleted every cutscene and every line of dialogue from your vertical slice, could a player still feel the mood, history, and central tension of your world purely through space, lighting, sound, and mechanics?",
      },
      {
        heading: "Environmental Storytelling as Forensic Archaeology",
        prose: [
          "Environmental storytelling works because the human brain is wired to complete missing patterns. When you walk into an abandoned clinic and see a child's shoe placed carefully beside a barricaded doorway, a half-drunk cup of tea gone moldy, and scratch marks on the inside — not the outside — of the closet door, you don't need a floating audio log explaining what happened. Your imagination reconstructs the tragedy in half a second, and because YOU assembled the meaning yourself, the emotion lands ten times harder than an NPC lecturing you.",
          "In Unreal Engine 5.8, structure every room around three silent layers: the Macro History (what was this building built to be in peacetime?), the Catastrophe Layer (what violent or quiet shift interrupted normal life?), and the Micro Human Trace (one intimate, specific personal detail left behind by a single person). That third layer is what turns generic 3D kitbashing into an unforgettable place.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Brainstorming world-history variations, checking lore timeline consistency, and generating background prop lists for specific eras.",
      humanMustOwn: "The core emotional thesis, ludonarrative alignment between mechanics and theme, and choosing the one intimate human detail that makes a room haunting.",
      auditChecklist: [
        "Cut any lore note that explains what the room's props and lighting already show.",
        "Verify every AI-suggested backstory connects to at least one playable mechanic or visual landmark.",
        "Remove generic AI clichés ('ancient prophecy', 'shattered realm', 'forgotten darkness') and replace them with concrete, specific human realities.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Visual Sightlines, Lighting Contrast & Attention Bandwidth",
      title: "Human Visual Cortex & GPU Lighting Working Together",
      explanation:
        "The human eye tracks high-contrast light pools, silhouettes, and warm-vs-cool color shifts before reading text. In UE 5.8, using Lumen bounce light and focal pools naturally directs attention to environmental clues with zero glowing HUD arrows.",
      keyMechanics: [
        "Value Contrast: Place storytelling props in pools of motivated light against darker framing geometry.",
        "Silhouette Readability: Players read outlines in <200ms while moving at gameplay speed.",
        "Audio Spatialization: A distant muffled radio or dripping pipe pulls curiosity around blind corners.",
      ],
      bottleneckRule:
        "Never clutter a room with 40 noisy props — visual noise destroys both GPU draw-call budgets AND the player's emotional focus.",
    },
    verificationTaskTitle: "Design a Silent Environmental Storytelling Scene Blueprint",
    verificationTaskInstructions:
      "Design one room/location for your future game using the 3-Layer method (Macro History + Catastrophe Layer + Micro Human Trace) with ZERO dialogue/cutscenes, and explain how the player's core mechanic reinforces the theme.",
    verificationRubric:
      "Concrete, atmospheric 3-layer spatial narrative with zero generic fantasy clichés and clear ludonarrative harmony between verb and theme.",
    conceptQuestions: [
      "What is Ludonarrative Dissonance, and give a concrete example of how a game's mechanics can accidentally betray its own story?",
      "Explain the 3 layers of Environmental Storytelling (Macro History, Catastrophe, Micro Human Trace) with an original example.",
      "Why does a player remember a tragedy they deduced from room clues far longer than one explained in a 2-minute lore dump?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Narrative Architecture Milestone — verified via In-App Rubric (works on Desktop & Mobile).",
    },
  },
  {
    id: "S1-N2",
    stageId: "S1",
    track: "narrative",
    order: 102,
    chapterLabel: "Story Ch. 2",
    title: "Character Psychology, Human Emotion, Flaws & Subtext Dialogue",
    pillar: "Character & Psychology",
    summary:
      "Master the deep psychological machinery that makes players cry, bond, and remember characters for decades: primal wounds, internal lies vs. external wants, moral friction, emotional cadence, and subtext dialogue that AI cannot fake.",
    lessons: [
      {
        id: "craft",
        kind: "narrative",
        label: "1. Character Craft",
        title: "Creating Strong Video Game Characters",
        creator: "Game Narrative Craft",
        youtubeVideoId: "4mgK2hL33Vw",
        startSec: 0,
        endSec: null,
        whyItMatters: "Breaks down why players bond deeply with flawed, active characters and reject flat 'cool' power-fantasy cutouts.",
      },
      {
        id: "morality",
        kind: "narrative",
        label: "2. Moral Psychology",
        title: "GDC: Asking the Hard Questions — Morality in Narrative Design",
        creator: "GDC Official",
        youtubeVideoId: "SmnbivUotfk",
        startSec: 0,
        endSec: null,
        whyItMatters: "Industry-standard GDC talk on designing genuine psychological dilemmas instead of cartoon 'saint vs. psychopath' binary meters.",
      },
    ],
    masteryGuide: [
      {
        heading: "The Four-Layer Psychological Architecture of an Unforgettable Character",
        prose: [
          "Forget shallow character sheets listing hair color, favorite weapon, and zodiac sign. Real human beings — and unforgettable fictional characters — are organized around psychological defense mechanisms built to survive a past injury. To engineer a character who feels genuinely alive, construct four interlocking layers before writing their first line:",
          "First is the Primal Wound (the Ghost): a specific past failure, betrayal, or loss that shattered how they saw the world. Second is the Internal Lie: the false survival belief they adopted to make sure that wound can never happen again ('If I never depend on anyone, nobody can abandon me,' or 'Order justifies any cruelty'). Third is the Friction between External Goal and Internal Need: what they chase throughout the plot (the Goal: recover the artifact, escape the city, win the tournament) directly collides with what will actually heal them (the Need: trusting a flawed ally, letting go of control). Fourth is the Crucible Choice at the climax: a moment where the character CANNOT achieve both their Lie and their Need — they must pay a real, irreversible price to transform, or cling to their Lie and fall into tragedy.",
        ],
        calloutLabel: "Why Flaws Create Attachment",
        calloutBody:
          "Players do not fall in love with competence; they fall in love with vulnerability under pressure. A protagonist who is terrified yet still opens the door for a companion creates ten times more attachment than an invincible quipping superhero.",
      },
      {
        heading: "Engineering Real Emotion & Writing Subtext (How to Beat AI-Slop Dialogue)",
        prose: [
          "The #1 tell of AI-generated writing is 'on-the-nose emotional narration' — characters literally announcing how they feel ('I am so angry that you betrayed my trust, Marcus! This changes everything!'). Real humans under stress almost never state their true emotion directly. They deflect, talk about trivial objects, pause, change the subject, or mask terror with brittle humor. That invisible gap between what a character SAYS on the surface and what they actually WANT or FEAR underneath is called Subtext.",
          "To engineer genuine emotion in a player — whether dread, grief, awe, or relief — obey the Law of Contrast and Restraint. Horror without moments of genuine warmth and safety becomes numb noise; sadness without earned quiet happiness beforehand feels manipulative; triumph without real cost feels weightless. Never tell the player what to feel with swelling violins and dramatic speeches. Show a character trying hard NOT to break down while calmly packing someone else's coat — and the player's own mirror neurons will supply the tears.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Stress-testing plot holes, roleplaying an opposing faction's perspective to check motivation logic, and catching accidental tone inconsistencies.",
      humanMustOwn: "Lived emotional truth, subtext, restraint, silence, and deciding which irreversible moral cost your protagonist must pay.",
      auditChecklist: [
        "Delete any line of dialogue where a character explicitly states their own emotion ('I feel scared / angry / betrayed').",
        "Check every major choice: are BOTH options defensible by a sane human under pressure? (Zero cartoon 'kick puppy vs. donate gold' choices.)",
        "Ensure your companion/antagonist has their own agenda even when the player isn't in the room.",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Human Cognitive Load, Pacing & Mirror Neurons",
      title: "The Biological Hardware Every Game Ultimately Runs On: The Player's Brain",
      explanation:
        "Before pixels ever become emotion, they pass through human working memory (limited to ~4 active chunks) and autonomic nervous system arousal curves (sympathetic tension vs. parasympathetic release).",
      keyMechanics: [
        "Cognitive Budget: Never deliver critical emotional dialogue during intense combat — working memory drops audio comprehension under high motor load.",
        "Arousal Cycling: Alternating high-tension encounters with quiet traversal/safe rooms prevents amygdala habituation (emotional numbness).",
        "Micro-Timing: A 1.2-second beat of silence before an NPC answers carries more psychological weight than an extra paragraph of dialogue.",
      ],
      bottleneckRule:
        "Playtest your dialogue scenes out loud with a timer — if an NPC talks uninterrupted for >15 seconds while the player stares at a static face, cut 60% of the words and add subtext.",
    },
    verificationTaskTitle: "Author a 4-Layer Character Profile + Subtext Dialogue Scene",
    verificationTaskInstructions:
      "Create 1 protagonist and 1 antagonist/companion using the 4-layer model (Primal Wound -> Internal Lie -> External Goal vs. Internal Need -> Crucible Choice), then write a 10-line dialogue scene where NEITHER character directly states their true emotion.",
    verificationRubric:
      "Psychological depth with genuine Goal-vs-Need friction, defensible antagonist motivation, and authentic subtext dialogue free of on-the-nose AI clichés.",
    conceptQuestions: [
      "Explain how Primal Wound, Internal Lie, External Goal, and Internal Need interlock to drive a character arc.",
      "What is Subtext in dialogue, and why do AI models typically fail at it unless explicitly edited by a human writer?",
      "Why do moral choices where both options have real human cost work infinitely better than 'good vs. evil' karma bars?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Character Psychology Milestone — verified via In-App Rubric.",
    },
  },
  {
    id: "S1-N3",
    stageId: "S1",
    track: "narrative",
    order: 103,
    chapterLabel: "Story Ch. 3",
    title: "Genre-by-Genre Game Story Craft Masterclass (5 Deep Prose Playbooks)",
    pillar: "Genre Story Architecture",
    summary:
      "Learn how story structure, pacing, information control, and emotional payoff change radically across genres — with complete, deep written breakdowns for Horror, Action-RPG, Souls-like Mystery, Sci-Fi Thriller, and Intimate Indie Drama.",
    lessons: [
      {
        id: "craft",
        kind: "narrative",
        label: "1. Interactive Structure",
        title: "How Interactive Should My Game Story Be?",
        creator: "Game Maker's Toolkit",
        youtubeVideoId: "tq2n-DEUiVw",
        startSec: 0,
        endSec: null,
        whyItMatters: "Maps the full spectrum from linear authored drama to branching RPGs to emergent systemic stories so you pick the right architecture for your genre and solo scope.",
      },
    ],
    masteryGuide: [
      {
        heading: "1. Psychological & Survival Horror — The Architecture of Dread",
        prose: [
          "Horror is not about monsters jumping out of closets; jump scares are a cheap startle reflex that fades in two seconds. Real horror is built on Information Deprivation, Vulnerability, and Moral Contamination. Your story must systematically strip away the player's certainty about what is safe, who can be trusted, and eventually whether the protagonist's own perception or past innocence is intact.",
          "Structure horror as a tightening spiral rather than a flat haunted house. Begin in a grounded, relatable human normalcy so the player has something concrete to lose. Introduce a small, uncanny anomaly that could still have a rational explanation. Escalate through forced resource scarcity (making every bullet, flashlight battery, or save-room exit a psychological decision) and reveal the monster late — only after the player's imagination has already terrified them with audio cues, aftermath rooms, and partial silhouettes. Above all, build Sacred Safe Rooms: brief warm sanctuaries where the tension drops, because dread only bites when contrasted against fragile safety.",
        ],
      },
      {
        heading: "2. Narrative Action-Adventure & RPG — Pressure Cookers & Meaningful Consequence",
        prose: [
          "Action-Adventures and RPGs thrive on Escalating Stakes, Companion Bonding, and Faction Pressure Cookers. Instead of plotting a straight line of fetch quests, design every major region around an irreconcilable conflict already simmering before the player arrives: two factions who both have legitimate historical grievances fighting over one scarce resource. When the player enters, their actions tilt an unstable equilibrium rather than merely pressing 'start' on a museum exhibit.",
          "Write every quest using the Four-Beat Reversal Anatomy: (1) The Simple Hook (what the quest-giver claims they want), (2) The Complication (entering the space reveals a messy truth the quest-giver hid or didn't know), (3) The Reversal (the supposed villain has a human motive, or the 'heroic' cure hurts someone innocent), and (4) The Echo (later in the game, the world visibly reflects your decision — an empty shop, a changed dialogue tone, a grateful survivor or an embittered enemy — proving the world noticed you).",
        ],
      },
      {
        heading: "3. Environmental Mystery & Souls-like — Iceberg Archaeology",
        prose: [
          "In Souls-like and mystery games (Dark Souls, Outer Wilds, Hollow Knight), the story already happened before the game begins. Your job as writer is NOT to hide a nonexistent plot behind vague poetry — you must first write the complete, crystal-clear timeline of the kingdom's rise, sin, and collapse in your private Bible, and THEN shatter that vase into deliberate, interlocking shards placed across item descriptions, boss arenas, architecture, and 3-line NPC encounters.",
          "Every boss or ruin must tell a visual tragedy before the fight even starts: a crippled warrior guarding a grave, a once-grand cathedral flooded with industrial sludge, an enemy whose Phase 2 desperation reveals why they fought you at all. Crucially, tie difficulty directly to theme — perseverance against decay, hubris punished by impatience — so the player's own struggle mirrors the protagonist's journey.",
        ],
      },
      {
        heading: "4. Sci-Fi, Cyberpunk & Thriller — One-Rule Extrapolation & Paranoia",
        prose: [
          "Great Sci-Fi and Thrillers do not throw fifty disconnected futuristic gadgets at the wall; they choose ONE disruptive technological or political premise (e.g., memories can be traded as currency, or an AI city optimizes happiness by erasing grief) and ruthlessly extrapolate its second- and third-order human consequences across law, black markets, religion, and family intimacy.",
          "Thriller pacing lives on Asymmetric Information and Ticking Clocks. Give the player just enough clues to suspect a conspiracy one step before it springs, plant fair foreshadowing in Act 1 that recontextualizes everything at the Act 2 midpoint twist, and ensure every revelation raises personal danger rather than merely dumping encyclopedic sci-fi lore.",
        ],
      },
      {
        heading: "5. Intimate Indie Drama & Cozy Emotional Stories — Ritual, Silence & Restraint",
        prose: [
          "You do not need a $100M budget or saving-the-universe stakes to shatter a player's heart. Some of the most commercially beloved solo games (Firewatch, Celeste, Gris, A Short Hike, Spiritfarer) anchor their entire arc on an intimate human transition: forgiving oneself, saying goodbye, overcoming panic, or finding quiet belonging.",
          "Craft these stories through Daily Rituals and Small Changing Details. Repeating a gentle loop (brewing tea, climbing a ridge, delivering letters, tending a garden) creates a baseline of rhythm — so when one tiny detail changes (a friend stops showing up to their bench, the mountain wind turns silent, an extra cup sits unused), the emotional impact is devastating without a single melodramatic speech. Leave room for bittersweet, un-tidy endings that respect the player's real-life intelligence.",
        ],
      },
    ],
    aiProtocol: {
      aiAutomates: "Comparing genre pacing beats, generating faction economy consequences, and checking mystery clue graphs for unsolvable dead ends.",
      humanMustOwn: "Choosing the genre that fits your 1-person scope, protecting restraint/ambiguity, and authoring the true Act 2 reversal that surprises players.",
      auditChecklist: [
        "Does your chosen narrative scope fit a solo developer (e.g., focused linear/environmental drama beats a 100-branch dialogue tree)?",
        "In mystery/horror, can a sharp player piece together the twist fairly from Act 1 clues?",
        "Does every quest/chapter include a genuine complication or emotional shift rather than a flat fetch-and-return?",
      ],
    },
    hardwareDeepDive: {
      subsystem: "Scope-to-Content Production Math",
      title: "Why Branching Exponentially Multiplies Art, Audio & Memory Costs",
      explanation:
        "Every narrative branch that requires unique levels, voiceover, or animations multiplies asset production, RAM/disk footprint, and QA testing combinations exponentially (`2^N`). Smart studios use 'Foldback' (diamond) branching: choices reshape relationships, dialogue tone, and climax variations while converging on shared high-craft levels.",
      keyMechanics: [
        "Linear + Environmental Storytelling: Highest polish per solo hour invested.",
        "Foldback / Diamond Branching: High perceived agency without unsustainable asset explosion.",
        "State-Tracked Callbacks (`GameplayTags`): Remembering small player choices in later dialogue costs almost zero assets yet creates huge emotional payoff.",
      ],
      bottleneckRule:
        "Never design a branching tree that requires building 4 separate Act 3 worlds as a solo dev — put your budget into deep reactivity inside 1 unforgettable world.",
    },
    verificationTaskTitle: "Write a Complete 1-Page Genre Story Bible for Your Flagship Game",
    verificationTaskInstructions:
      "Pick 1 of the 5 genres above for your future UE 5.8 game and write a structured 1-page Story Bible: Premise & Core Theme, Playable Verb Harmony, Act 1 / Midpoint Reversal / Act 3 Crucible beats, and 2 specific environmental or faction details.",
    verificationRubric:
      "Cohesive, original, solo-scopable Story Bible that applies the chosen genre's exact psychological mechanics with zero generic clichés.",
    conceptQuestions: [
      "How does pacing and information control differ between Psychological Horror and a Sci-Fi Thriller?",
      "Explain the Four-Beat Quest Reversal Anatomy and why it elevates an RPG beyond fetch quests.",
      "How does Foldback (Diamond) branching preserve player agency without bankrupting a solo developer's asset budget?",
    ],
    localCheckSpec: {
      requiresUe58: false,
      description: "Genre Story Bible Milestone — verified via In-App Rubric.",
    },
  },
];

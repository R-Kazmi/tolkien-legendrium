// The fuller telling of each tale, shown when a tale is opened.
// Keyed by the tale's title in data.tsx. Every line is a fresh summary, not a quotation.
export type TaleNotes = { when: string; where: string; read: string; who: string[]; more: string[]; thread: string };

export const TALE_NOTES: Record<string, TaleNotes> = {
  "The Music and the Powers": {
    when: "Before the count of time",
    where: "The Timeless Halls, then Eä",
    read: "The Silmarillion: Ainulindalë and Valaquenta",
    who: ["Eru Ilúvatar", "Manwë", "Ulmo", "Aulë", "Varda", "Yavanna", "Melkor"],
    more: [
      "There are three themes. The first is the Ainur's own harmony, which Melkor's discord drowns out. The second, led by Manwë, contends with him. The third is soft and sorrowful, and it takes the loudest notes of Melkor's clamour and works them into its own pattern. With it come the Children of Ilúvatar, Elves and Men, whom none of the Ainur had any part in making.",
      "When the Ainur enter the world they find it dark and unshaped. The vision was only a foretelling; the labour is theirs. Each brings the part of the Music he or she understood best: Ulmo water, Manwë the airs, Aulë the substance of the earth. Melkor's meddling is the reason the world has bitter cold and scorching heat, and yet out of those come snow and cloud, which Ulmo counts among the fairest things of all.",
      "The Valaquenta then names them. Seven lords and seven queens of the Valar, eight of whom are the Aratar, the High Ones. The Maiar who serve them, among them Olórin, Melian and Ossë. And the Enemies: Melkor, and those he drew after him, chief among them Sauron and the Balrogs.",
    ],
    thread: "Everything that follows is the Music being played out. Even the Ring-bearer's errand is, somewhere, already a phrase in it.",
  },
  "The war of the jewels": {
    when: "The Years of the Trees to First Age 590",
    where: "Valinor, then Beleriand",
    read: "The Silmarillion: Quenta Silmarillion",
    who: ["Fëanor", "Fingolfin", "Maedhros", "Thingol", "Melian", "Finrod", "Húrin", "Eärendil", "Morgoth"],
    more: [
      "The Noldor arrive in Middle-earth divided. Fëanor dies almost at once. His eldest son Maedhros is captured and hung by the wrist from the cliffs of Thangorodrim, until Fingon, a prince of the rival house, climbs up and frees him. That deed heals the feud for a time, and the princes found realms in a great arc around Angband: Hithlum, Dorthonion, the March of Maedhros, and the hidden cities of Nargothrond and Gondolin.",
      "The wars are counted as the battles of Beleriand: the Battle-under-Stars; the Glorious Battle, which begins the long Siege; the Battle of Sudden Flame, which breaks it; and the Unnumbered Tears, which ends any hope of victory by arms. Men enter the story midway, and the three houses of the Edain bind their fate to the Elves.",
      "The Oath of Fëanor works through all of it like a poison. It drives his sons to attack Doriath and then the Havens of Sirion, Elf killing Elf for the jewel that Beren and Lúthien won. At the very end the last two sons steal the remaining Silmarils from the victorious host of the Valar, and find that the jewels will no longer bear their touch.",
    ],
    thread: "Galadriel and Elrond are survivors of this war. When the Elves of the Third Age speak of a long defeat, this is what they remember.",
  },
  "Beren and Lúthien": {
    when: "First Age 464 to 467",
    where: "Doriath, the Isle of Werewolves, Angband",
    read: "The Silmarillion, chapter 19; Beren and Lúthien (2017); The Lay of Leithian",
    who: ["Beren", "Lúthien", "Thingol", "Melian", "Finrod Felagund", "Huan", "Sauron", "Carcharoth", "Morgoth"],
    more: [
      "Beren is the last survivor of his father's outlaw band when he crosses the Mountains of Terror into Doriath and sees Lúthien dancing in the woods of Neldoreth. He calls her Tinúviel, nightingale. King Thingol, contemptuous of a mortal suitor, names his price: a Silmaril from Morgoth's crown.",
      "Beren asks help of Finrod Felagund, who owes his life to Beren's father. They are taken by Sauron on the Isle of Werewolves, where Finrod loses a contest of songs of power and later dies killing the wolf sent to devour Beren. Lúthien, shut in a tree-house by her father, escapes under a cloak of shadow woven from her own hair. With Huan, the hound of Valinor, she overthrows Sauron and frees the captives.",
      "Disguised as a werewolf and a bat, the two enter Angband. Lúthien sings Morgoth and all his court to sleep, and Beren cuts a single jewel from the iron crown. At the gate the great wolf Carcharoth bites off his hand, Silmaril and all.",
      "Beren dies in the hunt for that wolf. Lúthien follows him to the Halls of Mandos and sings a lament that moves the Doomsman to pity, the only time it has ever happened. They are allowed to return to Middle-earth, and she becomes mortal.",
    ],
    thread: "Tolkien had the name Lúthien carved under his wife Edith's on their gravestone, and Beren under his own.",
  },
  "The Children of Húrin": {
    when: "First Age, the years after the Unnumbered Tears",
    where: "Dor-lómin, Doriath, Nargothrond, Brethil",
    read: "The Silmarillion, chapter 21; The Children of Húrin (2007)",
    who: ["Húrin", "Morwen", "Túrin", "Nienor", "Beleg", "Gwindor", "Finduilas", "Mîm", "Glaurung"],
    more: [
      "After the battle Morwen sends her young son Túrin to be fostered by Thingol in Doriath. He grows up proud and quick to anger, causes a death at the king's table, and flees rather than stand trial. Among outlaws he is found by his friend Beleg Strongbow. Later, cut free by Beleg from Orc captors in the dark, Túrin mistakes him for an enemy and kills him with the black sword Anglachel.",
      "In Nargothrond he rises to command. He persuades the Elves to fight in the open and to build a bridge before their hidden doors. The dragon Glaurung crosses it. He holds Túrin with his eyes while the captives are led away, among them Finduilas, who loved him, and then sends him north on a false errand.",
      "Glaurung also lays a spell of forgetting on Túrin's sister Nienor, who was born after he left home. She runs wild into the forest of Brethil, where Túrin finds her, names her Níniel, and marries her. When he kills the dragon at last, its dying words give her memory back. She throws herself into the river. He falls on his sword.",
      "Morgoth then releases Húrin, who has watched all of it through the Enemy's eyes. His wanderings bring ruin on Nargothrond's treasure, on Doriath, and, without his knowing it, on Gondolin.",
    ],
    thread: "It is the tale in which Tolkien asks how much is curse and how much is character, and declines to answer.",
  },
  "The Fall of Gondolin": {
    when: "First Age 495 to 510",
    where: "Nevrast, the Hidden City, the Eagles' Cleft",
    read: "The Silmarillion, chapter 23; Unfinished Tales; The Fall of Gondolin (2018)",
    who: ["Tuor", "Ulmo", "Turgon", "Idril", "Maeglin", "Ecthelion", "Glorfindel", "Gothmog", "Eärendil"],
    more: [
      "Tuor, a cousin of Túrin raised by Elves and enslaved by Easterlings, is led by Ulmo to the empty halls of Vinyamar, where arms left centuries earlier are waiting for him. The Lord of Waters rises out of a storm and sends him to Gondolin with a warning: leave the city, and go down to the sea.",
      "Turgon will not abandon what he has built. Tuor stays and weds Idril Celebrindal, the king's daughter, in the second union of Elf and Man. Maeglin, the king's nephew, who wanted Idril for himself, is captured while mining beyond the mountains and buys his life by telling Morgoth the way in.",
      "The attack comes at the festival of midsummer, with dragons, Orcs and Balrogs over the northern heights. Ecthelion of the Fountain kills Gothmog, lord of Balrogs, and dies with him. Turgon falls with his tower. Idril has long prepared a secret way, and the survivors escape by it. In the high pass Glorfindel fights a Balrog, and both fall into the abyss.",
    ],
    thread: "Glorfindel is sent back: he is the Elf-lord who meets Frodo on the road to Rivendell. And the child carried out of the burning city is Eärendil.",
  },
  "The Downfall of Númenor": {
    when: "Second Age 32 to 3319",
    where: "Númenor, Umbar, the shores of Aman",
    read: "The Silmarillion: Akallabêth; Unfinished Tales; The Fall of Númenor (2022)",
    who: ["Elros", "Tar-Míriel", "Ar-Pharazôn", "Sauron", "Amandil", "Elendil", "Isildur", "Anárion"],
    more: [
      "For two thousand years the Númenóreans are the great mariners of the world, teachers and helpers to the Men of Middle-earth. One ban is laid on them: never to sail west out of sight of their own shores. The Undying Lands do not make anyone immortal, and the Valar cannot take back the gift of death.",
      "The shadow comes slowly. Kings cling to life and to the sceptre. They begin to take tribute where they once gave aid. The Elvish tongues are forbidden, and those who keep the old friendship, the Faithful, are persecuted. Ar-Pharazôn takes the throne by forcing his cousin Tar-Míriel, the rightful queen, to marry him.",
      "Sauron, brought as a hostage, needs only a few decades. He has the White Tree cut down, though Isildur steals a fruit first, at great cost. He raises a temple where victims are burned to Melkor, and at last persuades the ageing king that eternal life can be taken by force. Amandil, lord of the Faithful, sails west to plead as Eärendil once did, and is never heard of again.",
      "As the armada lands, the Valar lay down their governance of the world and Ilúvatar himself acts. The fleet is swallowed, the king and his host are buried under falling hills, and the wave takes Míriel as she climbs toward the holy mountain.",
    ],
    thread: "Aragorn is the heir of the Faithful, and the White Tree of Minas Tirith is descended from the fruit that Isildur stole.",
  },
  "Of the Rings of Power": {
    when: "Second Age 1200 to Third Age 3021",
    where: "Eregion, Mordor, Arnor and Gondor",
    read: "The Silmarillion: Of the Rings of Power and the Third Age; Unfinished Tales",
    who: ["Celebrimbor", "Sauron", "Gil-galad", "Elendil", "Isildur", "Círdan", "Elrond", "Saruman", "Gandalf"],
    more: [
      "This short essay closes The Silmarillion and tells the whole matter of the Rings from the Elves' side. The smiths of Eregion wanted to preserve: to heal the hurts of the world and hold back the passing of time. That desire is exactly what Sauron used.",
      "After Isildur's death the kingdoms in exile decline by different roads. Arnor splits in three and is destroyed by the Witch-king of Angmar, and its heirs survive in the wild as the Rangers. Gondor loses its kings and is ruled by Stewards, and its eastern tower, Minas Ithil, falls to the Nazgûl.",
      "The Wise form the White Council. Its head, Saruman, studies ring-lore too deeply and begins to search the Gladden Fields on his own account. Gandalf, who alone suspects where the Ring has gone, is the only one of the wizards who stays true to his errand.",
    ],
    thread: "It names the keepers of the Three at last: Elrond, Galadriel, and Gandalf, to whom Círdan gave the Ring of Fire at the Havens.",
  },
  "The Hobbit": {
    when: "Third Age 2941 to 2942",
    where: "The Shire to the Lonely Mountain",
    read: "The Hobbit, or There and Back Again (1937)",
    who: ["Bilbo", "Gandalf", "Thorin", "Gollum", "Elrond", "Beorn", "Thranduil", "Bard", "Smaug"],
    more: [
      "It begins with an unexpected party. Thirteen dwarves arrive at Bag End one after another, empty the larder, and sing of their lost kingdom under the Mountain. By the next morning a respectable hobbit has run out of his own front door without a pocket-handkerchief.",
      "In a troll-hoard they find Elvish blades made in Gondolin: Glamdring, Orcrist, and the knife Bilbo will name Sting. Elrond reads the moon-letters on Thrór's map. In the goblin tunnels Bilbo is separated from the others, puts his hand on a ring lying on the floor of a passage, and wins his way out through a riddle-game with the creature Gollum.",
      "The ring makes him the company's real leader. He rescues the dwarves from the spiders of Mirkwood and from the Elvenking's cellars, and it is he who notices the bare patch on Smaug's jewelled breast. A thrush carries that word to Bard the Bowman.",
      "With the dragon dead, Thorin refuses any share to the Men and Elves who suffered for it. Bilbo gives away the Arkenstone, the heart of the hoard, to buy a peace. Then goblins and wargs arrive, and old enemies fight side by side. Thorin dies reconciled.",
    ],
    thread: "Tolkien rewrote the riddle chapter in 1951. In the first edition Gollum offers the ring as a prize; the later books explain that version as the lie Bilbo told.",
  },
  "The Lord of the Rings": {
    when: "Third Age 3001 to 3021",
    where: "The Shire to the Mountain of Fire, and home again",
    read: "The Lord of the Rings (1954 to 1955), with its Appendices",
    who: ["Frodo", "Sam", "Gandalf", "Aragorn", "Legolas", "Gimli", "Boromir", "Merry", "Pippin", "Gollum", "Galadriel", "Éowyn", "Faramir", "Sauron"],
    more: [
      "It is not a trilogy. Tolkien wrote one novel in six books, and his publisher divided it into three volumes because paper was dear after the war. The Appendices carry the story back to the First Age and forward to the deaths of the Fellowship.",
      "The plot turns on misdirection. Sauron cannot imagine that anyone would destroy the Ring, so every army of the West marches in order to be watched, while the real stroke is carried by the two smallest people in the story.",
      "And it ends twice. Once in fire, with the Ring. Then quietly, at the Grey Havens, because the one who saved the Shire cannot live in it.",
    ],
    thread: "The last line of the book is spoken by Sam.",
  },
};

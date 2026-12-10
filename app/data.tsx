export const SCENES = [
  { id: "music", label: "The Music" },
  { id: "maker", label: "The maker" },
  { id: "powers", label: "The powers" },
  { id: "ages", label: "The ages" },
  { id: "map", label: "The map" },
  { id: "tales", label: "The tales" },
  { id: "rings", label: "The rings" },
  { id: "kindreds", label: "The kindreds" },
  { id: "company", label: "The company" },
  { id: "shelf", label: "Shelf and screen" },
  { id: "door", label: "The door" },
];

export const STATS: [string, string][] = [
  ["1917", "first tale set down"],
  ["1937", "The Hobbit"],
  ["1954–55", "The Lord of the Rings"],
  ["1977", "The Silmarillion"],
];

export const BIO = [
  "Born in Bloemfontein and orphaned by twelve, Tolkien grew up around Birmingham, inventing languages for pleasure. He survived the Battle of the Somme in 1916, where two of his closest friends were killed, and began The Book of Lost Tales while recovering from trench fever.",
  "At King Edward's School he and three close friends formed a small society, the T.C.B.S., who meant to change the world through art. At Oxford he came upon a Finnish grammar in the college library and fell for the language at once. Finnish and Welsh became the models for the two great Elvish tongues, Quenya and Sindarin.",
  "He met Edith Bratt at sixteen, when both lodged in the same Birmingham house. His guardian forbade the romance until he came of age, and on the night he turned twenty-one he wrote to her again. In 1917, in a wood near Roos in Yorkshire, she danced for him among hemlock flowers, and that moment became Lúthien dancing for Beren.",
  "As an Oxford professor he told stories to his children that became The Hobbit, then spent some twelve years on its sequel, reading chapters aloud to C. S. Lewis and the Inklings.",
  "The Lord of the Rings appeared in 1954 and 1955, split into three volumes because paper was costly after the war. An unauthorised American paperback in 1965 made it a campus sensation, and sales ran into the millions. A devout Catholic all his life, Tolkien called it a fundamentally religious work, though he disliked allegory and said so often.",
  "He never finished The Silmarillion. His son Christopher devoted his life to the papers, publishing it in 1977 and tracing every draft across twelve volumes of The History of Middle-earth.",
];

export const HAND_NOTE = "The languages came first. The stories grew up to give them somewhere to live.";

export const TIMELINE: [string, string][] = [
  ["1892", "Born 3 January in Bloemfontein, Orange Free State."],
  ["1895", "His mother takes him and his brother Hilary to England; his father dies in South Africa the following year."],
  ["1904", "His mother Mabel dies; he and his brother become wards of Father Francis Morgan."],
  ["1911", "Goes up to Exeter College, Oxford, to read Classics, and soon turns to English language and literature."],
  ["1913", "On his twenty-first birthday writes to Edith Bratt again; within weeks they are engaged."],
  ["1914", "Writes a poem on the voyage of Éarendel the Evening Star, the first seed of the legendarium."],
  ["1916", "Marries Edith Bratt; serves as a signals officer on the Somme."],
  ["1917", "Invalided home with trench fever, begins The Book of Lost Tales with The Fall of Gondolin. His first son, John, is born."],
  ["1920", "Appointed Reader in English Language at the University of Leeds."],
  ["1925", "Rawlinson and Bosworth Professor of Anglo-Saxon at Oxford."],
  ["1926", "Meets C. S. Lewis at a faculty meeting; the Inklings later grow out of their friendship."],
  ["c. 1930", "Marking exam papers, he writes on a blank page the first line about a hobbit who lived in a hole in the ground."],
  ["1936", "His lecture on Beowulf transforms how the poem is read."],
  ["1937", "The Hobbit is published on 21 September. His publisher asks for more, and that December he begins the sequel."],
  ["1945", "Merton Professor of English Language and Literature."],
  ["1949", "Finishes The Lord of the Rings, after about twelve years of work."],
  ["1959", "Retires from his Oxford chair."],
  ["1965", "An unauthorised American paperback makes him a cult author on college campuses."],
  ["1971", "Edith dies on 29 November."],
  ["1972", "Appointed CBE; Oxford awards him an honorary Doctorate of Letters."],
  ["1973", "Dies 2 September; buried beside Edith beneath the names Lúthien and Beren."],
];

export type Tier = "eru" | "lord" | "queen" | "fallen" | "maia";

export const TIERS: { id: Tier; label: string }[] = [
  { id: "eru", label: "The One" },
  { id: "lord", label: "Lords of the Valar" },
  { id: "queen", label: "Queens of the Valar" },
  { id: "fallen", label: "The fallen" },
  { id: "maia", label: "Maiar, the lesser spirits" },
];

// name, epithet, tier, one of the Aratar, description
export const POWERS: [string, string, Tier, 0 | 1, string][] = [
  ["Eru Ilúvatar", "the One, Father of All", "eru", 0, "Maker of the Ainur and of the Children, Elves and Men, who came from his thought alone. He gave the Music Being with a single word: Eä, let it be."],
  ["Manwë", "King of Arda", "lord", 1, "Lord of the airs and winds, dwelling on Taniquetil, highest mountain of the world. Nearest to Ilúvatar in mind; the Eagles are his messengers."],
  ["Ulmo", "Lord of Waters", "lord", 1, "Dwells in the deep ocean and speaks through every stream. Alone of the Valar he never forsook the exiles in Middle-earth, and sent Tuor to Gondolin."],
  ["Aulë", "the Smith", "lord", 1, "Master of crafts and the substance of the earth. Impatient for children, he made the Dwarves; Sauron and Saruman were once of his people."],
  ["Oromë", "the Huntsman", "lord", 1, "Rider of the great horse Nahar, who found the Elves at Cuiviénen and led them on the Great Journey."],
  ["Námo", "Mandos, the Doomsman", "lord", 1, "Keeper of the Houses of the Dead and speaker of the dooms of the Valar. He forgets nothing and foresees much."],
  ["Irmo", "Lórien, master of dreams", "lord", 0, "Lord of visions and desires, whose gardens in Valinor are the fairest place in the world."],
  ["Tulkas", "the Valiant", "lord", 0, "Last to enter Arda, drawn by the war with Melkor. He laughs in battle and wrestled Melkor into chains."],
  ["Varda", "Elbereth, Queen of the Stars", "queen", 1, "Spouse of Manwë, who kindled the stars. Most beloved of the Elves, who call upon her in their need."],
  ["Yavanna", "Giver of Fruits", "queen", 1, "Queen of growing things, who sang the Two Trees into being. Her fear for the forests brought forth the Ents."],
  ["Nienna", "Lady of Mercy", "queen", 1, "She weeps for the hurts of the world. Pity and patience are her gifts; Olórin, later Gandalf, learned from her."],
  ["Estë", "the Gentle", "queen", 0, "Healer of hurts and weariness, who rests by day on an isle in the lake of Lórien."],
  ["Vairë", "the Weaver", "queen", 0, "Spouse of Mandos, who weaves every event in time into the tapestries lining his halls."],
  ["Vána", "the Ever-young", "queen", 0, "Younger sister of Yavanna; flowers open and birds sing wherever she passes."],
  ["Nessa", "the Dancer", "queen", 0, "Sister of Oromë and spouse of Tulkas, swift as a deer."],
  ["Melkor", "he who arises in might", "fallen", 0, "Once the mightiest of the Ainur, holding a share of every other's gifts. He fell through pride and is no longer counted among the Valar."],
  ["Eönwë", "Herald of Manwë", "maia", 0, "Banner-bearer of the Valar, who led their host in the War of Wrath."],
  ["Ilmarë", "Handmaid of Varda", "maia", 0, "A spirit of starlight, chief of Varda's maidens."],
  ["Ossë", "of the waves", "maia", 0, "Vassal of Ulmo, master of the seas off Middle-earth, beloved of the Teleri."],
  ["Uinen", "Lady of the Seas", "maia", 0, "Spouse of Ossë, who calms his storms; mariners call upon her."],
  ["Melian", "Queen of Doriath", "maia", 0, "Wed the Elf-king Thingol and bore Lúthien, binding Maia blood into the lines of Elrond and Aragorn."],
  ["Arien", "of the Sun", "maia", 0, "A fire-spirit who steers the vessel of the Sun, made from the last fruit of Laurelin."],
  ["Tilion", "of the Moon", "maia", 0, "A hunter of Oromë who steers the Moon, the last flower of Telperion."],
  ["Olórin", "later Gandalf", "maia", 0, "Wisest of the Maiar, sent to Middle-earth as one of the Istari."],
  ["Curumo", "later Saruman", "maia", 0, "Of the people of Aulë, chosen to lead the Istari."],
  ["Aiwendil", "later Radagast", "maia", 0, "A friend of Yavanna, lover of birds and beasts."],
  ["Sauron", "Mairon, the Abhorred", "maia", 0, "Of the people of Aulë, seduced into Melkor's service and the greatest of his servants."],
  ["Balrogs", "Valaraukar", "maia", 0, "Spirits of fire who joined Melkor in the beginning; Durin's Bane was one of them."],
];

export type Age = { id: string; label: string; span: string; years?: number; blurb: string; events: [string, string, string][] };

export const AGES: Age[] = [
  {
    id: "lamps", label: "Music and Lamps", span: "Before the Sun",
    blurb: "Creation, the shaping of Arda, and the first lights of the world.",
    events: [
      ["Before time", "The Music of the Ainur", "Eru's themes are sung; Melkor's discord is woven into a greater design."],
      ["The Vision", "Eä is given Being", "Ilúvatar shows the Ainur a vision of the world, then makes it real. Those who love it descend into it."],
      ["First war", "Arda is shaped", "The Valar labour to order the world while Melkor mars every work, until Tulkas arrives and drives him out."],
      ["Spring of Arda", "The Two Lamps", "Aulë forges Illuin and Ormal to light the world; the Valar dwell on the isle of Almaren."],
      ["The fall", "The Lamps cast down", "Melkor, secretly returned to his fortress of Utumno, overthrows the Lamps; their fire ruins Almaren and reshapes the lands."],
      ["Withdrawal", "Valinor founded", "The Valar remove to Aman in the far West and raise the Pelóri mountains around their realm."],
    ],
  },
  {
    id: "trees", label: "Years of the Trees", span: "About 1,500 Valian years",
    blurb: "Valinor shines with the light of the Two Trees while Middle-earth sleeps under the stars.",
    events: [
      ["Count of time", "The Two Trees", "Yavanna sings silver Telperion and golden Laurelin into being; their waxing and waning begins the Count of Time."],
      ["Starlight", "Awakening of the Elves", "Varda kindles new stars, and the Firstborn wake beside the lake of Cuiviénen."],
      ["War", "Melkor chained", "The Valar make war for the Elves' sake, breach Utumno and imprison Melkor in Mandos for three ages."],
      ["The Journey", "Sundering of the Elves", "Vanyar, Noldor and Teleri march West; Thingol stays for love of Melian and rules the Sindar."],
      ["Noontide", "The Silmarils", "Fëanor captures the blended light of the Trees in three jewels of unmatched craft."],
      ["Release", "Lies in Valinor", "Melkor, pardoned, sows suspicion among the Noldor; Fëanor draws his sword on his half-brother and is exiled."],
      ["The Darkening", "Death of the Trees", "Melkor and Ungoliant poison the Trees, slay King Finwë and steal the Silmarils. Fëanor names him Morgoth."],
      ["Rebellion", "Flight of the Noldor", "The Oath of Fëanor, the Kinslaying at Alqualondë, the Doom of Mandos, the burning of the ships and the crossing of the Grinding Ice."],
      ["Last light", "Moon and Sun", "From Telperion's last flower and Laurelin's last fruit the Valar make the Moon and the Sun."],
    ],
  },
  {
    id: "first", label: "First Age", span: "590 years of the Sun", years: 590,
    blurb: "The War of the Jewels: the exiled Noldor and their mortal allies against Morgoth in Beleriand.",
    events: [
      ["YS 1", "First sunrise", "Men awake in Hildórien in the East; Fingolfin's host reaches Middle-earth as the Sun rises."],
      ["Year 1", "Death of Fëanor", "After the Battle-under-Stars, Fëanor pursues the Orcs toward Angband and is mortally wounded by Balrogs."],
      ["60", "Siege of Angband", "After the Glorious Battle the Noldor hold Morgoth besieged for nearly four hundred years."],
      ["52–116", "Hidden kingdoms", "Finrod delves Nargothrond; Turgon secretly builds Gondolin."],
      ["310", "Men enter Beleriand", "Finrod meets Bëor's people; the Edain ally with the Elves."],
      ["455", "Battle of Sudden Flame", "Rivers of fire break the Siege. Fingolfin duels Morgoth at the gates of Angband and falls."],
      ["465–467", "Beren and Lúthien", "Together they cut a Silmaril from Morgoth's iron crown."],
      ["472", "Unnumbered Tears", "The great alliance is betrayed and destroyed; Húrin is captured and cursed."],
      ["495", "Fall of Nargothrond", "Glaurung and an Orc-host sack the hidden city."],
      ["501", "Death of Glaurung", "Túrin slays the dragon, and his tragedy reaches its end."],
      ["502–506", "Ruin of Doriath", "Thingol is slain over the Silmaril; the sons of Fëanor later destroy what remains."],
      ["510", "Fall of Gondolin", "Betrayed by Maeglin, the last Elven city falls; Tuor, Idril and the child Eärendil escape."],
      ["c. 538", "Third Kinslaying", "Elwing casts herself into the sea with the Silmaril and is borne to Eärendil."],
      ["c. 542", "Voyage of Eärendil", "He reaches Valinor and pleads for the Two Kindreds."],
      ["545–587", "War of Wrath", "The host of the Valar overthrows Morgoth; Eärendil slays the winged dragon Ancalagon. Beleriand sinks beneath the sea."],
      ["590", "End of the Age", "Morgoth is thrust into the Void; many Elves return into the West."],
    ],
  },
  {
    id: "second", label: "Second Age", span: "3,441 years", years: 3441,
    blurb: "The rise and drowning of Númenor and the forging of the Rings of Power.",
    events: [
      ["1", "Lindon and the Havens", "Gil-galad rules in Lindon; Círdan keeps the Grey Havens."],
      ["32", "Númenor founded", "The Edain sail to the star-shaped isle; Elros becomes its first king."],
      ["c. 1000", "Mordor", "Sauron chooses Mordor and begins the Dark Tower, Barad-dûr."],
      ["c. 1200", "Annatar", "In fair guise Sauron offers friendship and lore to the Elves of Eregion."],
      ["c. 1500", "Rings forged", "Celebrimbor's smiths, taught by Annatar, make the lesser rings and the Seven and Nine."],
      ["c. 1590", "The Three", "Celebrimbor alone forges Narya, Nenya and Vilya."],
      ["c. 1600", "The One Ring", "Sauron forges the Master Ring in Orodruin; the Elves perceive him and take off their rings."],
      ["1693–1701", "War of the Elves and Sauron", "Eregion is laid waste and Celebrimbor slain; Elrond founds Rivendell; a Númenórean fleet drives Sauron back."],
      ["2251", "The Nazgûl", "The Ringwraiths, slaves of the Nine, first appear."],
      ["3262", "Sauron taken", "Ar-Pharazôn lands at Umbar in overwhelming might; Sauron submits and is carried to Númenor."],
      ["3319", "Downfall of Númenor", "The king's armada assails Aman; Númenor is drowned and the world made round. Elendil's ships escape."],
      ["3320", "Realms in Exile", "Elendil founds Arnor; his sons Isildur and Anárion found Gondor."],
      ["3434", "Last Alliance", "Elves and Men win the Battle of Dagorlad and besiege Barad-dûr for seven years."],
      ["3441", "Fall of Sauron", "Gil-galad and Elendil fall; Isildur cuts the Ring from Sauron's hand and keeps it."],
    ],
  },
  {
    id: "third", label: "Third Age", span: "3,021 years", years: 3021,
    blurb: "The waning of the Elves and the Dúnedain, the return of Sauron and the War of the Ring.",
    events: [
      ["2", "Gladden Fields", "Isildur is ambushed by Orcs; the Ring slips into the Anduin."],
      ["c. 1000", "The Istari", "Five wizards land at the Grey Havens."],
      ["c. 1050", "Shadow in Greenwood", "A dark power takes Dol Guldur; the forest becomes Mirkwood."],
      ["c. 1300", "Angmar", "The Lord of the Nazgûl founds a witch-realm in the North to destroy Arnor."],
      ["1432–48", "Kin-strife", "Civil war in Gondor; Osgiliath is ruined and its palantír lost."],
      ["1601", "The Shire", "The hobbit brothers Marcho and Blanco settle the lands beyond the Brandywine."],
      ["1636", "Great Plague", "Sickness devastates Gondor and Eriador."],
      ["1975", "Fall of the North", "Arthedain falls; the Witch-king is routed near Fornost and flees."],
      ["1980", "Durin's Bane", "Dwarves delving for mithril wake a Balrog; Khazad-dûm is abandoned."],
      ["2002", "Minas Morgul", "The Nazgûl take Minas Ithil, which becomes the Tower of Sorcery."],
      ["2050", "Last King of Gondor", "Eärnur rides to Minas Morgul and never returns; the Stewards rule."],
      ["c. 2463", "Sméagol", "Déagol finds the Ring in the Anduin; his friend Sméagol murders him for it."],
      ["2510", "Rohan founded", "Eorl rides to Gondor's rescue at the Field of Celebrant and is granted Calenardhon."],
      ["2758–59", "The Long Winter", "Helm Hammerhand holds out in the Hornburg."],
      ["2770", "Smaug", "The dragon takes Erebor and lays Dale waste."],
      ["2799", "Azanulbizar", "The Dwarves avenge Thrór before the East-gate of Moria."],
      ["2941", "Quest of Erebor", "Bilbo finds the Ring; Smaug dies; the Battle of Five Armies; Sauron is driven from Dol Guldur."],
      ["2951", "Sauron declares himself", "He returns openly to Mordor. Aragorn learns his lineage and meets Arwen."],
      ["3001", "Farewell party", "Bilbo leaves the Shire; Frodo inherits the Ring."],
      ["3018", "The quest begins", "Gandalf is imprisoned in Orthanc; Frodo flees the Shire; the Fellowship sets out on 25 December."],
      ["3019", "War of the Ring", "Moria, Lórien, Helm's Deep, the Pelennor. The Ring is destroyed on 25 March; Aragorn is crowned on 1 May."],
      ["3021", "The last ship", "The Ring-bearers sail from the Grey Havens, and the Third Age ends."],
    ],
  },
  {
    id: "fourth", label: "Fourth Age", span: "The Dominion of Men",
    blurb: "The Elves depart and the world passes to the Younger Children.",
    events: [
      ["FA 1", "Dominion of Men", "The Three have lost their power; the Elves dwindle or depart."],
      ["Early years", "Restoration", "Gimli brings Dwarves to the Glittering Caves; Legolas brings Elves to Ithilien; Faramir rules as its Prince."],
      ["FA 61", "Sam departs", "After his wife Rose dies, tradition holds that Samwise passed over the Sea as the last Ring-bearer."],
      ["FA 120", "Death of the King", "Aragorn lays down his life; Legolas builds a grey ship and sails West with Gimli."],
      ["FA 121", "Arwen", "She dies on Cerin Amroth in the empty wood of Lórien."],
    ],
  },
];

export const REGIONS: [string, number, number][] = [
  ["Forodwaith", 190, 30], ["Angmar", 300, 84], ["Eriador", 250, 262], ["Dunland", 300, 302], ["The Shire", 158, 232], ["Mirkwood", 462, 186],
  ["Rhûn", 628, 212], ["Rohan", 420, 352], ["Gondor", 432, 434], ["Mordor", 625, 436], ["Harad", 575, 486], ["The Great Sea", 60, 420],
];

// name, x, y, major, label offset, description
export type Place = [string, number, number, 0 | 1, [number, number, "start" | "middle" | "end"] | null, string];

export const PLACES: Place[] = [
  ["Hobbiton", 158, 204, 1, [0, -9, "middle"], "Village in the Shire's Westfarthing. Bag End, home of Bilbo and later Frodo, is dug into the Hill above it. Bywater and its inn, the Green Dragon, lie just down the road, and the Party Field below the Hill."],
  ["Old Forest and Barrow-downs", 206, 224, 0, null, "An ancient, watchful wood on the Shire's border and the haunted downs beyond, where Tom Bombadil twice rescues the hobbits. The planned film Shadow of the Past returns here. Old Man Willow traps the hobbits by the Withywindle, and a barrow-wight takes them in the fog."],
  ["Bree", 226, 200, 1, [0, -9, "middle"], "Crossroads town where Men and Hobbits live side by side. At its inn Frodo first meets the Ranger called Strider. The Prancing Pony is kept by Barliman Butterbur, who forgot to send on Gandalf's letter."],
  ["Weathertop", 262, 192, 0, null, "Amon Sûl, a ruined watchtower of Arnor. Frodo is stabbed here with the Witch-king's Morgul-knife. Elendil built its tower to hold a seeing-stone. Gandalf fought the Nine there three nights before the hobbits came."],
  ["Fornost", 222, 160, 0, null, "Ruined capital of Arthedain, last northern kingdom of the Dúnedain, near which the Witch-king was routed in TA 1975. The hobbits always claimed they sent archers to that last battle of the North."],
  ["Grey Havens", 111, 198, 1, [-8, 4, "end"], "Mithlond, Círdan's harbour at the head of the Gulf of Lune. The Elven ships sail from here into the West. Gandalf landed here around TA 1000 and received the Ring of Fire from Círdan."],
  ["Trollshaws", 296, 180, 0, null, "Wild woods where Thorin's company is caught by three trolls, who turn to stone at dawn. Bert, Tom and William were still standing there in stone when Frodo passed in 3018."],
  ["Rivendell", 330, 186, 1, [6, 16, "end"], "Imladris, Elrond's hidden valley, founded in SA 1697. The Council of Elrond meets here and the Fellowship sets out. Bilbo spent his last years in Middle-earth here, and Narsil was reforged here."],
  ["Moria", 356, 266, 1, [-8, 4, "end"], "Khazad-dûm, greatest of Dwarf-cities, delved beneath the Misty Mountains. Abandoned after its Balrog woke; Gandalf falls on its bridge. Balin led a colony to retake it in 2989; within five years they had all perished."],
  ["Lothlórien", 400, 286, 1, [15, 4, "start"], "The Golden Wood of Galadriel and Celeborn, where time seems to stand still under the protection of Nenya. Here the Fellowship rests a month, looks into Galadriel's Mirror, and receives her parting gifts."],
  ["Gladden Fields", 403, 230, 0, null, "Marshes where Isildur was slain and the Ring lost. Nearly two and a half thousand years later Déagol found it here. Saruman later searched these marshes in secret for the Ring."],
  ["The Carrock", 398, 166, 0, null, "A rock in the Anduin near the house of Beorn the skin-changer, where the Eagles set Thorin's company down. Beorn himself cut the steps up to its flat top."],
  ["Elvenking's halls", 472, 118, 0, null, "Thranduil's cavern-fortress in northern Mirkwood, from which the dwarves escaped in barrels. Gollum was kept prisoner here until an Orc raid set him free in 3018."],
  ["Lake-town and Dale", 523, 128, 0, null, "Esgaroth on the Long Lake, destroyed by Smaug, and the rebuilt city of Dale beneath the Mountain. Toys from Dale were among the presents at Bilbo's farewell party."],
  ["Erebor", 515, 100, 1, [8, 4, "start"], "The Lonely Mountain. Seized by Smaug in TA 2770 and reclaimed in 2941; afterwards the greatest Dwarf-kingdom of the North. In the War of the Ring King Dáin fell before its gate, and Men and Dwarves held it together."],
  ["Dol Guldur", 440, 268, 1, [0, -9, "middle"], "The hill of sorcery in southern Mirkwood where Sauron hid as the Necromancer until the White Council drove him out. Thráin, Thorin's father, died in its dungeons. After the war Galadriel threw down its walls."],
  ["Isengard", 355, 332, 1, [-8, 4, "end"], "The ring-wall around the tower of Orthanc, Saruman's stronghold, broken by the Ents. Orthanc was raised by the Númenóreans and could not be broken; the Ents flooded everything around it."],
  ["Fangorn", 381, 316, 0, null, "Ancient forest of Treebeard and the Ents, where Merry and Pippin escape the Uruk-hai. The Huorns that marched to Helm's Deep came out of this forest."],
  ["Helm's Deep", 362, 368, 1, [-8, 4, "end"], "The Hornburg fortress of Rohan, held through the night of 3 to 4 March 3019 until Gandalf and Erkenbrand arrived. Saruman's blasting-fire breached the Deeping Wall. Behind the fortress lie the Glittering Caves."],
  ["Edoras", 396, 372, 1, [8, 4, "start"], "Royal seat of Rohan, crowned by the golden hall of Meduseld. Gandalf healed Théoden here, and the mounds of the kings line the road, white with simbelmynë."],
  ["Amon Hen", 450, 345, 0, null, "Hill of Sight above the Falls of Rauros, where the Fellowship breaks and Boromir falls. On the Seat of Seeing Frodo felt the Eye searching for him, and took off the Ring."],
  ["Dead Marshes", 492, 328, 0, null, "Mere over the ancient battlefield of Dagorlad, where pale faces of the slain gleam in the pools. Gollum leads Frodo and Sam through, warning them never to follow the candle-lights."],
  ["Black Gate", 521, 347, 0, null, "The Morannon, gate of Mordor, where the Captains of the West make their desperate stand. Frodo and Sam turned away from it with Gollum, to seek another way in."],
  ["Minas Tirith", 476, 404, 1, [-8, 14, "end"], "The White City of Gondor, built in seven tiers against Mount Mindolluin; besieged and relieved at the Pelennor Fields. No two of its gates face the same way. The White Tree stood withered in the Citadel until Aragorn found a sapling."],
  ["Osgiliath", 493, 404, 0, null, "Ruined former capital of Gondor, straddling the Anduin. Its Dome of Stars and palantír were lost in the Kin-strife; Faramir made his last stand there."],
  ["Minas Morgul and Cirith Ungol", 509, 404, 0, null, "The tower of the Nazgûl, and the stair and pass above it guarded by Shelob. Gollum led the hobbits up the stairs; Sam rescued Frodo from the tower at the top."],
  ["Mount Doom", 560, 403, 1, [0, 19, "middle"], "Orodruin, the fiery mountain where Sauron forged the One Ring, and where it was unmade on 25 March 3019. Only the fire in its heart, the Sammath Naur, burned hot enough to destroy it."],
  ["Barad-dûr", 590, 388, 1, [8, 4, "start"], "Sauron's Dark Tower, founded on the power of the Ring; it fell in ruin when the Ring was destroyed. Built in the Second Age, thrown down by the Last Alliance, and raised again in the Third."],
  ["Dol Amroth", 398, 446, 0, null, "Coastal princedom of Gondor, whose Swan Knights ride to the Pelennor. Its princes were said to have Elvish blood. Prince Imrahil rode to the Pelennor and stood among the Captains."],
  ["Pelargir", 488, 440, 0, null, "Gondor's great river-port, where Aragorn and the Army of the Dead seize the Corsair fleet. It was founded by the Faithful of Númenor long before the Downfall."],
  ["Umbar", 462, 490, 1, [8, 4, "start"], "Haven of the Corsairs, once Númenor's great fortress, where Ar-Pharazôn landed and Sauron surrendered. The Corsairs, rebels of Gondor and Black Númenóreans, raided its coasts for centuries."],
];

export const ROUTES: { ring: [number, number][]; thorin: [number, number][] } = {
  ring: [[158, 204], [200, 214], [226, 200], [262, 192], [300, 186], [330, 186], [338, 215], [350, 240], [356, 266], [400, 286], [412, 300], [440, 322], [450, 345], [466, 330], [492, 328], [521, 347], [505, 378], [509, 404], [535, 406], [560, 403]],
  thorin: [[158, 200], [226, 196], [262, 188], [296, 176], [330, 182], [356, 172], [398, 166], [425, 150], [472, 118], [523, 128], [515, 100]],
};

export type Tale = { title: string; source: string; body: string[]; screen?: string };

export const TALES: Tale[] = [
  {
    title: "The Music and the Powers", source: "Ainulindalë and Valaquenta",
    body: [
      "Eru Ilúvatar sets themes before the Ainur, who sing them into a great Music. Melkor weaves a discord of his own, and Eru answers with themes that fold even that discord into a larger design.",
      "The Music is shown as a vision, then given Being with a single word: Eä, the World that Is. Many Ainur descend into it, becoming the Valar and Maiar, bound to Arda until its end.",
    ],
  },
  {
    title: "The war of the jewels", source: "Quenta Silmarillion",
    body: [
      "Fëanor captures the light of the Two Trees in three jewels. When Morgoth destroys the Trees and steals the jewels, Fëanor and his sons swear an oath of vengeance and lead the Noldor into exile.",
      "Six centuries of war follow in Beleriand: sieges and alliances with the first Men, hidden kingdoms and devastating defeats, until Eärendil's voyage brings the host of the Valar and Morgoth is overthrown.",
    ],
  },
  {
    title: "Beren and Lúthien", source: "The first of the great tales",
    body: [
      "A mortal outlaw stumbles into the hidden kingdom of Doriath and falls in love with the Elf-princess Lúthien. Her father demands a Silmaril as bride-price, expecting it to kill him.",
      "Together they pass Sauron's island tower, enter Angband in disguise, and cut a jewel from Morgoth's iron crown. Their tale echoes through every later age, above all in Aragorn and Arwen.",
    ],
  },
  {
    title: "The Children of Húrin", source: "The second of the great tales",
    body: [
      "Húrin defies Morgoth and is bound to watch his family's fate unfold. His son Túrin flees from refuge to refuge, from Doriath to an outlaw band to Nargothrond to the forest of Brethil, and everywhere his pride and the curse bring ruin.",
      "It is the darkest of the great tales, closest in spirit to the Finnish Kalevala that Tolkien loved.",
    ],
  },
  {
    title: "The Fall of Gondolin", source: "The third of the great tales",
    body: [
      "Turgon's hidden city outlasts every other Elven realm. Ulmo sends the mortal Tuor to warn it; Tuor weds Turgon's daughter Idril, and their son is Eärendil.",
      "Betrayed by Maeglin, the city is stormed by dragons and Balrogs, and Glorfindel dies slaying a Balrog so that the survivors can escape. It was the first tale Tolkien ever wrote, in 1917.",
    ],
  },
  {
    title: "The Downfall of Númenor", source: "Akallabêth",
    body: [
      "The Edain are rewarded with Númenor, an island raised from the sea. Over centuries its kings grow proud and come to fear death. Ar-Pharazôn brings Sauron home as a captive and is turned to the worship of Melkor.",
      "When he sails against the Undying Lands, Ilúvatar changes the world: Númenor is swallowed, Aman is removed beyond reach, and the world is made round. Elendil and the Faithful flee to Middle-earth.",
    ],
    screen: "On screen: Númenor and Ar-Pharazôn are dramatised in The Rings of Power.",
  },
  {
    title: "Of the Rings of Power", source: "The bridge to the Third Age",
    body: [
      "The forging of the Rings in Eregion, the Last Alliance, and the fatal choice of Isildur.",
      "Then the coming of the wizards, the long decline of the realms in exile, and the slow return of the Shadow.",
    ],
    screen: "On screen: The Rings of Power compresses these centuries into a single running story.",
  },
  {
    title: "The Hobbit", source: "There and back again",
    body: [
      "Gandalf and thirteen dwarves sweep Bilbo Baggins off on a quest to win back Erebor from the dragon Smaug. Trolls, goblins, giant spiders and the Elvenking's dungeons test them.",
      "In the dark beneath the mountains Bilbo wins a riddle-game and a magic ring. The dragon dies over Lake-town, and greed for the treasure ends in the Battle of Five Armies.",
    ],
    screen: "On screen: Rankin/Bass animation in 1977, and Peter Jackson's trilogy from 2012 to 2014.",
  },
  {
    title: "The Lord of the Rings", source: "In six books",
    body: [
      "Book I. Seventeen years after Bilbo's party, Gandalf confirms the ring is the One. Frodo flees the Shire with Sam, Merry and Pippin, pursued by Black Riders, and reaches Rivendell gravely wounded.",
      "Book II. The Council of Elrond resolves to destroy the Ring. Nine walkers set out; Gandalf falls in Moria; they rest in Lothlórien and break apart at Amon Hen.",
      "Book III. Aragorn, Legolas and Gimli pursue the captured hobbits and find Gandalf returned. Rohan is roused, Helm's Deep holds, and the Ents overthrow Isengard.",
      "Book IV. Frodo and Sam take Gollum as their guide, cross the Dead Marshes, meet Faramir in Ithilien and are betrayed to Shelob at Cirith Ungol.",
      "Book V. Minas Tirith is besieged. Rohan's charge, Aragorn's arrival on the captured Corsair ships and the fall of the Witch-king win the Pelennor; the Captains march on the Black Gate as a decoy.",
      "Book VI. Sam rescues Frodo; they cross Mordor, and Gollum's struggle at the brink destroys the Ring. The King returns, the hobbits cleanse the Shire of Saruman's ruffians, and the Ring-bearers sail West.",
    ],
    screen: "On screen: Bakshi in 1978, Jackson's trilogy from 2001 to 2003, and The Hunt for Gollum to come in 2027.",
  },
];

export const RINGS: Record<string, [string, string]> = {
  one: ["The One Ring", "Forged by Sauron alone in the fires of Orodruin around SA 1600, to master all the other rings; into it he poured much of his own native power. Plain gold to the eye, it shows a fiery inscription in the Black Speech when heated. It makes a mortal wearer invisible, but draws him toward the shadow-world where the Ringwraiths walk, and it stretches out his life without adding to it. It has a will of its own and always seeks its master: it abandoned Isildur, deserted Gollum, and came to Bilbo's hand. Cut from Sauron's hand by Isildur, lost in the Anduin, hoarded by Gollum, found by Bilbo, and unmade where it was made on 25 March TA 3019."],
  three: ["The Three", "Narya, Nenya and Vilya were made by Celebrimbor alone and never touched by Sauron. They were not made to conquer or to hide, but to understand, to make and to heal, to keep things unstained by time. When Sauron put on the One, Celebrimbor sent them away into the keeping of the Wise, and Sauron never laid hands on them. Yet they were bound to the One: while it endured the Elves dared not use them openly, and when it was destroyed their power faded."],
  narya: ["Narya, the Ring of Fire", "Set with a red stone. Celebrimbor gave it to Gil-galad, who passed it to Círdan; Círdan gave it to Gandalf on his arrival, to kindle hearts against despair. Its power is to rouse courage and resist weariness. Gandalf wore it hidden for two thousand years, and few ever knew. Only at the Grey Havens did it show openly on his hand."],
  nenya: ["Nenya, the Ring of Adamant", "Mithril set with a white stone, the Ring of Water. Worn by Galadriel, it preserved Lothlórien from the decay of time. Frodo, as a Ring-bearer, could see it on her finger when Sam could not. She knew the cost of his errand: if the One were destroyed, Nenya would fail, and the Golden Wood would fade."],
  vilya: ["Vilya, the Ring of Air", "Gold with a great blue stone, mightiest of the Three. Held by Gil-galad, then by Elrond at Rivendell. Under its power the valley of Imladris stayed a refuge through the long wars of the North, untouched even when Angmar was at its height. Elrond wore it openly at last on the road to the Havens."],
  seven: ["The Seven", "Given to the Dwarf-lords. Durin's folk held that their ring was given to their king by Celebrimbor himself, not by Sauron. Dwarves could not be made into wraiths or slaves, but their rings kindled a hunger for gold that brought ruin wherever it went. Four were consumed by dragons; Sauron recovered the other three, the last taken from Thráin in Dol Guldur."],
  nine: ["The Nine", "Given to kings, sorcerers and warriors of Men. Their bearers won wealth and long life, then faded into the Nazgûl, the Ringwraiths, wholly enslaved to the One. Sauron kept the Nine himself, and through them he ruled the wraiths. Only two are named: their lord, the Witch-king of Angmar, and Khamûl the Easterling, who haunted Dol Guldur. They fear water and fire, and they hunt chiefly by scent, for in daylight they see only shadows."],
};

export const SILMARILS: [string, string][] = [
  ["In the sky", "Bound to Eärendil's brow as he sails the heavens; Men see it as the evening and morning star."],
  ["In the fire", "Seized by Maedhros, it burned his hand; in anguish he leapt with it into a fiery chasm in the earth."],
  ["In the sea", "Maglor, likewise burned, flung his into the waves and wandered the shores ever after, singing in grief."],
];

export const PEOPLES: [string, string, string][] = [
  ["Elves", "Quendi, the Firstborn", "Awoke beneath the stars at Cuiviénen. Immortal and bound to the world, they divided into the Vanyar, Noldor and Teleri who went West, the Sindar who stayed, and the Silvan folk of the woods. They do not sicken or age, but they can be slain, or die of grief, and then their spirits go to the Halls of Mandos and may in time return. In the end they fade, or sail into the West."],
  ["Men", "Atani, the Followers", "Awoke at the first sunrise. Their gift from Ilúvatar is death, release from the circles of the world; even the Elves do not know where they go. The Edain became the Númenóreans, granted three times the span of other Men, and later the Dúnedain, whose long years are the last echo of it. Other peoples include the Rohirrim, Easterlings, Haradrim and Drúedain."],
  ["Hobbits", "Periannath, the Halflings", "A small, earthy branch of Men. Harfoots, Stoors and Fallohides crossed the Misty Mountains and settled the Shire in TA 1601. They love good food, gardens, gifts and family trees, distrust machines and adventures, and can vanish quietly when big folk blunder by. Pipe-weed was their gift to the world. Where they first came from, they themselves had forgotten."],
  ["Dwarves", "Khazâd, the Naugrim", "Made in secret by Aulë and given true life by Ilúvatar. Descended from seven Fathers, chief among them Durin the Deathless, whose folk delved Khazad-dûm. Aulë made them stubborn and hardy to endure the days of Melkor. They work stone and metal better than anyone, keep their own tongue secret, and forget neither a wrong nor a kindness. Their women are few, and so like the men in looks that other peoples believed there were none."],
  ["Ainur", "Valar and Maiar", "Holy spirits of Ilúvatar's thought. Those who entered the world are the Valar, its great powers, and the lesser Maiar who serve them. They can take bodily shape as Elves and Men do, but are not bound to it. The Valar govern Arda on Ilúvatar's behalf; some Maiar, Sauron and the Balrogs among them, were turned to evil."],
  ["Istari", "the wizards", "Five Maiar sent around TA 1000 in the guise of old men: Gandalf, Saruman, Radagast and the two Blue Wizards, Alatar and Pallando, who went into the East. They were forbidden to meet Sauron's power with power, or to dominate the peoples they came to help, and their bodies could tire and be hurt. Only Gandalf kept faith to the end."],
  ["Ents", "Onodrim, shepherds of trees", "Woken in answer to Yavanna's fear for the forests. Slow to anger and terrible when roused; they lost the Entwives long ago. The longer they live the more tree-like they grow, and some have sunk into sleep and become trees. Their speech is so slow that a name is a whole story, and their strength can break stone walls."],
  ["Eagles", "birds of Manwë", "Thorondor aided the Noldor; Gwaihir bore Gandalf from Orthanc and lifted the Ring-bearers from the slopes of Mount Doom. They watch Middle-earth for Manwë and cannot simply be summoned; they come rarely, and usually when hope is nearly gone."],
  ["Orcs and Trolls", "servants of the Shadow", "Bred by Morgoth in mockery of the Children of Ilúvatar. Saruman and Sauron later raised the stronger Uruk-hai and the Olog-hai. Orcs hate the Sun, their masters and each other, and are always quarrelling; Tolkien never fully settled where they came from. Trolls of the old kind turn to stone in daylight."],
  ["Dragons and Balrogs", "terrors of Morgoth", "Fire-drakes such as Glaurung, winged Ancalagon and Smaug; and the Balrogs, Maiar of fire turned to his service. A dragon's gaze and voice are as dangerous as its flame. The Balrogs, cloaked in shadow and wielding whips of fire, were the most feared of Morgoth's captains."],
];

export const OTHER_TONGUES: [string, string][] = [
  ["Khuzdul", "the Dwarves' secret tongue, made by Aulë"],
  ["Adûnaic", "the speech of Númenor"],
  ["Westron", "the Common Speech, rendered as English"],
  ["Rohirric", "rendered as Old English"],
  ["Black Speech", "devised by Sauron for his servants"],
  ["Entish", "slow, sonorous and never hasty"],
  ["Tengwar", "the flowing letters devised by Fëanor"],
  ["Cirth", "angular runes of Daeron, adopted by the Dwarves"],
];

export const WORDS: [string, string, string][] = [
  ["mellon", "friend", "Sindarin"], ["elen", "star", "Quenya"], ["Arda", "the realm, the world", "Quenya"], ["Eä", "it is, let it be", "Quenya"],
  ["anor", "sun", "Sindarin"], ["ithil", "moon", "Sindarin"], ["galadh", "tree", "Sindarin"], ["Mithrandir", "grey pilgrim", "Sindarin"],
  ["Imladris", "deep dale of the cleft", "Sindarin"], ["Dúnadan", "Man of the West", "Sindarin"], ["namárië", "farewell", "Quenya"], ["Khazâd", "Dwarves", "Khuzdul"],
];

export type Kind = "elf" | "man" | "hob" | "dwf" | "ain" | "foe" | "oth";

export const KINDS: Record<Kind, { label: string; tint: string }> = {
  elf: { label: "Elves", tint: "#2c6b68" },
  man: { label: "Men", tint: "#2f4f7a" },
  hob: { label: "Hobbits", tint: "#4f6a2a" },
  dwf: { label: "Dwarves", tint: "#a5461f" },
  ain: { label: "Ainur and Maiar", tint: "#5b4a8c" },
  foe: { label: "Servants of the Enemy", tint: "#8e2a22" },
  oth: { label: "Ents and others", tint: "#80620f" },
};

// name, epithet, kind, ages active, biography, screen note
export const CHARACTERS: [string, string, Kind, string, string, string][] = [
  ["Melkor", "Morgoth, the Black Foe", "foe", "1", "Mightiest of the Ainur, who wove discord into the Music. He marred Arda from its making, threw down the Lamps, slew the Trees with Ungoliant and stole the Silmarils. Thrust into the Void after the War of Wrath.", "Never shown on screen; his shadow hangs over The Rings of Power."],
  ["Fëanor", "Curufinwë, spirit of fire", "elf", "1", "Greatest craftsman of the Noldor, maker of the Silmarils and deviser of the Tengwar. His terrible Oath drove the Noldor out of Valinor and into ruin. Slain by Balrogs soon after reaching Middle-earth.", "Not yet adapted."],
  ["Fingolfin", "High King of the Noldor", "elf", "1", "Led his people across the Grinding Ice after Fëanor burned the ships. After the Battle of Sudden Flame he rode alone to Angband, challenged Morgoth to single combat and wounded him seven times before he fell.", "Not yet adapted."],
  ["Thingol", "Elu Thingol, Elwë Singollo", "elf", "1", "King of Doriath and lord of the Sindar, who saw the light of the Trees but stayed in Middle-earth for love of Melian. Slain in his own halls in a quarrel over the Silmaril.", "Not yet adapted."],
  ["Melian", "the Maia of Doriath", "ain", "1", "A Maia of Valinor who wed Thingol; her Girdle of enchantment hid Doriath from the Enemy. Mother of Lúthien and foremother of Elrond and Aragorn.", "Not yet adapted."],
  ["Lúthien", "Tinúviel, the nightingale", "elf", "1", "Daughter of Thingol and Melian, fairest of the Children of Ilúvatar. She sang Morgoth's court to sleep so Beren could cut a Silmaril from his crown, and chose a mortal fate. Tolkien had her name carved on Edith's grave.", "Aragorn tells her tale on Weathertop in Jackson's Fellowship."],
  ["Beren", "Erchamion, the One-handed", "man", "1", "Mortal hero of the House of Bëor. Set the impossible bride-price of a Silmaril, he won it with Lúthien and lost his hand to the wolf Carcharoth. His name is on Tolkien's own gravestone.", "Not yet adapted."],
  ["Finrod Felagund", "Lord of the Caves", "elf", "1", "Founder of Nargothrond and first of the Elves to befriend Men. Keeping an old oath, he aided Beren's quest and died in Sauron's dungeons defending him from a werewolf.", "Will Fletcher in The Rings of Power."],
  ["Túrin Turambar", "Master of Doom", "man", "1", "Son of Húrin, hounded by Morgoth's curse. Outlaw, captain and dragon-slayer, every victory curdled into tragedy. He slew Glaurung, then learned the full horror of what the dragon had wrought.", "Not yet adapted."],
  ["Glaurung", "Father of Dragons", "foe", "1", "First of the wingless fire-drakes. He sacked Nargothrond and bound Túrin and his sister Nienor with his gaze and his lies.", "Not yet adapted."],
  ["Maedhros", "the Tall", "elf", "1", "Eldest son of Fëanor, chained by the wrist to the cliffs of Thangorodrim until Fingon rescued him. At the end of the Age he seized a Silmaril, found it burned him, and cast himself with it into a fiery chasm.", "Not yet adapted."],
  ["Eärendil", "the Mariner", "elf", "1", "Half-elven son of Tuor and Idril. Bearing a Silmaril, he sailed to Valinor to plead for Elves and Men, and now sails the sky as the evening and morning star. A 1914 poem about him was the seed of the whole legendarium.", "Galadriel's phial in the films holds his light."],
  ["Sauron", "Annatar, the Necromancer", "foe", "123", "A Maia of Aulë who became Morgoth's chief servant. In fair form as Annatar he taught the smiths of Eregion, then forged the One Ring. Overthrown at the end of the Second Age, he returned, and fell for good when the Ring was unmade.", "An armoured giant and a lidless eye of flame in Jackson's films; Charlie Vickers in The Rings of Power."],
  ["Celebrimbor", "Silver-fist", "elf", "2", "Grandson of Fëanor and lord of the smiths of Eregion. He forged the Three alone, and was tortured to death by Sauron when Eregion fell.", "Charles Edwards in The Rings of Power."],
  ["Gil-galad", "Ereinion, the last High King", "elf", "12", "Last High King of the Noldor in Middle-earth, ruler of Lindon. With Elendil he led the Last Alliance and fell in combat with Sauron.", "Mark Ferguson in the Fellowship prologue; Benjamin Walker in The Rings of Power."],
  ["Elros", "Tar-Minyatur", "man", "12", "Twin brother of Elrond who chose a mortal fate. First King of Númenor, granted a life of five hundred years.", "Not yet adapted."],
  ["Ar-Pharazôn", "the Golden", "man", "2", "Last and proudest King of Númenor. He humbled Sauron and took him captive, was ruined by him, and launched the armada against the Undying Lands that drowned his island.", "Trystan Gravelle in The Rings of Power."],
  ["Elendil", "the Tall", "man", "2", "Leader of the Faithful who escaped the Downfall with nine ships and founded Arnor and Gondor. He died in the Last Alliance; his sword Narsil broke beneath him.", "Peter McKenzie in the Fellowship prologue; Lloyd Owen in The Rings of Power."],
  ["Isildur", "heir of Elendil", "man", "23", "Took up the shards of Narsil and cut the Ring from Sauron's hand, then refused to destroy it. Ambushed by Orcs at the Gladden Fields, where the Ring slipped from his finger into the Anduin.", "Harry Sinclair in the films; Maxim Baldry in The Rings of Power."],
  ["Elrond", "Half-elven, Lord of Imladris", "elf", "123", "Herald of Gil-galad, keeper of Vilya and founder of Rivendell. Father of Arwen, Elladan and Elrohir; host of the Council that formed the Fellowship.", "Hugo Weaving in both trilogies; Robert Aramayo in The Rings of Power."],
  ["Galadriel", "Lady of Lórien", "elf", "123", "A princess of the Noldor who joined the revolt against the Valar. Keeper of Nenya and Lady of Lothlórien; tempted by the Ring, she refused it and sailed West at the end of the Third Age.", "Cate Blanchett in both trilogies; Morfydd Clark in The Rings of Power."],
  ["Gandalf", "Mithrandir, Olórin", "ain", "3", "A Maia sent as one of the Istari to rally the free peoples. Keeper of Narya, he fell fighting the Balrog of Moria and returned as Gandalf the White.", "Ian McKellen in both trilogies; Daniel Weyman in The Rings of Power."],
  ["Saruman", "Curunír, the White", "ain", "3", "Head of the Istari and the White Council. Studying the Enemy's arts, he came to covet the Ring and made Isengard a war-forge. Slain at last by his servant Gríma at Bag End.", "Christopher Lee in both trilogies."],
  ["Radagast", "the Brown", "ain", "3", "An Istar devoted to the beasts and birds of Middle-earth. He unwittingly lured Gandalf to Orthanc, but his message also sent the Eagle that rescued him.", "Sylvester McCoy in The Hobbit trilogy."],
  ["Bilbo Baggins", "the Burglar", "hob", "3", "Hired as burglar for Thorin's company, he found the Ring under the Misty Mountains. He wrote the Red Book of Westmarch and sailed West at the age of 131.", "Ian Holm in The Lord of the Rings; Martin Freeman in The Hobbit."],
  ["Frodo Baggins", "the Ring-bearer", "hob", "3", "Bilbo's heir, who bore the Ring from the Shire to Mount Doom. At the brink he could not let it go; the quest was saved through Gollum. Wounded in body and spirit, he sailed West in 3021.", "Elijah Wood; Ian Holm voiced him in the 1981 BBC radio drama."],
  ["Samwise Gamgee", "Sam", "hob", "3", "Frodo's gardener and steadfast companion, who carried his master up the slopes of Mount Doom. Briefly a Ring-bearer himself; later Mayor of the Shire for seven terms.", "Sean Astin."],
  ["Meriadoc Brandybuck", "Merry", "hob", "3", "Swore service to Théoden and rode hidden to the Pelennor, where his blade from the Barrow-downs struck the Witch-king and undid the spell that held him together.", "Dominic Monaghan."],
  ["Peregrin Took", "Pippin", "hob", "3", "Looked into the palantír of Orthanc, entered the service of Gondor and saved Faramir from his father's pyre.", "Billy Boyd."],
  ["Aragorn", "Strider, Elessar", "man", "3", "Chieftain of the Dúnedain and heir of Isildur, raised in Rivendell. He bore the reforged sword Andúril, led the Dead to Pelargir and was crowned King of Gondor and Arnor.", "Viggo Mortensen."],
  ["Arwen", "Undómiel, the Evenstar", "elf", "3", "Daughter of Elrond, said to be Lúthien's likeness returned. She chose mortality to wed Aragorn and became Queen of the reunited kingdom.", "Liv Tyler."],
  ["Legolas", "Greenleaf", "elf", "3", "Prince of the Woodland Realm, son of Thranduil. His friendship with Gimli healed an ancient feud; after Aragorn's death he sailed West with Gimli beside him.", "Orlando Bloom in both trilogies."],
  ["Gimli", "Lockbearer", "dwf", "3", "Son of Glóin and the Dwarf of the Fellowship. Galadriel gave him three strands of her hair; he later became lord of the Glittering Caves.", "John Rhys-Davies, who also voiced Treebeard."],
  ["Boromir", "Captain of the White Tower", "man", "3", "Elder son of Denethor, who came to Rivendell seeking the meaning of a dream. He tried to seize the Ring, repented, and died defending Merry and Pippin.", "Sean Bean."],
  ["Faramir", "Captain of Ithilien", "man", "3", "Denethor's younger son, who had the Ring within his grasp and let it go. Later Prince of Ithilien and husband of Éowyn.", "David Wenham."],
  ["Éowyn", "Lady of Rohan", "man", "3", "Riding in disguise as Dernhelm, she stood over her fallen uncle and, with Merry, slew the Witch-king of Angmar, whom no man could defeat.", "Miranda Otto, who also narrates The War of the Rohirrim."],
  ["Éomer", "Third Marshal of the Mark", "man", "3", "Nephew of Théoden who led the Rohirrim at the Pelennor and became king after him; a lifelong friend of Aragorn.", "Karl Urban."],
  ["Théoden", "King of the Mark", "man", "3", "King of Rohan, roused by Gandalf from the poison of Saruman's counsel. He led the charge that broke the siege of Minas Tirith and fell on the Pelennor Fields.", "Bernard Hill."],
  ["Denethor II", "Steward of Gondor", "man", "3", "Proud, far-sighted ruler who wrestled with Sauron through the palantír of Minas Tirith. Undone by despair, he burned himself on a pyre.", "John Noble."],
  ["Gollum", "Sméagol", "hob", "3", "A river-hobbit who murdered his friend Déagol for the Ring and was consumed by it over five centuries. At Mount Doom he seized it from Frodo and fell with it into the fire.", "Andy Serkis, who directs and stars in The Hunt for Gollum, due 17 December 2027."],
  ["Thorin Oakenshield", "King under the Mountain", "dwf", "3", "Heir of Durin who led twelve dwarves and a hobbit to reclaim Erebor. Gripped by the dragon-sickness, he made peace with Bilbo before dying of wounds from the Battle of Five Armies.", "Richard Armitage."],
  ["Thranduil", "the Elvenking", "elf", "3", "Sindarin king of the Woodland Realm in northern Mirkwood and father of Legolas.", "Lee Pace in The Hobbit trilogy."],
  ["Bard", "the Bowman", "man", "3", "Grim archer of Lake-town, of the line of Girion, who slew Smaug and refounded Dale as its king.", "Luke Evans."],
  ["Smaug", "the Golden", "foe", "3", "Last of the great dragons of the North. He seized Erebor in 2770 and slept on its hoard until the Quest roused him; shot down over Lake-town by Bard.", "Benedict Cumberbatch, in voice and motion capture."],
  ["Treebeard", "Fangorn", "oth", "3", "Eldest of the Ents, the tree-herds. Roused by Merry and Pippin, he led the march that broke Isengard.", "Voiced by John Rhys-Davies."],
  ["Tom Bombadil", "Master of wood and water", "oth", "3", "An enigmatic being older than the rivers, over whom the Ring had no power. He rescues the hobbits in the Old Forest and again on the Barrow-downs.", "Cut from Jackson's films; Rory Kinnear in The Rings of Power. The planned Shadow of the Past draws on his chapters."],
  ["Witch-king", "Lord of the Nazgûl", "foe", "3", "Chief of the Ringwraiths, once a king of Men. He destroyed the northern kingdom from Angmar and led Mordor's assault on Minas Tirith before falling to Éowyn and Merry.", "Played in costume by Lawrence Makoare in The Return of the King."],
  ["Shelob", "the Great", "foe", "3", "Last child of Ungoliant, lurking in the pass of Cirith Ungol. Sam drove her off with Galadriel's phial and the blade Sting.", "Fully digital in The Return of the King."],
  ["Helm Hammerhand", "ninth King of Rohan", "man", "3", "Grim king of the Long Winter, besieged in the Hornburg that bears his name; it is said he died standing frozen in the dike.", "Voiced by Brian Cox in the anime film The War of the Rohirrim (2024)."],
];

export const BOOKS: [string, string, string][] = [
  ["1937", "The Hobbit", "Revised in 1951 so that the Ring's nature fits its sequel."],
  ["1954", "The Fellowship of the Ring", "First volume of The Lord of the Rings."],
  ["1954", "The Two Towers", "Second volume."],
  ["1955", "The Return of the King", "Third volume, with the Appendices: chronologies, family trees, calendars and scripts."],
  ["1962", "The Adventures of Tom Bombadil", "Verses presented as hobbit poems from the Red Book."],
  ["1977", "The Silmarillion", "Assembled from the papers by Christopher Tolkien with Guy Gavriel Kay."],
  ["1980", "Unfinished Tales", "Númenor, Galadriel, the Istari, the hunt for the Ring and more."],
  ["1981", "The Letters", "A window onto his intentions; expanded edition in 2023."],
  ["1983–96", "The History of Middle-earth", "Twelve volumes tracing every draft, beginning with The Book of Lost Tales."],
  ["2007", "The Children of Húrin", "The first great tale as a standalone narrative."],
  ["2017", "Beren and Lúthien", "The tale traced through its many versions."],
  ["2018", "The Fall of Gondolin", "The last book edited by Christopher Tolkien."],
  ["2021", "The Nature of Middle-earth", "Late essays on time, the Elves and the land, edited by Carl F. Hostetter."],
  ["2022", "The Fall of Númenor", "The Second Age gathered into one volume, edited by Brian Sibley."],
];

// year, title, note, badge
export const SCREEN: [string, string, string, string][] = [
  ["1977", "The Hobbit", "Rankin/Bass animated television film.", ""],
  ["1978", "The Lord of the Rings", "Ralph Bakshi's rotoscoped animation, covering roughly the first half of the story.", ""],
  ["1980", "The Return of the King", "Rankin/Bass television sequel to their Hobbit.", ""],
  ["1981", "BBC radio drama", "A thirteen-hour Radio 4 adaptation with Ian Holm as Frodo and Michael Hordern as Gandalf.", ""],
  ["2001", "The Fellowship of the Ring", "Peter Jackson's trilogy begins, shot back to back in New Zealand.", ""],
  ["2002", "The Two Towers", "Andy Serkis's motion-captured Gollum becomes a landmark of visual effects.", ""],
  ["2003", "The Return of the King", "Won all eleven Oscars it was nominated for, including Best Picture; the trilogy took seventeen in all.", ""],
  ["2012–14", "The Hobbit trilogy", "An Unexpected Journey, The Desolation of Smaug and The Battle of the Five Armies.", ""],
  ["2019", "Tolkien", "Biopic of his youth and war years, with Nicholas Hoult and Lily Collins.", ""],
  ["2022–24", "The Rings of Power, seasons 1 and 2", "Prime Video's Second Age series: the forging of the Rings and the rise of Sauron.", ""],
  ["2024", "The War of the Rohirrim", "Anime feature directed by Kenji Kamiyama about Helm Hammerhand and the founding of Helm's Deep.", ""],
  ["Nov 2026", "The Rings of Power, season 3", "Premiered 11 November, set years later at the height of the War of the Elves and Sauron as the One Ring is forged.", "Latest"],
  ["Dec 2027", "The Hunt for Gollum", "Directed by and starring Andy Serkis, set between The Hobbit and The Fellowship; due 17 December.", "Upcoming"],
  ["TBA", "Shadow of the Past", "Co-written by Stephen Colbert, Philippa Boyens and Peter McGee: years after Frodo's departure, Sam, Merry and Pippin retrace their first steps through the Old Forest and Barrow-downs chapters.", "In development"],
];

export const COLOPHON =
  "An unofficial fan chronicle with no ties to the Tolkien Estate or any studio. Seals are original monograms rather than portraits, and every summary is written fresh rather than quoted. Set in Piazzolla, Caveat and IBM Plex Mono. Screen notes are current to December 2026.";
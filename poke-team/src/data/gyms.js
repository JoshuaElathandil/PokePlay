// The gyms Ash challenged in the anime, in the order he battled them,
// with the Pokémon each leader used against him on screen.
// Team entries are PokéAPI names. Use { species, form } for a special form,
// e.g. Korrina's Lucario Mega Evolves, so its stats come from "lucario-mega".

export const REGIONS = [
  {
    name: "Kanto",
    gyms: [
      { leader: "Brock", city: "Pewter", badge: "Boulder", type: "rock", team: ["geodude", "onix"] },
      { leader: "Misty", city: "Cerulean", badge: "Cascade", type: "water", team: ["staryu", "starmie"] },
      { leader: "Lt. Surge", city: "Vermilion", badge: "Thunder", type: "electric", team: ["raichu"] },
      { leader: "Erika", city: "Celadon", badge: "Rainbow", type: "grass", team: ["weepinbell", "tangela", "gloom"] },
      { leader: "Koga", city: "Fuchsia", badge: "Soul", type: "poison", team: ["golbat", "venomoth"] },
      { leader: "Sabrina", city: "Saffron", badge: "Marsh", type: "psychic", team: ["kadabra"] },
      { leader: "Blaine", city: "Cinnabar", badge: "Volcano", type: "fire", team: ["ninetales", "rhydon", "magmar"] },
      { leader: "Giovanni", city: "Viridian", badge: "Earth", type: "ground", team: ["rhyhorn", "persian", "mewtwo"] },
    ],
  },
  {
    name: "Johto",
    gyms: [
      { leader: "Falkner", city: "Violet", badge: "Zephyr", type: "flying", team: ["hoothoot", "dodrio", "pidgeot"] },
      { leader: "Bugsy", city: "Azalea", badge: "Hive", type: "bug", team: ["spinarak", "metapod", "scyther"] },
      { leader: "Whitney", city: "Goldenrod", badge: "Plain", type: "normal", team: ["clefairy", "miltank"] },
      { leader: "Morty", city: "Ecruteak", badge: "Fog", type: "ghost", team: ["gastly", "haunter", "gengar"] },
      { leader: "Chuck", city: "Cianwood", badge: "Storm", type: "fighting", team: ["machoke", "poliwrath"] },
      { leader: "Jasmine", city: "Olivine", badge: "Mineral", type: "steel", team: ["magnemite", "steelix"] },
      { leader: "Pryce", city: "Mahogany", badge: "Glacier", type: "ice", team: ["dewgong", "piloswine"] },
      { leader: "Clair", city: "Blackthorn", badge: "Rising", type: "dragon", team: ["kingdra", "gyarados", "dragonair"] },
    ],
  },
  {
    name: "Hoenn",
    gyms: [
      { leader: "Roxanne", city: "Rustboro", badge: "Stone", type: "rock", team: ["geodude", "nosepass"] },
      { leader: "Brawly", city: "Dewford", badge: "Knuckle", type: "fighting", team: ["machop", "hariyama"] },
      { leader: "Wattson", city: "Mauville", badge: "Dynamo", type: "electric", team: ["magnemite", "voltorb", "magneton"] },
      { leader: "Flannery", city: "Lavaridge", badge: "Heat", type: "fire", team: ["slugma", "magcargo", "torkoal"] },
      { leader: "Norman", city: "Petalburg", badge: "Balance", type: "normal", team: ["slakoth", "vigoroth", "slaking"] },
      { leader: "Winona", city: "Fortree", badge: "Feather", type: "flying", team: ["pelipper", "swellow", "skarmory", "altaria"] },
      { leader: "Tate & Liza", city: "Mossdeep", badge: "Mind", type: "psychic", team: ["lunatone", "solrock"] },
      { leader: "Juan", city: "Sootopolis", badge: "Rain", type: "water", team: ["luvdisc", "sealeo", "whiscash", "milotic"] },
    ],
  },
  {
    name: "Sinnoh",
    gyms: [
      { leader: "Roark", city: "Oreburgh", badge: "Coal", type: "rock", team: ["geodude", "onix", "cranidos"] },
      { leader: "Gardenia", city: "Eterna", badge: "Forest", type: "grass", team: ["cherubi", "turtwig", "roserade"] },
      { leader: "Maylene", city: "Veilstone", badge: "Cobble", type: "fighting", team: ["meditite", "machoke", "lucario"] },
      { leader: "Crasher Wake", city: "Pastoria", badge: "Fen", type: "water", team: ["gyarados", "quagsire", "floatzel"] },
      { leader: "Fantina", city: "Hearthome", badge: "Relic", type: "ghost", team: ["drifblim", "gengar", "mismagius"] },
      { leader: "Byron", city: "Canalave", badge: "Mine", type: "steel", team: ["bronzor", "steelix", "bastiodon"] },
      { leader: "Candice", city: "Snowpoint", badge: "Icicle", type: "ice", team: ["snover", "sneasel", "medicham", "abomasnow"] },
      { leader: "Volkner", city: "Sunyshore", badge: "Beacon", type: "electric", team: ["jolteon", "raichu", "electivire"] },
    ],
  },
  {
    name: "Unova",
    gyms: [
      { leader: "Cilan, Chili & Cress", city: "Striaton", badge: "Trio", type: "grass", team: ["pansage", "pansear", "panpour"] },
      { leader: "Lenora", city: "Nacrene", badge: "Basic", type: "normal", team: ["herdier", "watchog"] },
      { leader: "Burgh", city: "Castelia", badge: "Insect", type: "bug", team: ["whirlipede", "dwebble", "leavanny"] },
      { leader: "Elesa", city: "Nimbasa", badge: "Bolt", type: "electric", team: ["emolga", "zebstrika"] },
      { leader: "Clay", city: "Driftveil", badge: "Quake", type: "ground", team: ["krokorok", "palpitoad", "excadrill"] },
      { leader: "Skyla", city: "Mistralton", badge: "Jet", type: "flying", team: ["swoobat", "unfezant", "swanna"] },
      { leader: "Brycen", city: "Icirrus", badge: "Freeze", type: "ice", team: ["vanillish", "beartic"] },
      { leader: "Drayden", city: "Opelucid", badge: "Legend", type: "dragon", team: ["druddigon", "fraxure", "haxorus"] },
    ],
  },
  {
    name: "Kalos",
    gyms: [
      { leader: "Viola", city: "Santalune", badge: "Bug", type: "bug", team: ["surskit", "vivillon"] },
      { leader: "Grant", city: "Cyllage", badge: "Cliff", type: "rock", team: ["amaura", "tyrunt"] },
      {
        leader: "Korrina", city: "Shalour", badge: "Rumble", type: "fighting",
        team: ["mienfoo", "machoke", { species: "lucario", form: "lucario-mega" }],
      },
      { leader: "Ramos", city: "Coumarine", badge: "Plant", type: "grass", team: ["jumpluff", "weepinbell", "gogoat"] },
      { leader: "Clemont", city: "Lumiose", badge: "Voltage", type: "electric", team: ["bunnelby", "heliolisk", "luxray"] },
      { leader: "Valerie", city: "Laverre", badge: "Fairy", type: "fairy", team: ["spritzee", "mawile", "sylveon"] },
      { leader: "Olympia", city: "Anistar", badge: "Psychic", type: "psychic", team: ["sigilyph", "slowking", "meowstic-female"] },
      { leader: "Wulfric", city: "Snowbelle", badge: "Iceberg", type: "ice", team: ["cryogonal", "abomasnow", "avalugg"] },
    ],
  },
];

// Leaders get tougher through each region: gym 1 is Lv. 12, gym 8 is Lv. 50.
// Their last Pokémon (the ace) is 3 levels higher.
const GYM_LEVELS = [12, 16, 20, 26, 32, 38, 44, 50];

// Give every gym an id ("kanto-1") and its number, and work out each Pokémon's level
for (const region of REGIONS) {
  region.gyms.forEach((gym, i) => {
    gym.id = `${region.name.toLowerCase()}-${i + 1}`;
    gym.number = i + 1;
    gym.region = region.name;
    gym.team = gym.team.map((entry, j) => {
      const { species, form } = typeof entry === "string" ? { species: entry } : entry;
      const ace = j === gym.team.length - 1;
      return { species, form: form ?? species, level: GYM_LEVELS[i] + (ace ? 3 : 0) };
    });
  });
}

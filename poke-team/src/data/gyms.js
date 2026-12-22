// The 48 gyms Ash earned badges from in the anime (Kanto to Kalos), in the order he
// battled them, with every Pokémon each leader used against him in those official
// gym battles (including earlier lost attempts at the same gym), in send-out order.
//
// Source: Bulbapedia, "User:Satsjoe/Ash's Gym and Trial battles"
// https://bulbapedia.bulbagarden.net/wiki/User:Satsjoe/Ash%27s_Gym_and_Trial_battles
//
// Team entries are PokéAPI names. Use { species, form } for a special form,
// e.g. Korrina's Lucario Mega Evolves, so its stats come from "lucario-mega".
// A Pokémon that evolved mid-battle (Sabrina's Abra, Koga's Venonat...) is listed
// in its evolved form.

export const REGIONS = [
  {
    name: "Kanto",
    gyms: [
      { leader: "Brock", city: "Pewter", badge: "Boulder", type: "rock", team: ["geodude", "onix"] },
      { leader: "Misty", city: "Cerulean", badge: "Cascade", type: "water", team: ["staryu", "starmie"] },
      { leader: "Lt. Surge", city: "Vermilion", badge: "Thunder", type: "electric", team: ["raichu"] },
      { leader: "Sabrina", city: "Saffron", badge: "Marsh", type: "psychic", team: ["kadabra"] },
      { leader: "Erika", city: "Celadon", badge: "Rainbow", type: "grass", team: ["tangela", "weepinbell", "gloom"] },
      { leader: "Koga", city: "Fuchsia", badge: "Soul", type: "poison", team: ["venomoth", "golbat"] },
      { leader: "Blaine", city: "Cinnabar", badge: "Volcano", type: "fire", team: ["ninetales", "rhydon", "magmar"] },
      // Giovanni was away, so Jessie and James ran the Viridian Gym against Ash
      {
        leader: "Team Rocket", city: "Viridian", badge: "Earth", type: "ground",
        team: ["machamp", "kingler", "rhydon", "arbok", "weezing"],
      },
    ],
  },
  {
    name: "Johto",
    gyms: [
      { leader: "Falkner", city: "Violet", badge: "Zephyr", type: "flying", team: ["hoothoot", "dodrio", "pidgeot"] },
      { leader: "Bugsy", city: "Azalea", badge: "Hive", type: "bug", team: ["spinarak", "metapod", "scyther"] },
      { leader: "Whitney", city: "Goldenrod", badge: "Plain", type: "normal", team: ["nidorina", "clefairy", "miltank"] },
      { leader: "Morty", city: "Ecruteak", badge: "Fog", type: "ghost", team: ["gastly", "haunter", "gengar"] },
      { leader: "Chuck", city: "Cianwood", badge: "Storm", type: "fighting", team: ["poliwrath", "machoke"] },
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
      { leader: "Flannery", city: "Lavaridge", badge: "Heat", type: "fire", team: ["magcargo", "slugma", "torkoal"] },
      { leader: "Norman", city: "Petalburg", badge: "Balance", type: "normal", team: ["slakoth", "vigoroth", "slaking"] },
      { leader: "Winona", city: "Fortree", badge: "Feather", type: "flying", team: ["altaria", "pelipper", "swellow"] },
      { leader: "Tate & Liza", city: "Mossdeep", badge: "Mind", type: "psychic", team: ["solrock", "lunatone"] },
      { leader: "Juan", city: "Sootopolis", badge: "Rain", type: "water", team: ["sealeo", "seaking", "luvdisc", "whiscash", "milotic"] },
    ],
  },
  {
    name: "Sinnoh",
    gyms: [
      // Roark's Cranidos evolved into Rampardos before Ash's rematch
      { leader: "Roark", city: "Oreburgh", badge: "Coal", type: "rock", team: ["onix", "geodude", "rampardos"] },
      { leader: "Gardenia", city: "Eterna", badge: "Forest", type: "grass", team: ["cherubi", "turtwig", "roserade"] },
      { leader: "Maylene", city: "Veilstone", badge: "Cobble", type: "fighting", team: ["machoke", "meditite", "lucario"] },
      { leader: "Crasher Wake", city: "Pastoria", badge: "Fen", type: "water", team: ["gyarados", "quagsire", "floatzel"] },
      { leader: "Fantina", city: "Hearthome", badge: "Relic", type: "ghost", team: ["gengar", "mismagius", "drifblim"] },
      { leader: "Byron", city: "Canalave", badge: "Mine", type: "steel", team: ["bronzor", "steelix", "bastiodon"] },
      { leader: "Candice", city: "Snowpoint", badge: "Icicle", type: "ice", team: ["sneasel", "medicham", "snover", "abomasnow"] },
      { leader: "Volkner", city: "Sunyshore", badge: "Beacon", type: "electric", team: ["electivire", "jolteon", "luxray"] },
    ],
  },
  {
    name: "Unova",
    gyms: [
      // Ash battled all three Striaton brothers: Chili, then Cress, then Cilan
      { leader: "Chili, Cress & Cilan", city: "Striaton", badge: "Trio", type: "normal", team: ["pansear", "panpour", "pansage"] },
      { leader: "Lenora", city: "Nacrene", badge: "Basic", type: "normal", team: ["lillipup", "herdier", "watchog"] },
      { leader: "Burgh", city: "Castelia", badge: "Insect", type: "bug", team: ["dwebble", "whirlipede", "leavanny"] },
      { leader: "Elesa", city: "Nimbasa", badge: "Bolt", type: "electric", team: ["zebstrika", "emolga", "tynamo"] },
      { leader: "Clay", city: "Driftveil", badge: "Quake", type: "ground", team: ["krokorok", "palpitoad", "excadrill"] },
      { leader: "Skyla", city: "Mistralton", badge: "Jet", type: "flying", team: ["swoobat", "unfezant", "swanna"] },
      { leader: "Brycen", city: "Icirrus", badge: "Freeze", type: "ice", team: ["vanillish", "cryogonal", "beartic"] },
      { leader: "Roxie", city: "Virbank", badge: "Toxic", type: "poison", team: ["koffing", "scolipede", "garbodor"] },
    ],
  },
  {
    name: "Kalos",
    gyms: [
      { leader: "Viola", city: "Santalune", badge: "Bug", type: "bug", team: ["surskit", "vivillon"] },
      { leader: "Grant", city: "Cyllage", badge: "Cliff", type: "rock", team: ["onix", "tyrunt"] },
      {
        leader: "Korrina", city: "Shalour", badge: "Rumble", type: "fighting",
        team: ["mienfoo", "machoke", { species: "lucario", form: "lucario-mega" }],
      },
      { leader: "Ramos", city: "Coumarine", badge: "Plant", type: "grass", team: ["jumpluff", "weepinbell", "gogoat"] },
      { leader: "Clemont", city: "Lumiose", badge: "Voltage", type: "electric", team: ["bunnelby", "heliolisk", "luxray"] },
      { leader: "Valerie", city: "Laverre", badge: "Fairy", type: "fairy", team: ["sylveon", "spritzee"] },
      // A double battle against two Meowstic, one male and one female
      { leader: "Olympia", city: "Anistar", badge: "Psychic", type: "psychic", team: ["meowstic-male", "meowstic-female"] },
      { leader: "Wulfric", city: "Snowbelle", badge: "Iceberg", type: "ice", team: ["bergmite", "avalugg", "abomasnow"] },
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

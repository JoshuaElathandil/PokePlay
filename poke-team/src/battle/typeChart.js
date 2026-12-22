// How well each attacking type hits each defending type (the modern, Gen 6+ chart).
// Anything not listed is normal damage (x1).
const CHART = {
  normal:   { half: ["rock", "steel"], none: ["ghost"] },
  fire:     { double: ["grass", "ice", "bug", "steel"], half: ["fire", "water", "rock", "dragon"] },
  water:    { double: ["fire", "ground", "rock"], half: ["water", "grass", "dragon"] },
  electric: { double: ["water", "flying"], half: ["electric", "grass", "dragon"], none: ["ground"] },
  grass:    { double: ["water", "ground", "rock"], half: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"] },
  ice:      { double: ["grass", "ground", "flying", "dragon"], half: ["fire", "water", "ice", "steel"] },
  fighting: { double: ["normal", "ice", "rock", "dark", "steel"], half: ["poison", "flying", "psychic", "bug", "fairy"], none: ["ghost"] },
  poison:   { double: ["grass", "fairy"], half: ["poison", "ground", "rock", "ghost"], none: ["steel"] },
  ground:   { double: ["fire", "electric", "poison", "rock", "steel"], half: ["grass", "bug"], none: ["flying"] },
  flying:   { double: ["grass", "fighting", "bug"], half: ["electric", "rock", "steel"] },
  psychic:  { double: ["fighting", "poison"], half: ["psychic", "steel"], none: ["dark"] },
  bug:      { double: ["grass", "psychic", "dark"], half: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"] },
  rock:     { double: ["fire", "ice", "flying", "bug"], half: ["fighting", "ground", "steel"] },
  ghost:    { double: ["psychic", "ghost"], half: ["dark"], none: ["normal"] },
  dragon:   { double: ["dragon"], half: ["steel"], none: ["fairy"] },
  dark:     { double: ["psychic", "ghost"], half: ["fighting", "dark", "fairy"] },
  steel:    { double: ["ice", "rock", "fairy"], half: ["fire", "water", "electric", "steel"] },
  fairy:    { double: ["fighting", "dragon", "dark"], half: ["fire", "poison", "steel"] },
};

// Multiply across both of the defender's types: e.g. Electric vs Water/Flying = 2 x 2 = 4
export function effectiveness(attackType, defenderTypes) {
  const row = CHART[attackType] ?? {};
  return defenderTypes.reduce((total, type) => {
    if (row.none?.includes(type)) return 0;
    if (row.double?.includes(type)) return total * 2;
    if (row.half?.includes(type)) return total * 0.5;
    return total;
  }, 1);
}

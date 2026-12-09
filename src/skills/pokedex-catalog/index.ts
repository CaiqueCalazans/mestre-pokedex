import type {
  GenerationRange,
  PokemonDetails,
  PokemonSpecies,
  PokemonTypeKey,
  PokemonTypeStyle,
} from '../types';

export const GENERATIONS: GenerationRange[] = [
  { id: 1, short: 'Gen 1 · Kanto', label: 'Gen 1 (Kanto)', start: 1, end: 151 },
  { id: 2, short: 'Gen 2 · Johto', label: 'Gen 2 (Johto)', start: 152, end: 251 },
  { id: 3, short: 'Gen 3 · Hoenn', label: 'Gen 3 (Hoenn)', start: 252, end: 386 },
  { id: 4, short: 'Gen 4 · Sinnoh', label: 'Gen 4 (Sinnoh)', start: 387, end: 493 },
  { id: 5, short: 'Gen 5 · Unova', label: 'Gen 5 (Unova)', start: 494, end: 649 },
  { id: 6, short: 'Gen 6 · Kalos', label: 'Gen 6 (Kalos)', start: 650, end: 721 },
  { id: 7, short: 'Gen 7 · Alola', label: 'Gen 7 (Alola)', start: 722, end: 809 },
  { id: 8, short: 'Gen 8 · Galar', label: 'Gen 8 (Galar)', start: 810, end: 905 },
  { id: 9, short: 'Gen 9 · Paldea', label: 'Gen 9 (Paldea)', start: 906, end: 1025 },
];

export const POKEMON_TYPE_STYLES: Record<PokemonTypeKey, PokemonTypeStyle> = {
  normal: {
    key: 'normal',
    label: 'Normal',
    hex: '#a8a29e',
    softBg: 'rgba(168, 162, 158, 0.14)',
    borderHex: '#a8a29e',
    textClass: 'text-stone-300',
  },
  fire: {
    key: 'fire',
    label: 'Fogo',
    hex: '#f97316',
    softBg: 'rgba(249, 115, 22, 0.16)',
    borderHex: '#f97316',
    textClass: 'text-orange-300',
  },
  water: {
    key: 'water',
    label: 'Água',
    hex: '#3b82f6',
    softBg: 'rgba(59, 130, 246, 0.16)',
    borderHex: '#3b82f6',
    textClass: 'text-blue-300',
  },
  electric: {
    key: 'electric',
    label: 'Elétrico',
    hex: '#eab308',
    softBg: 'rgba(234, 179, 8, 0.16)',
    borderHex: '#eab308',
    textClass: 'text-yellow-300',
  },
  grass: {
    key: 'grass',
    label: 'Planta',
    hex: '#22c55e',
    softBg: 'rgba(34, 197, 94, 0.16)',
    borderHex: '#22c55e',
    textClass: 'text-emerald-300',
  },
  ice: {
    key: 'ice',
    label: 'Gelo',
    hex: '#22d3ee',
    softBg: 'rgba(34, 211, 238, 0.16)',
    borderHex: '#22d3ee',
    textClass: 'text-cyan-300',
  },
  fighting: {
    key: 'fighting',
    label: 'Lutador',
    hex: '#ef4444',
    softBg: 'rgba(239, 68, 68, 0.16)',
    borderHex: '#ef4444',
    textClass: 'text-red-300',
  },
  poison: {
    key: 'poison',
    label: 'Venenoso',
    hex: '#a855f7',
    softBg: 'rgba(168, 85, 247, 0.16)',
    borderHex: '#a855f7',
    textClass: 'text-purple-300',
  },
  ground: {
    key: 'ground',
    label: 'Terra',
    hex: '#d97706',
    softBg: 'rgba(217, 119, 6, 0.16)',
    borderHex: '#d97706',
    textClass: 'text-amber-300',
  },
  flying: {
    key: 'flying',
    label: 'Ar',
    hex: '#38bdf8',
    softBg: 'rgba(56, 189, 248, 0.16)',
    borderHex: '#38bdf8',
    textClass: 'text-sky-300',
  },
  psychic: {
    key: 'psychic',
    label: 'Psíquico',
    hex: '#ec4899',
    softBg: 'rgba(236, 72, 153, 0.16)',
    borderHex: '#ec4899',
    textClass: 'text-pink-300',
  },
  bug: {
    key: 'bug',
    label: 'Inseto',
    hex: '#84cc16',
    softBg: 'rgba(132, 204, 22, 0.16)',
    borderHex: '#84cc16',
    textClass: 'text-lime-300',
  },
  rock: {
    key: 'rock',
    label: 'Pedra',
    hex: '#ca8a04',
    softBg: 'rgba(202, 138, 4, 0.16)',
    borderHex: '#ca8a04',
    textClass: 'text-yellow-200',
  },
  ghost: {
    key: 'ghost',
    label: 'Fantasma',
    hex: '#8b5cf6',
    softBg: 'rgba(139, 92, 246, 0.16)',
    borderHex: '#8b5cf6',
    textClass: 'text-violet-300',
  },
  dragon: {
    key: 'dragon',
    label: 'Dragão',
    hex: '#6366f1',
    softBg: 'rgba(99, 102, 241, 0.16)',
    borderHex: '#6366f1',
    textClass: 'text-indigo-300',
  },
  dark: {
    key: 'dark',
    label: 'Sombrio',
    hex: '#64748b',
    softBg: 'rgba(100, 116, 139, 0.18)',
    borderHex: '#94a3b8',
    textClass: 'text-slate-300',
  },
  steel: {
    key: 'steel',
    label: 'Aço',
    hex: '#94a3b8',
    softBg: 'rgba(148, 163, 184, 0.16)',
    borderHex: '#cbd5e1',
    textClass: 'text-slate-200',
  },
  fairy: {
    key: 'fairy',
    label: 'Fada',
    hex: '#f472b6',
    softBg: 'rgba(244, 114, 182, 0.16)',
    borderHex: '#f472b6',
    textClass: 'text-pink-200',
  },
};

const COLOR_PT_BR: Record<string, string> = {
  black: 'Preto',
  blue: 'Azul',
  brown: 'Marrom',
  gray: 'Cinza',
  green: 'Verde',
  pink: 'Rosa',
  purple: 'Roxo',
  red: 'Vermelho',
  white: 'Branco',
  yellow: 'Amarelo',
};

const HABITAT_PT_BR: Record<string, string> = {
  cave: 'Cavernas',
  forest: 'Florestas',
  grassland: 'Campos e planícies',
  mountain: 'Montanhas',
  rare: 'Locais raros e isolados',
  'rough-terrain': 'Terrenos acidentados',
  sea: 'Oceanos e mares',
  urban: 'Áreas urbanas',
  'waters-edge': 'Margens de rios e lagos',
};

const DIET_BY_TYPE: Record<PokemonTypeKey, string> = {
  grass: 'Absorve luz solar, água mineral e nutrientes do solo.',
  fire: 'Consome frutas secas, brasas minerais e calor ambiental.',
  water: 'Alimenta-se de algas marinhas, pequenos peixes e plâncton.',
  electric: 'Recarrega-se com eletricidade estática e frutas tostadas.',
  flying: 'Consome sementes, frutas no topo das árvores e pequenos insetos.',
  ground: 'Alimenta-se de raízes subterrâneas, argila e minerais do solo.',
  rock: 'Consome rochas ricas em minerais, cristais e minérios.',
  bug: 'Alimenta-se de néctar floral, seiva de árvores e folhas jovens.',
  poison: 'Consome matéria orgânica, insetos e substâncias que neutraliza.',
  psychic: 'Alimenta-se de frutas leves e energia psíquica do ambiente.',
  fighting: 'Dieta energética rica em proteínas, grãos e frutas silvestres.',
  ice: 'Consome cristais de gelo puro e presas de águas glaciais.',
  ghost: 'Absorve energia vital sutil, calor residual ou partículas etéreas.',
  dragon: 'Consome frutas raras, presas maiores e energia elementar.',
  dark: 'Caçador noturno que busca frutas ocultas e pequenas presas.',
  steel: 'Alimenta-se de minérios metálicos, ferro e ligas minerais.',
  fairy: 'Consome néctar de flores, orvalho matinal e frutas doces.',
  normal: 'Dieta variada à base de frutas (berries), grãos e folhas.',
};

const SPECIAL_NAMES: Record<string, string> = {
  'nidoran-f': 'Nidoran♀',
  'nidoran-m': 'Nidoran♂',
  'mr-mime': 'Mr. Mime',
  'mime-jr': 'Mime Jr.',
  'mr-rime': 'Mr. Rime',
  'ho-oh': 'Ho-Oh',
  'porygon-z': 'Porygon-Z',
  'jangmo-o': 'Jangmo-o',
  'hakamo-o': 'Hakamo-o',
  'kommo-o': 'Kommo-o',
  'type-null': 'Type: Null',
  'tapu-koko': 'Tapu Koko',
  'tapu-lele': 'Tapu Lele',
  'tapu-bulu': 'Tapu Bulu',
  'tapu-fini': 'Tapu Fini',
  'great-tusk': 'Great Tusk',
  'scream-tail': 'Scream Tail',
  'brute-bonnet': 'Brute Bonnet',
  'flutter-mane': 'Flutter Mane',
  'slither-wing': 'Slither Wing',
  'sandy-shocks': 'Sandy Shocks',
  'iron-treads': 'Iron Treads',
  'iron-bundle': 'Iron Bundle',
  'iron-hands': 'Iron Hands',
  'iron-jugulis': 'Iron Jugulis',
  'iron-moth': 'Iron Moth',
  'iron-thorns': 'Iron Thorns',
  'roaring-moon': 'Roaring Moon',
  'iron-valiant': 'Iron Valiant',
  'walking-wake': 'Walking Wake',
  'iron-leaves': 'Iron Leaves',
  'gouging-fire': 'Gouging Fire',
  'raging-bolt': 'Raging Bolt',
  'iron-boulder': 'Iron Boulder',
  'iron-crown': 'Iron Crown',
  'wo-chien': 'Wo-Chien',
  'chien-pao': 'Chien-Pao',
  'ting-lu': 'Ting-Lu',
  'chi-yu': 'Chi-Yu',
};

const FALLBACK_SEED: Array<{
  id: number;
  name: string;
  types: PokemonTypeKey[];
  color: string;
  heightMeters: number;
  weightKg: number;
  habitat: string;
}> = [
  { id: 1, name: 'Bulbasaur', types: ['grass', 'poison'], color: 'Verde', heightMeters: 0.7, weightKg: 6.9, habitat: 'Campos e planícies' },
  { id: 4, name: 'Charmander', types: ['fire'], color: 'Vermelho', heightMeters: 0.6, weightKg: 8.5, habitat: 'Montanhas' },
  { id: 7, name: 'Squirtle', types: ['water'], color: 'Azul', heightMeters: 0.5, weightKg: 9.0, habitat: 'Margens de rios e lagos' },
  { id: 25, name: 'Pikachu', types: ['electric'], color: 'Amarelo', heightMeters: 0.4, weightKg: 6.0, habitat: 'Florestas' },
  { id: 39, name: 'Jigglypuff', types: ['normal', 'fairy'], color: 'Rosa', heightMeters: 0.5, weightKg: 5.5, habitat: 'Campos e planícies' },
  { id: 52, name: 'Meowth', types: ['normal'], color: 'Amarelo', heightMeters: 0.4, weightKg: 4.2, habitat: 'Áreas urbanas' },
  { id: 54, name: 'Psyduck', types: ['water'], color: 'Amarelo', heightMeters: 0.8, weightKg: 19.6, habitat: 'Margens de rios e lagos' },
  { id: 65, name: 'Alakazam', types: ['psychic'], color: 'Marrom', heightMeters: 1.5, weightKg: 48.0, habitat: 'Áreas urbanas' },
  { id: 94, name: 'Gengar', types: ['ghost', 'poison'], color: 'Roxo', heightMeters: 1.5, weightKg: 40.5, habitat: 'Cavernas' },
  { id: 130, name: 'Gyarados', types: ['water', 'flying'], color: 'Azul', heightMeters: 6.5, weightKg: 235.0, habitat: 'Margens de rios e lagos' },
  { id: 133, name: 'Eevee', types: ['normal'], color: 'Marrom', heightMeters: 0.3, weightKg: 6.5, habitat: 'Áreas urbanas' },
  { id: 143, name: 'Snorlax', types: ['normal'], color: 'Preto', heightMeters: 2.1, weightKg: 460.0, habitat: 'Montanhas' },
  { id: 149, name: 'Dragonite', types: ['dragon', 'flying'], color: 'Marrom', heightMeters: 2.2, weightKg: 210.0, habitat: 'Margens de rios e lagos' },
  { id: 150, name: 'Mewtwo', types: ['psychic'], color: 'Roxo', heightMeters: 2.0, weightKg: 122.0, habitat: 'Locais raros e isolados' },
  { id: 151, name: 'Mew', types: ['psychic'], color: 'Rosa', heightMeters: 0.4, weightKg: 4.0, habitat: 'Locais raros e isolados' },
  { id: 152, name: 'Chikorita', types: ['grass'], color: 'Verde', heightMeters: 0.9, weightKg: 6.4, habitat: 'Campos e planícies' },
  { id: 155, name: 'Cyndaquil', types: ['fire'], color: 'Amarelo', heightMeters: 0.5, weightKg: 7.9, habitat: 'Campos e planícies' },
  { id: 158, name: 'Totodile', types: ['water'], color: 'Azul', heightMeters: 0.6, weightKg: 9.5, habitat: 'Margens de rios e lagos' },
  { id: 175, name: 'Togepi', types: ['fairy'], color: 'Branco', heightMeters: 0.3, weightKg: 1.5, habitat: 'Florestas' },
  { id: 196, name: 'Espeon', types: ['psychic'], color: 'Roxo', heightMeters: 0.9, weightKg: 26.5, habitat: 'Áreas urbanas' },
  { id: 197, name: 'Umbreon', types: ['dark'], color: 'Preto', heightMeters: 1.0, weightKg: 27.0, habitat: 'Áreas urbanas' },
  { id: 212, name: 'Scizor', types: ['bug', 'steel'], color: 'Vermelho', heightMeters: 1.8, weightKg: 118.0, habitat: 'Campos e planícies' },
  { id: 248, name: 'Tyranitar', types: ['rock', 'dark'], color: 'Verde', heightMeters: 2.0, weightKg: 202.0, habitat: 'Montanhas' },
  { id: 249, name: 'Lugia', types: ['psychic', 'flying'], color: 'Branco', heightMeters: 5.2, weightKg: 216.0, habitat: 'Locais raros e isolados' },
  { id: 252, name: 'Treecko', types: ['grass'], color: 'Verde', heightMeters: 0.5, weightKg: 5.0, habitat: 'Florestas' },
  { id: 255, name: 'Torchic', types: ['fire'], color: 'Vermelho', heightMeters: 0.4, weightKg: 2.5, habitat: 'Campos e planícies' },
  { id: 258, name: 'Mudkip', types: ['water'], color: 'Azul', heightMeters: 0.4, weightKg: 7.6, habitat: 'Margens de rios e lagos' },
  { id: 282, name: 'Gardevoir', types: ['psychic', 'fairy'], color: 'Branco', heightMeters: 1.6, weightKg: 48.4, habitat: 'Áreas urbanas' },
  { id: 306, name: 'Aggron', types: ['steel', 'rock'], color: 'Cinza', heightMeters: 2.1, weightKg: 360.0, habitat: 'Montanhas' },
  { id: 330, name: 'Flygon', types: ['ground', 'dragon'], color: 'Verde', heightMeters: 2.0, weightKg: 82.0, habitat: 'Terrenos acidentados' },
  { id: 373, name: 'Salamence', types: ['dragon', 'flying'], color: 'Azul', heightMeters: 1.5, weightKg: 102.6, habitat: 'Terrenos acidentados' },
  { id: 376, name: 'Metagross', types: ['steel', 'psychic'], color: 'Azul', heightMeters: 1.6, weightKg: 550.0, habitat: 'Terrenos acidentados' },
  { id: 384, name: 'Rayquaza', types: ['dragon', 'flying'], color: 'Verde', heightMeters: 7.0, weightKg: 206.5, habitat: 'Locais raros e isolados' },
  { id: 387, name: 'Turtwig', types: ['grass'], color: 'Verde', heightMeters: 0.4, weightKg: 10.2, habitat: 'Margens de rios e lagos' },
  { id: 390, name: 'Chimchar', types: ['fire'], color: 'Marrom', heightMeters: 0.5, weightKg: 6.2, habitat: 'Montanhas' },
  { id: 393, name: 'Piplup', types: ['water'], color: 'Azul', heightMeters: 0.4, weightKg: 5.2, habitat: 'Oceanos e mares' },
  { id: 405, name: 'Luxray', types: ['electric'], color: 'Azul', heightMeters: 1.4, weightKg: 42.0, habitat: 'Campos e planícies' },
  { id: 445, name: 'Garchomp', types: ['dragon', 'ground'], color: 'Azul', heightMeters: 1.9, weightKg: 95.0, habitat: 'Montanhas' },
  { id: 448, name: 'Lucario', types: ['fighting', 'steel'], color: 'Azul', heightMeters: 1.2, weightKg: 54.0, habitat: 'Montanhas' },
  { id: 470, name: 'Leafeon', types: ['grass'], color: 'Verde', heightMeters: 1.0, weightKg: 25.5, habitat: 'Florestas' },
  { id: 471, name: 'Glaceon', types: ['ice'], color: 'Azul', heightMeters: 0.8, weightKg: 25.9, habitat: 'Regiões geladas' },
  { id: 493, name: 'Arceus', types: ['normal'], color: 'Branco', heightMeters: 3.2, weightKg: 320.0, habitat: 'Locais raros e isolados' },
  { id: 495, name: 'Snivy', types: ['grass'], color: 'Verde', heightMeters: 0.6, weightKg: 8.1, habitat: 'Florestas' },
  { id: 498, name: 'Tepig', types: ['fire'], color: 'Vermelho', heightMeters: 0.5, weightKg: 9.9, habitat: 'Campos e planícies' },
  { id: 501, name: 'Oshawott', types: ['water'], color: 'Azul', heightMeters: 0.5, weightKg: 5.9, habitat: 'Margens de rios e lagos' },
  { id: 530, name: 'Excadrill', types: ['ground', 'steel'], color: 'Cinza', heightMeters: 0.7, weightKg: 40.4, habitat: 'Cavernas' },
  { id: 553, name: 'Krookodile', types: ['ground', 'dark'], color: 'Vermelho', heightMeters: 1.5, weightKg: 96.3, habitat: 'Terrenos acidentados' },
  { id: 571, name: 'Zoroark', types: ['dark'], color: 'Cinza', heightMeters: 1.6, weightKg: 81.1, habitat: 'Florestas' },
  { id: 609, name: 'Chandelure', types: ['ghost', 'fire'], color: 'Preto', heightMeters: 1.0, weightKg: 34.3, habitat: 'Áreas urbanas' },
  { id: 612, name: 'Haxorus', types: ['dragon'], color: 'Amarelo', heightMeters: 1.8, weightKg: 105.5, habitat: 'Cavernas' },
  { id: 635, name: 'Hydreigon', types: ['dark', 'dragon'], color: 'Azul', heightMeters: 1.8, weightKg: 160.0, habitat: 'Montanhas' },
  { id: 650, name: 'Chespin', types: ['grass'], color: 'Verde', heightMeters: 0.4, weightKg: 9.0, habitat: 'Florestas' },
  { id: 653, name: 'Fennekin', types: ['fire'], color: 'Vermelho', heightMeters: 0.4, weightKg: 9.4, habitat: 'Campos e planícies' },
  { id: 656, name: 'Froakie', types: ['water'], color: 'Azul', heightMeters: 0.3, weightKg: 7.0, habitat: 'Margens de rios e lagos' },
  { id: 658, name: 'Greninja', types: ['water', 'dark'], color: 'Azul', heightMeters: 1.5, weightKg: 40.0, habitat: 'Florestas' },
  { id: 663, name: 'Talonflame', types: ['fire', 'flying'], color: 'Vermelho', heightMeters: 1.2, weightKg: 24.5, habitat: 'Montanhas' },
  { id: 681, name: 'Aegislash', types: ['steel', 'ghost'], color: 'Marrom', heightMeters: 1.7, weightKg: 53.0, habitat: 'Locais históricos' },
  { id: 700, name: 'Sylveon', types: ['fairy'], color: 'Rosa', heightMeters: 1.0, weightKg: 23.5, habitat: 'Campos e planícies' },
  { id: 706, name: 'Goodra', types: ['dragon'], color: 'Roxo', heightMeters: 2.0, weightKg: 150.5, habitat: 'Pântanos e matas' },
  { id: 718, name: 'Zygarde', types: ['dragon', 'ground'], color: 'Verde', heightMeters: 5.0, weightKg: 305.0, habitat: 'Cavernas' },
  { id: 722, name: 'Rowlet', types: ['grass', 'flying'], color: 'Marrom', heightMeters: 0.3, weightKg: 1.5, habitat: 'Florestas' },
  { id: 725, name: 'Litten', types: ['fire'], color: 'Vermelho', heightMeters: 0.4, weightKg: 4.3, habitat: 'Áreas urbanas' },
  { id: 728, name: 'Popplio', types: ['water'], color: 'Azul', heightMeters: 0.4, weightKg: 7.5, habitat: 'Oceanos e mares' },
  { id: 745, name: 'Lycanroc', types: ['rock'], color: 'Marrom', heightMeters: 0.8, weightKg: 25.0, habitat: 'Montanhas' },
  { id: 778, name: 'Mimikyu', types: ['ghost', 'fairy'], color: 'Amarelo', heightMeters: 0.2, weightKg: 0.7, habitat: 'Áreas sombrias' },
  { id: 785, name: 'Tapu Koko', types: ['electric', 'fairy'], color: 'Amarelo', heightMeters: 1.8, weightKg: 20.5, habitat: 'Ruínas antigas' },
  { id: 800, name: 'Necrozma', types: ['psychic'], color: 'Preto', heightMeters: 2.4, weightKg: 230.0, habitat: 'Locais raros e isolados' },
  { id: 807, name: 'Zeraora', types: ['electric'], color: 'Amarelo', heightMeters: 1.5, weightKg: 44.5, habitat: 'Montanhas' },
  { id: 809, name: 'Melmetal', types: ['steel'], color: 'Cinza', heightMeters: 2.5, weightKg: 800.0, habitat: 'Locais raros e isolados' },
  { id: 810, name: 'Grookey', types: ['grass'], color: 'Verde', heightMeters: 0.3, weightKg: 5.0, habitat: 'Florestas' },
  { id: 813, name: 'Scorbunny', types: ['fire'], color: 'Branco', heightMeters: 0.3, weightKg: 4.5, habitat: 'Campos e planícies' },
  { id: 816, name: 'Sobble', types: ['water'], color: 'Azul', heightMeters: 0.3, weightKg: 4.0, habitat: 'Margens de rios e lagos' },
  { id: 823, name: 'Corviknight', types: ['flying', 'steel'], color: 'Roxo', heightMeters: 2.2, weightKg: 75.0, habitat: 'Montanhas' },
  { id: 849, name: 'Toxtricity', types: ['electric', 'poison'], color: 'Roxo', heightMeters: 1.6, weightKg: 40.0, habitat: 'Áreas urbanas' },
  { id: 887, name: 'Dragapult', types: ['dragon', 'ghost'], color: 'Verde', heightMeters: 3.0, weightKg: 50.0, habitat: 'Regiões antigas' },
  { id: 888, name: 'Zacian', types: ['fairy'], color: 'Azul', heightMeters: 2.8, weightKg: 110.0, habitat: 'Florestas sagradas' },
  { id: 890, name: 'Eternatus', types: ['poison', 'dragon'], color: 'Roxo', heightMeters: 20.0, weightKg: 950.0, habitat: 'Locais raros e isolados' },
  { id: 892, name: 'Urshifu', types: ['fighting', 'dark'], color: 'Cinza', heightMeters: 1.9, weightKg: 105.0, habitat: 'Montanhas' },
  { id: 906, name: 'Sprigatito', types: ['grass'], color: 'Verde', heightMeters: 0.4, weightKg: 4.1, habitat: 'Campos e planícies' },
  { id: 909, name: 'Fuecoco', types: ['fire'], color: 'Vermelho', heightMeters: 0.4, weightKg: 9.8, habitat: 'Terrenos quentes' },
  { id: 912, name: 'Quaxly', types: ['water'], color: 'Branco', heightMeters: 0.5, weightKg: 6.1, habitat: 'Margens de rios e lagos' },
  { id: 937, name: 'Ceruledge', types: ['fire', 'ghost'], color: 'Roxo', heightMeters: 1.6, weightKg: 62.0, habitat: 'Ruínas antigas' },
  { id: 959, name: 'Tinkaton', types: ['fairy', 'steel'], color: 'Rosa', heightMeters: 0.7, weightKg: 112.8, habitat: 'Montanhas' },
  { id: 979, name: 'Annihilape', types: ['fighting', 'ghost'], color: 'Cinza', heightMeters: 1.2, weightKg: 56.0, habitat: 'Montanhas' },
  { id: 998, name: 'Baxcalibur', types: ['dragon', 'ice'], color: 'Cinza', heightMeters: 2.1, weightKg: 210.0, habitat: 'Regiões geladas' },
  { id: 1000, name: 'Gholdengo', types: ['steel', 'ghost'], color: 'Amarelo', heightMeters: 1.2, weightKg: 30.0, habitat: 'Locais raros e isolados' },
  { id: 1007, name: 'Koraidon', types: ['fighting', 'dragon'], color: 'Vermelho', heightMeters: 2.5, weightKg: 303.0, habitat: 'Locais raros e isolados' },
  { id: 1008, name: 'Miraidon', types: ['electric', 'dragon'], color: 'Roxo', heightMeters: 3.5, weightKg: 240.0, habitat: 'Locais raros e isolados' },
  { id: 1017, name: 'Ogerpon', types: ['grass'], color: 'Verde', heightMeters: 1.2, weightKg: 39.8, habitat: 'Montanhas' },
  { id: 1024, name: 'Terapagos', types: ['normal'], color: 'Azul', heightMeters: 0.2, weightKg: 6.5, habitat: 'Cavernas cristalinas' },
];

export const FALLBACK_POKEMON: PokemonSpecies[] = FALLBACK_SEED.map((p) => ({
  id: p.id,
  rawName: p.name.toLowerCase().replace(/\s+/g, '-'),
  name: p.name,
}));

const FALLBACK_DETAILS_MAP = new Map<number, PokemonDetails>(
  FALLBACK_SEED.map((p) => [
    p.id,
    {
      id: p.id,
      types: p.types,
      color: p.color,
      heightMeters: p.heightMeters,
      weightKg: p.weightKg,
      habitat: p.habitat,
      diet: DIET_BY_TYPE[p.types[0]],
    },
  ])
);

const detailsCache = new Map<number, PokemonDetails>();

export function formatPokemonName(rawName: string): string {
  if (SPECIAL_NAMES[rawName]) return SPECIAL_NAMES[rawName];
  return rawName
    .split('-')[0]
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function getGenerationById(id: number): string {
  const found = GENERATIONS.find((g) => id >= g.start && id <= g.end);
  return found ? found.short : 'Pokédex';
}

export function getArtworkUrl(id: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

export function getTypeLabel(type: PokemonTypeKey): string {
  return POKEMON_TYPE_STYLES[type]?.label ?? type;
}

export function getPrimaryTypeStyle(types?: PokemonTypeKey[]): PokemonTypeStyle {
  const key = types && types.length > 0 ? types[0] : 'normal';
  return POKEMON_TYPE_STYLES[key] ?? POKEMON_TYPE_STYLES.normal;
}

export function filterPokemonPool(
  list: PokemonSpecies[],
  selectedGens: Set<number>
): PokemonSpecies[] {
  const pool = list.filter((p) => {
    const gen = GENERATIONS.find((g) => p.id >= g.start && p.id <= g.end);
    return gen ? selectedGens.has(gen.id) : false;
  });
  return pool.length >= 4 ? pool : list;
}

export interface CatalogLoadResult {
  species: PokemonSpecies[];
  source: 'online' | 'offline';
}

export async function fetchAllPokemon(): Promise<CatalogLoadResult> {
  try {
    const res = await fetch('https://pokeapi.co/api/v2/pokemon-species?limit=1025');
    if (!res.ok) throw new Error('HTTP error fetching PokeAPI');
    const data: { results: Array<{ name: string }> } = await res.json();
    const species = data.results.map((item, idx) => ({
      id: idx + 1,
      rawName: item.name,
      name: formatPokemonName(item.name),
    }));
    return { species, source: 'online' };
  } catch {
    return { species: FALLBACK_POKEMON, source: 'offline' };
  }
}

function normalizeTypeKey(rawType: string): PokemonTypeKey {
  if (rawType in POKEMON_TYPE_STYLES) {
    return rawType as PokemonTypeKey;
  }
  return 'normal';
}

export async function fetchPokemonDetails(id: number): Promise<PokemonDetails> {
  const cached = detailsCache.get(id);
  if (cached) return cached;

  try {
    const [pokemonRes, speciesRes] = await Promise.all([
      fetch(`https://pokeapi.co/api/v2/pokemon/${id}`),
      fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`),
    ]);

    if (!pokemonRes.ok) throw new Error('Failed to fetch pokemon details');

    const pokemonJson: {
      height: number;
      weight: number;
      types: Array<{ slot: number; type: { name: string } }>;
    } = await pokemonRes.json();

    const speciesJson: {
      color?: { name: string } | null;
      habitat?: { name: string } | null;
    } | null = speciesRes.ok ? await speciesRes.json() : null;

    const types = pokemonJson.types
      .sort((a, b) => a.slot - b.slot)
      .map((t) => normalizeTypeKey(t.type.name));

    const rawColor = speciesJson?.color?.name ?? '';
    const rawHabitat = speciesJson?.habitat?.name ?? '';

    const primaryType = types[0] ?? 'normal';
    const details: PokemonDetails = {
      id,
      types: types.length > 0 ? types : ['normal'],
      color: COLOR_PT_BR[rawColor] || 'Variada',
      heightMeters: Number((pokemonJson.height / 10).toFixed(1)),
      weightKg: Number((pokemonJson.weight / 10).toFixed(1)),
      habitat: HABITAT_PT_BR[rawHabitat] || 'Diversos biomas',
      diet: DIET_BY_TYPE[primaryType],
    };

    detailsCache.set(id, details);
    return details;
  } catch {
    const fallback = FALLBACK_DETAILS_MAP.get(id);
    if (fallback) {
      detailsCache.set(id, fallback);
      return fallback;
    }
    return {
      id,
      types: ['normal'],
      color: 'Variada',
      heightMeters: 1.0,
      weightKg: 20.0,
      habitat: 'Diversos biomas',
      diet: DIET_BY_TYPE.normal,
    };
  }
}

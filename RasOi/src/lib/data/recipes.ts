/**
 * 30 curated "use-it-up" recipes — the user's 6 Dec 2026 spec (names + use-up mapping).
 * Steps are plain, short instructions authored for this app — no invented provenance,
 * no credentials claimed, nothing measured. `foodItemId` = FoodItem slug (seed rewrites to integer FK).
 * Structure loosely follows the spec's "3+1" (3 base ingredients + 1 technique).
 */
import type { Recipe } from '../../types/recipe';

const r = (recipe: Recipe): Recipe => recipe;

export const RECIPES: Recipe[] = [
  r({ slug: 'coriander-chutney', name: 'Coriander chutney', cuisine: 'south-indian', source: 'curated', timeMin: 10, servings: 2, vegetarian: true, tags: ['quick', 'chutney', 'south-indian'], ingredients: [
    { name: 'Coriander leaves', foodItemId: 'coriander-leaves', qty: '1 bunch', required: true },
    { name: 'Green chili', foodItemId: 'green-chilli', qty: '1–2', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '3 tbsp grated', required: true },
    { name: 'Tamarind', foodItemId: null, qty: 'a small piece', required: false }],
    steps: ['Wash and roughly chop coriander.', 'Grind with chili, coconut, tamarind and salt.', 'Loosen with water to chutney consistency.'] }),
  r({ slug: 'tomato-rasam', name: 'Tomato rasam', cuisine: 'south-indian', source: 'curated', timeMin: 20, servings: 2, vegetarian: true, tags: ['soup', 'south-indian', 'comfort'], ingredients: [
    { name: 'Tomato', foodItemId: 'tomato', qty: '2', required: true },
    { name: 'Curry leaves', foodItemId: 'curry-leaves', qty: '8', required: true },
    { name: 'Toor dal (cooked water)', foodItemId: 'toor-dal', qty: '½ cup', required: false },
    { name: 'Tamarind', foodItemId: null, qty: 'lemon-sized, soaked', required: true }],
    steps: ['Mash tomatoes with tamarind extract.', 'Add rasam powder and salt; simmer 5 min.', 'Add dal water; heat until foamy — do not boil.', 'Tadka: ghee, mustard, curry leaves.'] }),
  r({ slug: 'leftover-rice-upma', name: 'Leftover rice upma', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 2, vegetarian: true, tags: ['breakfast', 'leftover', 'quick'], ingredients: [
    { name: 'Cooked rice', foodItemId: 'cooked-rice', qty: '2 cups', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '1, chopped', required: true },
    { name: 'Green chili', foodItemId: 'green-chilli', qty: '1', required: true },
    { name: 'Curry leaves', foodItemId: 'curry-leaves', qty: '6', required: false }],
    steps: ['Temper oil, mustard, urad dal, curry leaves.', 'Add onion and chili; cook until translucent.', 'Add rice (break lumps), salt, turmeric; toss 5 min.'] }),
  r({ slug: 'vegetable-poriyal', name: 'Vegetable poriyal', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 3, vegetarian: true, tags: ['side-dish', 'south-indian'], ingredients: [
    { name: 'Mixed vegetables', foodItemId: null, qty: '2 cups chopped (any)', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '2 tbsp grated', required: true },
    { name: 'Mustard seeds', foodItemId: null, qty: '½ tsp', required: true }],
    steps: ['Temper mustard, urad dal, curry leaves in oil.', 'Add vegetables + salt + splash of water.', 'Cover and cook 8–10 min; finish with coconut.'] }),
  r({ slug: 'tomato-thokku', name: 'Tomato thokku', cuisine: 'south-indian', source: 'curated', timeMin: 25, servings: 4, vegetarian: true, tags: ['pickle', 'keeps-long'], ingredients: [
    { name: 'Tomato', foodItemId: 'tomato', qty: '4, chopped', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '1, chopped', required: true },
    { name: 'Chili powder', foodItemId: null, qty: '1 tsp', required: true }],
    steps: ['Sauté onion; add tomato and spices with salt.', 'Cook down to a thick, oil-releasing paste (15 min).', 'Cool and refrigerate; keeps ~2 weeks.'] }),
  r({ slug: 'banana-paniyaram', name: 'Banana paniyaram', cuisine: 'south-indian', source: 'curated', timeMin: 20, servings: 2, vegetarian: true, tags: ['snack', 'sweet'], ingredients: [
    { name: 'Banana', foodItemId: 'banana', qty: '2, mashed', required: true },
    { name: 'Wheat flour', foodItemId: 'wheat-flour', qty: '½ cup', required: true },
    { name: 'Jaggery', foodItemId: 'jaggery', qty: '2 tbsp, melted', required: true }],
    steps: ['Mix banana, flour, jaggery syrup and a pinch of salt.', 'Fry spoonfuls in ghee on a pan until golden both sides.'] }),
  r({ slug: 'curd-rice', name: 'Curd rice', cuisine: 'south-indian', source: 'curated', timeMin: 10, servings: 1, vegetarian: true, tags: ['comfort', 'quick', 'south-indian'], ingredients: [
    { name: 'Cooked rice', foodItemId: 'cooked-rice', qty: '1 cup', required: true },
    { name: 'Curd', foodItemId: 'curd', qty: '¾ cup', required: true },
    { name: 'Curry leaves', foodItemId: 'curry-leaves', qty: '6', required: true }],
    steps: ['Mash warm rice; stir in curd and salt.', 'Loosen with milk/water to preference.', 'Tadka: oil, mustard, urad dal, curry leaves.'] }),
  r({ slug: 'drumstick-sambar', name: 'Drumstick sambar', cuisine: 'south-indian', source: 'curated', timeMin: 30, servings: 3, vegetarian: true, tags: ['main', 'south-indian'], ingredients: [
    { name: 'Drumstick', foodItemId: 'drumstick', qty: '1, cut to 2-inch pieces', required: true },
    { name: 'Toor dal', foodItemId: 'toor-dal', qty: '½ cup, cooked', required: true },
    { name: 'Tomato', foodItemId: 'tomato', qty: '2', required: true },
    { name: 'Tamarind', foodItemId: null, qty: 'lemon-sized, soaked', required: true }],
    steps: ['Boil drumstick in tamarind extract with salt.', 'Add sambar powder and cooked dal; simmer 10 min.', 'Tadka: oil, mustard, curry leaves, hing.'] }),
  r({ slug: 'brinjal-curry', name: 'Brinjal curry', cuisine: 'south-indian', source: 'curated', timeMin: 25, servings: 2, vegetarian: true, tags: ['curry', 'south-indian'], ingredients: [
    { name: 'Brinjal', foodItemId: 'brinjal', qty: '4 medium', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '1, chopped', required: true },
    { name: 'Tomato', foodItemId: 'tomato', qty: '1', required: true }],
    steps: ['Sear brinjal pieces lightly.', 'Sauté onion, add tomato and spices to masala.', 'Add brinjal + ½ cup water; cover and cook 10 min.'] }),
  r({ slug: 'okra-fry', name: 'Ladies finger fry', cuisine: 'south-indian', source: 'curated', timeMin: 20, servings: 2, vegetarian: true, tags: ['side-dish', 'quick'], ingredients: [
    { name: 'Ladies finger', foodItemId: 'okra', qty: '250 g, sliced', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '1, sliced', required: true }],
    steps: ['Dry-fry okra 5 min to remove slime.', 'Add oil, onion, chilli powder, salt.', 'Cover 5 min; uncover to crisp.'] }),
  r({ slug: 'bottle-gourd-kootu', name: 'Bottle gourd kootu', cuisine: 'south-indian', source: 'curated', timeMin: 25, servings: 3, vegetarian: true, tags: ['kootu', 'south-indian'], ingredients: [
    { name: 'Bottle gourd', foodItemId: 'bottle-gourd', qty: '½, cubed', required: true },
    { name: 'Moong dal', foodItemId: 'moong-dal', qty: '¼ cup, cooked', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '2 tbsp grated', required: true }],
    steps: ['Cook gourd until soft.', 'Add cooked dal and salt; simmer 5 min.', 'Grind coconut + cumin + chilli; stir in.', 'Tadka with mustard seeds.'] }),
  r({ slug: 'cabbage-poriyal', name: 'Cabbage poriyal', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 3, vegetarian: true, tags: ['side-dish', 'quick'], ingredients: [
    { name: 'Cabbage', foodItemId: 'cabbage', qty: '½ small, shredded', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '2 tbsp grated', required: true },
    { name: 'Urad dal', foodItemId: 'urad-dal', qty: '1 tsp', required: true }],
    steps: ['Temper oil, mustard, urad dal, curry leaves.', 'Add cabbage + salt + splash of water.', 'Cover 8 min; finish with coconut.'] }),
  r({ slug: 'carrot-halwa', name: 'Carrot halwa', cuisine: 'south-indian', source: 'curated', timeMin: 30, servings: 4, vegetarian: true, tags: ['dessert', 'sweet'], ingredients: [
    { name: 'Carrot', foodItemId: 'carrot', qty: '4, grated', required: true },
    { name: 'Milk', foodItemId: 'milk', qty: '2 cups', required: true },
    { name: 'Jaggery', foodItemId: 'jaggery', qty: '¼ cup', required: true }],
    steps: ['Simmer grated carrot in milk until milk absorbs.', 'Add ghee and jaggery; cook till thick.', 'Finish with cardamom.'] }),
  r({ slug: 'egg-curry', name: 'Egg curry', cuisine: 'south-indian', source: 'curated', timeMin: 25, servings: 3, vegetarian: false, tags: ['curry', 'protein'], ingredients: [
    { name: 'Eggs', foodItemId: 'eggs', qty: '4, hard-boiled', required: true },
    { name: 'Tomato', foodItemId: 'tomato', qty: '2, chopped', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '1, chopped', required: true }],
    steps: ['Sauté onion; add tomato + spices to masala.', 'Add 1 cup water; simmer 5 min.', 'Halve eggs; add; simmer 5 min.'] }),
  r({ slug: 'paneer-butter-masala', name: 'Paneer butter masala', cuisine: 'south-indian', source: 'curated', timeMin: 30, servings: 3, vegetarian: true, tags: ['curry', 'north-indian'], ingredients: [
    { name: 'Paneer', foodItemId: 'paneer', qty: '200 g, cubed', required: true },
    { name: 'Tomato', foodItemId: 'tomato', qty: '3, chopped', required: true },
    { name: 'Cashew', foodItemId: null, qty: '8–10, soaked', required: true }],
    steps: ['Simmer tomato + cashew; blend smooth.', 'Cook puree with butter, spices, salt 10 min.', 'Add paneer; simmer 5 min.'] }),
  r({ slug: 'lemon-rice', name: 'Lemon rice', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 2, vegetarian: true, tags: ['lunch', 'leftover', 'quick'], ingredients: [
    { name: 'Cooked rice', foodItemId: 'cooked-rice', qty: '2 cups', required: true },
    { name: 'Lemon', foodItemId: 'lemon', qty: '1', required: true },
    { name: 'Peanut', foodItemId: null, qty: '2 tbsp', required: false }],
    steps: ['Temper oil, mustard, urad dal, turmeric, peanuts, curry leaves.', 'Off-heat: add rice + salt + lemon juice.', 'Toss gently; rest 5 min.'] }),
  r({ slug: 'idli-upma', name: 'Idli upma', cuisine: 'south-indian', source: 'curated', timeMin: 10, servings: 2, vegetarian: true, tags: ['breakfast', 'leftover', 'quick'], ingredients: [
    { name: 'Idli (leftover)', foodItemId: 'idli-leftover', qty: '4, crumbled', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '1, chopped', required: true },
    { name: 'Curry leaves', foodItemId: 'curry-leaves', qty: '6', required: true }],
    steps: ['Temper oil, mustard, urad dal, chili, curry leaves.', 'Add onion; cook until soft.', 'Add crumbled idli + salt; toss until heated through.'] }),
  r({ slug: 'ridge-gourd-chutney', name: 'Ridge gourd chutney', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 3, vegetarian: true, tags: ['chutney', 'south-indian'], ingredients: [
    { name: 'Ridge gourd', foodItemId: 'ridge-gourd', qty: '1, peeled & chopped', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '2 tbsp grated', required: true },
    { name: 'Green chili', foodItemId: 'green-chilli', qty: '1–2', required: true }],
    steps: ['Steam/sauté ridge gourd until soft.', 'Grind with coconut, chili, salt, tamarind.', 'Tadka optional: mustard seeds.'] }),
  r({ slug: 'snake-gourd-stir-fry', name: 'Snake gourd stir fry', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 2, vegetarian: true, tags: ['side-dish', 'south-indian'], ingredients: [
    { name: 'Snake gourd', foodItemId: 'snake-gourd', qty: '1, diced & deseeded', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '1, sliced', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '1 tbsp', required: true }],
    steps: ['Sauté onion in oil with mustard seeds.', 'Add gourd + salt + splash of water; cover 8 min.', 'Finish with coconut.'] }),
  r({ slug: 'cauliflower-65', name: 'Cauliflower 65', cuisine: 'south-indian', source: 'curated', timeMin: 25, servings: 3, vegetarian: true, tags: ['snack', 'crispy'], ingredients: [
    { name: 'Cauliflower', foodItemId: 'cauliflower', qty: '1 small, florets', required: true },
    { name: 'Flour (any)', foodItemId: 'wheat-flour', qty: '4 tbsp', required: true },
    { name: 'Spices', foodItemId: null, qty: 'chilli, garam masala, salt', required: true }],
    steps: ['Blanch florets 3 min; drain well.', 'Toss in spiced flour + 2 tbsp water to coat.', 'Deep-fry (or air-fry) until crisp.', 'Toss with curry leaves + yogurt if liked.'] }),
  r({ slug: 'beetroot-poriyal', name: 'Beetroot poriyal', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 3, vegetarian: true, tags: ['side-dish', 'colorful'], ingredients: [
    { name: 'Beetroot', foodItemId: 'beetroot', qty: '2, grated or diced', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '2 tbsp', required: true },
    { name: 'Mustard seeds', foodItemId: null, qty: '½ tsp', required: true }],
    steps: ['Temper oil, mustard, urad dal, curry leaves.', 'Add beetroot + salt; cover 8 min.', 'Finish with coconut.'] }),
  r({ slug: 'raw-banana-fry', name: 'Raw banana fry', cuisine: 'south-indian', source: 'curated', timeMin: 20, servings: 2, vegetarian: true, tags: ['side-dish', 'south-indian'], ingredients: [
    { name: 'Raw banana', foodItemId: 'raw-banana', qty: '2, sliced with skin', required: true },
    { name: 'Spices', foodItemId: null, qty: 'chilli powder, turmeric, salt', required: true }],
    steps: ['Boil slices 5 min; drain.', 'Coat with spices.', 'Shallow-fry until golden both sides.'] }),
  r({ slug: 'papaya-pachadi', name: 'Papaya pachadi', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 3, vegetarian: true, tags: ['side-dish', 'sweet-sour'], ingredients: [
    { name: 'Papaya', foodItemId: 'papaya', qty: '2 cups, cubed', required: true },
    { name: 'Curd', foodItemId: 'curd', qty: '1 cup', required: true },
    { name: 'Coconut', foodItemId: 'coconut', qty: '2 tbsp', required: true }],
    steps: ['Steam papaya until just soft; cool.', 'Grind coconut + mustard + chilli.', 'Fold everything with salt; temper with mustard.'] }),
  r({ slug: 'mango-dal', name: 'Mango dal', cuisine: 'south-indian', source: 'curated', timeMin: 25, servings: 3, vegetarian: true, tags: ['main', 'sweet-sour'], ingredients: [
    { name: 'Mango (raw)', foodItemId: 'mango', qty: '1, cubed', required: true },
    { name: 'Toor dal', foodItemId: 'toor-dal', qty: '½ cup, cooked', required: true }],
    steps: ['Boil mango in water with turmeric + salt.', 'Add cooked dal; simmer 10 min.', 'Tadka: oil, mustard, curry leaves, dried chilli.'] }),
  r({ slug: 'guava-jam', name: 'Guava jam', cuisine: 'south-indian', source: 'curated', timeMin: 30, servings: 6, vegetarian: true, tags: ['preserve', 'sweet'], ingredients: [
    { name: 'Guava', foodItemId: 'guava', qty: '4, chopped with seeds', required: true },
    { name: 'Jaggery', foodItemId: 'jaggery', qty: '¾ cup', required: true },
    { name: 'Lemon', foodItemId: 'lemon', qty: '½, juiced', required: true }],
    steps: ['Cook guava with a splash of water until very soft.', 'Pass through a sieve to remove seeds.', 'Return to pan with jaggery + lemon; cook to thick jam.'] }),
  r({ slug: 'dosa-from-aging-batter', name: 'Dosa (from aging batter)', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 2, vegetarian: true, tags: ['breakfast', 'south-indian'], ingredients: [
    { name: 'Dosa batter (used)', foodItemId: 'dosa-batter', qty: '2 cups', required: true }],
    steps: ['Stir batter; loosen with water to pouring consistency.', 'Spread thin on a hot tawa; crisp one side.', 'Serve with chutney or sambar.'] }),
  r({ slug: 'coconut-chutney', name: 'Coconut chutney', cuisine: 'south-indian', source: 'curated', timeMin: 10, servings: 3, vegetarian: true, tags: ['chutney', 'quick'], ingredients: [
    { name: 'Coconut', foodItemId: 'coconut', qty: '½ cup grated', required: true },
    { name: 'Green chili', foodItemId: 'green-chilli', qty: '1–2', required: true },
    { name: 'Coriander leaves', foodItemId: 'coriander-leaves', qty: '2 tbsp', required: true }],
    steps: ['Grind all with salt and a little water.', 'Tadka: oil, mustard seeds, curry leaves.'] }),
  r({ slug: 'chapati-pizza', name: 'Chapati pizza', cuisine: 'south-indian', source: 'curated', timeMin: 15, servings: 2, vegetarian: true, tags: ['snack', 'fusion', 'fun'], ingredients: [
    { name: 'Chapati (leftover)', foodItemId: 'chapati-leftover', qty: '2', required: true },
    { name: 'Tomato', foodItemId: 'tomato', qty: '1, sliced', required: true },
    { name: 'Onion', foodItemId: 'onion', qty: '½, sliced', required: true }],
    steps: ['Top chapatis with tomato sauce/chutney, onion, tomato.', 'Sprinkle cheese or besan mixture.', 'Toast in a covered pan until the base is crisp.'] }),
  r({ slug: 'beans-paruppu-usili', name: 'Beans paruppu usili', cuisine: 'south-indian', source: 'curated', timeMin: 25, servings: 3, vegetarian: true, tags: ['side-dish', 'south-indian'], ingredients: [
    { name: 'Beans', foodItemId: 'french-beans', qty: '250 g, finely chopped', required: true },
    { name: 'Toor dal (soaked)', foodItemId: 'toor-dal', qty: '½ cup', required: true },
    { name: 'Spices', foodItemId: null, qty: 'chili, salt', required: true }],
    steps: ['Grind soaked dal + chili + salt coarsely.', 'Steam/crumble the paste 10 min.', 'Stir-fry beans until tender; add crumbled dal; mix.', 'Temper with mustard seeds.'] }),
  r({ slug: 'grape-raita', name: 'Grape raita', cuisine: 'south-indian', source: 'curated', timeMin: 5, servings: 2, vegetarian: true, tags: ['side-dish', 'quick', 'cool'], ingredients: [
    { name: 'Grapes', foodItemId: 'grapes', qty: '1 cup, halved', required: true },
    { name: 'Curd', foodItemId: 'curd', qty: '1 cup', required: true }],
    steps: ['Whisk curd with salt and a pinch of sugar.', 'Fold in grapes; chill; serve cold.'] }),
];
export const RECIPE_COUNT = RECIPES.length; // 30

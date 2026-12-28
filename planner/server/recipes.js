// Recipe library. Quantities are per `serves`; the app scales them.
// Ingredient line: "<qty> <unit> <item> <note>"  prefix "?" = optional, "#" = group heading, "- - item" = to taste.
// Units: c cup, T tbsp, t tsp, ea each, g, ml.  Methods are written in our own words; `src` links to the original.
import { ITEMS } from './items.js';
const SITE = 'https://loseweightbyeating.com/';
const LIST = [];
const R = (id, name, meals, src, o, ing, steps) => LIST.push({ id, name, meals: meals.split(''), src: src ? SITE + src + '/' : null, unit: 'serving', keep: 4, plan: true, ...o, ing, steps });

/* ───────────── Breakfast ───────────── */
R('burritos', 'Breakfast Burritos', 'B', 'best-breakfast-burrito-recipe', { serves: 4, kcal: 343, prep: 5, cook: 10, unit: 'burrito', frz: 'Wrap each burrito in foil or baking paper and freeze. Reheat from thawed.' }, `
- - spray
1 ea onion chopped
1 ea pepper red, chopped
? 1 ea jalapeno chopped
1 ea garlic minced
2 T coriander minced
4 ea egg
4 ea tortilla
0.5 c cheddar
#Pick one meat (optional)
? 4 ea sausage cooked and sliced
? 2 ea bacon cooked and crumbled
? 0.25 c ham diced`, [
  'Spray a medium-hot pan and soften the onion and pepper for about 5 minutes.', 'Stir in the garlic for a minute, then tip the veg into a bowl.', 'Beat the eggs, scramble them in the same pan until just set, and take off the heat.', 'Fill each tortilla with egg, veg, cheese, coriander and any meat.', 'Roll up tightly. Eat hot, or cool completely before packing.']);
R('bakedoats', 'Baked Berry Oatmeal', 'B', 'breakfast-oatmeal-bake-with-berries', { serves: 6, kcal: 310, prep: 5, cook: 35, unit: 'slice', frz: 'Freeze slices with baking paper between them.' }, `
- - spray
3.5 c oats
2 t cinnamon
1 t bakingpowder
0.75 t salt
1.75 c almondmilk or any milk
0.333 c maple
2 ea egg
3 T coconutoil melted
2 t vanilla
2 c berries`, [
  'Heat the oven to 190°C and spray a 23 cm square dish.', 'Mix the oats, cinnamon, baking powder and salt.', 'Stir in the coconut oil, maple syrup, eggs, vanilla and milk, then most of the berries.', 'Spread in the dish, scatter the rest of the berries on top and bake 30–45 minutes until lightly browned with crisp edges.', 'Rest 10 minutes, then cut into 6. Good with a spoon of vanilla yoghurt.']);
R('scones', 'Lemon Blueberry Scones', 'B', 'glazed-lemon-blueberry-scones-recipe', { serves: 16, suggest: 2, kcal: 140, prep: 10, cook: 17, unit: 'scone', frz: 'Freeze unglazed, then glaze after thawing.' }, `
3 c flour
0.5 c bsugar or zero-calorie brown sugar
1 t bakingpowder
1 t bakingsoda
1 t salt
1 ea lemon zest for the dough, juice for dough and glaze
5 T butter cold, in small pieces
1 c yogurt
0.5 c blueberry fresh or frozen
#Glaze
0.5 c psugar`, [
  'Heat the oven to 190°C and line a tray.', 'Whisk the flour, sugar, baking powder, bicarb, salt and lemon zest.', 'Rub in the butter with your fingers until the bits are pea-sized.', 'Mix the yoghurt with 5 ml lemon juice and 120 ml cold water (for the full batch of 16), then stir into the flour until it just comes together. Fold in the blueberries.', 'On a floured surface shape two discs and cut each into 8 wedges (fewer for a smaller batch).', 'Space them slightly apart and bake 15–17 minutes until pale gold. Cool.', 'Stir lemon juice into the icing sugar a little at a time until just runny. Drizzle over cold scones in several thin passes.']);
R('eggbake', 'Sausage & Potato Breakfast Casserole', 'B', 'easy-recipe-for-breakfast-casserole', { serves: 8, suggest: 2, kcal: 131, prep: 10, cook: 50, unit: 'square', frz: 'Freeze cooled squares individually wrapped.' }, `
- - spray
1 ea potato sliced
0.333 c sausage crumbled
1 ea pepper diced
1 ea tomato seeded and diced
8 ea egg
0.25 c almondmilk
0.5 t salt
0.25 t bpepper
0.5 c cheddar`, [
  'Heat the oven to 190°C. Spray a 23 × 33 cm dish (use a smaller one for a half batch).', 'Cook the potato and sausage in a covered, sprayed pan over medium heat for 10 minutes.', 'Add the pepper for 5–6 minutes, then the tomato for 2–3 more. Tip into the dish.', 'Whisk the eggs, milk, salt and pepper, pour over slowly and top with cheese.', 'Bake 32–35 minutes until a knife in the centre comes out clean. Stand 8–10 minutes before cutting.']);
R('oats', 'Easy Overnight Oats', 'B', 'easy-overnight-oats-recipes', { serves: 1, kcal: 120, prep: 5, cook: 0, unit: 'jar', keep: 4, tip: 'Calories are for plain oats. Any fruit (about 40 g), nuts (about 10 g) and sweetener (5 ml) work: berries, figs, mango, grated apple, walnuts, peanut butter, honey.' }, `
0.5 c oats
1 c almondmilk
0.125 t salt
#Toppings (swap freely)
0.25 c blueberry
1 T almonds
1 t honey`, [
  'Put the oats, milk and salt in a jar, close it and shake.', 'Leave in the fridge overnight.', 'Stir in the morning and add toppings just before eating.']);
R('waffles', 'Light Waffles', 'B', 'the-best-waffle-recipe', { serves: 10, suggest: 2, kcal: 145, prep: 5, cook: 20, unit: 'waffle', frz: 'Freeze flat, then toast straight from the freezer.' }, `
2 c flour
4 t bakingpowder
0.25 t salt
1 T maple
0.5 t vanilla
2 T coconutoil melted
1.75 c almondmilk
2 ea egg`, [
  'Heat the waffle maker.', 'Whisk the flour, baking powder and salt in one bowl and everything else in another.', 'Combine the two until just mixed.', 'Cook about 80 ml of batter per waffle until golden outside.', 'Cool on a rack so they stay crisp. A full batch makes 10.']);
R('bwraps', 'Spinach & Egg Breakfast Wraps', 'B', 'easy-breakfast-wrap-recipe', { serves: 4, kcal: 284, prep: 5, cook: 10, unit: 'wrap', frz: 'Leave the tomato out of wraps you freeze and add it fresh.' }, `
- - spray
2 c spinach
4 ea egg
1 ea tomato diced
4 ea wwtortilla
0.5 c pepperjack
#Pick one meat (optional)
? 4 ea sausage cooked and diced
? 2 ea bacon cooked and crumbled
? 0.25 c ham diced`, [
  'Wilt the spinach in a medium-hot pan, up to 5 minutes, and set aside.', 'Beat the eggs and scramble in the sprayed pan until just set.', 'Divide the egg, cheese, spinach, tomato and any meat between the tortillas.', 'Roll like a burrito, halve and serve hot.']);
const gran = `
2.5 c oats
2 T coconutoil
2 T bsugar
2 T sunflower raw
2 T flax
0.5 c applesauce
0.5 t vanilla
0.125 t salt`;
const granSteps = x => ['Heat the oven to 180°C.', `Mix everything${x || ''} in a 23 cm square dish.`, 'Bake 15–18 minutes, stirring twice, until golden.', 'Leave uncovered overnight to crisp up, then keep in an airtight jar for up to a week.'];
const granO = { serves: 6, kcal: 203, prep: 5, cook: 18, keep: 7, shelf: true, tip: 'Calories are for the basic granola; add-ins are extra. Serve with yoghurt or milk.' };
const G5 = 'healthy-homemade-granola-recipe';
R('granola', 'Basic Granola', 'B', G5, { ...granO, plan: false }, gran, granSteps());
R('granola-cashew', 'Coconut Cashew Granola', 'B', G5, granO, gran + `
#Flavour
0.5 c cashew chopped
0.5 c coconut
1 t coconutext`, granSteps());
R('granola-berry', 'Berry Granola', 'B', G5, granO, gran + `
#Flavour (stir in after baking)
1 c fdberry strawberry, raspberry and blueberry`, [...granSteps(' except the berries'), 'Stir in the freeze-dried berries once cool.']);
R('granola-almond', 'Vanilla Almond Granola', 'B', G5, granO, gran + `
#Flavour
0.5 c almonds
1 t almondext`, granSteps());
R('granola-pecan', 'Cinnamon Pecan Granola', 'B', G5, granO, gran + `
#Flavour
1 t cinnamon
0.5 t nutmeg
0.5 c pecan chopped`, granSteps());
R('pancakes', 'Cottage Cheese Pancakes', 'B', 'cottage-cheese-pancakes', { serves: 6, suggest: 2, kcal: 109, prep: 5, cook: 15, unit: 'pancake', frz: 'Freeze flat, then toast or microwave.', tip: 'Top with berries, honey or a quick blueberry sauce.' }, `
1 c cottage
2 ea egg
2 T maple
0.667 c flour
1 t bakingpowder
0.25 t salt
- - spray
? 1 c berries to serve`, [
  'Heat a non-stick pan over medium heat.', 'Mix the cottage cheese, eggs and maple syrup, then stir in the flour, baking powder and salt until just combined.', 'Spray the pan and use 60 ml of batter per pancake.', 'Leave alone until bubbles form, flip, and cook until golden. Do not press them down.']);
const EG = 'recipes-for-baked-eggs';
R('hashcups', 'Baked Eggs in Hash Brown Cups', 'B', EG, { serves: 12, kcal: 136, prep: 15, cook: 40, unit: 'egg cup', frz: 'Whisk the eggs for any cups you will freeze, because whole yolks turn rubbery.' }, `
570 g hashbrown
1 ea pepper minced
2 ea springonion sliced
0.667 c cheddar
- - spray
12 ea egg
- - salt
- - bpepper`, [
  'Heat the oven to 200°C and grease a muffin tin well.', 'Mix the hash browns with most of the cheese and press into the base and sides of each cup.', 'Bake 25 minutes, then push the centres down with a spoon.', 'Add pepper and spring onion, crack in an egg, season and top with the last of the cheese.', 'Bake 12–15 minutes to your liking. Cool 10 minutes, then loosen with a knife.']);
R('hambake', 'Ham & Broccoli Egg Casserole', 'B', EG, { serves: 12, suggest: 2, kcal: 89, prep: 10, cook: 45, unit: 'piece', frz: 'Freeze cooled pieces individually wrapped.' }, `
1 t oil
1 ea pepper diced
200 g ham finely diced
0.75 c tomato seeded and diced
1 c broccoli finely chopped
10 ea egg
0.25 c milk
0.5 t salt
0.25 t bpepper
0.5 c cheddar`, [
  'Heat the oven to 190°C and grease a 23 × 33 cm dish.', 'Soften the pepper in the oil for 5–6 minutes, add the tomato for 2–3, then stir in the ham and broccoli off the heat.', 'Spread in the dish. Whisk the eggs, milk and seasoning, pour over and top with cheese.', 'Bake 32–35 minutes until set. Stand 10 minutes, then cut into 12.']);
R('eggcups', 'Veggie & Goat Cheese Egg Cups', 'B', EG, { serves: 6, kcal: 108, prep: 15, cook: 20, unit: 'serving of 2 egg cups', frz: 'Freeze cooled cups in a bag.' }, `
- - spray
0.5 c pepper red, chopped
0.25 c onion chopped
0.5 c mushroom chopped
0.25 c spinach chopped
5 g basil
4 ea egg whole
3 ea egg whites only
- - salt
- - bpepper
0.25 c goat crumbled`, [
  'Heat the oven to 180°C and spray a 12-cup muffin tin.', 'Share the chopped veg between the cups.', 'Whisk the eggs, whites, salt and pepper. Pour about 30 ml into each cup and top with about 3 g of goat cheese.', 'Bake 20 minutes, then rest 5 minutes in the tin.']);
R('scrambled', 'Oven Scrambled Eggs', 'B', EG, { serves: 4, kcal: 155, prep: 5, cook: 20, keep: 0, plan: false }, `
1 T butter melted
8 ea egg
2 T milk
0.5 t salt
0.25 t bpepper`, ['Heat the oven to 180°C and coat a 23 cm dish with the butter.', 'Whisk the eggs and seasoning, then the milk, and pour in.', 'Bake 10 minutes, stir, and bake 10–15 more until set.']);
R('ovenfried', 'Oven Fried Eggs', 'B', EG, { serves: 10, kcal: 108, prep: 10, cook: 5, keep: 0, unit: 'egg', plan: false }, `
10 ea egg
3 T oil
- - salt
- - bpepper`, ['Heat a rimmed tray in the oven at 220°C.', 'Crack the eggs into a jug without breaking the yolks.', 'Oil the hot tray and pour the eggs on one at a time.', 'Bake about 5 minutes until the whites set. Season.']);
R('hardboiled', 'Oven Hard-Boiled Eggs', 'B', EG, { serves: 12, kcal: 63, prep: 2, cook: 30, unit: 'egg', plan: false }, `
12 ea egg`, ['Heat the oven to 180°C and sit one egg in each muffin cup.', 'Bake 30 minutes.', 'Cool in iced water for 10 minutes before peeling.']);
R('poached', 'Oven Poached Eggs', 'B', EG, { serves: 12, kcal: 63, prep: 5, cook: 10, keep: 0, unit: 'egg', plan: false }, `
12 ea egg
- - salt
- - bpepper`, ['Heat the oven to 180°C. Put 15 ml water in each muffin cup.', 'Crack an egg into each and season.', 'Bake about 9 minutes: set whites, runny yolks.', 'Stand a minute or two, lift out with a slotted spoon and pat dry.']);
R('benedict', 'Baked Eggs Benedict', 'B', EG, { serves: 4, kcal: 329, prep: 5, cook: 15, keep: 0, plan: false }, `
2 ea muffin
4 ea egg oven poached (see that recipe)
4 ea backbacon
#Yoghurt hollandaise
1 ea lemon juice and a little zest
4 ea egg yolks only
2 T butter melted
0.5 c yogurt
2 t hotsauce to taste
0.75 t salt
- - bpepper`, ['Poach the eggs in the oven.', 'For the last 5 minutes add a tray with the split muffins and bacon to toast.', 'Whisk the lemon juice and yolks in a bowl over simmering water for 1–2 minutes until thick and steaming, not curdled.', 'Off the heat whisk in the butter, then the yoghurt gradually, then hot sauce, seasoning and zest.', 'Stack muffin, bacon and egg, and spoon the sauce over.']);
R('shakshuka', 'Oven Shakshuka', 'B', EG, { serves: 4, kcal: 236, prep: 10, cook: 20, keep: 0, plan: false }, `
#Yoghurt sauce
0.5 c yogurt
0.25 t garlicsalt
0.25 t dill chopped
#Shakshuka
1 t oil
1 ea onion sliced
1 ea pepper red, thinly sliced
- - salt
- - bpepper
4 ea garlic minced
1 t cumin
1 t paprika
0.125 t cayenne
800 g tintom
4 ea egg
2 T feta crumbled
0.333 c parsley chopped`, ['Mix the yoghurt, garlic salt, dill and 15 ml water.', 'Heat the oven to 190°C. Combine the oil, onion, pepper, tomatoes, salt and pepper in an ovenproof pan and cook in the oven 5 minutes, stirring once.', 'Stir in the garlic and spices.', 'Make four wells, crack in the eggs and bake 7–10 minutes until just set.', 'Finish with feta, parsley and the yoghurt sauce.']);
const muff = `
2 ea banana very ripe
1 c yogurt
2 ea egg
0.5 t vanilla
2 c oats
1.5 t bakingpowder
0.5 t bakingsoda`;
const muffTop = `
#Topping (optional)
? 3 T coconutsugar
? 0.25 c oats
? 0.25 c walnut chopped`;
const muffO = { serves: 10, suggest: 2, kcal: 75, prep: 5, cook: 15, keep: 7, unit: 'muffin', pdf: true, frz: 'They last 7 days in the fridge or a month in the freezer.', tip: 'If the bananas are not very ripe, add 40 g coconut sugar per 10 muffins.' };
const muffS = x => ['Heat the oven to 200°C and line a muffin tin.', 'Blend the bananas, yoghurt, eggs, vanilla, oats, baking powder and bicarb until smooth.', `Fold in the ${x}.`, 'Fill the cases, add any topping and bake 15 minutes until set and lightly browned.', 'Cool 5 minutes in the tin, then on a rack.'];
R('muffins', 'Blueberry Oatmeal Muffins', 'B', '', muffO, muff + `
0.5 c blueberry` + muffTop, muffS('blueberries'));
R('muffins-lemon', 'Lemon Blueberry Oatmeal Muffins', 'B', '', muffO, muff + `
1 ea lemon zest only
0.5 c blueberry` + muffTop, muffS('lemon zest and blueberries'));
R('muffins-choc', 'Chocolate Chip Oatmeal Muffins', 'B', '', muffO, muff + `
0.5 c choc` + muffTop, muffS('chocolate chips'));
R('muffins-cran', 'Cranberry Oatmeal Muffins', 'B', '', muffO, muff + `
0.333 c cranberry` + muffTop, muffS('cranberries'));
R('berryoats', 'Berry & Almond Butter Overnight Oats', 'B', '', { serves: 1, kcal: 193, prep: 5, cook: 0, keep: 4, unit: 'jar', pdf: true, tip: 'Swap in apple, peach or banana, or add protein powder with an extra 60 ml of milk per scoop.' }, `
0.125 c blueberry
0.333 c oats
1 t chia
0.5 c almondmilk
2 t maple optional
1 T almondbutter
0.125 c raspberry`, ['Layer the blueberries, oats and chia in a jar.', 'Stir in the milk and maple syrup.', 'Top with almond butter and raspberries, close and chill overnight.', 'Stir before eating, loosening with a splash of milk if needed.']);

/* ───────────── Lunch wraps ───────────── */
const W5 = 'tortilla-wrap-recipes', wo = { serves: 1, prep: 5, cook: 0, keep: 1, unit: 'wrap', prepAhead: 'On Sunday, cook any chicken or bacon, chop the firm veg and keep it all in tubs in the fridge. Cut avocado on the day. Roll the wrap the same morning so it stays crisp.' };
const wsteps = ['Lay the tortilla flat and cover with the lettuce.', 'Add the protein and veg.', 'Drizzle or spread the dressing over.', 'Roll into an open-ended wrap and halve.'];
R('w-ranch', 'Ranch Chicken Wraps', 'L', W5, { ...wo, kcal: 459 }, `
1 ea wwtortilla
0.2 ea romaine 2 leaves per wrap
0.5 c chicken raw weight, cooked and shredded
0.25 ea pepper sliced
0.5 ea carrot in strips
0.25 ea cucumber in strips
0.5 ea avocado sliced
2 T ranch`, wsteps);
const wk = { tip: 'The site lists one calorie figure (459) for all its tortilla wraps, so treat it as a guide.' };
R('w-buffalo', 'Buffalo Chicken Wraps', 'L', W5, { ...wo, ...wk, kcal: 459 }, `
1 ea wwtortilla
0.2 ea romaine 2 leaves per wrap
0.5 c chicken raw weight, cooked and shredded
0.5 ea carrot in strips
1 ea celery in strips
1 T hotsauce
2 T bluedip`, wsteps);
R('w-club', 'Turkey Club Wraps', 'L', W5, { ...wo, ...wk, kcal: 459 }, `
1 ea wwtortilla
0.2 ea romaine 2 leaves per wrap
2 ea turkey
1 ea bacon cooked
0.5 ea tomato sliced
2 T clubdress`, wsteps);
R('w-caesar', 'Caesar Salad Wraps', 'L', W5, { ...wo, ...wk, kcal: 459 }, `
1 ea wwtortilla
0.2 ea romaine 2 leaves per wrap
1 ea kale large leaf, rib removed
? 0.5 c chicken raw weight, cooked
0.5 ea avocado sliced
? 0.125 c crouton
2 T caesar`, wsteps);
R('w-greek', 'Vegan Greek Hummus Wraps', 'L', W5, { ...wo, ...wk, kcal: 459 }, `
1 ea wwtortilla
0.2 ea romaine 2 leaves per wrap
0.25 ea pepper sliced
0.25 ea cucumber in strips
0.5 ea tomato sliced
1 T olives chopped
2 T hummus`, wsteps);
R('w-turkey', 'Turkey Spinach Wraps', 'L', 'turkey-spinach-wrap-recipe', { ...wo, kcal: 446, tip: 'Spread options: ranch, hummus, blue cheese, Caesar or club dressing.' }, `
1 ea spinachwrap
0.2 ea romaine 2 leaves per wrap
4 ea turkey
0.25 ea avocado sliced
0.25 ea tomato sliced
1 ea cheeseslice
2 T hummus or another light spread`, ['Lay the wrap flat.', 'Layer lettuce first, then turkey, avocado, tomato and cheese so it does not go soggy.', 'Add the spread.', 'Fold in the ends, roll like a burrito and halve.']);
R('w-salmon', 'Smoked Salmon & Chickpea Wraps', 'L', 'healthy-lunch-wrap-recipe-with-chickpeas', { ...wo, kcal: 298 }, `
1 T creamcheese
0.25 t dill chopped
0.5 t lemon juice
0.25 t salt
0.125 t bpepper
1 ea wwtortilla
0.25 c spinach
0.25 c arugula
0.25 ea pepper sliced
2 ea salmon
0.25 c chickpeas drained and rinsed
0.1 ea cucumber 4 slices per wrap`, ['Mix the cream cheese, dill, lemon juice, salt and pepper.', 'Spread it over the whole tortilla.', 'Top with the greens, pepper, salmon, chickpeas and cucumber.', 'Roll up and halve.']);
R('w-vegan', 'Smashed Avocado Veggie Wraps', 'L', 'vegan-sandwich-wrap-recipe', { ...wo, kcal: 272 }, `
0.5 ea avocado
1 t lime juice
0.25 t salt
0.125 t bpepper
1 T coriander minced
1 ea wwtortilla
0.5 ea carrot grated
0.25 ea pepper sliced
0.1 ea redonion 2 slices per wrap
0.25 ea tomato 2 slices per wrap
0.1 ea cucumber 4 slices per wrap
0.25 c greens`, ['Mash the avocado with the lime, salt, pepper and coriander.', 'Spread over one side of the tortilla.', 'Add all the veg and greens.', 'Roll into a cone, narrow at the bottom.']);

/* ───────────── Lunch & dinner ───────────── */
const teri = `
#Teriyaki sauce
0.25 c soy
1.5 T honey
1 T bsugar
1 T ricevinegar
0.25 t sesameoil
2 t ginger grated
2 ea garlic grated
2 t cornstarch`;
const RICE = 'Simmer the rice, covered, in 250 ml of water per 100 g of rice until absorbed, about 30 minutes for brown.';
R('meatballs', 'Teriyaki Turkey Meatball Boxes', 'LD', 'turkey-meatball-meal-prep-lunch', { serves: 3, kcal: 345, prep: 10, cook: 30, frz: 'Freeze the rice and sauced meatballs. Add the broccoli when reheating.' }, teri + `
#Meatballs
454 g turkeymince or chicken mince
1 ea egg
0.25 c panko
2 ea springonion minced
1 t sesame
#Boxes
0.5 c rice
3 c broccoli florets`, ['Heat the oven to 200°C and line a tray.', 'Stir the sauce ingredients with 60 ml water (per 3 servings) over medium heat until thick.', 'Gently mix the mince, egg, panko, spring onion and 30 ml of the sauce (per 3 servings). Do not overwork it.', 'Roll about 7 small meatballs per serving and bake 25 minutes until cooked through.', RICE, 'Pack meatballs, sauce, sesame seeds, rice and raw broccoli, which steams when you reheat the box.']);
R('jars', 'Layered Salad Jars', 'LD', 'vegetarian-meal-prep-salad-jars', { serves: 3, kcal: 293, prep: 15, cook: 0, unit: 'jar', keep: 4, pdf: true, prepAhead: 'Jars last 2–4 days. Hold back the ingredients for later days and fill a second round midweek.', tip: 'Boost protein with about 140 g of cooked chicken, steak, prawns or baked tofu per 3 jars.' }, `
0.75 c clubdress
1 ea pepper red, chopped
0.5 ea redonion sliced
1 ea cucumber sliced
6 ea radish sliced
2 ea celery sliced
1 ea tomato chopped
1 ea chickpeas drained and rinsed
1 c corn
0.25 c sunflower
1 ea romaine chopped`, ['Line up clean 1-litre jars and put 60 ml dressing in each.', 'Layer the veg in the listed order, crunchiest first, so it shields the leaves from the dressing.', 'Add the chickpeas, corn and seeds, then the lettuce and any protein on top.', 'Seal and refrigerate. Tip into a bowl to eat.']);
R('mexbowl', 'Mexican Chicken Protein Bowls', 'LD', 'meal-prep-mexican-chicken-protein-bowls', { serves: 3, kcal: 333, prep: 10, cook: 30, frz: 'Freeze the chicken, rice, beans and corn. Add the lettuce fresh.', tip: 'Good with salsa, avocado, coriander or Greek yoghurt.' }, `
- - spray
2 ea chicken in thin fillets
1 T taco
0.5 c rice
1 t salt
1 ea lime juiced
1 ea blackbeans drained and rinsed
0.75 c corn thawed
1 ea romaine chopped`, ['Season the chicken with the taco spice.', 'Cook in a hot sprayed pan 5–8 minutes a side until done. Cool and chop.', RICE, 'Toss the rice with the salt and lime juice.', 'Box up the beans, corn, chicken and rice, with the lettuce kept separate if you will reheat.']);
R('chickpea', 'High-Protein Chickpea Salad', 'LD', 'healthy-recipe-for-chickpea-salad-high-protein', { serves: 1, kcal: 462, prep: 5, cook: 0, keep: 3, prepAhead: 'Keep the dressing separate until you eat.' }, `
2 c spinach
1 ea cucumber small, chopped
10 ea cherrytom halved
0.25 c chickpeas drained and rinsed
2 T goat or feta, crumbled
2 T vinaigrette
#Protein (optional)
? 1 c chicken cooked and shredded`, ['Put the spinach in a bowl or lunch box.', 'Chop the cucumber, halve the tomatoes and add them.', 'Top with chickpeas and cheese.', 'Dress when you are ready to eat. Serve cold.']);
R('slaw', 'Chicken Quinoa Slaw', 'LD', 'meal-prep-chicken-quinoa-slaw', { serves: 3, kcal: 355, prep: 15, cook: 20 }, `
- - spray
2 ea chicken in thin fillets
0.5 c quinoa
3 c cabbage shredded
3 ea carrot grated
1 T pumpkinseed
#Dressing and marinade
1 T soy
1 t sesameoil
2 T lemon juice
1 t sriracha`, ['Whisk the dressing with 30 ml water (per 3 servings). Coat the chicken in 30 ml of it and marinate 10–30 minutes.', 'Cook the chicken in a hot sprayed pan 5–8 minutes a side. Cool and slice.', 'Rinse the quinoa and simmer, covered, in 280 ml of water per 100 g until absorbed.', 'Toss the cabbage, carrot and seeds with the rest of the dressing.', 'Pack the quinoa, chicken and slaw. Good hot or cold.']);
R('buddha', 'Vegan Buddha Bowls', 'LD', 'vegan-buddah-bowl-recipe', { serves: 2, kcal: 376, prep: 10, cook: 30, prepAhead: 'Cut the avocado on the day.' }, `
0.333 c quinoa
1 ea broccoli large head
1 ea sweetpotato peeled and sliced
- - spray
1 c cabbage sliced
1 ea avocado
1 c cherrytom
2 t sesame
0.25 c tahinidress`, ['Heat the oven to 230°C, line a tray and cook the quinoa.', 'Cut off the broccoli florets, then peel and grate the stem.', 'Spray the sweet potato and roast 15 minutes. Flip, add the florets and roast 15 more.', 'Build bowls with quinoa, roast veg, grated stem, cabbage, avocado, tomatoes and sesame.', 'Drizzle with dressing. Good hot or cold.']);
R('ricebowl', 'Butternut & Kale Rice Bowls', 'LD', 'healthy-vegan-rice-bowls', { serves: 2, kcal: 438, prep: 10, cook: 30, prepAhead: 'Cut the avocado on the day.', tip: 'Add shredded chicken, baked tofu or walnuts for more protein.' }, `
#Dressing
1 ea orange juiced
1 T cidervinegar
1 t dijon
1 t maple
1 ea garlic minced
0.25 t salt
0.25 t bpepper
1 T oil
#Bowls
2 c butternut cubed
4 ea carrot peeled and sliced
- - spray
0.5 t salt
0.25 t bpepper
0.5 c rice
2 c kale sliced
0.5 ea avocado sliced
? 2 T hemp`, ['Whisk all the dressing ingredients except the oil, then whisk the oil in slowly.', 'Heat the oven to 200°C. Spray and season the butternut and carrots and roast 25–30 minutes until tender.', RICE, 'Top the rice with kale, roast veg and dressing, and toss lightly.', 'Finish with avocado and hemp hearts.']);
R('greekbox', 'Greek Chicken Boxes with Tzatziki', 'LD', 'greek-chicken-meal-prep-recipe', { serves: 3, kcal: 308, prep: 10, cook: 30, frz: 'Freeze only the chicken and rice. Make the veg and tzatziki fresh.' }, `
#Chicken
0.25 t garlicsalt
2 ea chicken in thin fillets
0.5 ea lemon juiced
- - spray
#Rice
0.5 c rice
0.25 t garlicsalt
0.5 t drydill
0.5 ea lemon juiced
#Tzatziki
1 c yogurt
1 t drydill
0.333 ea cucumber chopped
0.25 t garlicsalt
#Veg
0.667 ea cucumber large, chopped
300 g cherrytom halved
#Toppings (optional)
? 3 T olives
? 0.25 c redonion sliced
? 3 T feta`, ['Season the chicken with garlic salt and cook in a hot sprayed pan 5–8 minutes a side.', 'Squeeze over half a lemon, cool and chop.', RICE, 'Toss the rice with garlic salt, dill and the other half lemon.', 'Mix the tzatziki ingredients.', 'Box up the rice and chicken, with the veg and tzatziki in a separate tub if you will reheat.']);
R('chickenstew', 'Creamy Chicken Stew', 'LD', 'creamy-chicken-stew-in-crockpot', { serves: 10, suggest: 2, kcal: 138, prep: 10, cook: 300, unit: '240 ml serving', slow: true, pdf: true, frz: 'Freeze without the peas and add them when reheating.' }, `
1 ea onion diced
3 ea carrot peeled and diced
3 ea celery sliced
3 ea potato gold, diced
2 c mushroom sliced
3 ea chicken in bite-size chunks
4 c chickenstock
1 c whitewine
0.5 T italian
- - salt
1 T bpepper start with half
2 T cornstarch
1 c almondmilk
? 2 c peas`, ['Put everything except the cornflour, milk and peas in a slow cooker or big pot.', 'Cook on low 4–6 hours.', 'Whisk a ladle or two of the hot stock with the cornflour until smooth and stir it back in with the milk.', 'Cook uncovered on high for another hour to thicken.', 'Season. For storing, leave the peas out and add them when you reheat.']);
R('strawberry', 'Strawberry Spinach Chicken Salad', 'LD', 'strawberry-spinach-salad-recipe', { serves: 4, kcal: 188, prep: 10, cook: 0, keep: 3, prepAhead: 'Keep the dressing separate until you eat.' }, `
4 c spinach
1 c strawberry sliced
0.25 c walnut chopped
1 c chicken raw weight, cooked and shredded
3 T blue crumbled
#Balsamic vinaigrette
2 T balsamic
1 t dijon
0.5 T honey
0.25 c broth
1 ea garlic minced
0.125 t salt
0.25 t bpepper
1 T oil`, ['Whisk the vinaigrette first so the flavours settle.', 'Toss the spinach and chicken with half the strawberries and walnuts.', 'Dress and toss when ready to eat.', 'Top with the remaining strawberries, walnuts and the cheese.']);
R('terichicken', 'Teriyaki Chicken Bowls', 'LD', 'teriyaki-chicken-meal-prep-recipe', { serves: 3, kcal: 392, prep: 10, cook: 30, frz: 'Freeze the chicken and rice. Add the veg when reheating.' }, teri + `
#Bowls
- - spray
2 ea chicken in strips
0.5 c rice
? 1.5 t sesame
3 c broccoli florets
2 ea pepper red, sliced`, ['Brown the chicken in a hot sprayed pan, 5 minutes then 3 on the other side, until cooked through.', 'Mix the sauce ingredients with 60 ml water (per 3 servings), pour over and bubble about a minute until thick.', RICE, 'Box up the chicken, sauce, sesame and rice with the raw broccoli and peppers, which steam as you reheat.']);
R('lentil', 'Thai Curry Lentil Soup', 'LD', 'curried-lentil-soup-in-slow-cooker', { serves: 8, suggest: 2, kcal: 166, prep: 10, cook: 240, slow: true, frz: 'Freezes very well.' }, `
1 ea onion diced
3 ea garlic diced
1 T ginger grated
2 T currypaste
1 c lentils
800 g tintom
0.5 c coriander chopped
1 ea lime zest and juice
5 c broth
1 ea coconutmilk
? 2 ea springonion to serve`, ['Cook the onion in the covered slow cooker on high for 10 minutes.', 'Stir in the garlic, ginger and curry paste.', 'Add everything else, holding back some coconut milk to finish.', 'Cook on low 6–8 hours or high 3–4 hours.', 'Serve with coriander, spring onion and the reserved coconut milk.']);
const pico = `
#Pico de gallo
0.25 ea onion chopped
0.25 ea jalapeno seeded, chopped
0.25 ea lime juiced
1 ea tomato large, chopped
2 T coriander chopped`;
R('burritobowl', 'Chicken Burrito Bowls', 'LD', 'healthy-chicken-burrito-bowl-recipe', { serves: 4, kcal: 399, prep: 15, cook: 25, pdf: true, frz: 'Freeze the chicken, corn, rice and beans. Add the pico, lettuce and cheese fresh.' }, `
1 c rice
1 ea lime juiced
2 T coriander chopped
- - spray
2 ea chicken cubed
0.5 t salt
0.25 t bpepper
0.5 c corn
1 ea blackbeans drained and rinsed
1 c romaine chopped
0.5 c cheddar or Mexican blend` + pico + `
#Toppings (optional)
? 1 ea avocado
? 0.25 c yogurt instead of sour cream`, ['For the pico, soak the onion and jalapeño in the lime juice while you chop, then mix in the tomato, coriander and a pinch of salt. Chill 30 minutes.', 'Simmer the rice, covered, in 250 ml of water per 100 g until absorbed. Fluff and stir in the lime and coriander.', 'Cook the chicken with salt and pepper in a hot sprayed pan for 5 minutes. Add the corn and cook about 10 more until done.', 'Divide the rice, chicken, corn, beans, pico and lettuce between bowls and finish with cheese.']);
R('caprese', 'Quinoa Caprese Bowls', 'LD', 'healthy-vegetarian-meal-prep-recipe', { serves: 3, kcal: 297, prep: 5, cook: 15 }, `
0.667 c quinoa
3 c mozzballs or chopped mozzarella
3 c cherrytom halved
1 c basil roughly chopped
#Dressing
3 T balsamic
1 T oil
0.5 t salt
0.5 t bpepper`, ['Shake the dressing with 45 ml water (per 3 servings).', 'Rinse the quinoa and simmer, covered, in 280 ml of water per 100 g until absorbed. Cool.', 'Divide the quinoa between boxes and spoon over the dressing.', 'Top with mozzarella, tomatoes and basil. Eat cold.']);
R('tacosalad', 'Taco Salad', 'LD', 'healthy-taco-salad-recipe', { serves: 4, kcal: 364, prep: 10, cook: 10, frz: 'Freeze the taco meat and beans. Make the salad fresh.' }, `
454 g beefmince or turkey, chicken or plant-based
1 T taco
1 ea blackbeans drained and rinsed
1 ea romaine chopped
300 g cherrytom halved
0.5 c corn thawed
1 ea avocado diced
0.5 c cheddar
#Dressing
1 ea lime juiced
0.25 c yogurt
1 t taco
0.25 c coriander chopped`, ['Brown the mince over medium heat for about 5 minutes.', 'Add the taco spice, 60 ml water and the beans, and simmer gently for 5 minutes.', 'Mix the dressing, thinning with water a spoonful at a time until it drizzles.', 'Toss the lettuce, tomatoes and corn with the dressing.', 'Top with the meat, avocado and cheese. Hot or cold.']);
R('steak', 'Steak Sandwiches', 'L', 'healthy-steak-sandwich-recipe', { serves: 2, kcal: 283, prep: 10, cook: 15, keep: 3, unit: 'sandwich', prepAhead: 'Cook and slice the steak on Sunday, then build each sandwich on the day.' }, `
2 ea bun
340 g sirloin
- - spray
0.5 T seasoning
1 c spinach
0.25 ea redonion in rings
2 T sandwichsauce`, ['Heat a grill pan over medium-high. Spray the steak and rub with seasoning salt.', 'Grill 1–4 minutes, flip, and grill 2–3 more, depending how you like it.', 'Rest 10 minutes and slice thinly across the grain.', 'Toast the buns, spread with sauce, and fill with onion, steak and spinach.']);
R('millet', 'Millet, Spinach & Clementine Salad', 'L', 'vegan-salad-with-millet', { serves: 1, kcal: 407, prep: 5, cook: 15, keep: 3, prepAhead: 'Keep the dressing separate until you eat.' }, `
2 T millet
2 c spinach
10 ea cherrytom quartered
0.1 ea redonion 2 thin rings per bowl
1 ea clementine segmented
2.5 T balsamicdress`, ['Simmer the millet in 240 ml of water per 100 g on the lowest heat until absorbed, then chill.', 'Combine the millet, spinach, tomatoes, onion and clementine.', 'Dress just before eating.']);

/* ───────────── Dinner ───────────── */
R('ricesoup', 'Lemon Chicken & Rice Soup', 'D', 'chicken-rice-soup-with-lemon', { serves: 8, suggest: 2, kcal: 173, prep: 10, cook: 30, frz: 'Freeze the soup and rice separately, because the rice soaks up the broth.' }, `
1 c rice
- - spray
2 ea chicken
1 ea onion chopped
3 ea carrot peeled and sliced
3 ea celery sliced
3 ea garlic minced
1 t oregano chopped
1 t rosemary chopped
1 t thyme chopped
1 ea bay
8 c chickenstock
1 ea zucchini quartered and sliced
2 ea lemon juiced
- - salt
- - bpepper`, ['Cook the rice, covered, in 250 ml of water per 100 g.', 'In a big sprayed pot, cook the whole chicken breasts with the onion, carrots and celery for 10 minutes.', 'Add the garlic and herbs for 2 minutes, then the bay leaf and stock. Simmer about 10 minutes until the chicken is done.', 'Shred the chicken with two forks and return it with the baby marrow.', 'Discard the bay leaf. Off the heat, stir in the lemon juice and rice, and season.']);
R('potroast', 'Mississippi Pot Roast Sandwiches', 'D', 'mississippi-pot-roast-sandwiches', { serves: 4, kcal: 411, prep: 10, cook: 480, unit: 'sandwich', slow: true, frz: 'Freeze the shredded beef. Toast the rolls on the day.', src2: SITE + 'mississippi-pot-roast-recipe/', tip: 'The site uses about 230 g of leftover pot roast for 4 sandwiches. The raw beef and seasoning here are scaled down from its pot roast recipe to give about that much.' }, `
#Pot roast
350 g chuck
1 t ranchmix
5 g gravy
8 ea pepperoncini plus a splash of the brine
#Sandwiches
4 ea roll
4 ea provolone`, ['Put the beef in the slow cooker with the ranch seasoning, gravy powder, pepperoncini and brine. Cook on low 8–10 hours or high 6–7. A small piece may be done sooner.', 'Shred with two forks, discarding the fat.', 'Heat the oven to 180°C. Halve the rolls, pull out a third of the soft inside and toast 5–10 minutes.', 'Fill with about 60 g hot beef, pepperoncini and cheese.']);
R('shepherds', 'Shepherd’s Pie', 'D', 'the-best-shepherds-pie-recipe', { serves: 6, kcal: 215, prep: 15, cook: 60, frz: 'Freeze whole or in portions once cold.' }, `
- - spray
3 ea potato large, peeled and quartered
1 ea onion chopped
2 c mixveg
454 g beefmince
0.5 c beefstock
1 t worcester
1 t salt divided
0.5 t bpepper divided
0.25 c almondmilk
0.25 c yogurt
3 T gruyere grated`, ['Heat the oven to 200°C and spray a baking dish.', 'Boil the potatoes about 20 minutes until tender. Save 250 ml of the water.', 'Meanwhile soften the onion for 10 minutes, brown the mince for 5, and stir in the veg and half the seasoning.', 'Add the Worcestershire sauce and stock and simmer uncovered 10 minutes.', 'Mash the potatoes with the milk, yoghurt, remaining seasoning and enough potato water to loosen.', 'Layer the meat, then the mash, then the cheese. Bake 30 minutes until browned and bubbling.']);
const stewVeg = `
2 t paprika
3 ea garlic chopped
1 ea onion chopped
454 g potato in 2.5 cm cubes
4 ea carrot peeled, in 2.5 cm slices
227 g mushroom halved
4 ea celery in 2.5 cm slices
3 c beefstock
2 T tompaste
1 t rosemary chopped
4 ea sage minced
1 c redwine`;
R('beefstew', 'Slow Cooker Beef Stew', 'D', '', { serves: 10, suggest: 2, kcal: 205, prep: 20, cook: 180, slow: true, pdf: true, frz: 'Freezes well. The potatoes soften a little.' }, `
1 T oil
454 g stewbeef in 2.5 cm cubes
1 T flour` + stewVeg, ['Toss the beef in the flour and paprika. Brown it in batches in hot oil, moving it to the slow cooker as you go.', 'Add the garlic and all the veg.', 'Loosen the browned bits in the pan with 250 ml of the stock, then pour that in with the rest of the stock, tomato paste, herbs and wine.', 'Cook on high 3 hours or low 6–9. Uncover for the last hour to thicken.']);
R('beefstew-ip', 'Pressure Cooker Beef Stew', 'D', 'instant-pot-beef-stew-recipe', { serves: 10, suggest: 2, kcal: 172, prep: 10, cook: 40, frz: 'Freezes well. The potatoes soften a little.' }, `
454 g stewbeef in 2.5 cm cubes` + stewVeg, ['Put everything in the pressure cooker.', 'Cook on high pressure for 30 minutes.', 'Let the pressure drop naturally for 10 minutes, then release the rest.', 'For a thicker sauce, sauté uncovered for 10 minutes.']);
R('gyros', 'Greek Chicken Gyros', 'D', 'greek-chicken-gyros-recipe-with-tzatziki-sauce', { serves: 2, kcal: 326, prep: 15, cook: 23, frz: 'Freeze the cooked chicken, pepper and onion. Make the tzatziki and salad fresh.' }, `
#Marinade
1 ea chicken
1 ea lemon zest and juice
0.5 t garlicpowder
0.5 t drydill
0.25 t salt
0.25 t bpepper
#Tzatziki
0.5 c yogurt
0.5 t garlicpowder
0.5 t drydill
0.25 t salt
0.25 ea cucumber grated
#Gyros
- - spray
0.5 ea pepper red, thinly sliced
0.25 ea redonion thinly sliced
2 ea pita
0.25 ea cucumber chopped
0.5 c romaine chopped
0.25 c tomato diced
? 2 T olives sliced`, ['Coat the chicken in the marinade and chill 1–12 hours.', 'Mix the tzatziki and chill.', 'Start the pepper and onion in a sprayed pan, add the chicken (keep the marinade) and cook about 8 minutes a side until no pink remains.', 'Slice the chicken, return it with the marinade and cook 5 more minutes, making sure the marinade boils.', 'Spread the pitas with tzatziki and fill with chicken, cucumber, lettuce, tomato and olives.']);
R('gnocchi', 'Chicken Gnocchi Soup', 'D', '', { serves: 6, kcal: 289, prep: 10, cook: 25, pdf: true, frz: 'The gnocchi softens in the freezer, so add it when reheating if you can.' }, `
- - spray
1 ea celery chopped
1 ea onion diced
2 ea carrot peeled and sliced
1 ea garlic minced
1 t thyme
4 c chicken raw weight, cooked and chopped
4 c chickenstock
283 g gnocchi
1 c almondmilk
1 c spinach roughly chopped
- - salt
- - bpepper`, ['Soften the celery, onion and carrots in a sprayed pot for 5 minutes. Add the garlic and thyme for a minute.', 'Add the chicken and stock and bring to the boil.', 'Stir in the gnocchi and boil 3 minutes, then simmer 10.', 'Stir in the milk and spinach for a minute or two and season.', 'Slow cooker: soften the veg first, cook everything but the gnocchi, milk and spinach on low 4 hours or high 2, then add those for the last 30 minutes.']);
R('chilimac', 'Chilli Mac & Cheese', 'D', '', { serves: 5, kcal: 269, prep: 10, cook: 35, pdf: true, frz: 'Freeze in portions before the final bake, or after.' }, `
227 g pasta macaroni shape
- - spray
454 g turkeymince
1 ea onion large, chopped
1 ea pepper red, chopped
1 ea garlic chopped
1 ea jalapeno seeded and minced
0.125 t salt
2.5 T chili
1 t cumin
1 ea bay
800 g tintom drained
1 ea kidneybeans drained and rinsed
0.5 c cheddar reduced fat`, ['Heat the oven to 180°C. Cook and drain the pasta.', 'Brown the turkey with the onion and pepper in a sprayed pot. Add the garlic and jalapeño for 2–3 minutes.', 'Stir in the spices, bay leaf, tomatoes and beans and simmer 15 minutes.', 'Remove the bay leaf, then mix in the pasta and half the cheese.', 'Move to a dish, top with the rest of the cheese and bake 10 minutes. On hot days, skip the oven and melt the cheese under a lid.']);
R('pastabake', 'Tomato Mozzarella Pasta Bake', 'D', '', { serves: 4, kcal: 161, prep: 5, cook: 40, unit: '240 ml serving', suggest: 2, pdf: true, frz: 'Freeze in portions.', tip: 'Homemade marinara is lower in sugar than most jars. The box size is not given in the PDF, so 227 g is assumed.' }, `
227 g pasta
2 c marinara
1 c mozz
? 4 T parsley chopped`, ['Heat the oven to 190°C. Cook and drain the pasta.', 'Toss it with half the sauce.', 'Spoon into a 23 cm square dish and top with the rest of the sauce and the cheese.', 'Bake 30 minutes until melted. Scatter with parsley.']);
R('potatosoup', 'Loaded Potato Soup', 'D', '', { serves: 5, kcal: 252, prep: 10, cook: 45, unit: '480 ml bowl', pdf: true, frz: 'May separate when thawed. Whisk or blend while reheating.', tip: 'Calories are without toppings. The PDF puts a fully loaded bowl at 435 kcal.' }, `
2 T butter
1 ea onion chopped
3 ea garlic minced
2 T flour
1134 g potato gold, peeled and diced
4 c broth or chicken stock
1.5 c almondmilk
1 t salt
1 t bpepper
0.5 t chili
#Toppings (optional)
? 5 ea bacon cooked and crumbled
? 0.625 c cheddar
? 4 ea springonion sliced
? 0.333 c yogurt`, ['Soften the onion in the butter for 5 minutes, then add the garlic for a minute.', 'Stir in the flour and cook 3 minutes.', 'Add the potatoes, stock, milk and seasoning. Boil 10–15 minutes until tender.', 'Carefully blend half the soup with the lid vented, then stir it back in.', 'Simmer 10–15 more minutes and add toppings.', 'Slow cooker: cook the veg, stock and seasoning on high 3–4 hours or low 6–8, then blend with a butter, flour and milk sauce.']);
R('pumpkinsoup', 'Curried Pumpkin Soup', 'D', '', { serves: 8, suggest: 3, kcal: 48, prep: 5, cook: 180, unit: '240 ml serving', slow: true, pdf: true, frz: 'Freezes very well.', tip: 'One 240 ml serving is only 48 kcal, so the PDF suggests bread or a triple serving at dinner.' }, `
2 ea onion diced
2 ea garlic minced
1 T curry
2 t cumin
850 g pumpkin not pie filling
1.5 c broth
1 ea coconutmilk
? - - chiliflakes`, ['Cook the onions and garlic in the covered slow cooker on high for 10 minutes.', 'Stir in the curry powder and cumin.', 'Add the pumpkin, stock and water (720 ml for the full batch of 8 servings).', 'Cook on low 6–8 hours or high 3–4.', 'Add half the coconut milk and blend smooth. Serve with the rest drizzled on top and chilli flakes.']);

/* ───────────── Drinks ───────────── */
const dO = { serves: 2, kcal: 7, prep: 5, cook: 0, keep: 2, unit: 'litre', pdf: true };
const dS = ['Put the fruit and herbs in a 2-litre jug.', 'Press gently with a muddler or potato masher.', 'Top up with 2 litres of water and chill 2 hours before drinking.', 'No infuser jug? Float about 400 g of ice on top to hold the fruit under.'];
R('d-lemonmint', 'Lemon Mint Water', 'W', '', dO, `
1 ea lemon sliced
1 ea mint bunch`, dS);
R('d-strawberry', 'Strawberry Lemon Mint Water', 'W', '', dO, `
6 ea strawberry sliced
0.5 ea lemon sliced
1 ea mint bunch`, dS);
R('d-watermelon', 'Watermelon Lime Rosemary Water', 'W', '', dO, `
2 c watermelon cubed
1 ea lime sliced
0.5 ea rosemary bunch`, dS);
R('d-cucumber', 'Lime Cucumber Mint Rosemary Water', 'W', '', dO, `
1 ea lime sliced
0.5 ea cucumber sliced
0.5 ea mint bunch
0.5 ea rosemary bunch`, dS);
R('d-orange', 'Orange Strawberry Basil Water', 'W', '', dO, `
0.5 ea orange sliced
0.5 ea lemon sliced
6 ea strawberry sliced
1 ea basil bunch`, dS);

const CUP = { c: 1, T: 1 / 16, t: 1 / 48 };
function parse(id, text) {
  const out = []; let group = '';
  for (let line of text.trim().split('\n')) {
    line = line.trim(); if (!line) continue;
    if (line[0] === '#') { group = line.slice(1); continue; }
    const opt = line[0] === '?'; if (opt) line = line.slice(1).trim();
    const [q, unit, item, ...note] = line.split(/\s+/);
    const it = ITEMS[item]; if (!it) throw Error(`${id}: unknown item ${item}`);
    const qty = q === '-' ? null : Number(q);
    let base = null;
    if (qty !== null) {
      if (Number.isNaN(qty)) throw Error(`${id}: bad qty in "${line}"`);
      if (CUP[unit]) { if (!it.cup) throw Error(`${id}: no cup size for ${item}`); base = qty * CUP[unit] * it.cup; }
      else if (unit === 'ea') { if (!it.each) throw Error(`${id}: no each size for ${item}`); base = qty * it.each; }
      else if (unit === it.base) base = qty;
      else throw Error(`${id}: ${unit} does not fit ${item}`);
    }
    out.push({ qty, unit: qty === null ? null : unit, item, note: note.join(' '), opt, group, base });
  }
  return out;
}
for (const r of LIST) r.ing = parse(r.id, r.ing);

// Meal prep: can be finished (or cooked, with only assembly left) on Sunday and still be good three or more days later.
for (const r of LIST) r.ahead = !r.meals.includes('W') && (r.keep >= 3 || !!r.frz || !!r.shelf);

// Variants of one recipe. Each keeps its own id, because planned meals are stored by id.
const VARIANTS = {
  muffins: ['Oatmeal Muffins', { muffins: 'Blueberry', 'muffins-lemon': 'Lemon blueberry', 'muffins-choc': 'Chocolate chip', 'muffins-cran': 'Cranberry' }],
  granola: ['Homemade Granola', { granola: 'Basic', 'granola-cashew': 'Coconut cashew', 'granola-berry': 'Berry', 'granola-almond': 'Vanilla almond', 'granola-pecan': 'Cinnamon pecan' }],
  oats: ['Overnight Oats', { oats: 'Pick your toppings', berryoats: 'Berry and almond butter' }],
  wraps: ['Tortilla Lunch Wraps', { 'w-ranch': 'Ranch chicken', 'w-buffalo': 'Buffalo chicken', 'w-club': 'Turkey club', 'w-caesar': 'Caesar', 'w-greek': 'Vegan Greek hummus' }],
  beefstew: ['Beef Stew', { beefstew: 'Slow cooker', 'beefstew-ip': 'Pressure cooker' }],
  water: ['Infused Water', { 'd-lemonmint': 'Lemon mint', 'd-strawberry': 'Strawberry lemon mint', 'd-watermelon': 'Watermelon lime rosemary', 'd-cucumber': 'Lime cucumber mint rosemary', 'd-orange': 'Orange strawberry basil' }],
};
for (const [id, [name, members]] of Object.entries(VARIANTS)) for (const [rid, variant] of Object.entries(members)) {
  const r = LIST.find(x => x.id === rid); if (!r) throw Error('unknown variant ' + rid);
  r.group = { id, name }; r.variant = variant;
}
export const RECIPES = LIST;
export const BY_ID = Object.assign(Object.create(null), Object.fromEntries(LIST.map(r => [r.id, r])));

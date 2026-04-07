/*
 * Autor: Jakub Glončák (xgloncj00)
 * Dátum: 14.12.2025
 */
// backend/seed.js

import { DataManager } from './persistence/datamanager.js';

console.log(' Starting seed data...\n');

const dataManager = new DataManager();
dataManager.loadData();

// ========== RECEPTY ==========

const seedRecipes = [
    {
        name: "Guláš",
        ingredients: ["500g hovädzie mäso", "2 cibule", "3 papriky", "2 paradajky", "2 strúčiky cesnak", "paprika mletá", "rasca", "soľ", "olej"],
        instructions: "1. Cibuľu nakrájaj na kocky a opraž na oleji\n2. Pridaj mäso nakrájané na kocky a opekaj\n3. Prisyp paprikou a zalejú vodou\n4. Var 45 minút\n5. Pridaj nakrájanú papriku a paradajky\n6. Dovar ďalších 20 minút",
        time: 90,
        difficulty: "medium",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1610073499446-47b8a6c5f5fd?w=800",
        description: "Klasický maďarský guláš s paprikou"
    },
    {
        name: "Špagety Carbonara",
        ingredients: ["400g špagety", "200g slanina", "4 žĺtka", "100g parmezán", "čierne korenie", "soľ"],
        instructions: "1. Uvar špagety podľa návodu\n2. Slaninu nakrájaj a opraž\n3. Zmiešaj žĺtka s nastrúhaným parmezánom\n4. Zmiešaj horúce špagety so slaninou\n5. Pridaj žĺtkovú zmes a premiešaj\n6. Okoreň",
        time: 25,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=800",
        description: "Klasická talianska carbonara so slaninou"
    },
    {
        name: "Caesar šalát",
        ingredients: ["1 hlávkový šalát", "200g kuracie prsia", "100g parmezán", "100g krutonov", "2 žĺtka", "2 strúčiky cesnak", "100ml olivový olej", "1 citrón", "worcester omáčka"],
        instructions: "1. Kuracie prsia opraž a nakrájaj\n2. Priprav dresing: zmiešaj žĺtka, cesnak, citrón, worcester\n3. Pomaly pridávaj olej a šľahaj\n4. Šalát natrhaj, pridaj kurča, krutonky, parmezán\n5. Zaliaj dresingom",
        time: 20,
        difficulty: "easy",
        servings: 2,
        photoUrl: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800",
        description: "Osviežujúci Caesar šalát s kuracím mäsom"
    },
    {
        name: "Palacinky",
        ingredients: ["250g hladká múka", "500ml mlieko", "2 vajcia", "1 lyžica cukor", "špetka soli", "olej na vyprážanie", "džem/nutella"],
        instructions: "1. Zmiešaj múku, mlieko, vajcia, cukor, soľ\n2. Nechaj cesto odstáť 15 minút\n3. Rozohrej panvicu s trochou oleja\n4. Nalej naberačku cesta\n5. Opraž z oboch strán dozlatova\n6. Potrи džemom alebo nutellou",
        time: 30,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=800",
        description: "Klasické palacinky s džemom"
    },
    {
        name: "Kuracie soté",
        ingredients: ["600g kuracie prsia", "2 papriky", "1 cibuľa", "200ml smotana na varenie", "2 lyžice olej", "soľ", "korenie", "cesnak"],
        instructions: "1. Mäso nakrájaj na kúsky a opraž\n2. Pridaj nakrájanú cibuľu a papriky\n3. Zalejú smotanou\n4. Var 15 minút\n5. Dochuť soľou a korením",
        time: 35,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=800",
        description: "Rýchle kuracie soté so smotanou"
    },
    {
        name: "Lasagne",
        ingredients: ["500g mleté mäso", "400g lasagne cestoviny", "1L paradajková omáčka", "500g ricotta", "200g mozzarella", "100g parmezán", "2 cibule", "4 strúčiky cesnak", "bazalka", "oregano"],
        instructions: "1. Opraž mleté mäso s cibuľou a cesnakom\n2. Pridaj paradajkovú omáčku a korenie\n3. Do formy vrstvи: omáčka, cestoviny, ricotta\n4. Opakuj vrstvy\n5. Navrch posыp mozzarellou a parmezánom\n6. Peč 40 minút na 180°C",
        time: 90,
        difficulty: "medium",
        servings: 6,
        photoUrl: "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=800",
        description: "Bohatá talianska lasagne s mäsom"
    },
    {
        name: "Kurací vývar",
        ingredients: ["1 celé kura", "3 mrkvy", "2 petržlen", "1 zeler", "1 cibuľa", "5 nové korenie", "3 bobkové listy", "soľ", "nudle"],
        instructions: "1. Kura daj do veľkého hrnca s vodou\n2. Pridaj celú zeleninu a korenie\n3. Var 2 hodiny na miernom ohni\n4. Precedи vývar\n5. Pridaj nudle a uvar\n6. Pridaj mäso z kuraťa",
        time: 150,
        difficulty: "easy",
        servings: 6,
        photoUrl: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=800",
        description: "Domáci kurací vývar s nudľami"
    },
    {
        name: "Rizoto s hubami",
        ingredients: ["300g arborio ryža", "400g huby", "1 cibuľa", "100ml biele víno", "1L kurací vývar", "100g parmezán", "50g maslo", "olivový olej", "petržlen"],
        instructions: "1. Opraž cibuľu na oleji\n2. Pridaj ryžu a opekaj 2 minúty\n3. Zalejú vínom\n4. Postupne pridávaj vývar a miešaj\n5. Opraž huby a pridaj do rizota\n6. Na konci vmieхaj maslo a parmezán",
        time: 45,
        difficulty: "medium",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1476124369491-c7addf2dd881?w=800",
        description: "Krémové rizoto s čerstvými hubami"
    },
    {
        name: "Steak s omáčkou",
        ingredients: ["4 hovädzie steaky", "100g maslo", "4 strúčiky cesnak", "rozmarín", "tymián", "soľ", "čierne korenie", "100ml červené víno", "200ml hovädzí vývar"],
        instructions: "1. Steak posыp soľou a korením\n2. Opraž na horúcej panvici 3-4 min z každej strany\n3. Pridaj maslo, cesnak, bylinky - poliевaj steak\n4. Nechaj odpočinúť 5 minút\n5. Priprav omáčku: deglaž panvicu vínom a vývarom",
        time: 30,
        difficulty: "medium",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=800",
        description: "Šťavnatý steak s cesnakom a bylinkami"
    },
    {
        name: "Zeleninové kari",
        ingredients: ["1 karfiol", "2 mrkvy", "1 cuketa", "200ml kokosové mlieko", "2 lyžice kari pasta", "1 cibuľa", "2 strúčiky cesnak", "zázvor", "koriandrové listy", "ryža"],
        instructions: "1. Zeleninu nakrájaj na kúsky\n2. Opraž cibuľu, cesnak, zázvor\n3. Pridaj kari pastu\n4. Pridaj zeleninu a kokosové mlieko\n5. Var 20 minút\n6. Podávaj s ryžou",
        time: 40,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=800",
        description: "Vegetariánske kari s kokosovým mliekom"
    },
    {
        name: "Tiramisu",
        ingredients: ["300g savoiardi sušienky", "500g mascarpone", "4 vajcia", "100g cukor", "300ml silná káva", "kakao na posыpanie", "amaretto likér"],
        instructions: "1. Zmiešaj žĺtka s cukrom do peny\n2. Pridaj mascarpone\n3. Vyšľahaj bielka do peny a jemne vmiešaj\n4. Namáč sušienky v káve s amarettom\n5. Vrstvи: sušienky, krém, sušienky, krém\n6. Posыp kakaom a nechaj stuhnúť v chladničke 4 hodiny",
        time: 30,
        difficulty: "medium",
        servings: 8,
        photoUrl: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=800",
        description: "Klasické talianske tiramisu"
    },
    {
        name: "Losos na hrášku",
        ingredients: ["4 lososové filé", "300g hrášok", "2 šalotky", "100ml smotana", "50g maslo", "citrón", "soľ", "korenie", "mäta"],
        instructions: "1. Losos osol, okoreň\n2. Opraž na masle 4 min z každej strany\n3. Opraž šalotku, pridaj hrášok\n4. Zalej smotanou a pridaj mätu\n5. Rozmixuj hrášok na pyré\n6. Podávaj losos na hráškovom pyré",
        time: 25,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800",
        description: "Grilovaný losos s hráškovým pyré"
    },
    {
        name: "Francúzska cibuľová polievka",
        ingredients: ["6 veľkých cibuľí", "50g maslo", "1L hovädzí vývar", "200ml biele víno", "4 plátky bagety", "200g gruyère sыr", "tymián", "soľ", "korenie"],
        instructions: "1. Cibuľu nakrájaj na tenké plátky\n2. Karamelizuj na masle 30 minút\n3. Zalejú vínom a vývarom\n4. Var 20 minút\n5. Nalej do misiek, daj bagetu a sыr\n6. Zapekaj v rúre dozlatova",
        time: 60,
        difficulty: "medium",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1547928576-c23b7ba8a47a?w=800",
        description: "Klasická francúzska cibuľačka so sыrom"
    },
    {
        name: "Quesadilla",
        ingredients: ["4 tortilly", "200g strúhaný sыr cheddar", "1 paprika", "1 cibuľa", "200g kuracie mäso", "korenie", "kyslá smotana", "salsa"],
        instructions: "1. Opraž kurča s paprikou a cibuľou\n2. Na polovicu tortilly daj sыr a kurča\n3. Preklopи druhú polovicu\n4. Opraž na panvici z oboch strán\n5. Podávaj s kyslou smotanou a salsou",
        time: 20,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1618040996337-56904b7850b9?w=800",
        description: "Mexická quesadilla s kuracím mäsom"
    },
    {
        name: "Čokoládový fondant",
        ingredients: ["200g horká čokoláda", "100g maslo", "3 vajcia", "100g cukor", "50g hladká múka", "kakao na vysыpanie formy"],
        instructions: "1. Roztop čokoládu s maslom\n2. Vyšľahaj vajcia s cukrom\n3. Zmiešaj čokoládu s vajcami\n4. Pridaj múku\n5. Nalej do foriem vysыpaných kakaom\n6. Peč 10 minút na 200°C (vnútro musí byť tekuté)",
        time: 25,
        difficulty: "medium",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800",
        description: "Teplý čokoládový dezert s tekutým stredom"
    },
    {
        name: "Grilovaná zelenina",
        ingredients: ["2 cukety", "2 baklažány", "3 papriky", "200g cherry paradajky", "olivový olej", "balzamikový ocot", "cesnak", "bazalka", "soľ", "korenie"],
        instructions: "1. Zeleninu nakrájaj na plátky\n2. Potrи olivovým olejom a korením\n3. Griluj 5 minút z každej strany\n4. Zalej balzamikovým octom\n5. Posыp bazalkou a cesnakom",
        time: 30,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800",
        description: "Zdravá grilovaná zelenina s balzamikom"
    },
    {
        name: "Hovädzie na víne",
        ingredients: ["1kg hovädzie mäso", "500ml červené víno", "3 mrkvy", "2 cibule", "3 strúčiky cesnak", "2 bobkové listy", "tymián", "múka", "olej", "soľ", "korenie"],
        instructions: "1. Mäso nakrájaj, obaľ v múke a opraž\n2. Pridaj nakrájanú zeleninu\n3. Zalejú vínom a pridaj bylinky\n4. Dusи 3 hodiny na nízkej teplote\n5. Podávaj s knedľami",
        time: 200,
        difficulty: "hard",
        servings: 6,
        photoUrl: "https://images.unsplash.com/photo-1595777216528-071e0127ccaf?w=800",
        description: "Pomaly dusené hovädzie na červenom víne"
    },
    {
        name: "Pancakes",
        ingredients: ["200g hladká múka", "300ml mlieko", "2 vajcia", "2 lyžice cukor", "1 lyžička prášok do pečiva", "špetka soli", "maslo", "javorový sirup"],
        instructions: "1. Zmiešaj všetky suché ingrediencie\n2. Pridaj mlieko a vajcia\n3. Rozohrej panvicu s maslom\n4. Nalej cesto a peč 2 minúty z každej strany\n5. Podávaj s javorovým sirupom",
        time: 20,
        difficulty: "easy",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=800",
        description: "Americké pancakes na raňajky"
    },
    {
        name: "Maková bábovka",
        ingredients: ["250g hladká múka", "200g cukor", "200ml mlieko", "100ml olej", "3 vajcia", "100g mletý mak", "1 prášok do pečiva", "citrónová kôra", "práškový cukor"],
        instructions: "1. Vyšľahaj vajcia s cukrom\n2. Pridaj mlieko a olej\n3. Vmiešaj múku, mak, prášok, citrónovú kôru\n4. Nalej do vymastenej formy\n5. Peč 50 minút na 180°C\n6. Posыp práškovým cukrom",
        time: 70,
        difficulty: "easy",
        servings: 8,
        photoUrl: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800",
        description: "Vláčna maková bábovka"
    },
    {
        name: "Pho polievka",
        ingredients: ["500g hovädzie mäso", "200g ryžové rezance", "2L vývar", "1 cibuľa", "zázvor", "hviezdičkový aníz", "škorica", "koriander", "limetka", "čili", "mäta", "bazalka"],
        instructions: "1. Priprav vývar: var mäso s cibuľou, zázvorom, korením 2 hodiny\n2. Precedи vývar\n3. Uvar ryžové rezance\n4. Do misy daj rezance, mäso\n5. Zalej horúcim vývarom\n6. Pridaj čerstvé bylinky, limetku, čili",
        time: 150,
        difficulty: "hard",
        servings: 4,
        photoUrl: "https://images.unsplash.com/photo-1631709497146-a239ef373cf1?w=800",
        description: "Tradičná vietnamská pho polievka"
    }
];

console.log(`📝 Creating ${seedRecipes.length} recipes...`);

seedRecipes.forEach((recipeData, index) => {
    const recipe = dataManager.createRecipe(recipeData);
    console.log(`  ✓ ${index + 1}. ${recipe.name}`);
});

// ========== NÁSTENKY ==========

const seedBoards = [
    { name: "Obedy", description: "Denné obedové menu" },
    { name: "Večere", description: "Rýchle večere" },
    { name: "Dezerty", description: "Sladké dobroty" },
    { name: "Raňajky", description: "Ranné jedlá" },
    { name: "Vegetariánske", description: "Jedlá bez mäsa" }
];

console.log(`\n📋 Creating ${seedBoards.length} boards...`);

const createdBoards = [];
seedBoards.forEach((boardData, index) => {
    const board = dataManager.createBoard(boardData);
    createdBoards.push(board);
    console.log(`  ✓ ${index + 1}. ${board.name}`);
});

// ========== PRIRADENIE RECEPTOV DO NÁSTENIEK ==========

console.log(`\n🔗 Assigning recipes to boards...`);

// Všetky recepty pridaj do "Všetky recepty" (ID 1)
dataManager.recipes.forEach(recipe => {
    dataManager.addRecipeToBoard(recipe.id, 1);
});
console.log(`  ✓ All recipes → Všetky recepty`);

// Obedy (ID 2): Guláš, Kuracie soté, Lasagne, Rizoto, Kurací vývar
[1, 5, 6, 8, 7].forEach(recipeId => {
    if (recipeId <= dataManager.recipes.length) {
        dataManager.addRecipeToBoard(recipeId, 2);
    }
});
console.log(`  ✓ 5 recipes → Obedy`);

// Večere (ID 3): Špagety, Caesar šalát, Steak, Losos, Quesadilla
[2, 3, 9, 12, 14].forEach(recipeId => {
    if (recipeId <= dataManager.recipes.length) {
        dataManager.addRecipeToBoard(recipeId, 3);
    }
});
console.log(`  ✓ 5 recipes → Večere`);

// Dezerty (ID 4): Palacinky, Tiramisu, Fondant, Bábovka
[4, 11, 15, 19].forEach(recipeId => {
    if (recipeId <= dataManager.recipes.length) {
        dataManager.addRecipeToBoard(recipeId, 4);
    }
});
console.log(`  ✓ 4 recipes → Dezerty`);

// Raňajky (ID 5): Palacinky, Pancakes
[4, 18].forEach(recipeId => {
    if (recipeId <= dataManager.recipes.length) {
        dataManager.addRecipeToBoard(recipeId, 5);
    }
});
console.log(`  ✓ 2 recipes → Raňajky`);

// Vegetariánske (ID 6): Caesar, Rizoto, Kari, Grilovaná zelenina
[3, 8, 10, 16].forEach(recipeId => {
    if (recipeId <= dataManager.recipes.length) {
        dataManager.addRecipeToBoard(recipeId, 6);
    }
});
console.log(`  ✓ 4 recipes → Vegetariánske`);

// ========== FINAL SAVE ==========

dataManager.saveData();

console.log(`\n✅ SEED COMPLETE!`);
console.log(`📊 Summary:`);
console.log(`   • ${dataManager.recipes.length} recipes`);
console.log(`   • ${dataManager.boards.length} boards`);
console.log(`   • ${dataManager.boardRecipes.length} connections`);
console.log(`\n🚀 Ready to test! Run: node server.js\n`);

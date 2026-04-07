// app.js
import { AppController } from './controllers/controllers.js';
import { IngredientModel } from './models/ingredientmodel.js';
import { PinboardModel } from './models/pinboardmodel.js';
import { RecipeModel } from './models/recipemodel.js';

// Simulácia používateľa (bez frontendu)
const app = new AppController();

console.log('--- Spúšťam simuláciu používateľa ---');
app.initializeApp();

// 1️⃣ Zobrazenie všetkých násteniek
console.log('\n➡️ Existujúce nástenky:');
console.log(app.getAllPinboards());

// 2️⃣ Pridanie nových násteniek
console.log('\n➡️ Vytváram nové nástenky...');
app.addPinboard('Dezerty');
app.addPinboard('Obedy');
app.addPinboard('Raňajky');
console.log(app.getAllPinboards());

// 3️⃣ Otvorenie nástenky a pridanie receptu
console.log('\n➡️ Otváram nástenku "Dezerty"');
app.openPinboard('Dezerty');
const recipeId = app.addRecipeToCurrentPinboard();
console.log(`Pridaný nový recept s ID ${recipeId}`);

// 4️⃣ Editácia receptu
console.log('\n➡️ Upravujem recept...');
app.openRecipe(recipeId);
app.editRecipe({
  name: 'Čokoládový koláč',
  time: 45,
  instructions: 'Zmiešaj múku, kakao a vajcia. Peč 45 minút na 180°C.',
  ingredients: [
    new IngredientModel('Múka', 200, 'g'),
    new IngredientModel('Kakao', 50, 'g'),
    new IngredientModel('Vajce', 3, 'ks'),
    new IngredientModel('Cukor', 100, 'g')
  ]
});
console.log('Recept po úpravách:', RecipeModel.findRecipeById(recipeId));

// 5️⃣ Pridanie ďalšieho receptu
const r2 = app.addRecipeToCurrentPinboard();
app.openRecipe(r2);
app.editRecipe({
  name: 'Tiramisu',
  time: 30,
  instructions: 'Navrstvi piškóty a mascarpone, nechaj vychladiť.',
  ingredients: [
    new IngredientModel('Piškóty', 200, 'g'),
    new IngredientModel('Mascarpone', 250, 'g'),
    new IngredientModel('Káva', 100, 'ml'),
    new IngredientModel('Kakao', 10, 'g')
  ]
});
console.log('Pridaný recept Tiramisu:', RecipeModel.findRecipeById(r2));
app.closeRecipe();

// 6️⃣ Triedenie receptov v nástenke
console.log('\n➡️ Triedim recepty (od A po Z):');
console.log(app.sortRecipesInCurrentPinboard('od a po z').map(r => r.name));

// 7️⃣ Vyhľadávanie receptu
console.log('\n➡️ Vyhľadávam "koláč" v nástenke:');
console.log(app.searchRecipesInCurrentPinboard('koláč').map(r => r.name));

// 8️⃣ Kopírovanie receptu do inej nástenky
console.log('\n➡️ Kopírujem recept "Čokoládový koláč" do nástenky "Raňajky"');
const dessertBoard = app.currentPinboard;
const targetBoard = PinboardModel.allPinboards.find(b => b.name === 'Raňajky');
dessertBoard.copyRecipeTo(targetBoard, recipeId);

console.log("Stav nasteniek: ", PinboardModel.allPinboards);

// 9️⃣ Presúvanie receptu
console.log('\n➡️ Presúvam "Tiramisu" z Dezerty do Obedy');
const lunchBoard = PinboardModel.allPinboards.find(b => b.name === 'Obedy');
dessertBoard.moveRecipeTo(lunchBoard, r2);

console.log("Stav nasteniek: ", PinboardModel.allPinboards);

// 1️⃣0️⃣ Vymazanie receptu z hlavnej nástenky
console.log('\n➡️ Vymazávam recept "Čokoládový koláč" zo všetkých násteniek (cez "Všetky recepty")');
const mainBoard = PinboardModel.allPinboards.find(b => b.name === 'Všetky recepty');
mainBoard.removeRecipeById(recipeId);

console.log("Stav nasteniek: ", PinboardModel.allPinboards);

// 1️⃣1️⃣ Vyhľadávanie násteniek
console.log('\n➡️ Vyhľadávam nástenky obsahujúce "de":');
console.log(app.searchPinboards('de'));
app.searchPinboards('');

// 1️⃣2️⃣ Triedenie násteniek
console.log('\n➡️ Triedim nástenky Z-A:');
console.log(app.sortPinboards('desc'));

// 1️⃣3️⃣ Premenovanie nástenky
console.log('\n➡️ Premenovávam nástenku "Obedy" na "Hlavné jedlá"');
app.renamePinboard('Obedy', 'Hlavné jedlá');
console.log(app.getAllPinboards());

// 1️⃣4️⃣ Mazanie nástenky
console.log('\n➡️ Mažem nástenku "Raňajky"');
app.deletePinboard('Raňajky');
console.log(app.getAllPinboards());

// 1️⃣5️⃣ Uloženie dát a ukončenie aplikácie
console.log('\n➡️ Ukladám dáta a ukončujem aplikáciu...');
app.saveAndExit();

console.log('\n✅ Simulácia úspešne dokončená.');

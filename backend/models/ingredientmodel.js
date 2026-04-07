// models/ingredientmodel.js

export class IngredientModel {
  constructor(name, amount, unit) {
    this.name = name;     // string - napr. "Múka"
    this.amount = amount; // number - napr. 500
    this.unit = unit;     // string - napr. "g"
  }
}

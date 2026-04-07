// models/pinboardmodel.js

export class PinboardModel {
    constructor(id, name, description = '') {
        this.id = id;
        this.name = name;
        this.description = description;
    }

    // Validácia nástenky
    validate() {
        const errors = {};

        if (!this.name || this.name.trim() === '') {
            errors.name = 'Názov nástenky je povinný';
        }

        if (this.name && this.name.length > 50) {
            errors.name = 'Názov môže mať max 50 znakov';
        }

        return {
            isValid: Object.keys(errors).length === 0,
            errors
        };
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description
        };
    }

    static fromJSON(json) {
        return new PinboardModel(
            json.id,
            json.name,
            json.description || ''
        );
    }
}

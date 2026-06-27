/**
 * Material Grade for CLT timber.
 * Stores elastic and shear modulus properties for a specific grade.
 */
class MaterialGrade {
    /**
     * @param {string} name  - Grade name, e.g. "MGP10"
     * @param {number} E     - Modulus of Elasticity, major direction (MPa)
     * @param {number} E90   - Modulus of Elasticity, minor / 90° direction (MPa)
     * @param {number} G     - Shear modulus, major direction (MPa)
     * @param {number} G90   - Shear modulus, minor / 90° direction (MPa)
     */
    constructor(name, E, E90, G, G90) {
        this.name = name;
        this.E = E;
        this.E90 = E90;
        this.G = G;
        this.G90 = G90;
    }

    /**
     * Returns the list of available material grades.
     * @returns {MaterialGrade[]}
     */
    static getGradeList() {
        return [
            new MaterialGrade('MGP10', 1100, 110, 687.5, 62.5),
            new MaterialGrade('MGP12', 1100, 110, 687.5, 62.5),
        ];
    }

    /**
     * Find a grade by name.
     * @param {string} name
     * @returns {MaterialGrade|undefined}
     */
    static findByName(name) {
        return MaterialGrade.getGradeList().find(g => g.name === name);
    }
}
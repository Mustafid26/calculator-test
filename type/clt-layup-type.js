/**
 * Represents a complete CLT layup configuration.
 * Combines multiple CLTLayerType instances with a material grade
 * and geometric parameters.
 */
class CLTLayupType {
    /**
     * @param {MaterialGrade}  grade  - Material grade object
     * @param {CLTLayerType[]} layers - Array of layer objects (top to bottom)
     * @param {number}         beff   - Effective width in mm (default 1000)
     * @param {number}         length - Span length in m
     */
    constructor(grade, layers, beff = 1000, length = 5) {
        this.name = 'CLT Layup';
        this.grade = grade;
        this.layers = layers;
        this.beff = beff;
        this.length = length;
    }

    /** @returns {CLTLayerType[]} */
    getLayers() {
        return this.layers;
    }

    /** @returns {number} Total panel thickness in mm */
    getTotalThickness() {
        return this.layers.reduce((sum, l) => sum + l.thickness, 0);
    }

    /** @returns {number} Number of layers */
    getLayerCount() {
        return this.layers.length;
    }

    /** @returns {number} Span length in mm */
    getLengthMm() {
        return this.length * 1000;
    }

    /**
     * Checks if the layup is symmetric (orientations mirrored top-to-bottom).
     * @returns {boolean}
     */
    isSymmetric() {
        const n = this.layers.length;
        for (let i = 0; i < Math.floor(n / 2); i++) {
            if (this.layers[i].orientation !== this.layers[n - 1 - i].orientation) {
                return false;
            }
            if (this.layers[i].thickness !== this.layers[n - 1 - i].thickness) {
                return false;
            }
        }
        return true;
    }

    /**
     * Generates the default alternating orientation pattern for a given layer count.
     * Starts with 0° and alternates: 0/90/0/90/0...
     * @param {number} count
     * @returns {number[]} Array of orientations
     */
    static generateDefaultOrientations(count) {
        const orientations = [];
        for (let i = 0; i < count; i++) {
            orientations.push(i % 2 === 0 ? 0 : 90);
        }
        return orientations;
    }
}
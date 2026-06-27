/**
 * Represents a single layer in a CLT panel.
 */
class CLTLayerType {
    /**
     * @param {number} thickness    - Layer thickness in mm
     * @param {number} orientation  - Grain orientation: 0 (longitudinal) or 90 (transverse)
     */
    constructor(thickness, orientation) {
        this.thickness = thickness;
        this.orientation = orientation;
    }

    /** @returns {boolean} true if this layer is longitudinal (0°) */
    isLongitudinal() {
        return this.orientation === 0;
    }

    /** @returns {boolean} true if this layer is transverse (90°) */
    isTransverse() {
        return this.orientation === 90;
    }
}
/**
 * Result type from panel properties calculation.
 * Contains the effective bending stiffness and per-layer details.
 */
class PanelPropertiesType {
    constructor() {
        /** @type {string} Analytical method used: "Shear Analogy" or "Gamma" */
        this.method = '';

        /** @type {CLTLayerPropertiesType[]} Per-layer computed properties */
        this.layers = [];

        /** @type {number} Effective bending stiffness EI_eff (N-mm²/m) */
        this.EI_eff = 0;

        /** @type {number} Total panel thickness (mm) */
        this.totalThickness = 0;
    }
}
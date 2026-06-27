/**
 * Computed properties for a single CLT layer.
 * Used as output from Shear Analogy or Gamma calculations.
 */
class CLTLayerPropertiesType {
    constructor() {
        this.layerIndex = 0;        // 1-based layer number
        this.ti = 0;                // thickness (mm)
        this.yi = 0;                // distance from bottom to centroid (mm)
        this.theta = 0;             // orientation (0° or 90°)
        this.Ei_XX = 0;             // effective elastic modulus in XX dir (MPa)
        this.hi = 0;                // distance from reference point (mm)
        this.Gi = 0;                // shear modulus (MPa)

        // Stiffness components
        this.beff_ti3_12 = 0;       // beff × ti³ / 12  (mm⁴)
        this.beff_ti_hi2 = 0;       // beff × ti × hi²  (mm⁴) — note: for Shear Analogy this is ti × beff × hi²
        this.EiIi = 0;              // (beff_ti3_12 + beff_ti_hi2) × Ei_XX  (N-mm²/m)

        // Gamma-specific properties
        this.gi = null;             // gamma connection efficiency factor (-)
        this.ai = null;             // distance from layer centroid to neutral axis (mm)
        this.di = null;             // layer thickness used in Gamma (mm)
        this.GR = null;             // rolling shear modulus (MPa)
    }
}
/** The three impact numbers shown anywhere in the app — labels are non-negotiable. */
export interface ImpactTally {
  itemsUsed: number;
  itemsCaptured: number;       // denominator — always shown with itemsUsed
  valueOfFoodUsedInr: number;  // "value of food cooked from stock (est.)" — NEVER "savings"
  co2eScenarioKg: number;      // scenario: 0–100% displacement range from corrected OWID factors
  period: 'week' | 'since_install';
}

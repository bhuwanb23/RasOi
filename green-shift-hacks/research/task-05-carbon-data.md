# Task 5 — Food carbon data, APIs and credible impact accounting

**Question:** Which databases can support an eventual estimate, and what can that estimate honestly claim?  
**Status:** Desk research only, checked 4 December 2026. No dataset has been downloaded, licensed, integrated or validated for this project; no environmental impact has been measured.

## Data and API comparison

| Source | Coverage and access | Appropriate use | Important limitations |
|---|---|---|---|
| **Poore & Nemecek via Our World in Data (OWID)** [1](https://ourworldindata.org/grapher/ghg-per-kg-poore) | Downloadable chart data: global mean kg CO₂e per kg across about 40 food products. Underlying 570 studies, ~38,700 farms, 119 countries, median reference year 2010. | Transparent starting point for a *rough descriptive food footprint* or carefully bounded scenario. Record chart/version, category, unit and original source. | Not India- or household-specific. Confirm the exact cradle-to-retail stages, product/edible basis and units for every selected factor. Factors vary by producer, and do not include all consumer-stage handling or all disposal effects. OWID's own work is CC BY, but **original third-party data licensing must also be checked** before reuse. |
| **Open Food Facts** [2](https://world.openfoodfacts.org/data) | API and bulk exports for packaged product identification, ingredients and nutrition; environmental fields/scores exist for some products. | Potential barcode/label identification, not a complete emissions source. | Coverage and environmental fields can be incomplete; a Green-Score is not a universal per-ingredient GHG factor. Database ODbL, contents DbCL, images CC BY-SA; check attribution and share-alike obligations for the exact use. |
| **CarbonCloud** [3](https://carboncloud.com/api/) [4](https://docs.carboncloud.com/api/products/) | Commercial food footprint data; documented authenticated product API and public ClimateHub browsing. | Candidate provider for product/ingredient footprints if access and terms are suitable. | API requires credentials/bearer authentication; pricing, eligibility, local coverage and current access are **unconfirmed**. Product footprints are not evidence of project-caused reductions. |
| **ADEME AGRIBALYSE** [5](https://doc.agribalyse.fr/documentation-en/agribalyse-data/terms-of-use-and-environmental-communication) | Primarily French food LCA data. ADEME describes Etalab Open Licence for data with required attribution and update date. | Source of broader food impacts if its geography, product and boundaries fit. | France-focused; the full LCA software version contains ecoinvent background datasets requiring relevant licenses, including developer licensing for integration. Confirm the exact data subset and terms. |
| **India-specific agricultural LCA research** [6](https://agris.fao.org/search/en/providers/123818/records/67235cacb605bda15e0aa2d3) | Vetter et al. (2017) report modeled emissions for major Indian agricultural commodities; AGRIS lists the article CC BY 4.0. | Useful local research lead, especially for understanding category variation. | Agricultural production is not necessarily comparable with a cradle-to-retail factor. Check units, product form, geography, representativeness and reuse rights before selecting values. It is not a ready-made verified app API. |

## What can and cannot be counted

**1. Food used** is a record of a completed action. It is not necessarily food that otherwise would have been discarded.

**2. Embodied footprint of food used** may be calculated descriptively as *mass used × matched product footprint*. It describes emissions associated with the food's existing supply chain; those emissions have generally already occurred. **It is not emissions avoided.**

**3. Avoided food waste** requires a credible counterfactual: how much edible food would have been discarded without the intervention? Whole-kitchen baseline and comparison groups matter because an item used today may be replaced by another item wasted tomorrow.

**4. Avoided future emissions** require additional assumptions about what happens because waste is prevented. A scenario can use:

> Estimated net emissions reduction = category-specific avoided-waste mass × fraction that displaces future production × compatible production/supply-chain factor + avoided disposal emissions (baseline minus intervention) − extra intervention-related emissions − rebound emissions.

Define every term, functional unit, system boundary and time frame. Adjust for substitution and food type; do not double-count lifecycle and disposal stages. The fraction of waste reduction that displaces future production is an assumption, not a measured fact. ReFED/Quantis explicitly documents a production-displacement assumption in its modeling. [7](https://docs.refed.org/_downloads/529a85af4864cae5d91ea3751d469a9a/Quantis_Methodology_for_ReFED_Emissions_Factors_Oct2024.pdf)

**Illustration only—not project data:** if a future comparison found 1 kg of one category of avoidable waste reduced and an applicable factor were 2 kg CO₂e/kg, then a simplified production-only scenario with displacement fractions of 0%, 50%, and 100% would give **0, 1, and 2 kg CO₂e respectively**. These are hypothetical scenarios, exclude disposal/rebound and other changes, and do not undo emissions from food already produced.

**Money:** purchase price × food used is not savings. A valuation of discarded food is not money recovered. Actual savings would require comparison with what would otherwise have been purchased, replacement needs and additional costs; a hypothetical valuation must be labeled and should never be presented as observed cash saved.

## If the team later estimates impact

1. First measure avoidable household waste across the whole kitchen, consistently by food category and person/household-week; use a comparison or explicitly label a weaker baseline-only estimate.
2. Match raw/cooked or edible/whole-product mass correctly to the factor; document source, unit, boundary, reference year, geography, uncertainty and version.
3. State the displacement, disposal, extra activity and rebound assumptions; present sensitivity scenarios rather than a precise audited claim.
4. For unsupported quantities, report **actions only**. If local data are unavailable, say the factor is global or from another setting; check data licenses and safety before any future implementation.

Detailed evaluation proposal: [cross-task synthesis](./00-synthesis.md). None of this constitutes measured project impact.

## Verified factor values — 4 December 2026

A supplied product spec used several Poore & Nemecek factors that do not match the OWID chart data. The full per-kg series is published as chart data processed by Our World in Data ([grapher](https://ourworldindata.org/grapher/ghg-per-kg-poore), reference year 2010, global means, cradle-to-retail-ish boundaries; CC BY for OWID's processing — original third-party licensing still must be checked). A copy of the grapher CSV is available via Zenodo: [greenhouse-gas-emissions-per-kilogram-of-food-product.csv](https://zenodo.org/records/14916809/files/greenhouse-gas-emissions-per-kilogram-of-food-product.csv?download=1).

Values from that CSV (kg CO₂e per kg): Apples 0.43 · Bananas 0.86 · Barley 1.18 · Beef (beef herd) 99.48 · Beef (dairy herd) 33.30 · Beet sugar 1.81 · Berries & grapes 1.53 · Maize 1.70 · Milk 3.15 · Nuts 0.43 · Oatmeal 2.48 · Onions & leeks 0.50 · Other fruit 1.05 · Other pulses 1.79 · Other vegetables **0.53** · Peas 0.98 · Pig meat 12.31 · Potatoes **0.46** · Poultry meat 9.87 · Farmed prawns 26.87 · Rice **4.45** · Root vegetables **0.43** · Soy milk 0.98 · Tofu 3.16 · Tomatoes 2.09 · Wheat & rye 1.57 · Wine 1.79.

**Direct corrections to the supplied spec's table:** Rice is 4.45, not 3.55; other vegetables 0.53, not 0.47; potatoes are 0.46 (root vegetables, a different OWID category, are 0.43); "herbs & spices 0.40" does not exist in this dataset (do not cite it as Poore & Nemecek); "cane sugar 3.20" is unverified here (only beet sugar 1.81 was in the checked extract); "herbs", “mushroom” and "citrus" have no factor in the checked extract and would need a documented, compatible source or omission from any calculation. Cheese (commonly quoted ≈23.85) was not in the fetched extract — verify in the grapher before use. Mutton 39.72.

**Discipline unchanged:** these are global 2010 means, not India-specific, not household-specific, include supply-chain losses, and describe embodied footprints — **not avoided emissions**. Any dashboard must show them with the counterfactual caveat in [§ What can and cannot be counted](#what-can-and-cannot-be-counted), never as “CO₂e avoided”.

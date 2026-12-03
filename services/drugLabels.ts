export type DrugLabel = {
  id?: string;
  openfda?: {
    brand_name?: string[];
    generic_name?: string[];
    substance_name?: string[];
    manufacturer_name?: string[];
    route?: string[];
    product_type?: string[];
    application_number?: string[];
  };
  active_ingredient?: string[];
  purpose?: string[];
  indications_and_usage?: string[];
  mechanism_of_action?: string[];
  warnings?: string[];
  warnings_and_cautions?: string[];
  contraindications?: string[];
  adverse_reactions?: string[];
  dosage_and_administration?: string[];
  drug_interactions?: string[];
  boxed_warning?: string[];
  pregnancy?: string[];
  use_in_specific_populations?: string[];
};

export function normalizeSearchTerm(value: string): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, 100);
}

export function getLabelName(label: DrugLabel): string {
  return label.openfda?.brand_name?.[0]
    || label.openfda?.generic_name?.[0]
    || label.openfda?.substance_name?.[0]
    || 'Medicine label';
}

export function getLabelText(value?: string[]): string {
  return value?.filter(Boolean).join('\n\n').trim() || '';
}

export async function searchDrugLabels(term: string): Promise<DrugLabel[]> {
  const clean = normalizeSearchTerm(term);
  if (!clean) return [];
  const escaped = clean.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const query = 'openfda.brand_name:"' + escaped + '" OR openfda.generic_name:"' + escaped + '" OR openfda.substance_name:"' + escaped + '"';
  const url = 'https://api.fda.gov/drug/label.json?search=' + encodeURIComponent(query) + '&limit=10';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (response.status === 404) return [];
    if (!response.ok) throw new Error('openFDA request failed (' + response.status + ')');
    const data = await response.json() as { results?: DrugLabel[] };
    return Array.isArray(data.results) ? data.results : [];
  } finally {
    clearTimeout(timeout);
  }
}

export type DrugLabel = {
  id?: string;
  openfda?: {
    brand_name?: string[];
    generic_name?: string[];
    substance_name?: string[];
    manufacturer_name?: string[];
    route?: string[];
    product_type?: string[];
  };
  indications_and_usage?: string[];
  mechanism_of_action?: string[];
  warnings?: string[];
  warnings_and_cautions?: string[];
  contraindications?: string[];
  adverse_reactions?: string[];
  dosage_and_administration?: string[];
  drug_interactions?: string[];
};

export type DrugLabelSearchResult = {
  records: DrugLabel[];
  status: 'matched' | 'not-found';
};

const cleanTerm = (term: string) => term.trim().slice(0, 100);

export async function searchDrugLabels(term: string): Promise<DrugLabelSearchResult> {
  const clean = cleanTerm(term);
  if (!clean) return { records: [], status: 'not-found' };

  const escaped = clean.replace(/\\/g, '\\\\').replace(/"/g, '\\\"');
  const fields = ['openfda.brand_name', 'openfda.generic_name', 'openfda.substance_name'];
  const search = fields.map(field => `${field}:"${escaped}"`).join(' OR ');
  const url = `https://api.fda.gov/drug/label.json?search=${encodeURIComponent(search)}&limit=10`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (response.status === 404) return { records: [], status: 'not-found' };
    if (!response.ok) throw new Error(`openFDA request failed (${response.status})`);
    const payload = await response.json() as { results?: DrugLabel[] };
    const records = Array.isArray(payload.results) ? payload.results : [];
    return { records, status: records.length ? 'matched' : 'not-found' };
  } finally {
    clearTimeout(timeout);
  }
}

export function drugLabelName(record: DrugLabel): string {
  return record.openfda?.brand_name?.[0]
    || record.openfda?.generic_name?.[0]
    || record.openfda?.substance_name?.[0]
    || 'Medicine label';
}

export function firstLabelText(values?: string[]): string {
  return values?.[0]?.replace(/\\s+/g, ' ').trim() || '';
}

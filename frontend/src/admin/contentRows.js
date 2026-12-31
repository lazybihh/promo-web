// Parallel arrays are part of the existing website API; keep them in sync on every edit.
import { featureIcon } from '../../../shared/featureIcons.js'
export const featureRows = config => (config.features || []).map((label, i) => ({ label, icon: featureIcon(config.icons?.[i]) }))
export const featurePatch = rows => ({ features: rows.map(r => r.label), icons: rows.map(r => r.icon) })
export function moveRow(rows, index, offset) {
  const next = index + offset
  if (next < 0 || next >= rows.length) return rows
  const copy = [...rows]
  ;[copy[index], copy[next]] = [copy[next], copy[index]]
  return copy
}

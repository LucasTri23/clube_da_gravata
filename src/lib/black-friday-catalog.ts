import { blackFriday } from './black-friday'
import catalog from './black-friday-catalog.json'

const tiesByProductId = new Map(Object.entries(catalog).flatMap(([model, ids]) =>
  ids.map(id => [id, model] as const),
))

export function catalogCampaignTie(productId: string) {
  const model = tiesByProductId.get(productId)
  return blackFriday.ties.find(tie => tie.id === model)
}

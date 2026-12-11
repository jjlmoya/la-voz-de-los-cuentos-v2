import type { InventoryItem } from './reader-inventory';

export function canTransferItem(item: InventoryItem | undefined, storyId: string, takingBack: boolean) {
  if (!item) return false;
  if (takingBack) return item.state === 'delivered' && (!item.deliveryStory || item.deliveryStory === storyId);
  return item.state !== 'delivered';
}

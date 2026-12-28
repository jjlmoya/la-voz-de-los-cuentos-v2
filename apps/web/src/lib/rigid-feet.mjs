// Dimensions in millimetres for the 3 mm beech-dowel construction.
export function rigidFeetSize(circumference, height) {
  if (!Number.isFinite(circumference) || !Number.isFinite(height) ||
      circumference < 20 || circumference > 400 || height < 10 || height > 250) return null;
  const diameter = circumference / Math.PI;
  // This construction is sized for ordinary wine corks.
  if (diameter < 18 || diameter > 30 || height < 25 || height > 70) return null;
  const shoeLength = Math.round(diameter * .88);
  const shoeWidth = Math.floor((diameter - 3) / 2);
  const visibleLeg = Math.max(5, Math.min(12, Math.round(height * .18)));
  return { shoeLength, shoeWidth, shoeHeight: 8, visibleLeg, dowelLength: visibleLeg + 10,
    dowelDiameter: 3, insertion: 5, gap: 1, holeSpacing: shoeWidth + 1 };
}

// Only the chapter is needed for the two entrances. All other evidence stays in the game.
export function shiftStep() {
  try {
    const record = JSON.parse(localStorage.getItem('raven.patrol.v1'));
    if (record?.step === 3 && record.ending) return 3;
    if (record?.step === 2 || record?.step === 1) return record.step;
    if (record?.seen?.length) return 0;
  } catch { /* The investigation is also playable in memory. */ }
  return -1;
}

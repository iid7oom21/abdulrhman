// Local, versioned envelopes. This does not certify a result against client-side editing.
export function initialEnvelope(initialState) {
  return {schemaVersion:1, game:initialState(), hints:0, result:null};
}
export function validResult(result) {
  return result === null || (result && typeof result === 'object' && !Array.isArray(result)
    && Object.keys(result).length === 2 && typeof result.correct === 'boolean'
    && Array.isArray(result.explanation) && result.explanation.length === 2
    && result.explanation.every(text => typeof text === 'string' && text.length > 0 && text.length <= 12000));
}
export function validateEnvelope(value, validateState) {
  try {
    return Boolean(value && typeof value === 'object' && !Array.isArray(value)
      && Object.keys(value).length === 4 && value.schemaVersion === 1
      && Number.isInteger(value.hints) && value.hints >= 0 && value.hints <= 3
      && validResult(value.result) && validateState(value.game));
  } catch { return false; }
}
export function earnedCleanBadge(envelope) {
  return envelope.result?.correct === true && envelope.hints === 0;
}

// skipJsonUnderscore is used to skip underscored fields in JSON.stringify.
export function skipJsonUnderscore(key: string, value: unknown) {
  if (key !== "" && key.startsWith("_")) {
    return undefined;
  }

  return value;
}

/**
 * UK postcode validator.
 *
 * Notes:
 * - Handles the special case "GIR 0AA".
 * - Normalises whitespace and case before validation.
 * - Focuses on standard UK postcode formats (excludes BFPO etc.).
 */
export class UkPostcodeValidator {
  private static readonly pattern =
    /^(GIR 0AA|(?:(?:[A-PR-UWYZ][0-9]{1,2})|(?:[A-PR-UWYZ][A-HK-Y][0-9]{1,2})|(?:[A-PR-UWYZ][0-9][A-HJKSTUW])|(?:[A-PR-UWYZ][A-HK-Y][0-9][ABEHMNPRVWXY]))\s?[0-9][ABD-HJLNP-UW-Z]{2})$/i;

  static isValid(postcode: string): boolean {
    const normalised = postcode.trim().replace(/\s+/g, " ").toUpperCase();
    return UkPostcodeValidator.pattern.test(normalised);
  }
}

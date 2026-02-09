import type { Property } from "../domain/Property";
import { UkPostcodeValidator } from "./UkPostcodeValidator";

export class PostcodeValidationService {
  constructor(private readonly properties: ReadonlyArray<Property>) {}

  /**
   * Returns property IDs whose postcodes are not valid UK postcodes.
   */
  getInvalidPostcodePropertyIds(): string[] {
    return this.properties
      .filter((p) => !UkPostcodeValidator.isValid(p.postcode))
      .map((p) => p.id);
  }
}

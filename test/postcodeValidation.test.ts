import test from "node:test";
import assert from "node:assert/strict";

import { PostcodeValidationService, UkPostcodeValidator } from "../src/index";
import { loadDataset } from "./testData";

test("UkPostcodeValidator: validates typical UK postcode formats", () => {
  assert.equal(UkPostcodeValidator.isValid("SW1A 1AA"), true);
  assert.equal(UkPostcodeValidator.isValid("sw1a1aa"), true);
  assert.equal(UkPostcodeValidator.isValid("GIR 0AA"), true);
  assert.equal(UkPostcodeValidator.isValid("NOT A POSTCODE"), false);
});

test("PostcodeValidationService: returns IDs of properties with invalid postcodes", () => {
  const { properties } = loadDataset();
  const service = new PostcodeValidationService(properties);

  const ids = service.getInvalidPostcodePropertyIds().sort();

  const expected = ["p_1005", "p_1008", "p_1011", "p_1013", "p_1018", "p_1020", "p_1025", "p_1031", "p_1036", "p_1037", "p_1041", "p_1047", "p_1049", "p_1052", "p_1053", "p_1059", "p_1060", "p_1061", "p_1065", "p_1067", "p_1071", "p_1072", "p_1075", "p_1077", "p_1080", "p_1083", "p_1084", "p_1085", "p_1086", "p_1087", "p_1088", "p_1090", "p_1092", "p_1095", "p_1096", "p_1097", "p_1098", "p_1100", "p_1101"];

  assert.deepEqual(ids, expected);
});

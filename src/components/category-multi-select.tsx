"use client";

import { ChipInput } from "./chip-input";

type CategoryMultiSelectProps = {
  initialValues: string[];
  suggestions?: string[];
};

export function CategoryMultiSelect({
  initialValues,
  suggestions,
}: CategoryMultiSelectProps) {
  return (
    <ChipInput
      label="Categories"
      name="categories"
      initialValues={initialValues}
      placeholder="พิมพ์หมวดหมู่แล้วกด Enter หรือ ,"
      helperText="แต่ละ prompt เลือกได้หลายหมวดหมู่"
      suggestions={suggestions}
    />
  );
}

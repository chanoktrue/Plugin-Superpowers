"use client";

import { ChipInput } from "./chip-input";

type TagInputProps = {
  initialValues: string[];
  suggestions?: string[];
};

export function TagInput({ initialValues, suggestions }: TagInputProps) {
  return (
    <ChipInput
      label="Tags"
      name="tags"
      initialValues={initialValues}
      placeholder="พิมพ์ tag แล้วกด Enter หรือ ,"
      helperText="ใช้ tag เพื่อช่วยค้นหาและจัดกลุ่ม"
      suggestions={suggestions}
    />
  );
}

"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function clampByteParam(raw: string): number {
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return 0;
  return Math.max(0, Math.min(255, parsed));
}

/**
 * Shared AES key-size and RC5 parameter controls used by Encrypt and Decrypt.
 */
export default function CipherParams({
  method,
  aesSize,
  rc5W,
  rc5R,
  rc5B,
  disabled,
  onAesSizeChange,
  onRc5WChange,
  onRc5RChange,
  onRc5BChange,
}: {
  method: string | null;
  aesSize: string;
  rc5W: string;
  rc5R: number;
  rc5B: number;
  disabled: boolean;
  onAesSizeChange: (value: string) => void;
  onRc5WChange: (value: string) => void;
  onRc5RChange: (value: number) => void;
  onRc5BChange: (value: number) => void;
}) {
  if (method === "aes") {
    return (
      <Field>
        <FieldLabel htmlFor="aes-size">AES Key Size</FieldLabel>
        <Select
          value={aesSize}
          onValueChange={onAesSizeChange}
          disabled={disabled}
        >
          <SelectTrigger className="w-full" id="aes-size">
            <SelectValue placeholder="Select size" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectGroup>
              <SelectItem value="128">128-bit</SelectItem>
              <SelectItem value="192">192-bit</SelectItem>
              <SelectItem value="256">256-bit</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
    );
  }

  if (method === "rc5") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
        <Field>
          <FieldLabel htmlFor="rc5-w">Word Size (w)</FieldLabel>
          <Select value={rc5W} onValueChange={onRc5WChange} disabled={disabled}>
            <SelectTrigger className="w-full" id="rc5-w">
              <SelectValue placeholder="Select w" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectGroup>
                <SelectItem value="16">16-bit</SelectItem>
                <SelectItem value="32">32-bit</SelectItem>
                <SelectItem value="64">64-bit</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="rc5-r">Rounds (r)</FieldLabel>
          <Input
            id="rc5-r"
            type="number"
            min={0}
            max={255}
            value={rc5R}
            onChange={(e) => onRc5RChange(clampByteParam(e.target.value))}
            disabled={disabled}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="rc5-b">Key Size (b bytes)</FieldLabel>
          <Input
            id="rc5-b"
            type="number"
            min={0}
            max={255}
            value={rc5B}
            onChange={(e) => onRc5BChange(clampByteParam(e.target.value))}
            disabled={disabled}
          />
        </Field>
      </div>
    );
  }

  return null;
}

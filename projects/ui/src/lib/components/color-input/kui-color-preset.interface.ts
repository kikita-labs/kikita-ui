/** A swatch of the `kuiColorInput` picker. */
export interface KuiColorPreset {
  /** The colour as hex or `oklch()`. A value the input does not accept is skipped. */
  readonly value: string;

  /** Name of the colour for the tooltip and assistive technology. Without it the hex value is read. */
  readonly name?: string;
}

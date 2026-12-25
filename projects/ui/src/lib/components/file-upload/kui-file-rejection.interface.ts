/** A picked or dropped file that `kui-file-upload` did not accept for upload. */
export interface KuiFileRejection {
  /** The native file. */
  readonly file: File;

  /**
   * Which limit it broke: `type` (`accept`) and `size` (`maxSize`) stay in the list as errors; `count`
   * (`maxCount`, or more than one file in single mode) is not added.
   */
  readonly reason: 'type' | 'size' | 'count';
}

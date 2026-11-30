import * as v from 'valibot';

export const SubmitJobInput = v.strictObject({
  label: v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(80)),
});
const fields = {
  ...SubmitJobInput.entries,
  id: v.pipe(v.string(), v.uuid()),
  owner: v.pipe(v.string(), v.minLength(1)),
};
export const JobMessageV1 = v.strictObject({ version: v.literal(1), ...fields });
export type JobMessage = v.InferOutput<typeof JobMessageV1>;
const LegacyJobMessage = v.strictObject(fields);
export const ReceivedJobMessage = v.union([JobMessageV1, LegacyJobMessage]);

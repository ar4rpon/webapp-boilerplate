const numberFormatter = new Intl.NumberFormat(undefined);

export default function FormattedNumber({ value }: { value: number }) {
  return <>{numberFormatter.format(value)}</>;
}

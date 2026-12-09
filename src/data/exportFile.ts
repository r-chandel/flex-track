import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Writes a CSV to the cache dir and opens the Android share sheet. */
export async function shareCsv(name: string, csv: string) {
  const f = new File(Paths.cache, name);
  if (f.exists) f.delete();
  f.create();
  await f.write(csv);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(f.uri, { mimeType: 'text/csv', dialogTitle: 'Export workouts', UTI: 'public.comma-separated-values-text' });
}

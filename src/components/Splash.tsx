import { View } from 'react-native';
import { LoaderBar } from '@/ui/Spinner';
import { Mark } from '@/ui/parts';
import { Txt } from '@/ui/Txt';
import { useColors } from '@/ui/theme';

export function Splash() {
  const c = useColors();
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 20, zIndex: 50 }}>
      <Mark size={84} radius={24} font={36} />
      <Txt size={30} w={700} wd={120} ls={-0.02}>
        Flex Track
      </Txt>
      <LoaderBar />
    </View>
  );
}

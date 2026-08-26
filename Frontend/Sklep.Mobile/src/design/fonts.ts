import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts as useInterFonts,
} from '@expo-google-fonts/inter';
import {
  LibreBaskerville_400Regular,
  LibreBaskerville_700Bold,
  useFonts as useBaskervilleFonts,
} from '@expo-google-fonts/libre-baskerville';
import {
  SourceCodePro_400Regular,
  SourceCodePro_600SemiBold,
  SourceCodePro_700Bold,
  useFonts as useSourceCodeFonts,
} from '@expo-google-fonts/source-code-pro';

export function useAppFonts() {
  const [interLoaded] = useInterFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const [headingLoaded] = useBaskervilleFonts({
    LibreBaskerville_400Regular,
    LibreBaskerville_700Bold,
  });
  const [monoLoaded] = useSourceCodeFonts({
    SourceCodePro_400Regular,
    SourceCodePro_600SemiBold,
    SourceCodePro_700Bold,
  });

  return interLoaded && headingLoaded && monoLoaded;
}

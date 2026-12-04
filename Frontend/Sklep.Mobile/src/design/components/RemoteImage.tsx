import { Image, type ImageContentFit, type ImageStyle } from 'expo-image';
import { StyleProp } from 'react-native';

type RemoteImageProps = {
  uri: string;
  style?: StyleProp<ImageStyle>;
  contentFit?: ImageContentFit;
  /** Lower it for rows below the fold so visible images win the available bandwidth. */
  priority?: 'low' | 'normal' | 'high';
  /** Keeps the previous bitmap on screen when a recycled list row swaps its source. */
  recyclingKey?: string;
  accessibilityLabel?: string;
};

export function RemoteImage({
  uri,
  style,
  contentFit = 'cover',
  priority = 'normal',
  recyclingKey,
  accessibilityLabel,
}: RemoteImageProps) {
  return (
    <Image
      accessibilityIgnoresInvertColors
      accessibilityLabel={accessibilityLabel}
      cachePolicy="memory-disk"
      contentFit={contentFit}
      priority={priority}
      recyclingKey={recyclingKey}
      source={{ uri }}
      style={style}
      transition={220}
    />
  );
}

import React from 'react';
import {
  Image,
  ImageResizeMode,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import { styles } from './styles';

const DEFAULT_FALLBACK = require('../../assets/fallbackImg.png');

type RemoteImageProps = {
  /** Remote URL. When absent the placeholder is shown on its own. */
  uri?: string | null;
  /** Sizing/appearance of the image box (width, height, borderRadius…). */
  style?: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
  fallbackSource?: ImageSourcePropType;
  fallbackContainerStyle?: StyleProp<ViewStyle>;
  fallbackImageStyle?: StyleProp<ImageStyle>;
};

/**
 * Remote image with a placeholder held in place until the real image has
 * decoded. A bare <Image source={{uri}} /> renders nothing while downloading,
 * which leaves a blank box in list cards until the network returns.
 *
 * The placeholder sits ON TOP of the image and is removed on load, rather than
 * swapping the source, so there is no reflow or flash between the two.
 */
const RemoteImage: React.FC<RemoteImageProps> = ({
  uri,
  style,
  resizeMode = 'cover',
  fallbackSource = DEFAULT_FALLBACK,
  fallbackContainerStyle,
  fallbackImageStyle,
}) => {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  // List rows are recycled, so the same component instance receives a new uri.
  // Without this reset it would keep the previous row's "loaded" state and show
  // the old image's slot as ready while the new one is still downloading.
  React.useEffect(() => {
    setIsLoaded(false);
    setHasError(false);
  }, [uri]);

  const showPlaceholder = !uri || hasError || !isLoaded;

  return (
    <View style={[styles.root, style]}>
      {uri && !hasError ? (
        <Image
          source={{ uri }}
          style={styles.fill}
          resizeMode={resizeMode}
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
        />
      ) : null}

      {showPlaceholder ? (
        <View
          style={[
            StyleSheet.absoluteFillObject,
            styles.placeholder,
            fallbackContainerStyle,
          ]}
        >
          <Image
            source={fallbackSource}
            style={[styles.placeholderImage, fallbackImageStyle]}
            resizeMode="contain"
          />
        </View>
      ) : null}
    </View>
  );
};

export default RemoteImage;

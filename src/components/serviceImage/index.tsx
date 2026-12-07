import React from 'react';
import {
  Image,
  ImageSourcePropType,
  ImageStyle,
  Pressable,
  StyleSheet,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import ArrowLeft from '../../../src/assets/serviceDetails/arrow-left.svg';
import { COLORS } from '../../themes';
import { NavigationProp } from '../../routes';

interface ServiceImageProps {
  source: ImageSourcePropType;
  fallbackSource?: ImageSourcePropType;
  onBackPress?: () => void;
  variant?: 'hero' | 'fallbackBanner';
  containerStyle?: StyleProp<ViewStyle>;
  fallbackImageStyle?: StyleProp<ImageStyle>;
}

const ServiceImage: React.FC<ServiceImageProps> = ({
  source,
  fallbackSource,
  onBackPress,
  variant = 'hero',
  containerStyle,
  fallbackImageStyle,
}) => {
  const navigation = useNavigation<NavigationProp>();
  const [imageSource, setImageSource] = React.useState(source);

  React.useEffect(() => {
    setImageSource(source);
  }, [source]);

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
      return;
    }

    navigation.goBack();
  };

  const handleImageError = () => {
    if (fallbackSource) {
      setImageSource(fallbackSource);
    }
  };

  const isFallbackBanner =
    variant === 'fallbackBanner' || imageSource === fallbackSource;

  return (
    <View
      style={[
        styles.heroWrap,
        isFallbackBanner ? styles.fallbackWrap : null,
        containerStyle,
      ]}
    >
      <Image
        source={imageSource}
        style={[
          styles.heroImage,
          isFallbackBanner ? styles.fallbackImage : null,
          fallbackImageStyle,
        ]}
        resizeMode={isFallbackBanner ? 'contain' : 'cover'}
        onError={handleImageError}
      />
      <Pressable style={styles.backButton} onPress={handleBackPress}>
        <ArrowLeft />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  heroWrap: {
    height: 300,
    backgroundColor: COLORS.white,
  },
  fallbackWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    // width: 85,
    // height:85
  },
  fallbackImage: {
    width: '100%',
    height: '100%',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  backButton: {
    position: 'absolute',
    top: 43,
    left: 22,
    width: 36,
    height: 36,
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ServiceImage;

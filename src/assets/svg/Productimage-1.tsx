import React from 'react';
import { Image, ImageResizeMode } from 'react-native';

import source from './Productimage-1.png';

// Auto-generated wrapper: this asset was a >500KB raster image embedded in an
// SVG. It is now a native image rendered via <Image>, keeping the icon's
// width/height/style API so usage sites don't change. Extra SVG-only props
// (color, fill, preserveAspectRatio, ...) are accepted and ignored.
type Productimage1ImageProps = {
  width?: number | string;
  height?: number | string;
  style?: any;
  resizeMode?: ImageResizeMode;
  [key: string]: any;
};

const Productimage1Image = ({
  width,
  height,
  style,
  resizeMode = 'contain',
}: Productimage1ImageProps) => (
  <Image
    source={source}
    style={[{ width, height }, style]}
    resizeMode={resizeMode}
  />
);

export default Productimage1Image;

import React from 'react';
import { Image } from 'expo-image';

const SvgIcon = ({ uri, width = 18, height = 18 }) => (
  <Image
    source={{ uri }}
    style={{ width, height }}
    contentFit="contain"
    cachePolicy="memory-disk"
  />
);

export default SvgIcon;

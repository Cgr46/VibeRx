import React from 'react';
import { Text as NativeText, type TextProps } from 'react-native';
import { FontFamily } from '@/constants/theme';

export function Text(props: TextProps) {
  return <NativeText {...props} style={[{ fontFamily: FontFamily.regular }, props.style]} />;
}

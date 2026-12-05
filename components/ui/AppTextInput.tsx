import React, { forwardRef } from 'react';
import { TextInput as NativeTextInput, type TextInputProps } from 'react-native';
import { FontFamily } from '@/constants/theme';

export const TextInput = forwardRef<NativeTextInput, TextInputProps>((props, ref) => (
  <NativeTextInput
    {...props}
    ref={ref}
    style={[{ fontFamily: FontFamily.regular }, props.style]}
  />
));

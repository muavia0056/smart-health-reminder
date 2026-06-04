import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardTypeOptions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../theme/colors';

interface InputFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (t: string) => void;
  leftIcon?: string;
  rightIcon?: string;
  onRightIconPress?: () => void;
  secureTextEntry?: boolean;
  error?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  style?: object;
  editable?: boolean;
}

const InputField: React.FC<InputFieldProps> = ({
  label, placeholder, value, onChangeText,
  leftIcon, rightIcon, onRightIconPress,
  secureTextEntry = false, error, multiline = false,
  keyboardType = 'default', style, editable = true,
}) => {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? Colors.borderError
    : focused ? Colors.borderFocus : Colors.borderDefault;

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[
        styles.inputContainer,
        {
          borderColor,
          height: multiline ? undefined : 52,
          minHeight: multiline ? 80 : 52,
          alignItems: multiline ? 'flex-start' : 'center',
        },
      ]}>
        {leftIcon ? (
          <Icon name={leftIcon} size={18} color={Colors.textTertiary} style={styles.leftIcon} />
        ) : null}
        <TextInput
          style={[styles.input, multiline && styles.multilineInput]}
          placeholder={placeholder}
          placeholderTextColor={Colors.textTertiary}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          keyboardType={keyboardType}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          editable={editable}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
        {rightIcon ? (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
            <Icon name={rightIcon} size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { marginBottom: 0 },
  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
  inputContainer: {
    borderRadius: 10, borderWidth: 1,
    backgroundColor: Colors.surfaceSecondary,
    flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 4,
  },
  input: { flex: 1, fontSize: 15, color: Colors.textPrimary, paddingVertical: 8 },
  multilineInput: { paddingTop: 12, minHeight: 72 },
  leftIcon: { marginRight: 10, alignSelf: 'center' },
  rightIcon: { marginLeft: 10, alignSelf: 'center', padding: 2 },
  errorText: { fontSize: 12, color: Colors.borderError, marginTop: 4 },
});

export default InputField;

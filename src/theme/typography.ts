import { TextStyle } from 'react-native';
import { Colors } from './colors';

export const Typography: Record<string, TextStyle> = {
  display: { fontSize: 28, fontWeight: '800', lineHeight: 36, color: Colors.textPrimary },
  heading1: { fontSize: 22, fontWeight: '700', lineHeight: 30, color: Colors.textPrimary },
  heading2: { fontSize: 18, fontWeight: '600', lineHeight: 26, color: Colors.textPrimary },
  heading3: { fontSize: 16, fontWeight: '600', lineHeight: 22, color: Colors.textPrimary },
  bodyLarge: { fontSize: 15, fontWeight: '400', lineHeight: 22, color: Colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400', lineHeight: 20, color: Colors.textSecondary },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 18, color: Colors.textTertiary },
  label: { fontSize: 11, fontWeight: '600', lineHeight: 16, color: Colors.textSecondary },
  button: { fontSize: 16, fontWeight: '600', lineHeight: 22, color: Colors.textInverse },
};

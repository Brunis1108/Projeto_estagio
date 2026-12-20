import React from 'react'
import {
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
  Image,
} from 'react-native'
import { Feather } from '@expo/vector-icons'
import Svg, { Path, Polyline } from 'react-native-svg'

export const purple = '#4B269E',
  green = '#137630',
  red = '#C62222',
  ink = '#17161C',
  gray = '#69666B',
  line = '#E5E1DC'
export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  card: {
    backgroundColor: 'white',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#F1EEE9',
    padding: 15,
    shadowColor: '#422912',
    shadowOpacity: 0.055,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: line,
    borderRadius: 8,
    backgroundColor: '#FFFFFFBB',
    minHeight: 50,
    paddingHorizontal: 13,
  },
  center: { alignItems: 'center', justifyContent: 'center' },
})
export const Scale = React.createContext(1)
export function T({ children, b, size = 15, c = ink, style, ...props }) {
  const scale = React.useContext(Scale)
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily: b ? 'bold' : 'regular',
          fontSize: size * scale,
          color: c,
        },
        style,
      ]}
    >
      {children}
    </Text>
  )
}
export const I = ({ name, c = ink, size = 21 }) => (
  <Feather name={name} color={c} size={size} />
)
export function Tap({ on, style, children, ...props }) {
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      onPress={on}
      style={({ pressed }) => [style, pressed && { opacity: 0.62 }]}
    >
      {children}
    </Pressable>
  )
}
export function Button({ label, on, outline, color = purple, icon }) {
  const c = outline ? color : 'white'
  return (
    <Tap
      on={on}
      style={[
        s.row,
        s.center,
        {
          borderRadius: 8,
          minHeight: 52,
          padding: 10,
          backgroundColor: outline ? 'transparent' : color,
          borderColor: outline && color === ink ? '#CCC9C6' : color,
          borderWidth: 1,
        },
      ]}
    >
      {icon && <I name={icon} c={c} />}
      <T c={c} b size={16}>
        {label}
      </T>
    </Tap>
  )
}
export function Circle({ name, on, bg = 'white', c = ink, size = 40 }) {
  return (
    <Tap
      accessibilityLabel={name}
      hitSlop={5}
      on={on}
      style={[
        s.center,
        {
          backgroundColor: bg,
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <I name={name} c={c} />
    </Tap>
  )
}
export function Field({
  label,
  value,
  change,
  hint,
  type = 'default',
  password,
  search,
}) {
  const [show, set] = React.useState(false)
  return (
    <View style={{ gap: 7 }}>
      {label && (
        <T size={14} b>
          {label}
        </T>
      )}
      <View style={[s.row, s.input]}>
        {search && <I name="search" size={18} />}
        <TextInput
          accessibilityLabel={label || hint}
          keyboardType={type}
          autoCapitalize={
            password || type === 'email-address' ? 'none' : 'sentences'
          }
          autoCorrect={false}
          secureTextEntry={password && !show}
          value={String(value ?? '')}
          placeholder={hint}
          placeholderTextColor="#918F90"
          onChangeText={change}
          style={{
            flex: 1,
            fontFamily: 'regular',
            fontSize: 15 * React.useContext(Scale),
            color: ink,
            minHeight: 48,
            padding: 0,
          }}
        />
        {password && (
          <Tap hitSlop={10} on={() => set(!show)}>
            <I name={show ? 'eye-off' : 'eye'} size={19} />
          </Tap>
        )}
      </View>
    </View>
  )
}
export function Mark({ size = 90, color = '#B8500B' }) {
  return (
    <Svg width={size} height={size * 0.85} viewBox="0 0 100 85">
      <Path
        fill={color}
        d="M12 62Q17 48 31 49L52 54Q60 55 65 51Q70 54 64 59L43 61L43 63L65 62L87 44Q96 40 94 47L71 70Q65 77 53 77H39L4 64ZM62 49L79 30Q86 25 87 33L70 52Q69 46 62 49M73 44L88 33Q95 31 94 38L77 51Z"
      />
      <Path
        fill={color}
        fillRule="evenodd"
        d="M28 26Q18 17 28 13L54 2Q64 -2 61 10L59 26Q78 35 67 45Q54 55 39 46Q32 41 36 34ZM32 21L40 31L54 25L56 11Z"
      />
    </Svg>
  )
}
export function Brand() {
  return (
    <View style={s.center}>
      <Mark />
      <Text style={{ fontFamily: 'script', fontSize: 34, color: '#3D2177' }}>
        Decora<Text style={{ color: '#B8500B' }}>Certo</Text>
      </Text>
      <T>Gestão de Artesanato</T>
    </View>
  )
}
export function Thumb({ item, size = 68 }) {
  const style = { width: size, height: size, borderRadius: 7 }
  if (item.photo) return <Image source={item.photo} style={style} />
  return (
    <View
      style={[style, s.center, { backgroundColor: item.tint || '#F6EEE4' }]}
    >
      <I name={item.icon || 'package'} c="#955424" size={size * 0.47} />
    </View>
  )
}
export function Chart({ color }) {
  return (
    <Svg
      width="100%"
      height={42}
      viewBox="0 0 150 42"
      preserveAspectRatio="none"
    >
      <Polyline
        points="1,37 30,23 53,33 66,31 92,13 115,19 129,14 149,2"
        stroke={color}
        strokeWidth="2"
        fill="none"
      />
    </Svg>
  )
}

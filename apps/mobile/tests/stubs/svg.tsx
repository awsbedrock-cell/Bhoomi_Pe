import { createElement, type ReactNode } from 'react'

type Props = Record<string, unknown> & { children?: ReactNode; onPress?: () => void; testID?: string }
const tag = (name: string) => ({ onPress, testID, accessibilityLabel, children, href, ...rest }: Props) => createElement(name, { ...rest, 'data-testid': testID, 'aria-label': accessibilityLabel, ...(onPress ? { onClick: onPress, role: 'link' } : {}), ...(href ? { href: 'map.jpg' } : {}) }, children)
export default tag('svg')
export const Path = tag('path'), Circle = tag('circle'), G = tag('g'), Image = tag('image'), Polygon = tag('polygon'), Rect = tag('rect'), Text = tag('text')

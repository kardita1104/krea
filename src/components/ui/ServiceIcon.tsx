import { BookOpen, Bike, Smartphone, Megaphone, Palette, PenTool, QrCode, Rocket, Sparkles, Utensils, Wine, type LucideIcon } from 'lucide-react'

const MAP: Record<string, LucideIcon> = {
  'pen-tool': PenTool, palette: Palette, 'book-open': BookOpen, utensils: Utensils, 'qr-code': QrCode,
  instagram: Smartphone, megaphone: Megaphone, rocket: Rocket, bike: Bike, wine: Wine,
}
export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = MAP[name] ?? Sparkles
  return <Icon className={className} aria-hidden="true" />
}
